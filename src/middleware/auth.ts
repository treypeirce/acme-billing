/**
 * Bearer-token guard on every invoice route. Verifies the caller's session
 * token against the shared HMAC secret. Runs on the hot path for all
 * /invoices traffic.
 */
import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { config } from "../config.js";
import type { SessionClaims } from "../auth/tokens.js";

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      customerId?: string;
    }
  }
}

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const [scheme, token] = (req.header("authorization") ?? "").split(" ");
  if (scheme !== "Bearer" || !token) {
    return res.status(401).json({ error: "missing_bearer_token" });
  }
  try {
    const claims = jwt.verify(token, config.jwtSecret, {
      algorithms: ["HS256"],
    }) as SessionClaims;
    req.customerId = claims.sub;
    return next();
  } catch {
    return res.status(401).json({ error: "invalid_token" });
  }
}
