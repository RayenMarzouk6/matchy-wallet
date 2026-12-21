
"use client";

import { useState } from "react";
import {
  rechargeWallet,
  convertWallet,
  purchaseAction,
} from "../lib/api";

interface WalletActionsProps {
  onSuccess: () => void;
}

type ActionCode = "BOOST" | "UNLOCK" | "SUPER_CONNECT";
type PaymentMethod = "cash" | "points";

export default function WalletActions({ onSuccess }: WalletActionsProps) {
  const [rechargeAmount, setRechargeAmount] = useState("");
  const [convertAmount, setConvertAmount] = useState("");
  const [actionCode, setActionCode] = useState<ActionCode>("BOOST");
  const [payWith, setPayWith] = useState<PaymentMethod>("cash");
  const [targetId, setTargetId] = useState("");

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  function resetFeedback() {
    setMessage("");
    setError("");
  }

  async function handleRecharge() {
    resetFeedback();
    setLoading(true);

    try {
      await rechargeWallet(Number(rechargeAmount));
      setMessage("Your wallet has been recharged successfully!");
      setRechargeAmount("");
      onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Recharge failed.");
    } finally {
      setLoading(false);
    }
  }

  async function handleConvert() {
    resetFeedback();
    setLoading(true);

    try {
      await convertWallet(Number(convertAmount));
      setMessage("Your cash was converted into points successfully!");
      setConvertAmount("");
      onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Conversion failed.");
    } finally {
      setLoading(false);
    }
  }

  async function handlePurchase() {
    resetFeedback();

    if (actionCode === "SUPER_CONNECT" && !targetId.trim()) {
      setError("Please enter a target ID.");
      return;
    }

    setLoading(true);

    try {
      await purchaseAction(actionCode, payWith, targetId.trim());
      setMessage("Your action was purchased successfully!");
      setTargetId("");
      onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Purchase failed.");
    } finally {
      setLoading(false);
    }
  }

  const inputClass =
    "mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-[#243447] outline-none transition focus:border-[#2F76B9] focus:ring-2 focus:ring-[#2F76B9]/10";

  const buttonClass =
    "w-full rounded-xl bg-gradient-to-r from-[#2F76B9] to-[#4798AF] px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50";

  return (
    <section className="space-y-5">
      <div>
        <p className="text-sm font-semibold tracking-wider text-[#61BAA7]">
          WALLET MANAGEMENT
        </p>
        <h2 className="mt-1 text-xl font-bold text-[#243447]">
          Manage your wallet
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Recharge, convert your balance or purchase an action.
        </p>
      </div>

      {/* Recharge and Convert */}
      <div className="grid gap-5 xl:grid-cols-2">
        {/* Recharge */}
        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center gap-3">
            <img
              src="/images/recharge-3d.png"
              alt="Recharge wallet"
              className="h-16 w-16 object-contain"
            />
            <div>
              <h3 className="font-bold text-[#243447]">Recharge Wallet</h3>
              <p className="text-xs text-slate-500">Add cash to your wallet</p>
            </div>
          </div>

          <label className="text-sm font-medium text-slate-600">
            Amount (Millimes)
            <input
              type="number"
              min="1"
              value={rechargeAmount}
              onChange={(e) => setRechargeAmount(e.target.value)}
              placeholder="Enter amount"
              className={inputClass}
            />
          </label>

          <button
            onClick={handleRecharge}
            disabled={loading || !rechargeAmount || Number(rechargeAmount) <= 0}
            className={`${buttonClass} mt-4`}
          >
            {loading ? "Processing..." : "Recharge Now"}
          </button>
        </div>

        {/* Convert */}
        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center gap-3">
            <img
              src="/images/convert-3d.png"
              alt="Convert cash to points"
              className="h-16 w-16 object-contain"
            />
            <div>
              <h3 className="font-bold text-[#243447]">Convert Cash</h3>
              <p className="text-xs text-slate-500">Exchange cash for points</p>
            </div>
          </div>

          <label className="text-sm font-medium text-slate-600">
            Amount (Millimes)
            <input
              type="number"
              min="1000"
              step="1000"
              value={convertAmount}
              onChange={(e) => setConvertAmount(e.target.value)}
              placeholder="Example: 1000"
              className={inputClass}
            />
          </label>

          <p className="mt-2 text-xs text-[#61BAA7]">
            1,000 Millimes = 10 Points
          </p>

          <button
            onClick={handleConvert}
            disabled={
              loading ||
              !convertAmount ||
              Number(convertAmount) <= 0 ||
              Number(convertAmount) % 1000 !== 0
            }
            className={`${buttonClass} mt-4`}
          >
            {loading ? "Processing..." : "Convert Now"}
          </button>
        </div>
      </div>

      {/* Purchase */}
      <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
        <div className="mb-5 flex items-center gap-3">
          <img
            src="/images/purchase-3d.png"
            alt="Purchase wallet actions"
            className="h-20 w-20 object-contain"
          />
          <div>
            <h3 className="font-bold text-[#243447]">Purchase an Action</h3>
            <p className="text-xs text-slate-500">
              Use your cash or reward points.
            </p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="text-sm font-medium text-slate-600">
            Select Action
            <select
              value={actionCode}
              onChange={(e) => setActionCode(e.target.value as ActionCode)}
              className={inputClass}
            >
              <option value="BOOST">BOOST — 2,000 Cash / 20 Points</option>
              <option value="UNLOCK">UNLOCK — 3,000 Cash / 30 Points</option>
              <option value="SUPER_CONNECT">
                SUPER_CONNECT — 1,000 Cash / 10 Points
              </option>
            </select>
          </label>

          <label className="text-sm font-medium text-slate-600">
            Payment Method
            <select
              value={payWith}
              onChange={(e) => setPayWith(e.target.value as PaymentMethod)}
              className={inputClass}
            >
              <option value="cash">Cash</option>
              <option value="points">Points</option>
            </select>
          </label>
        </div>

        {actionCode === "SUPER_CONNECT" && (
          <label className="mt-4 block text-sm font-medium text-slate-600">
            Target ID
            <input
              type="text"
              value={targetId}
              onChange={(e) => setTargetId(e.target.value)}
              placeholder="Enter target user ID"
              className={inputClass}
            />
          </label>
        )}

        <button
          onClick={handlePurchase}
          disabled={
            loading ||
            (actionCode === "SUPER_CONNECT" && !targetId.trim())
          }
          className={`${buttonClass} mt-5 sm:w-auto sm:min-w-48`}
        >
          {loading ? "Processing..." : "Confirm Purchase"}
        </button>
      </div>

      {/* Feedback */}
      {error && (
        <div className="rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-600">
          {error}
        </div>
      )}

      {message && (
        <div className="rounded-xl border border-[#61BAA7]/20 bg-[#61BAA7]/10 p-4 text-sm font-medium text-[#287E70]">
          {message}
        </div>
      )}
    </section>
  );
}
