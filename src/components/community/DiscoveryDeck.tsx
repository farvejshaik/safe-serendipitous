import { useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useSuspenseQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useTransform,
  useReducedMotion,
} from "framer-motion";
import {
  Compass,
  Heart,
  X,
  MapPin,
  SlidersHorizontal,
  RefreshCw,
  Loader2,
  Sparkles,
  ShieldBan,
  UserRound,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { HeartBurst } from "./HeartBurst";
import { MatchCelebration } from "./MatchCelebration";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { feedQuery, profileQuery } from "@/lib/community/queries";
import { saveLocation, swipe, blockUser } from "@/lib/community/community.functions";
import { INTERESTS, type PersonCard } from "@/lib/community/rules";
import { cn } from "@/lib/utils";

export function DiscoveryDeck() {
  const { data: feed, isFetching, refetch } = useSuspenseQuery(feedQuery);
  const { data: me } = useSuspenseQuery(profileQuery);
  const queryClient = useQueryClient();
  const submit = useServerFn(swipe);
  const locate = useServerFn(saveLocation);
  const block = useServerFn(blockUser);
  const [removed, setRemoved] = useState<string[]>([]);
  const [direction, setDirection] = useState(1);
  const [busy, setBusy] = useState(false);
  const [locating, setLocating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [match, setMatch] = useState<PersonCard | null>(null);
  const [blockOpen, setBlockOpen] = useState(false);
  const [feedback, setFeedback] = useState<"like" | "pass" | null>(null);
  const reduced = useReducedMotion();
  const guard = useRef(false);
  const person = feed.profiles.find((p) => !removed.includes(p.id));

  async function act(action: "like" | "pass") {
    if (!person || guard.current) return;
    guard.current = true;
    setBusy(true);
    setError(null);
    try {
      const result = await submit({ data: { target: person.id, action } });
      setDirection(action === "like" ? 1 : -1);
      setFeedback(action);
      setRemoved((ids) => [...ids, person.id]);
      // Keep the submission guard through the exit so the next card cannot be skipped accidentally.
      await new Promise((resolve) =>
        setTimeout(resolve, reduced ? 100 : action === "like" ? 620 : 360),
      );
      setFeedback(null);
      if (result.matched) {
        setMatch(person);
        void queryClient.invalidateQueries({ queryKey: ["raave", "matches"] });
      }
    } catch {
      setError("We couldn’t save that choice. Try again, or refresh for updated profiles.");
    } finally {
      guard.current = false;
      setBusy(false);
    }
  }
  async function confirmBlock() {
    if (!person || guard.current) return;
    guard.current = true;
    setBusy(true);
    setError(null);
    try {
      await block({ data: { target: person.id } });
      setRemoved((ids) => [...ids, person.id]);
      await queryClient.invalidateQueries({ queryKey: ["raave", "matches"] });
    } catch {
      setError("We couldn’t block this member. Please try again.");
    } finally {
      guard.current = false;
      setBusy(false);
      setBlockOpen(false);
    }
  }
  function location() {
    if (locating) return;
    if (!navigator.geolocation) {
      setError("Location isn’t supported in this browser.");
      return;
    }
    setLocating(true);
    setError(null);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          await locate({
            data: { latitude: pos.coords.latitude, longitude: pos.coords.longitude },
          });
          await queryClient.invalidateQueries({ queryKey: ["raave"] });
        } catch {
          setError("We couldn’t save your location. Please try again.");
        } finally {
          setLocating(false);
        }
      },
      () => {
        setError("Location wasn’t shared. Allow location in your browser, then try again.");
        setLocating(false);
      },
      { timeout: 15000, maximumAge: 60000, enableHighAccuracy: false },
    );
  }

  return (
    <>
      <div className="mx-auto mb-6 flex max-w-md items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold">Discover</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {feed.needsLocation
              ? "Find your people nearby."
              : `People who share your vibe · within ${feed.radius} km`}
          </p>
        </div>
        <Button
          asChild
          variant="outline"
          size="icon"
          title="Discovery preferences"
          aria-label="Discovery preferences"
        >
          <Link to="/profile">
            <SlidersHorizontal />
          </Link>
        </Button>
      </div>
      {error && (
        <p role="alert" className="mx-auto mb-5 max-w-md text-sm font-medium text-destructive">
          {error}
        </p>
      )}
      {feed.needsLocation || feed.paused || (!person && !feedback) ? (
        <div className="mx-auto flex min-h-[460px] max-w-md flex-col items-center justify-center text-center">
          <span className="flex size-24 items-center justify-center rounded-full border border-primary/20 bg-secondary text-brand-purple">
            {feed.needsLocation ? <MapPin className="size-10" /> : <Compass className="size-10" />}
          </span>
          <h2 className="mt-7 text-2xl font-bold">
            {feed.needsLocation
              ? "A little closer to your people"
              : feed.paused
                ? "Discovery is paused"
                : "You’re all caught up"}
          </h2>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted-foreground">
            {feed.needsLocation
              ? "Share your location to find people nearby. Other members only see your approximate distance, never your exact location."
              : feed.paused
                ? "Turn discovery back on in your profile when you’re ready to meet people."
                : "No new profiles match your preferences within 250 km right now. Check back soon or update who you’d like to meet."}
          </p>
          {feed.needsLocation ? (
            <Button
              variant="hero"
              size="lg"
              onClick={location}
              className="mt-7"
              disabled={locating}
            >
              {locating ? <Loader2 className="animate-spin" /> : <MapPin />}
              {locating ? "Finding you…" : "Share my location"}
            </Button>
          ) : (
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Button asChild variant="hero">
                <Link to="/profile">
                  <SlidersHorizontal /> Edit preferences
                </Link>
              </Button>
              {!feed.paused && (
                <Button variant="outline" disabled={isFetching} onClick={() => void refetch()}>
                  <RefreshCw className={isFetching ? "animate-spin" : ""} />
                  Refresh
                </Button>
              )}
            </div>
          )}
        </div>
      ) : null}
      <div
        className={cn(
          "mx-auto max-w-md",
          (feed.needsLocation || feed.paused || (!person && !feedback)) && "hidden",
        )}
      >
        <div className={cn("relative isolate", !person && feedback && "min-h-[460px]")}>
          <AnimatePresence mode="wait" custom={direction} initial={false}>
            {person && !feed.needsLocation && !feed.paused && (
              <SwipeCard key={person.id} person={person} busy={busy} onSwipe={act} />
            )}
          </AnimatePresence>
          <AnimatePresence>
            {feedback && (
              <motion.div
                key={feedback}
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 z-10 aspect-[4/3]"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: reduced ? 0.08 : 0.15 }}
              >
                {feedback === "like" ? (
                  <HeartBurst />
                ) : (
                  <motion.span
                    className="absolute inset-0 flex items-center justify-center text-muted-foreground"
                    initial={{ opacity: 0, x: 0, scale: 0.9 }}
                    animate={{
                      opacity: [0, 0.65, 0],
                      x: reduced ? 0 : -35,
                      scale: reduced ? 1 : 0.85,
                    }}
                    transition={{ duration: reduced ? 0.1 : 0.3 }}
                  >
                    <X className="size-14" strokeWidth={1.5} />
                  </motion.span>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        <div className="mt-5 flex items-center justify-center gap-7">
          <Button
            size="icon"
            variant="outline"
            className="size-16 border-border bg-background text-muted-foreground shadow-soft [&_svg]:size-7"
            aria-label="Pass"
            title="Pass"
            disabled={busy}
            onClick={() => void act("pass")}
          >
            <X />
          </Button>
          <Button
            size="icon"
            variant="hero"
            className="size-20 [&_svg]:size-8"
            aria-label="Like"
            title="Like"
            disabled={busy}
            onClick={() => void act("like")}
          >
            {busy && !feedback ? (
              <Loader2 className="animate-spin" />
            ) : (
              <motion.span
                animate={
                  feedback === "like" && !reduced ? { scale: [1, 1.35, 0.85, 1] } : { scale: 1 }
                }
                transition={{ duration: 0.45 }}
              >
                <Heart className={feedback === "like" ? "fill-current" : ""} />
              </motion.span>
            )}
          </Button>
        </div>
        <div className="mt-5 flex justify-center">
          <Button
            variant="ghost"
            className="text-xs text-muted-foreground"
            disabled={busy}
            onClick={() => setBlockOpen(true)}
          >
            <ShieldBan /> Block this member
          </Button>
        </div>
      </div>
      {!feed.needsLocation && (
        <div className="mt-5 flex justify-center">
          <Button
            variant="ghost"
            onClick={location}
            disabled={locating}
            className="text-xs text-muted-foreground"
          >
            <MapPin />
            {locating ? "Updating…" : "Update my location"}
          </Button>
        </div>
      )}

      <MatchCelebration match={match} myPhoto={me.photoUrl} onClose={() => setMatch(null)} />
      <AlertDialog open={blockOpen} onOpenChange={setBlockOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Block {person?.name}?</AlertDialogTitle>
            <AlertDialogDescription>
              You won’t see each other in discovery, and any matched conversation will become
              unavailable.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => void confirmBlock()}>Block member</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

function SwipeCard({
  person,
  busy,
  onSwipe,
}: {
  person: PersonCard;
  busy: boolean;
  onSwipe: (action: "like" | "pass") => Promise<void>;
}) {
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-250, 250], [-14, 14]);
  const likeOpacity = useTransform(x, [15, 100], [0, 1]);
  const passOpacity = useTransform(x, [-100, -15], [1, 0]);
  const reduced = useReducedMotion();
  return (
    <motion.article
      aria-label={`${person.name}'s profile`}
      drag={busy ? false : "x"}
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.8}
      dragSnapToOrigin
      onDragEnd={(_, info) => {
        if (Math.abs(info.offset.x) > 100) void onSwipe(info.offset.x > 0 ? "like" : "pass");
      }}
      style={{ x, rotate: reduced ? 0 : rotate, touchAction: "pan-y" }}
      initial={{ opacity: 0, scale: reduced ? 1 : 0.97, y: reduced ? 0 : 12 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      variants={{
        leave: (direction: number) => ({
          x: reduced ? 0 : direction * 450,
          opacity: 0,
          rotate: reduced ? 0 : direction > 0 ? 12 : -7,
          scale: reduced || direction > 0 ? 1 : 0.94,
          transition: { duration: reduced ? 0.1 : direction > 0 ? 0.5 : 0.28, ease: "easeIn" },
        }),
      }}
      exit="leave"
      transition={{ duration: reduced ? 0.1 : 0.22, ease: "easeOut" }}
      className="overflow-hidden rounded-lg border border-border bg-card shadow-card"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-secondary">
        {person.photoUrl ? (
          <img
            src={person.photoUrl}
            alt={person.name}
            draggable={false}
            className="size-full object-cover"
          />
        ) : (
          <UserRound className="mx-auto mt-20 size-16 text-brand-purple" />
        )}
        <motion.span
          style={{ opacity: likeOpacity }}
          className="absolute left-5 top-6 -rotate-12 rounded-lg border-4 border-primary bg-background/90 px-4 py-2 text-2xl font-extrabold text-primary"
        >
          <Heart className="size-9 fill-current" />
        </motion.span>
        <motion.span
          style={{ opacity: passOpacity }}
          className="absolute right-5 top-6 rotate-12 rounded-lg border-2 border-border bg-background/90 px-4 py-2 text-muted-foreground"
        >
          <X className="size-8" strokeWidth={1.5} />
        </motion.span>
        <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-background/95 px-3 py-1.5 text-xs font-bold text-brand-purple shadow-soft">
          <Sparkles className="size-3.5" />
          {person.sharedInterests.length}{" "}
          {person.sharedInterests.length === 1 ? "interest" : "interests"} in common
        </span>
      </div>
      <div className="p-5">
        <h2 className="break-words text-2xl font-extrabold">
          {person.name}, <span className="font-medium">{person.age}</span>
        </h2>
        <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
          <MapPin className="size-3.5" />
          {person.city} · about {person.distance} km away
        </p>
        <p className="mt-4 break-words text-sm leading-relaxed text-muted-foreground">
          {person.bio}
        </p>
        <div className="mt-4 flex flex-wrap gap-1.5">
          {person.interests.map((id) => (
            <span
              key={id}
              className={cn(
                "inline-flex items-center gap-1 rounded-full border border-border px-2.5 py-1 text-xs font-medium",
                person.sharedInterests.includes(id)
                  ? "border-primary/20 bg-secondary text-brand-purple"
                  : "text-muted-foreground",
              )}
            >
              {person.sharedInterests.includes(id) && <Sparkles className="size-3" />}
              {INTERESTS.find((i) => i.id === id)?.label ?? id}
            </span>
          ))}
        </div>
      </div>
    </motion.article>
  );
}
