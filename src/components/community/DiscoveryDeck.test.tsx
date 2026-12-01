import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DiscoveryDeck } from "./DiscoveryDeck";

const { submit, invalidate } = vi.hoisted(() => ({ submit: vi.fn(), invalidate: vi.fn() }));
vi.mock("@/lib/community/community.functions", () => ({
  swipe: submit,
  saveLocation: vi.fn(),
  blockUser: vi.fn(),
}));
vi.mock("@tanstack/react-start", () => ({ useServerFn: (fn: unknown) => fn }));
vi.mock("@/lib/community/queries", () => ({
  feedQuery: { kind: "feed" },
  profileQuery: { kind: "profile" },
}));
vi.mock("@tanstack/react-query", () => ({
  useQueryClient: () => ({ invalidateQueries: invalidate }),
  useSuspenseQuery: (query: { kind: string }) => ({
    data:
      query.kind === "feed"
        ? {
            profiles: [
              {
                id: "real-target",
                name: "Member",
                age: 30,
                city: "City",
                bio: "Bio",
                distance: 2,
                interests: [],
                sharedInterests: [],
                photoUrl: null,
              },
            ],
            needsLocation: false,
            paused: false,
            radius: 50,
          }
        : { photoUrl: null },
    refetch: vi.fn(),
    isFetching: false,
  }),
}));
vi.mock("@tanstack/react-router", () => ({
  Link: ({ children }: { children: React.ReactNode }) => <a>{children}</a>,
}));
vi.mock("framer-motion", async (importOriginal) => ({
  ...(await importOriginal<typeof import("framer-motion")>()),
  useReducedMotion: () => true,
}));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});
describe("Confirmed swipe feedback", () => {
  it("keeps the profile available after a failed Like and allows a retry", async () => {
    submit.mockRejectedValueOnce(new Error("Unavailable")).mockResolvedValue({ matched: false });
    render(<DiscoveryDeck />);
    fireEvent.click(screen.getByRole("button", { name: "Like" }));
    await screen.findByRole("alert");
    expect(screen.getByRole("article", { name: "Member's profile" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Like" }));
    await waitFor(() => expect(submit).toHaveBeenCalledTimes(2));
    await waitFor(() =>
      expect(screen.getByRole("heading", { name: "You’re all caught up" })).toBeInTheDocument(),
    );
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
  it("submits a Pass only once during repeated clicks and never celebrates a match", async () => {
    let finish: ((value: { matched: boolean }) => void) | undefined;
    submit.mockImplementation(
      () =>
        new Promise((resolve) => {
          finish = resolve;
        }),
    );
    render(<DiscoveryDeck />);
    const pass = screen.getByRole("button", { name: "Pass" });
    fireEvent.click(pass);
    fireEvent.click(pass);
    expect(submit).toHaveBeenCalledTimes(1);
    expect(submit).toHaveBeenCalledWith({ data: { target: "real-target", action: "pass" } });
    finish?.({ matched: false });
    await waitFor(() =>
      expect(screen.getByRole("heading", { name: "You’re all caught up" })).toBeInTheDocument(),
    );
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
  it("opens the special celebration only after a confirmed mutual Like", async () => {
    submit.mockResolvedValue({ matched: true });
    render(<DiscoveryDeck />);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Like" }));
    expect(await screen.findByRole("dialog")).toBeInTheDocument();
    expect(invalidate).toHaveBeenCalledWith({ queryKey: ["raave", "matches"] });
    fireEvent.click(screen.getByRole("button", { name: "Keep discovering" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });
});
