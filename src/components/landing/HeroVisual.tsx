import { motion } from "framer-motion";
import { Heart, MapPin, MessageCircle, Mic, PhoneOff, Sparkles } from "lucide-react";
import { AVATARS } from "./avatars";
import { Waveform } from "./Waveform";

const float = (delay = 0, distance = 10) => ({
  animate: { y: [0, -distance, 0] },
  transition: { duration: 6, repeat: Infinity, ease: "easeInOut" as const, delay },
});

/** Product-style composition of the RaaVe experience (illustrative preview). */
export function HeroVisual() {
  return (
    <div className="relative mx-auto aspect-[1/1.02] w-full max-w-[540px]">
      {/* glows */}
      <div aria-hidden className="glow-purple absolute left-[8%] top-[10%] size-[70%]" />
      <div aria-hidden className="glow-pink absolute bottom-[4%] right-[2%] size-[60%]" />
      <div aria-hidden className="glow-orange absolute right-[18%] top-[2%] size-[30%]" />

      {/* back card */}
      <motion.div
        initial={{ opacity: 0, rotate: 0, x: 0 }}
        animate={{ opacity: 1, rotate: 8, x: 0 }}
        transition={{ duration: 0.9, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="absolute right-[6%] top-[12%] w-[46%] overflow-hidden rounded-[28px] border border-border bg-card shadow-card"
      >
        <img
          src={AVATARS.marcus.src}
          alt=""
          width={320}
          height={320}
          className="aspect-[4/4.4] w-full object-cover"
        />
        <div className="p-4">
          <p className="font-bold text-foreground">{AVATARS.marcus.name}, 26</p>
          <p className="text-xs text-muted-foreground">Football · Street food</p>
        </div>
      </motion.div>

      {/* main profile card */}
      <motion.div
        initial={{ opacity: 0, y: 40, rotate: 0 }}
        animate={{ opacity: 1, y: 0, rotate: -4 }}
        transition={{ duration: 0.9, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
        className="absolute left-[10%] top-[8%] w-[54%]"
      >
        <motion.div
          {...float(0, 8)}
          className="overflow-hidden rounded-[30px] border border-border bg-card shadow-float"
        >
          <div className="relative">
            <img
              src={AVATARS.aanya.src}
              alt="Illustrated RaaVe profile preview"
              width={320}
              height={320}
              className="aspect-[4/4.3] w-full object-cover"
            />
            <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-background/90 px-2.5 py-1 text-[0.7rem] font-bold text-brand-deep backdrop-blur">
              <span className="size-1.5 rounded-full bg-brand-pink" /> Open to chat
            </span>
          </div>
          <div className="p-4 sm:p-5">
            <div className="flex items-center justify-between">
              <p className="text-lg font-extrabold text-foreground">{AVATARS.aanya.name}, 24</p>
              <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                <MapPin className="size-3.5" /> 3 km
              </span>
            </div>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {["Indie music", "Travel", "Books"].map((t) => (
                <span
                  key={t}
                  className="rounded-full bg-secondary px-2.5 py-1 text-[0.7rem] font-semibold text-brand-deep"
                >
                  {t}
                </span>
              ))}
            </div>
            <div className="mt-4 flex items-center gap-2">
              <span className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-full bg-gradient-primary text-sm font-bold text-primary-foreground">
                <MessageCircle className="size-4" /> Say hello
              </span>
              <span className="inline-flex size-10 items-center justify-center rounded-full border border-border text-brand-pink">
                <Heart className="size-4 fill-current" />
              </span>
            </div>
          </div>
        </motion.div>
      </motion.div>

      {/* chat bubble */}
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.6, delay: 0.8 }}
        className="absolute right-[0%] top-[52%] w-[48%] sm:right-[-2%]"
      >
        <motion.div {...float(1.2, 10)} className="space-y-2">
          <div className="ml-auto w-fit max-w-full rounded-2xl rounded-br-md bg-gradient-secondary px-4 py-2.5 text-sm font-medium text-primary-foreground shadow-glow">
            You like indie music too?
          </div>
          <div className="flex items-end gap-2">
            <img
              src={AVATARS.aanya.src}
              alt=""
              width={28}
              height={28}
              className="size-7 rounded-full object-cover"
            />
            <div className="rounded-2xl rounded-bl-md border border-border bg-card px-4 py-2.5 text-sm text-foreground shadow-soft">
              Always! Favourite band?
            </div>
          </div>
        </motion.div>
      </motion.div>

      {/* voice call pill */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 1 }}
        className="absolute bottom-[3%] left-[2%] w-[62%]"
      >
        <motion.div
          {...float(0.6, 7)}
          className="flex items-center gap-3 rounded-full border border-on-dark/10 bg-surface-dark p-2 pr-3 shadow-float"
        >
          <span className="relative">
            <span className="animate-pulse-ring absolute inset-0 rounded-full bg-brand-magenta" />
            <img
              src={AVATARS.yuna.src}
              alt=""
              width={44}
              height={44}
              className="relative size-11 rounded-full border-2 border-brand-magenta object-cover"
            />
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-bold text-on-dark">Voice chat · {AVATARS.yuna.name}</p>
            <Waveform bars={14} className="h-5" />
          </div>
          <span className="inline-flex size-9 items-center justify-center rounded-full bg-on-dark/10 text-on-dark">
            <Mic className="size-4" />
          </span>
          <span className="inline-flex size-9 items-center justify-center rounded-full bg-brand-coral text-primary-foreground">
            <PhoneOff className="size-4" />
          </span>
        </motion.div>
      </motion.div>

      {/* new connection badge */}
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.6, delay: 1.15 }}
        className="absolute right-[4%] top-[2%]"
      >
        <motion.div
          {...float(2, 6)}
          className="flex items-center gap-2 rounded-full border border-border bg-card py-1.5 pl-1.5 pr-3.5 shadow-card"
        >
          <span className="flex -space-x-2">
            <img src={AVATARS.diego.src} alt="" width={28} height={28} className="size-7 rounded-full border-2 border-card object-cover" />
            <img src={AVATARS.yuna.src} alt="" width={28} height={28} className="size-7 rounded-full border-2 border-card object-cover" />
          </span>
          <span className="text-xs font-bold text-foreground">New connection</span>
          <Heart className="size-3.5 fill-brand-pink text-brand-pink" />
        </motion.div>
      </motion.div>

      {/* sparks */}
      <Sparkles aria-hidden className="absolute left-[2%] top-[44%] size-6 text-brand-orange" />
      <Sparkles aria-hidden className="absolute bottom-[20%] right-[6%] size-5 text-brand-yellow" />
    </div>
  );
}
