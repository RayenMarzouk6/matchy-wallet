import "dotenv/config";

import app from "./app";
import prisma from "./lib/prisma";
import { initializeWallet } from "./lib/wallet";

const PORT = process.env.PORT || 4000;

async function startServer() {
  try {
    await initializeWallet();

    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    await prisma.$disconnect();
    process.exit(1);
  }
}

startServer();