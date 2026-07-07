import jwt from "jsonwebtoken";
import { config } from "../config.js";

export interface SessionClaims {
  sub: string;
  scope: string;
}

export function issueSessionToken(customerId: string): string {
  return jwt.sign({ sub: customerId, scope: "invoices:write" }, config.jwtSecret, {
    algorithm: "HS256",
    expiresIn: config.tokenTtl,
    issuer: "acme-billing",
  });
}
