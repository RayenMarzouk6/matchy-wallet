
"use client";

import { useState } from "react";
import Sidebar from "../components/Sidebar";
import WalletBalance from "../components/WalletBalance";
import TransactionHistory from "../components/TransactionHistory";

export default function Home() {
  const [refreshKey, setRefreshKey] = useState(0);

  function refreshDashboard() {
    setRefreshKey((current) => current + 1);
  }

  return (
    <main className="min-h-screen bg-[#F4F8FA] lg:h-screen lg:overflow-hidden">
      <div className="flex min-h-screen flex-col lg:h-screen lg:flex-row">
        <div className="shrink-0 lg:h-full">
          <Sidebar />
        </div>

        <div className="min-w-0 flex-1 overflow-y-auto p-5 sm:p-8">
          <header className="mb-8">
            <p className="text-sm font-semibold tracking-wider text-[#61BAA7]">
              MATCHY+ WALLET
            </p>
            <h1 className="mt-1 text-3xl font-bold text-[#243447]">
              Dashboard
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              Manage your balance, rewards and wallet activities.
            </p>
          </header>

          <WalletBalance
            refreshKey={refreshKey}
            onSuccess={refreshDashboard}
          />
        </div>

        <aside
          id="transactions"
          className="w-full shrink-0 border-t border-slate-200 bg-white p-5 sm:p-8 lg:h-full lg:w-[350px] lg:overflow-y-auto lg:border-l lg:border-t-0"
        >
          <div className="mb-6 flex items-center gap-3">
            <img
              src="/images/history-3d.png"
              alt="Transaction history"
              className="h-24 w-24 object-contain"
            />
            <div>
              <h2 className="font-bold text-[#243447]">
                Recent Activity
              </h2>
              <p className="text-xs text-slate-500">
                Your wallet transactions
              </p>
            </div>
          </div>

          <TransactionHistory refreshKey={refreshKey} />
        </aside>
      </div>
    </main>
  );
}
