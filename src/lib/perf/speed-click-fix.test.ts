import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";

const rootDir = path.resolve(__dirname, "../../..");

function readRepo(relPath: string): string {
  return fs.readFileSync(path.join(rootDir, relPath), "utf8");
}

describe("Website Speed & Click Response Fix", () => {
  it("does not trigger AdSense/Meta Pixel or Adsterra script injection on pointerdown/touchstart taps", () => {
    const layout = readRepo("src/app/layout.tsx");
    expect(layout).not.toMatch(/pointerdown|touchstart|keydown/);
    expect(layout).toContain("inject3p");
    expect(layout).toContain("load3p");
    expect(layout).toContain("requestIdleCallback");
    expect(layout).toContain("<NavigationProgress />");

    const adsterra = readRepo("src/components/AdsterraSlot.tsx");
    expect(adsterra).not.toMatch(/pointerdown|touchstart|keydown/);
    expect(adsterra).toContain("deferTrigger");
  });

  it("keeps prefetch={false} off initial page load while warming single targets on hover/touch and making full cards tappable", () => {
    const home = readRepo("src/app/page.tsx");
    expect(home).toContain("href={calc.href}");
    expect(home).toContain("touch-manipulation");
    expect(home).not.toContain("after:inset-0");

    const navProgress = readRepo("src/components/NavigationProgress.tsx");
    expect(navProgress).toContain("usePathname");
    expect(navProgress).toContain("router.prefetch");
    expect(navProgress).toContain("fixed top-0 left-0 right-0");
  });
});
