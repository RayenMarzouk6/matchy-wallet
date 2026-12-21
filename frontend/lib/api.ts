const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

export async function getWallet() {
  const response = await fetch(`${API_URL}/wallet`, {
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error("Failed to fetch wallet");
  }

  return response.json();
}

export async function rechargeWallet(amountMillimes: number) {
  const response = await fetch(`${API_URL}/wallet/recharge`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ amountMillimes }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || data.error || "Recharge failed");
  }

  return data;
}



export async function convertWallet(amountMillimes: number) {
  const response = await fetch(`${API_URL}/wallet/convert`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ amountMillimes }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || data.error || "Conversion failed");
  }

  return data;
}


type ActionCode = "BOOST" | "UNLOCK" | "SUPER_CONNECT";
type PaymentMethod = "cash" | "points";

export async function purchaseAction(
  actionCode: ActionCode,
  payWith: PaymentMethod,
  targetId?: string
) {
  const response = await fetch(`${API_URL}/actions/purchase`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Idempotency-Key": crypto.randomUUID(),
    },
    body: JSON.stringify({
      actionCode,
      payWith,
      ...(targetId ? { targetId } : {}),
    }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Purchase failed");
  }

  return data;
}

export async function getWalletLedger() {
  const response = await fetch(`${API_URL}/wallet/ledger`, {
    cache: "no-store",
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to fetch transaction history");
  }

  return data;
}