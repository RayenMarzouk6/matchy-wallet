
import { Router } from "express";
import { createHash } from "node:crypto";
import prisma from "../lib/prisma";

const router = Router();

const actionPrices = {
  BOOST: {
    cash: 2000,
    points: 20,
  },
  UNLOCK: {
    cash: 3000,
    points: 30,
  },
  SUPER_CONNECT: {
    cash: 1000,
    points: 10,
  },
} as const;

// POST /actions/purchase
router.post("/purchase", async (req, res) => {
  try {
    const idempotencyKey = req.get("Idempotency-Key");

    if (!idempotencyKey || !idempotencyKey.trim()) {
      return res.status(400).json({
        error: "idempotency_key_required",
        message: "Idempotency-Key header is required.",
      });
    }

    const { actionCode, payWith, targetId } = req.body;

    if (
      typeof actionCode !== "string" ||
      !Object.hasOwn(actionPrices, actionCode)
    ) {
      return res.status(400).json({
        error: "invalid_action_code",
        message: "Invalid action code.",
      });
    }

    if (payWith !== "cash" && payWith !== "points") {
      return res.status(400).json({
        error: "invalid_payment_method",
        message: "payWith must be either cash or points.",
      });
    }

    if (
      actionCode === "SUPER_CONNECT" &&
      (typeof targetId !== "string" || !targetId.trim())
    ) {
      return res.status(400).json({
        error: "target_id_required",
        message: "targetId is required for SUPER_CONNECT.",
      });
    }

    const requestPayload = {
      actionCode,
      payWith,
      targetId: targetId ?? null,
    };

    const requestHash = createHash("sha256")
      .update(JSON.stringify(requestPayload))
      .digest("hex");

    const existingRecord = await prisma.idempotencyRecord.findUnique({
      where: {
        key: idempotencyKey,
      },
    });

    if (existingRecord) {
      if (existingRecord.requestHash !== requestHash) {
        return res.status(409).json({
          error: "idempotency_key_conflict",
          message: "This Idempotency-Key was already used for a different request.",
        });
      }

      return res
        .status(existingRecord.statusCode)
        .json(JSON.parse(existingRecord.responseBody));
    }

    const action = actionPrices[actionCode as keyof typeof actionPrices];
    const price = action[payWith];

    const result = await prisma.$transaction(async (transaction) => {
      // Check again inside the transaction
      const existing = await transaction.idempotencyRecord.findUnique({
        where: {
          key: idempotencyKey,
        },
      });

      if (existing) {
        if (existing.requestHash !== requestHash) {
          throw new Error("IDEMPOTENCY_KEY_CONFLICT");
        }

        return {
          statusCode: existing.statusCode,
          body: JSON.parse(existing.responseBody),
        };
      }

      // Debit the correct wallet balance only if sufficient
      const updateResult = await transaction.wallet.updateMany({
        where: {
          id: "main",
          ...(payWith === "cash"
            ? { cashBalance: { gte: price } }
            : { pointsBalance: { gte: price } }),
        },
        data: {
          ...(payWith === "cash"
            ? { cashBalance: { decrement: price } }
            : { pointsBalance: { decrement: price } }),
        },
      });

      if (updateResult.count === 0) {
        const walletExists = await transaction.wallet.findUnique({
          where: { id: "main" },
        });

        if (!walletExists) {
          throw new Error("WALLET_NOT_FOUND");
        }

        throw new Error(
          payWith === "cash" ? "INSUFFICIENT_FUNDS" : "INSUFFICIENT_POINTS"
        );
      }

      // Read updated wallet
      const wallet = await transaction.wallet.findUniqueOrThrow({
        where: {
          id: "main",
        },
      });

      const balanceAfter =
        payWith === "cash"
          ? wallet.cashBalance
          : wallet.pointsBalance;

      const currency = payWith === "cash" ? "CASH" : "POINTS";

      // Record the purchase in the ledger
      const ledgerEntry = await transaction.ledger.create({
        data: {
          type: "PURCHASE",
          amount: -price,
          currency,
          balanceAfter,
          description: `Purchase: ${actionCode}`,
          walletId: wallet.id,
        },
      });

      // Prepare the original response
      const responseBody = {
        message: "Purchase completed successfully.",
        purchase: {
          actionCode,
          payWith,
          amount: price,
          currency,
          ...(actionCode === "SUPER_CONNECT" ? { targetId } : {}),
        },
        wallet: {
          id: wallet.id,
          cashBalance: wallet.cashBalance,
          pointsBalance: wallet.pointsBalance,
        },
        transaction: {
          id: ledgerEntry.id,
          type: ledgerEntry.type,
          amount: ledgerEntry.amount,
          currency: ledgerEntry.currency,
          balanceAfter: ledgerEntry.balanceAfter,
        },
      };

      // Save the idempotency record in the same transaction
      await transaction.idempotencyRecord.create({
        data: {
          key: idempotencyKey,
          requestHash,
          responseBody: JSON.stringify(responseBody),
          statusCode: 200,
          walletId: wallet.id,
        },
      });

      return {
        statusCode: 200,
        body: responseBody,
      };
    });

    return res.status(result.statusCode).json(result.body);
  } catch (error) {
    // Handle a concurrent request that used the same key
    const errorCode = (error as { code?: string }).code;

    if (errorCode === "P2002") {
      const existing = await prisma.idempotencyRecord.findUnique({
        where: {
          key: req.get("Idempotency-Key")!,
        },
      });

      if (existing) {
        const { actionCode, payWith, targetId } = req.body;

        const retryHash = createHash("sha256")
          .update(
            JSON.stringify({
              actionCode,
              payWith,
              targetId: targetId ?? null,
            })
          )
          .digest("hex");

        if (existing.requestHash !== retryHash) {
          return res.status(409).json({
            error: "idempotency_key_conflict",
            message: "This Idempotency-Key was already used for a different request.",
          });
        }

        return res
          .status(existing.statusCode)
          .json(JSON.parse(existing.responseBody));
      }
    }

    if (error instanceof Error) {
      if (error.message === "INSUFFICIENT_FUNDS") {
        return res.status(400).json({
          error: "insufficient_funds",
          message: "Not enough cash in your wallet.",
        });
      }

      if (error.message === "INSUFFICIENT_POINTS") {
        return res.status(400).json({
          error: "insufficient_points",
          message: "Not enough points in your wallet.",
        });
      }

      if (error.message === "WALLET_NOT_FOUND") {
        return res.status(404).json({
          error: "wallet_not_found",
          message: "Wallet has not been initialized.",
        });
      }

      if (error.message === "IDEMPOTENCY_KEY_CONFLICT") {
        return res.status(409).json({
          error: "idempotency_key_conflict",
          message: "This Idempotency-Key was already used for a different request.",
        });
      }
    }

    console.error("Purchase error:", error);

    return res.status(500).json({
      error: "internal_server_error",
      message: "Could not complete purchase.",
    });
  }
});

export default router;
