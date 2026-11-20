import { EyeOff, LifeBuoy, PhoneOff, ScanEye } from "lucide-react";
import { FeatureCard } from "./FeatureCard";

export const SAFETY_FEATURES = [
  {
    icon: PhoneOff,
    title: "Contact Information Protection",
    description: "Designed to help detect and prevent sharing personal contact details.",
    accent: "cool" as const,
  },
  {
    icon: EyeOff,
    title: "Privacy-Focused Experience",
    description: "Thoughtful privacy controls to help users manage their interactions.",
    accent: "secondary" as const,
  },
  {
    icon: ScanEye,
    title: "AI-Assisted Moderation",
    description: "AI-assisted tools designed to identify potentially unsafe interactions.",
    accent: "primary" as const,
  },
  {
    icon: LifeBuoy,
    title: "User Reporting and Support",
    description: "Tools for reporting inappropriate behaviour and requesting support.",
    accent: "warm" as const,
  },
];

export function SafetyGrid() {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
      {SAFETY_FEATURES.map((f, i) => (
        <FeatureCard key={f.title} {...f} index={i} badge="In development" />
      ))}
    </div>
  );
}
