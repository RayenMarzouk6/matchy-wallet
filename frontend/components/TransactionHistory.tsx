
"use client";

import { useEffect, useState } from "react";
import { getWalletLedger } from "../lib/api";

interface Transaction {
  id: number;
  type: string;
  amount: number;
  currency: string;
  balanceAfter: number;
  description: string | null;
  createdAt: string;
}

interface TransactionHistoryProps {
  refreshKey: number;
}

export default function TransactionHistory({
  refreshKey,
}: TransactionHistoryProps) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchLedger() {
      try {
        setError("");
        const data = await getWalletLedger();
        setTransactions(data.transactions);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load transaction history."
        );
      } finally {
        setLoading(false);
      }
    }

    fetchLedger();
  }, [refreshKey]);

  function formatAmount(amount: number, currency: string) {
    const prefix = amount > 0 ? "+" : "";
    return `${prefix}${amount.toLocaleString("en-US")} ${
      currency === "CASH" ? "Millimes" : "Points"
    }`;
  }

  function getTransactionStyle(type: string) {
    switch (type.toUpperCase()) {
      case "RECHARGE":
        return {
          icon: "↓",
          color: "text-[#2F76B9]",
          background: "bg-[#2F76B9]/10",
        };

      case "CONVERSION":
        return {
          icon: "↔",
          color: "text-[#369987]",
          background: "bg-[#61BAA7]/15",
        };

      case "PURCHASE":
        return {
          icon: "↑",
          color: "text-rose-500",
          background: "bg-rose-50",
        };

      default:
        return {
          icon: "•",
          color: "text-slate-500",
          background: "bg-slate-100",
        };
    }
  }

  return (
    <section className="flex flex-col">
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h3 className="text-sm font-bold text-[#243447]">
            Transaction History
          </h3>
          <p className="mt-1 text-xs text-slate-400">
            {transactions.length} transactions
          </p>
        </div>
      </div>

      {loading && (
        <p className="py-6 text-center text-sm text-slate-400">
          Loading transactions...
        </p>
      )}

      {error && (
        <p className="rounded-xl bg-red-50 p-3 text-xs text-red-600">
          {error}
        </p>
      )}

      {!loading && !error && transactions.length === 0 && (
        <div className="py-10 text-center">
          <p className="text-sm font-medium text-[#243447]">
            No transactions yet
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Your wallet activity will appear here.
          </p>
        </div>
      )}

      {!loading && !error && transactions.length > 0 && (
        <div className="space-y-4">
          {transactions.map((transaction) => {
            const style = getTransactionStyle(transaction.type);

            return (
              <div
                key={transaction.id}
                className="flex gap-3 border-b border-slate-100 pb-4 last:border-0"
              >
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-lg font-bold ${style.background} ${style.color}`}
                >
                  {style.icon}
                </div>

                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-[#243447]">
                    {transaction.description || transaction.type}
                  </p>

                  <p className="mt-1 text-xs text-slate-400">
                    {new Date(transaction.createdAt).toLocaleString()}
                  </p>

                  <p className="mt-2 text-xs text-slate-500">
                    Balance after:{" "}
                    {transaction.balanceAfter.toLocaleString("en-US")}{" "}
                    {transaction.currency === "CASH" ? "Millimes" : "Points"}
                  </p>
                </div>

                <p
                  className={`shrink-0 text-right text-xs font-bold ${
                    transaction.amount > 0
                      ? "text-[#369987]"
                      : "text-rose-500"
                  }`}
                >
                  {formatAmount(transaction.amount, transaction.currency)}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
