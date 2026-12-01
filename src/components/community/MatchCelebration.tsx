import { Link } from "@tanstack/react-router";
import { motion, useReducedMotion } from "framer-motion";
import { MessageCircle, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { HeartBurst } from "./HeartBurst";
import type { PersonCard } from "@/lib/community/rules";

export function MatchCelebration({
  match,
  myPhoto,
  onClose,
}: {
  match: PersonCard | null;
  myPhoto: string | null;
  onClose: () => void;
}) {
  const reduced = useReducedMotion();
  return (
    <Dialog
      open={Boolean(match)}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent className="max-w-sm overflow-hidden border-brand-pink/20 bg-surface-pink text-center shadow-glow">
        {match && (
          <>
            <div className="relative mb-2 mt-9 flex h-36 items-center justify-center gap-10">
              {[myPhoto, match.photoUrl].map((url, index) => (
                <motion.div
                  key={`${match.id}-${index}`}
                  initial={
                    reduced
                      ? { opacity: 0 }
                      : {
                          x: index === 0 ? -70 : 70,
                          opacity: 0,
                          scale: 0.6,
                          rotate: index === 0 ? -12 : 12,
                        }
                  }
                  animate={{ x: 0, opacity: 1, scale: 1, rotate: index === 0 ? -5 : 5 }}
                  transition={
                    reduced
                      ? { duration: 0.1 }
                      : { type: "spring", stiffness: 220, damping: 16, delay: 0.1 }
                  }
                  className="size-24 shrink-0 overflow-hidden rounded-full border-4 border-background bg-secondary shadow-card"
                >
                  {url ? (
                    <img
                      src={url}
                      alt={index === 0 ? "You" : match.name}
                      className="size-full object-cover"
                    />
                  ) : (
                    <UserRound className="m-auto mt-7 size-8 text-brand-purple" />
                  )}
                </motion.div>
              ))}
              <HeartBurst special />
            </div>
            <motion.div
              initial={{ opacity: 0, y: reduced ? 0 : 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: reduced ? 0 : 0.35 }}
            >
              <DialogTitle className="text-center text-3xl font-extrabold text-brand-magenta">
                It’s a Match!
              </DialogTitle>
              <DialogDescription className="mt-3 break-words text-center">
                You and {match.name} liked each other. A new connection starts here.
              </DialogDescription>
            </motion.div>
            <Button asChild variant="hero" className="mt-5 w-full">
              <Link to="/messages">
                <MessageCircle /> View messages
              </Link>
            </Button>
            <Button variant="ghost" onClick={onClose}>
              Keep discovering
            </Button>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
