import express from "express";
import cors from "cors";

import walletRoutes from "./routes/wallet.routes";
import actionsRoutes from "./routes/actions.routes";

const app = express();

app.use(cors());
app.use(express.json());

app.use("/wallet", walletRoutes);
app.use("/actions", actionsRoutes);

export default app;