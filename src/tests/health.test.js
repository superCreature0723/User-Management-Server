const request = require("supertest");
const app = require("../../app");
const mongoose = require("mongoose");

describe("Health endpoint", () => {
  it("GET /health should return ok", async () => {
    const res = await request(app).get("/health");
    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe("ok");
  });
});

afterAll(async () => {
  await mongoose.connection.close();
});
