import { describe, expect, it, vi } from "vitest";
import { withNetworkRetry } from "./retry";

describe("withNetworkRetry", () => {
  it("retries a 'Failed to fetch' error and returns the later result", async () => {
    const fn = vi.fn().mockRejectedValueOnce(new TypeError("Failed to fetch")).mockResolvedValueOnce("ok");
    await expect(withNetworkRetry(fn, 3, 1)).resolves.toBe("ok");
    expect(fn).toHaveBeenCalledTimes(2);
  });
  it("does not retry real server errors", async () => {
    const fn = vi.fn().mockRejectedValue(new Error("Please sign in again."));
    await expect(withNetworkRetry(fn, 3, 1)).rejects.toThrow("Please sign in again.");
    expect(fn).toHaveBeenCalledTimes(1);
  });
});
