
import prisma from "./prisma";

export async function initializeWallet() {
  const wallet = await prisma.wallet.upsert({
    where: {
      id: "main",
    },
    update: {},
    create: {
      id: "main",
      cashBalance: 0,
      pointsBalance: 0,
    },
  });

  console.log("Wallet initialized:", wallet.id);

  return wallet;
}
