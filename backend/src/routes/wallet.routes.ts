
import { Router } from "express";
import prisma from "../lib/prisma";

const router = Router();

// GET /wallet
router.get("/", async (req, res) => {
  try {
    const wallet = await prisma.wallet.findUnique({
      where: {
        id: "main",
      },
    });

    if (!wallet) {
      return res.status(404).json({
        error: "wallet_not_found",
        message: "Wallet has not been initialized.",
      });
    }

    return res.status(200).json({
      id: wallet.id,
      cashBalance: wallet.cashBalance,
      pointsBalance: wallet.pointsBalance,
      createdAt: wallet.createdAt,
      updatedAt: wallet.updatedAt,
    });
  } catch (error) {
    console.error("Error fetching wallet:", error);

    return res.status(500).json({
      error: "internal_server_error",
      message: "Could not retrieve wallet.",
    });
  }
});



// POST /wallet/recharge
router.post("/recharge", async (req, res) => {
  try {
    const { amountMillimes } = req.body;

    
    if (
      !Number.isSafeInteger(amountMillimes) ||
      amountMillimes <= 0
    ) {
      return res.status(400).json({
        error: "invalid_amount",
        message: "Amount must be a positive integer in millimes.",
      });
    }

    
    const result = await prisma.$transaction(async (transaction) => {
      const wallet = await transaction.wallet.update({
        where: {
          id: "main",
        },
        data: {
          cashBalance: {
            increment: amountMillimes,
          },
        },
      });

      const ledgerEntry = await transaction.ledger.create({
        data: {
          type: "RECHARGE",
          amount: amountMillimes,
          currency: "CASH",
          balanceAfter: wallet.cashBalance,
          description: "Wallet recharge",
          walletId: wallet.id,
        },
      });

      return {
        wallet,
        ledgerEntry,
      };
    });

   
    return res.status(200).json({
      message: "Wallet recharged successfully.",
      wallet: {
        id: result.wallet.id,
        cashBalance: result.wallet.cashBalance,
        pointsBalance: result.wallet.pointsBalance,
      },
      transaction: {
        id: result.ledgerEntry.id,
        type: result.ledgerEntry.type,
        amount: result.ledgerEntry.amount,
        currency: result.ledgerEntry.currency,
        balanceAfter: result.ledgerEntry.balanceAfter,
      },
    });
  } catch (error) {
    console.error("Recharge error:", error);

    return res.status(500).json({
      error: "internal_server_error",
      message: "Could not recharge wallet.",
    });
  }
});


// POST /wallet/convert
router.post("/convert", async (req, res) => {
  try {
    const { amountMillimes } = req.body;

    if (
      !Number.isSafeInteger(amountMillimes) ||
      amountMillimes <= 0
    ) {
      return res.status(400).json({
        error: "invalid_amount",
        message: "Amount must be a positive integer in millimes.",
      });
    }

    if (amountMillimes % 1000 !== 0) {
      return res.status(400).json({
        error: "invalid_conversion_amount",
        message: "Amount must be a multiple of 1,000 millimes.",
      });
    }

    const pointsToAdd = (amountMillimes / 1000) * 10;

    const result = await prisma.$transaction(async (transaction) => {
  
      const updateResult = await transaction.wallet.updateMany({
        where: {
          id: "main",
          cashBalance: {
            gte: amountMillimes,
          },
        },
        data: {
          cashBalance: {
            decrement: amountMillimes,
          },
          pointsBalance: {
            increment: pointsToAdd,
          },
        },
      });

      if (updateResult.count === 0) {
        const walletExists = await transaction.wallet.findUnique({
          where: { id: "main" },
        });

        if (!walletExists) {
          throw new Error("WALLET_NOT_FOUND");
        }

        throw new Error("INSUFFICIENT_FUNDS");
      }

      const wallet = await transaction.wallet.findUniqueOrThrow({
        where: {
          id: "main",
        },
      });


      const cashEntry = await transaction.ledger.create({
        data: {
          type: "CONVERSION",
          amount: -amountMillimes,
          currency: "CASH",
          balanceAfter: wallet.cashBalance,
          description: `Converted ${amountMillimes} millimes into ${pointsToAdd} points`,
          walletId: wallet.id,
        },
      });

  
      const pointsEntry = await transaction.ledger.create({
        data: {
          type: "CONVERSION",
          amount: pointsToAdd,
          currency: "POINTS",
          balanceAfter: wallet.pointsBalance,
          description: `Received ${pointsToAdd} points from conversion`,
          walletId: wallet.id,
        },
      });

      return {
        wallet,
        cashEntry,
        pointsEntry,
      };
    });

    return res.status(200).json({
      message: "Conversion completed successfully.",
      conversion: {
        cashDebited: amountMillimes,
        pointsReceived: pointsToAdd,
        rate: "1000 millimes = 10 points",
      },
      wallet: {
        id: result.wallet.id,
        cashBalance: result.wallet.cashBalance,
        pointsBalance: result.wallet.pointsBalance,
      },
      transactions: [
        {
          id: result.cashEntry.id,
          type: result.cashEntry.type,
          amount: result.cashEntry.amount,
          currency: result.cashEntry.currency,
          balanceAfter: result.cashEntry.balanceAfter,
        },
        {
          id: result.pointsEntry.id,
          type: result.pointsEntry.type,
          amount: result.pointsEntry.amount,
          currency: result.pointsEntry.currency,
          balanceAfter: result.pointsEntry.balanceAfter,
        },
      ],
    });
  } catch (error) {
    if (error instanceof Error && error.message === "INSUFFICIENT_FUNDS") {
      return res.status(400).json({
        error: "insufficient_funds",
        message: "Not enough cash in your wallet.",
      });
    }

    if (error instanceof Error && error.message === "WALLET_NOT_FOUND") {
      return res.status(404).json({
        error: "wallet_not_found",
        message: "Wallet has not been initialized.",
      });
    }

    console.error("Conversion error:", error);

    return res.status(500).json({
      error: "internal_server_error",
      message: "Could not convert cash into points.",
    });
  }
});


// GET /wallet/ledger
router.get("/ledger", async (req, res) => {
  try {
    const wallet = await prisma.wallet.findUnique({
      where: {
        id: "main",
      },
    });

    if (!wallet) {
      return res.status(404).json({
        error: "wallet_not_found",
        message: "Wallet has not been initialized.",
      });
    }

    const ledger = await prisma.ledger.findMany({
      where: {
        walletId: wallet.id,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return res.status(200).json({
      walletId: wallet.id,
      totalTransactions: ledger.length,
      transactions: ledger.map((entry) => ({
        id: entry.id,
        type: entry.type,
        amount: entry.amount,
        currency: entry.currency,
        balanceAfter: entry.balanceAfter,
        description: entry.description,
        createdAt: entry.createdAt,
      })),
    });
  } catch (error) {
    console.error("Ledger retrieval error:", error);

    return res.status(500).json({
      error: "internal_server_error",
      message: "Could not retrieve wallet ledger.",
    });
  }
});




export default router;
