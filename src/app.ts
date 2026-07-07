import express, { type Express } from "express";
import { requireAuth } from "./middleware/auth.js";
import { issueSessionToken } from "./auth/tokens.js";

const invoices = new Map<string, { id: string; customerId: string; amount: number; status: string }>();

export function createApp(): Express {
  const app = express();
  app.use(express.json());

  app.get("/health", (_req, res) => res.json({ status: "ok", service: "acme-billing" }));

  app.post("/auth/token", (req, res) => {
    const { customerId } = req.body ?? {};
    if (!customerId) return res.status(400).json({ error: "customerId_required" });
    res.json({ tokenType: "Bearer", accessToken: issueSessionToken(customerId) });
  });

  app.post("/invoices", requireAuth, (req, res) => {
    const amount = Number(req.body?.amount);
    if (!Number.isInteger(amount) || amount <= 0) return res.status(400).json({ error: "invalid_amount" });
    const id = "inv_" + Math.random().toString(36).slice(2, 12);
    const invoice = { id, customerId: req.customerId!, amount, status: "open" };
    invoices.set(id, invoice);
    res.status(201).json(invoice);
  });

  app.get("/invoices/:id", requireAuth, (req, res) => {
    const inv = invoices.get(req.params.id);
    if (!inv) return res.status(404).json({ error: "not_found" });
    res.json(inv);
  });

  return app;
}
