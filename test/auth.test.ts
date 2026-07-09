import { describe, it, expect } from "vitest";
import request from "supertest";
import jwt from "jsonwebtoken";
import { createApp } from "../src/app.js";
import { config } from "../src/config.js";

const app = createApp();

describe("requireAuth", () => {
  it("rejects tokens signed with a non-HS256 HMAC algorithm (CVE-2022-23539)", async () => {
    const forged = jwt.sign(
      { sub: "cus_attacker", scope: "invoices:write" },
      config.jwtSecret,
      { algorithm: "HS384", expiresIn: "30m", issuer: "acme-billing" },
    );

    const res = await request(app)
      .post("/invoices")
      .set("Authorization", `Bearer ${forged}`)
      .send({ amount: 100 });

    expect(res.status).toBe(401);
  });
});
