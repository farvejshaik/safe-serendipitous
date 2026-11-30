import { queryOptions } from "@tanstack/react-query";
import { getFeed, getMatches, getProfile } from "./community.functions";
import { withNetworkRetry } from "@/lib/auth/retry";

export const profileQuery = queryOptions({
  queryKey: ["raave", "profile"],
  queryFn: () => withNetworkRetry(() => getProfile()),
});
export const feedQuery = queryOptions({
  queryKey: ["raave", "feed"],
  queryFn: () => withNetworkRetry(() => getFeed()),
  staleTime: 0,
});
export const matchesQuery = queryOptions({
  queryKey: ["raave", "matches"],
  queryFn: () => withNetworkRetry(() => getMatches()),
  staleTime: 0,
});

export function memberHead(title: string, description: string) {
  return {
    meta: [
      { title: `${title} | RaaVe` },
      { name: "description", content: description },
      { property: "og:title", content: `${title} | RaaVe` },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
  };
}
