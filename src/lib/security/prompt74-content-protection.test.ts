import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";

describe("Security Hardening — Right-Click / Copy Block Removed & Headers Active", () => {
  it("removes ContentProtection component, contextmenu/copy/shortcut blocking, and public user-select: none", () => {
    const contentProtectionPath = path.join(process.cwd(), "src/components/ContentProtection.tsx");
    expect(fs.existsSync(contentProtectionPath)).toBe(false);

    const layout = fs.readFileSync(path.join(process.cwd(), "src/app/layout.tsx"), "utf-8");
    expect(layout).not.toContain("ContentProtection");

    const globalsCss = fs.readFileSync(path.join(process.cwd(), "src/app/globals.css"), "utf-8");
    expect(globalsCss).not.toContain("user-select: none;");
    expect(globalsCss).not.toContain("-webkit-user-drag: none;");
    expect(globalsCss).not.toContain("-webkit-touch-callout: none;");

    const resultPanel = fs.readFileSync(
      path.join(process.cwd(), "src/components/ResultPanel.tsx"),
      "utf-8"
    );
    expect(resultPanel).toContain('execCommand("copy")');
  });

  it("enforces poweredByHeader: false, disabled source maps, and hardened security headers in next.config.ts", () => {
    const nextConfig = fs.readFileSync(path.join(process.cwd(), "next.config.ts"), "utf-8");
    expect(nextConfig).toContain("poweredByHeader: false");
    expect(nextConfig).toContain("productionBrowserSourceMaps: false");
    expect(nextConfig).toContain("Strict-Transport-Security");
    expect(nextConfig).toContain("max-age=63072000; includeSubDomains; preload");
    expect(nextConfig).toContain("X-Content-Type-Options");
    expect(nextConfig).toContain("Referrer-Policy");
    expect(nextConfig).toContain("X-Frame-Options");
    expect(nextConfig).toContain("camera=(), microphone=(), geolocation=(), payment=()");
    expect(nextConfig).toContain("Content-Security-Policy");
    expect(nextConfig).toContain("https://*.adtrafficquality.google");
  });
});
