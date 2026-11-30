import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

type ClientHandler = (args: {
  next: (options: { headers: Record<string, string> }) => Promise<unknown>;
}) => Promise<unknown>;
const mocks = vi.hoisted(() => ({
  getToken: vi.fn(),
  handler: null as ClientHandler | null,
}));

vi.mock("@clerk/tanstack-react-start", () => ({ getToken: mocks.getToken }));
vi.mock("@tanstack/react-start", () => ({
  createMiddleware: () => ({
    client: (handler: ClientHandler) => {
      mocks.handler = handler;
      return {};
    },
  }),
}));
import "./session-middleware";

describe("Clerk session transport", () => {
  beforeEach(() => {
    mocks.getToken.mockReset();
  });
  afterEach(() => vi.unstubAllGlobals());

  async function request(next: ClientHandler extends (args: infer A) => unknown ? A : never) {
    if (!mocks.handler) throw new Error("Session middleware was not registered");
    return mocks.handler(next);
  }

  it("attaches the Clerk token so cookie-blocked requests stay signed in", async () => {
    mocks.getToken.mockResolvedValue("test-session-token");
    const next = vi.fn().mockResolvedValue("profile");
    await expect(request({ next })).resolves.toBe("profile");
    expect(next).toHaveBeenCalledWith({
      headers: { Authorization: "Bearer test-session-token" },
    });
  });

  it("does not invent credentials for a signed-out visitor", async () => {
    mocks.getToken.mockResolvedValue(null);
    const next = vi.fn().mockResolvedValue("signed-out");
    await request({ next });
    expect(next).toHaveBeenCalledWith({ headers: {} });
  });

  it("does not send a signed-out request while session retrieval fails", async () => {
    const error = new Error("Session unavailable");
    mocks.getToken.mockRejectedValue(error);
    const next = vi.fn();
    await expect(request({ next })).rejects.toBe(error);
    expect(next).not.toHaveBeenCalled();
  });

  it("uses request authentication during SSR without reading a browser token", async () => {
    vi.stubGlobal("window", undefined);
    const next = vi.fn().mockResolvedValue("server profile");
    await expect(request({ next })).resolves.toBe("server profile");
    expect(mocks.getToken).not.toHaveBeenCalled();
    expect(next).toHaveBeenCalledWith({ headers: {} });
  });
});
