// @vitest-environment node
import { describe, it, expect, vi, afterEach } from "vitest";
import { __testing } from "./gemini";

const { withTimeout } = __testing;

describe("services/gemini withTimeout", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("resolves with the upstream value when it arrives before the timeout", async () => {
    const promise = Promise.resolve("ok");
    await expect(withTimeout(promise, 1_000, "test")).resolves.toBe("ok");
  });

  it("rejects with a timeout error when the upstream is slower than the limit", async () => {
    vi.useFakeTimers();
    const hanging = new Promise<string>(() => {});
    const result = withTimeout(hanging, 10_000, "gemini");
    vi.advanceTimersByTime(10_001);
    await expect(result).rejects.toThrow(/timed out after 10000ms/);
  });
});
