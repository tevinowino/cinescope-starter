import { describe, expect, it } from "vitest";
import { canOnlyInstallManually, detectInstallPlatform, installSteps } from "./installPlatform";

const IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1";
const MAC_SAFARI = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15";
const MAC_CHROME = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36";
const FIREFOX = "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:121.0) Gecko/20100101 Firefox/121.0";

describe("detectInstallPlatform", () => {
  it("recognises Safari on iPhone", () => {
    expect(detectInstallPlatform({ userAgent: IPHONE, maxTouchPoints: 5 })).toBe("ios");
  });

  it("recognises an iPad that reports itself as a Mac by its touch points", () => {
    expect(detectInstallPlatform({ userAgent: MAC_SAFARI, maxTouchPoints: 5 })).toBe("ios");
  });

  it("recognises Safari on a Mac, but not Chrome on a Mac", () => {
    expect(detectInstallPlatform({ userAgent: MAC_SAFARI, maxTouchPoints: 0 })).toBe("safari-mac");
    expect(detectInstallPlatform({ userAgent: MAC_CHROME, maxTouchPoints: 0 })).toBe("other");
  });

  it("recognises Firefox", () => {
    expect(detectInstallPlatform({ userAgent: FIREFOX })).toBe("firefox");
  });
});

describe("install steps", () => {
  it("tells iPhone visitors to use Add to Home Screen", () => {
    expect(installSteps("ios").join(" ")).toContain("Add to Home Screen");
  });

  it("falls back to generic steps for an unknown platform", () => {
    expect(installSteps("something-new")).toEqual(installSteps("other"));
  });

  it("flags Safari as manual-install only", () => {
    expect(canOnlyInstallManually("ios")).toBe(true);
    expect(canOnlyInstallManually("safari-mac")).toBe(true);
    expect(canOnlyInstallManually("other")).toBe(false);
  });
});
