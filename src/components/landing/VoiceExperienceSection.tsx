import { Mic, PhoneOff, Video, Volume2 } from "lucide-react";
import { motion } from "framer-motion";
import { AVATARS } from "./avatars";
import { SectionHeading } from "./SectionHeading";
import { Waveform } from "./Waveform";

export function VoiceExperienceSection() {
  return (
    <section className="relative overflow-hidden bg-surface-dark py-24 sm:py-32">
      <div aria-hidden className="glow-purple absolute -left-32 top-0 size-[520px] opacity-80" />
      <div aria-hidden className="glow-pink absolute -right-24 bottom-0 size-[480px] opacity-70" />
      <div className="container-page relative grid items-center gap-16 lg:grid-cols-2">
        <div>
          <SectionHeading
            align="left"
            tone="dark"
            eyebrow="Voice-first experience"
            title={
              <>
                Some connections are <span className="text-gradient">better heard.</span>
              </>
            }
            description="Go beyond text. Enjoy the warmth of real-time conversations and make social interactions feel more personal."
          />
          <ul className="mt-10 grid gap-4 sm:grid-cols-2">
            {[
              { icon: Volume2, t: "Voice conversations", d: "Hear the person behind the profile." },
              { icon: Video, t: "Video moments", d: "Face-to-face when you're ready." },
            ].map(({ icon: Icon, t, d }) => (
              <li key={t} className="rounded-2xl border border-on-dark/10 bg-on-dark/5 p-5">
                <Icon className="size-5 text-brand-yellow" />
                <p className="mt-3 font-bold text-on-dark">{t}</p>
                <p className="mt-1 text-sm text-on-dark-muted">{d}</p>
              </li>
            ))}
          </ul>
          <p className="mt-6 text-xs text-on-dark-muted">
            Product experience preview — calling features are in development.
          </p>
        </div>

        {/* call mockup */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="relative mx-auto w-full max-w-sm"
        >
          <div className="relative overflow-hidden rounded-[40px] border border-on-dark/15 bg-gradient-cool p-7 shadow-float">
            <div aria-hidden className="glow-pink absolute -bottom-20 -right-10 size-72" />
            <div className="relative flex items-center justify-between text-xs font-semibold text-on-dark-muted">
              <span>Voice chat</span>
              <span className="rounded-full bg-on-dark/15 px-2.5 py-1 text-on-dark">04:12</span>
            </div>
            <div className="relative mt-10 flex flex-col items-center">
              <span className="relative">
                <span className="animate-pulse-ring absolute inset-0 rounded-full bg-brand-magenta" />
                <span className="animate-pulse-ring absolute inset-0 rounded-full bg-brand-orange [animation-delay:1.1s]" />
                <img
                  src={AVATARS.diego.src}
                  alt="Illustrated person on a voice call preview"
                  width={128}
                  height={128}
                  loading="lazy"
                  className="relative size-32 rounded-full border-4 border-on-dark/20 object-cover"
                />
              </span>
              <p className="mt-6 text-2xl font-extrabold text-on-dark">{AVATARS.diego.name}</p>
              <p className="text-sm text-on-dark-muted">Talking about weekend hikes</p>
              <Waveform bars={28} className="mt-8 h-12" barClassName="w-1 bg-gradient-warm" />
            </div>
            <div className="relative mt-10 flex items-center justify-center gap-4">
              <span className="inline-flex size-14 items-center justify-center rounded-full bg-on-dark/15 text-on-dark">
                <Mic className="size-6" />
              </span>
              <span className="inline-flex size-16 items-center justify-center rounded-full bg-brand-coral text-primary-foreground shadow-glow">
                <PhoneOff className="size-7" />
              </span>
              <span className="inline-flex size-14 items-center justify-center rounded-full bg-on-dark/15 text-on-dark">
                <Video className="size-6" />
              </span>
            </div>
          </div>

          <motion.div
            animate={{ y: [0, -8, 0] }}
            transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
            className="absolute -left-6 top-24 hidden rounded-2xl border border-border bg-card px-4 py-3 shadow-card sm:block"
          >
            <p className="text-xs font-bold text-foreground">"Your laugh is contagious"</p>
          </motion.div>
          <motion.div
            animate={{ y: [0, 8, 0] }}
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut", delay: 1 }}
            className="absolute -right-6 bottom-32 hidden items-center gap-2 rounded-2xl border border-border bg-card px-3 py-2 shadow-card sm:flex"
          >
            <img src={AVATARS.yuna.src} alt="" width={28} height={28} loading="lazy" className="size-7 rounded-full object-cover" />
            <p className="text-xs font-bold text-foreground">Yuna joined the chat</p>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
