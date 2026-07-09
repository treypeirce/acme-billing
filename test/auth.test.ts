import { describe, it, expect } from "vitest";
import request from "supertest";
import jwt from "jsonwebtoken";
import { createApp } from "../src/app.js";
import { config } from "../src/config.js";

const app = createApp();

describe("requireAuth algorithm restriction", () => {
  it("rejects tokens signed with a different HMAC algorithm (CVE-2022-23539)", async () => {
    const forgedToken = jwt.sign(
      { sub: "cus_attacker", scope: "invoices:write" },
      config.jwtSecret,
      { algorithm: "HS384", expiresIn: "30m", issuer: "acme-billing" }
    );

    const res = await request(app)
      .post("/invoices")
      .set("Authorization", `Bearer ${forgedToken}`)
      .send({ amount: 100 });

    expect(res.status).toBe(401);
    expect(res.body.error).toBe("invalid_token");
  });
});
