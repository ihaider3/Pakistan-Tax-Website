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

  it("removes prefetch={false} from primary calculator cards, Most Searched pills, and header/mobile nav links", () => {
    const home = readRepo("src/app/page.tsx");
    expect(home).toContain("after:absolute after:inset-0");
    expect(home).toContain("touch-manipulation");

    // Most Searched pills and calculator card CTA Links should use default Next.js viewport prefetch
    const cardLinkBlock = home.slice(home.indexOf("THE 6 CALCULATOR CARDS"), home.indexOf("HOW IT WORKS"));
    expect(cardLinkBlock).not.toMatch(/href=\{calc\.href\}\s+prefetch=\{false\}/);

    const header = readRepo("src/components/Header.tsx");
    const headerNavBlock = header.slice(header.indexOf("{navLinks.map"), header.indexOf("{/* Mobile menu trigger"));
    expect(headerNavBlock).not.toContain("prefetch={false}");

    const drawer = readRepo("src/components/MobileNavDrawer.tsx");
    const drawerNavBlock = drawer.slice(drawer.indexOf("{navLinks.map"), drawer.indexOf("{/* Mobile Drawer Install"));
    expect(drawerNavBlock).not.toContain("prefetch={false}");
  });

  it("provides instant click/transition progress indicator component", () => {
    const navProgress = readRepo("src/components/NavigationProgress.tsx");
    expect(navProgress).toContain("usePathname");
    expect(navProgress).toContain("fixed top-0 left-0 right-0");
  });
});
