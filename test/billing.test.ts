import { describe, it, expect, beforeAll } from "vitest";
import request from "supertest";
import { createApp } from "../src/app.js";

const app = createApp();
let token: string;

beforeAll(async () => {
  const res = await request(app).post("/auth/token").send({ customerId: "cus_bill" });
  token = res.body.accessToken;
});

describe("billing", () => {
  it("health is ok", async () => {
    const res = await request(app).get("/health");
    expect(res.status).toBe(200);
  });

  it("rejects invoices without a token", async () => {
    const res = await request(app).post("/invoices").send({ amount: 100 });
    expect(res.status).toBe(401);
  });

  it("creates and fetches an invoice with a valid token", async () => {
    const created = await request(app)
      .post("/invoices")
      .set("Authorization", `Bearer ${token}`)
      .send({ amount: 5000 });
    expect(created.status).toBe(201);
    const fetched = await request(app)
      .get(`/invoices/${created.body.id}`)
      .set("Authorization", `Bearer ${token}`);
    expect(fetched.status).toBe(200);
    expect(fetched.body.amount).toBe(5000);
  });
});
