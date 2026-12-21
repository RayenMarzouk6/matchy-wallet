
"use client";

import { useEffect, useState } from "react";
import { getWallet } from "../lib/api";
import WalletActions from "./WalletActions";

interface Wallet {
  cashBalance: number;
  pointsBalance: number;
}

interface WalletBalanceProps {
  refreshKey: number;
  onSuccess: () => void;
}

export default function WalletBalance({
  refreshKey,
  onSuccess,
}: WalletBalanceProps) {
  const [wallet, setWallet] = useState<Wallet | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchWallet() {
      try {
        setError("");
        const data = await getWallet();
        setWallet(data);
      } catch {
        setError("Unable to connect to the wallet API.");
      } finally {
        setLoading(false);
      }
    }

    fetchWallet();
  }, [refreshKey]);

  if (loading) {
    return <p className="text-slate-500">Loading wallet...</p>;
  }

  if (error || !wallet) {
    return (
      <p className="rounded-xl bg-red-50 p-4 text-sm text-red-600">
        {error || "Wallet not found."}
      </p>
    );
  }

  return (
    <div className="space-y-8">
      {/* Balance Cards */}
      <section id="wallet" className="grid gap-5 sm:grid-cols-2">
        <div className="relative overflow-hidden rounded-2xl border border-[#2F76B9]/10 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Cash Balance
              </p>
              <p className="mt-3 text-3xl font-bold text-[#243447]">
                {wallet.cashBalance.toLocaleString("en-US")}
              </p>
              <span className="mt-2 inline-block rounded-full bg-[#2F76B9]/10 px-3 py-1 text-xs font-semibold text-[#2F76B9]">
                Millimes
              </span>
            </div>

            <img
              src="/images/cash-millimes-3d.png"
              alt="Cash balance"
              className="h-40 w-40 object-contain"
            />
          </div>
        </div>

        {/* Points Balance */}
        <div className="relative overflow-hidden rounded-2xl border border-[#61BAA7]/20 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Points Balance
              </p>
              <p className="mt-3 text-3xl font-bold text-[#243447]">
                {wallet.pointsBalance.toLocaleString("en-US")}
              </p>
              <span className="mt-2 inline-block rounded-full bg-[#61BAA7]/15 px-3 py-1 text-xs font-semibold text-[#369987]">
                Reward Points
              </span>
            </div>

            <img
              src="/images/point-3d.png"
              alt="Points balance"
              className="h-40 w-40 object-contain"
            />
          </div>
        </div>
      </section>

      {/* Wallet Actions */}
      <WalletActions onSuccess={onSuccess} />
    </div>
  );
}
