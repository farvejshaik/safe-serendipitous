import { motion, useReducedMotion } from "framer-motion";
import { Heart } from "lucide-react";

/** A bounded, one-shot burst; matches get a wider, richer celebration. */
export function HeartBurst({ special = false }: { special?: boolean }) {
  const reduced = useReducedMotion();
  const count = special ? 16 : 8;
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 flex items-center justify-center"
    >
      {!reduced &&
        Array.from({ length: count }, (_, index) => {
          const angle = (index / count) * Math.PI * 2;
          const radius = special ? 90 + (index % 3) * 30 : 55 + (index % 2) * 25;
          return (
            <motion.span
              key={index}
              className={`absolute ${index % 3 === 0 ? "text-brand-coral" : "text-brand-pink"}`}
              initial={{ x: 0, y: 0, opacity: 0, scale: 0.2 }}
              animate={{
                x: Math.cos(angle) * radius,
                y: Math.sin(angle) * radius - (special ? 25 : 0),
                opacity: [0, 1, 1, 0],
                scale: [0.2, 1.1, 0.7],
                rotate: index % 2 === 0 ? 25 : -25,
              }}
              transition={{
                duration: special ? 1.3 : 0.6,
                delay: special ? 0.2 + (index % 4) * 0.06 : 0,
              }}
            >
              <Heart className={special ? "size-5 fill-current" : "size-3 fill-current"} />
            </motion.span>
          );
        })}
      <motion.span
        className="relative text-brand-pink"
        initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.3, rotate: -12 }}
        animate={
          reduced
            ? { opacity: 1 }
            : { opacity: 1, scale: [0.3, 1.35, 0.9, 1.1, 1], rotate: [-12, 8, 0] }
        }
        transition={{ duration: reduced ? 0.1 : special ? 0.8 : 0.5 }}
      >
        <Heart
          className={special ? "size-12 fill-current" : "size-20 fill-current drop-shadow-sm"}
        />
      </motion.span>
    </div>
  );
}
