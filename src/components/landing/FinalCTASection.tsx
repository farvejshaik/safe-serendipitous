import { Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { ArrowRight, Heart, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/motion/Reveal";

type FinalCTAProps = {
  title?: string;
  description?: string;
  cta?: string;
};

export function FinalCTASection({
  title = "Ready to meet your next favourite person?",
  description = "Come discover a new way to connect, converse, and build meaningful social experiences.",
  cta = "Get Started with RaaVe",
}: FinalCTAProps) {
  return (
    <section className="py-20 sm:py-28">
      <div className="container-page">
        <Reveal className="relative overflow-hidden rounded-[36px] bg-gradient-primary px-6 py-16 text-center shadow-float sm:px-12 sm:py-20">
          <div aria-hidden className="bg-dots absolute inset-0 opacity-20 invert" />
          <motion.div
            aria-hidden
            animate={{ y: [0, -10, 0] }}
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
            className="absolute left-[6%] top-[18%] hidden rounded-2xl rounded-bl-md bg-on-dark/15 p-3 backdrop-blur-sm sm:block"
          >
            <MessageCircle className="size-6 text-on-dark" />
          </motion.div>
          <motion.div
            aria-hidden
            animate={{ y: [0, 10, 0] }}
            transition={{ duration: 7, repeat: Infinity, ease: "easeInOut", delay: 1 }}
            className="absolute bottom-[16%] right-[7%] hidden rounded-2xl rounded-br-md bg-on-dark/15 p-3 backdrop-blur-sm sm:block"
          >
            <Heart className="size-6 fill-on-dark text-on-dark" />
          </motion.div>
          <motion.div
            aria-hidden
            animate={{ y: [0, -6, 0] }}
            transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
            className="absolute right-[16%] top-[14%] hidden h-8 w-20 rounded-full rounded-bl-sm bg-on-dark/15 md:block"
          />

          <h2 className="relative mx-auto max-w-3xl text-balance text-3xl font-extrabold leading-tight text-on-dark sm:text-5xl">
            {title}
          </h2>
          <p className="relative mx-auto mt-5 max-w-xl text-pretty text-base text-on-dark/85 sm:text-lg">
            {description}
          </p>
          <div className="relative mt-9 flex justify-center">
            <Button asChild variant="light" size="xl">
              <Link to="/get-started">
                {cta} <ArrowRight />
              </Link>
            </Button>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
