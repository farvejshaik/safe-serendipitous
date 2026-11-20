import { Link } from "@tanstack/react-router";
import logo from "@/assets/raave-logo.png.asset.json";
import { cn } from "@/lib/utils";

type LogoProps = {
  className?: string;
  /** Render as plain image (no home link) */
  asImage?: boolean;
};

/** Official RaaVe logo — always shown at its original proportions. */
export function Logo({ className, asImage }: LogoProps) {
  const img = (
    <img
      src={logo.url}
      alt="RaaVe"
      width={560}
      height={416}
      className={cn("h-11 w-auto select-none", className)}
      draggable={false}
    />
  );
  if (asImage) return img;
  return (
    <Link to="/" aria-label="RaaVe home" className="inline-flex shrink-0 items-center">
      {img}
    </Link>
  );
}
