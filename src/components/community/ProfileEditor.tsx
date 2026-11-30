import { useRef, useState, useEffect, type ChangeEvent, type FormEvent } from "react";
import { useNavigate, useRouter } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Camera,
  Check,
  CheckCircle2,
  Loader2,
  Mars,
  Venus,
  Users,
  Sparkles,
  UserRound,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  GENDERS,
  INTEREST_GROUPS,
  interestId,
  profileSchema,
  type ProfileData,
} from "@/lib/community/rules";
import { preparePhoto, saveProfile } from "@/lib/community/community.functions";
import { cn } from "@/lib/utils";

const TITLES = [
  "How do you identify?",
  "Who would you like to meet?",
  "What are you interested in?",
  "A little about you",
];
const ICONS = [Sparkles, Users, Sparkles, UserRound];

export function ProfileEditor({
  initial,
  editing = false,
}: {
  initial: ProfileData;
  editing?: boolean;
}) {
  const [form, setForm] = useState(initial);
  const [step, setStep] = useState(0);
  const [preview, setPreview] = useState(initial.photoUrl);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const file = useRef<HTMLInputElement>(null);
  const uploadingGuard = useRef(false);
  const savingGuard = useRef(false);
  const save = useServerFn(saveProfile);
  const prepare = useServerFn(preparePhoto);
  const router = useRouter();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  useEffect(
    () => () => {
      if (preview?.startsWith("blob:")) URL.revokeObjectURL(preview);
    },
    [preview],
  );
  function set<K extends keyof ProfileData>(key: K, value: ProfileData[K]) {
    setForm((p) => ({ ...p, [key]: value }));
    setError(null);
    setSaved(false);
  }
  async function upload(e: ChangeEvent<HTMLInputElement>) {
    const photo = e.target.files?.[0];
    if (!photo || uploadingGuard.current) return;
    if (
      !["image/jpeg", "image/png", "image/webp"].includes(photo.type) ||
      photo.size > 5 * 1024 * 1024
    ) {
      setError("Choose a JPG, PNG or WebP photo under 5 MB.");
      return;
    }
    uploadingGuard.current = true;
    setUploading(true);
    setError(null);
    try {
      const result = await prepare({
        data: { type: photo.type as "image/jpeg" | "image/png" | "image/webp", size: photo.size },
      });
      const { supabase } = await import("@/integrations/supabase/client");
      const { error: uploadError } = await supabase.storage
        .from("profile-photos")
        .uploadToSignedUrl(result.path, result.token, photo, { contentType: photo.type });
      if (uploadError) throw uploadError;
      set("photoPath", result.path);
      setPreview(URL.createObjectURL(photo));
    } catch {
      setError("We couldn’t upload your photo. Please try again.");
    } finally {
      uploadingGuard.current = false;
      setUploading(false);
    }
  }
  function toggle(key: "interests" | "interestedIn", id: string) {
    const current = form[key];
    if (key === "interests" && !current.includes(id) && current.length >= 15) return;
    set(key, current.includes(id) ? current.filter((i) => i !== id) : [...current, id]);
  }
  function validation() {
    const result = profileSchema.safeParse(form);
    if (result.success) return null;
    const fields =
      step === 3
        ? ["displayName", "birthDate", "bio", "city", "photoPath"]
        : step === 0
          ? ["gender"]
          : step === 1
            ? ["interestedIn", "minAge", "maxAge"]
            : ["interests"];
    return (
      result.error.issues.find((issue) => fields.includes(String(issue.path[0])))?.message ?? null
    );
  }
  async function submit(e: FormEvent) {
    e.preventDefault();
    const issue = validation();
    if (issue) {
      setError(issue);
      return;
    }
    if (step < 3) {
      setStep((s) => s + 1);
      setError(null);
      return;
    }
    if (savingGuard.current || uploading) return;
    const parsed = profileSchema.safeParse(form);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Complete your profile.");
      return;
    }
    savingGuard.current = true;
    setSaving(true);
    setError(null);
    try {
      await save({ data: parsed.data });
      await queryClient.invalidateQueries({ queryKey: ["raave"] });
      await queryClient.invalidateQueries({ queryKey: ["me"] });
      await router.invalidate();
      if (editing) setSaved(true);
      else await navigate({ to: "/discover", replace: true });
    } catch {
      setError("We couldn’t save your profile. Check your connection and try again.");
    } finally {
      savingGuard.current = false;
      setSaving(false);
    }
  }
  const Icon = ICONS[step] ?? Sparkles;

  return (
    <form onSubmit={submit} noValidate className="mx-auto w-full max-w-xl">
      <div className="mb-8 flex items-center justify-between gap-4">
        <p className="text-sm font-semibold text-brand-purple">
          {editing ? "Your profile" : "Your RaaVe begins here"}
        </p>
        <p className="text-xs font-semibold text-muted-foreground">{step + 1} of 4</p>
      </div>
      <div
        aria-label={`Profile setup step ${step + 1} of 4`}
        className="mb-8 grid grid-cols-4 gap-2"
      >
        {TITLES.map((title, index) => (
          <div
            key={title}
            className={cn(
              "h-1.5 rounded-full",
              index <= step ? "bg-gradient-primary" : "bg-border",
            )}
          />
        ))}
      </div>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={step}
          initial={{ opacity: 0, x: 12 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -12 }}
          transition={{ duration: 0.2 }}
        >
          <span className="flex size-12 items-center justify-center rounded-2xl bg-secondary text-brand-purple">
            <Icon className="size-6" />
          </span>
          <h1 className="mt-5 text-3xl font-extrabold text-foreground">{TITLES[step]}</h1>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            {step === 3
              ? "A real face, a few words, and the things that make you you."
              : step === 0
                ? "This is your identity. It’s separate from who you’d like to meet."
                : step === 1
                  ? "Choose one or more. You can change this any time."
                  : "Choose your interests so we can introduce you to people who share your vibe."}
          </p>

          {step === 3 && (
            <div className="mt-7 space-y-5">
              <div className="flex items-center gap-5">
                <div className="flex size-24 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-border bg-secondary">
                  {preview ? (
                    <img src={preview} alt="Your profile" className="size-full object-cover" />
                  ) : (
                    <Camera className="size-7 text-brand-purple" />
                  )}
                </div>
                <div>
                  <Button
                    variant="outline"
                    type="button"
                    onClick={() => file.current?.click()}
                    disabled={uploading}
                  >
                    {uploading ? <Loader2 className="animate-spin" /> : <Camera />}
                    {uploading ? "Uploading…" : preview ? "Change photo" : "Add photo"}
                  </Button>
                  <p className="mt-2 text-xs text-muted-foreground">
                    JPG, PNG or WebP · up to 5 MB
                  </p>
                </div>
                <input
                  ref={file}
                  type="file"
                  aria-label="Profile photo"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => void upload(e)}
                  className="hidden"
                />
              </div>
              <div>
                <label htmlFor="displayName" className="text-sm font-semibold">
                  Display name
                </label>
                <Input
                  id="displayName"
                  autoComplete="nickname"
                  className="mt-2 h-12 rounded-lg"
                  value={form.displayName}
                  maxLength={40}
                  onChange={(e) => set("displayName", e.target.value)}
                  placeholder="What should we call you?"
                />
              </div>
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="birthDate" className="text-sm font-semibold">
                    Date of birth
                  </label>
                  <Input
                    id="birthDate"
                    type="date"
                    autoComplete="bday"
                    className="mt-2 h-12 rounded-lg"
                    value={form.birthDate}
                    onChange={(e) => set("birthDate", e.target.value)}
                  />
                  <p className="mt-2 flex items-center gap-1 text-xs text-muted-foreground">
                    <ShieldCheck className="size-3" /> 18+ only. Your birthday stays private.
                  </p>
                </div>
                <div>
                  <label htmlFor="city" className="text-sm font-semibold">
                    City
                  </label>
                  <Input
                    id="city"
                    className="mt-2 h-12 rounded-lg"
                    value={form.city}
                    maxLength={60}
                    onChange={(e) => set("city", e.target.value)}
                    placeholder="e.g. Mumbai"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="bio" className="text-sm font-semibold">
                  A little about you
                </label>
                <Textarea
                  id="bio"
                  className="mt-2 min-h-24 rounded-lg"
                  value={form.bio}
                  maxLength={300}
                  onChange={(e) => set("bio", e.target.value)}
                  placeholder="The things you love, your perfect weekend, a conversation starter…"
                />
                <p className="mt-1 text-right text-xs text-muted-foreground">
                  {form.bio.length}/300
                </p>
              </div>
            </div>
          )}

          {step === 0 && (
            <div
              role="radiogroup"
              aria-label="Your gender"
              className="mt-8 grid gap-3 sm:grid-cols-2"
            >
              {GENDERS.map((g, index) => {
                const GenderIcon =
                  index === 0 ? Mars : index === 1 ? Venus : index === 2 ? Users : UserRound;
                const selected = form.gender === g.id;
                return (
                  <Button
                    key={g.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    variant="outline"
                    onClick={() => set("gender", g.id)}
                    className={cn(
                      "h-16 justify-start gap-3 rounded-lg px-5 text-base sm:h-20",
                      selected &&
                        "border-primary bg-secondary text-brand-purple ring-1 ring-primary",
                      index === 4 && "sm:col-span-2",
                    )}
                  >
                    <GenderIcon className="size-5" />
                    {g.label}
                    {selected && <CheckCircle2 className="ml-auto" />}
                  </Button>
                );
              })}
            </div>
          )}

          {step === 1 && (
            <div className="mt-8 space-y-7">
              <div className="grid grid-cols-2 gap-3">
                {GENDERS.filter((g) => g.id !== "prefer_not_to_say").map((g) => (
                  <Button
                    key={g.id}
                    type="button"
                    aria-pressed={form.interestedIn.includes(g.id)}
                    variant="outline"
                    onClick={() => toggle("interestedIn", g.id)}
                    className={cn(
                      "h-16 rounded-lg text-base",
                      form.interestedIn.includes(g.id) &&
                        "border-primary bg-secondary text-brand-purple ring-1 ring-primary",
                    )}
                  >
                    {form.interestedIn.includes(g.id) && <Check />}
                    {g.label}
                  </Button>
                ))}
              </div>
              <fieldset>
                <legend className="text-sm font-bold">Age range</legend>
                <div className="mt-3 grid grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="minAge" className="text-xs text-muted-foreground">
                      From
                    </label>
                    <Input
                      id="minAge"
                      type="number"
                      min={18}
                      max={120}
                      className="mt-1 h-12 rounded-lg"
                      value={form.minAge}
                      onChange={(e) => set("minAge", Number(e.target.value))}
                    />
                  </div>
                  <div>
                    <label htmlFor="maxAge" className="text-xs text-muted-foreground">
                      To
                    </label>
                    <Input
                      id="maxAge"
                      type="number"
                      min={18}
                      max={120}
                      className="mt-1 h-12 rounded-lg"
                      value={form.maxAge}
                      onChange={(e) => set("maxAge", Number(e.target.value))}
                    />
                  </div>
                </div>
              </fieldset>
              {editing && (
                <div className="flex items-center justify-between gap-4 border-t border-border pt-5">
                  <label htmlFor="discoverable" className="text-sm font-semibold">
                    Show me in discovery
                  </label>
                  <Switch
                    id="discoverable"
                    checked={form.discoverable}
                    onCheckedChange={(value) => set("discoverable", value)}
                  />
                </div>
              )}
            </div>
          )}

          {step === 2 && (
            <div className="mt-6 space-y-6">
              <div className="flex items-center justify-between text-sm">
                <p className="font-semibold text-brand-purple">{form.interests.length} selected</p>
                <p className="text-muted-foreground">Choose 3–15</p>
              </div>
              {Object.entries(INTEREST_GROUPS).map(([category, labels]) => (
                <fieldset key={category}>
                  <legend className="mb-3 text-xs font-bold uppercase text-muted-foreground">
                    {category}
                  </legend>
                  <div className="flex flex-wrap gap-2">
                    {labels.map((label) => {
                      const id = interestId(label);
                      const selected = form.interests.includes(id);
                      return (
                        <Button
                          key={id}
                          variant="outline"
                          type="button"
                          aria-pressed={selected}
                          disabled={!selected && form.interests.length >= 15}
                          onClick={() => toggle("interests", id)}
                          className={cn(
                            "min-h-10 rounded-full text-sm",
                            selected && "border-primary bg-secondary text-brand-purple",
                          )}
                        >
                          {selected && <Check className="size-3.5" />}
                          {label}
                        </Button>
                      );
                    })}
                  </div>
                </fieldset>
              ))}
            </div>
          )}
        </motion.div>
      </AnimatePresence>
      {error && (
        <p role="alert" className="mt-5 text-sm font-medium text-destructive">
          {error}
        </p>
      )}
      {saved && (
        <p
          role="status"
          className="mt-5 flex items-center gap-2 text-sm font-semibold text-brand-purple"
        >
          <CheckCircle2 /> Your profile is saved.
        </p>
      )}
      <div className="mt-8 flex items-center gap-3 border-t border-border pt-6">
        {step > 0 && (
          <Button
            variant="ghost"
            type="button"
            disabled={saving}
            onClick={() => {
              setStep((s) => s - 1);
              setError(null);
            }}
          >
            <ArrowLeft /> Back
          </Button>
        )}
        <Button
          type="submit"
          variant="hero"
          size="lg"
          className="ml-auto min-w-40"
          disabled={uploading || saving}
        >
          {saving ? <Loader2 className="animate-spin" /> : step === 3 ? <Check /> : <ArrowRight />}
          {saving
            ? "Saving…"
            : step === 3
              ? editing
                ? "Save profile"
                : "Let’s meet people"
              : "Continue"}
        </Button>
      </div>
    </form>
  );
}
