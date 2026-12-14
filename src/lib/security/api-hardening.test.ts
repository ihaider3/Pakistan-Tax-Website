import { describe, it, expect, afterEach } from "vitest";
import { NextRequest } from "next/server";
import { validateOrigin } from "./apiSecurity";
import { generateSessionToken, verifySessionToken } from "@/lib/feedback/adminAuth";
import { POST as feedbackPost } from "@/app/api/feedback/route";
import { POST as loginPost } from "@/app/api/feedback/admin/login/route";
import { GET as listGet } from "@/app/api/feedback/admin/list/route";

describe("Security Hardening — API Validation, Auth Secret & Origin Checks", () => {
  const originalPassword = process.env.ADMIN_PASSWORD;
  const originalEnv = process.env.NODE_ENV;

  afterEach(() => {
    if (originalPassword === undefined) {
      delete process.env.ADMIN_PASSWORD;
    } else {
      process.env.ADMIN_PASSWORD = originalPassword;
    }
    (process.env as Record<string, string | undefined>).NODE_ENV = originalEnv;
  });

  it("rejects arbitrary untrusted *.vercel.app origins while allowing project domains", () => {
    const allowedReq = new NextRequest("https://calculationhubs.com/api/feedback", {
      headers: {
        host: "calculationhubs.com",
        origin: "https://calculationhub-6m8s82he4-haider-a2c5.vercel.app",
      },
    });
    expect(validateOrigin(allowedReq).allowed).toBe(true);

    const attackerReq = new NextRequest("https://calculationhubs.com/api/feedback", {
      headers: {
        host: "calculationhubs.com",
        origin: "https://evil-phish-app.vercel.app",
      },
    });
    expect(validateOrigin(attackerReq).allowed).toBe(false);
  });

  it("does not allow static hardcoded secret fallback in production", () => {
    delete process.env.ADMIN_PASSWORD;
    (process.env as Record<string, string | undefined>).NODE_ENV = "production";

    expect(() => generateSessionToken()).toThrow();
    expect(verifySessionToken("9999999999999.0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef")).toBe(false);
  });

  it("returns 400 cleanly on malformed JSON or non-string feedback inputs", async () => {
    const badJsonReq = new NextRequest("http://localhost:3000/api/feedback", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{bad-json",
    });
    expect((await feedbackPost(badJsonReq)).status).toBe(400);

    const nonStringReq = new NextRequest("http://localhost:3000/api/feedback", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: 12345, name: { nested: true } }),
    });
    expect((await feedbackPost(nonStringReq)).status).toBe(400);

    const badLoginJson = new NextRequest("http://localhost:3000/api/feedback/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{not-json",
    });
    expect((await loginPost(badLoginJson)).status).toBe(400);
  });

  it("handles non-numeric pagination safely in admin list", async () => {
    process.env.ADMIN_PASSWORD = "StrongTestPassword123!";
    const token = generateSessionToken();
    const req = new NextRequest(
      "http://localhost:3000/api/feedback/admin/list?page=abc&limit=xyz",
      {
        headers: { cookie: `pfc_admin_session=${token}` },
      }
    );
    const res = await listGet(req);
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.page).toBe(1);
    expect(data.limit).toBe(20);
  });
});
