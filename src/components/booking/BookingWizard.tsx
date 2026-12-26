"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  Droplets,
  Edit3,
  ExternalLink,
  Info,
  Loader2,
  MessageCircle,
  Minus,
  Plus,
  RefreshCw,
  Send,
  ShieldCheck,
  Sparkles,
  Sun,
  Umbrella,
  Waves,
  X,
} from "lucide-react";
import {
  formatLessonDuration,
  getLessonById,
  getLessonBySlug,
  singleLessons,
  surfPackages,
} from "@/data/lessons";
import { MAX_PARTICIPANTS, MAX_QUANTITY, periodConfig, RENTAL_RATES } from "@/data/pricing";
import { business } from "@/data/business";
import type { RentalPeriod } from "@/types/board";
import { durationLabel, formatLKR, lessonEstimate, rentalEstimate } from "@/lib/pricing";
import { collectionSlots, expectedLessonEnd, expectedReturn, formatWall, nowInColombo, parseWall, toWall } from "@/lib/datetime";
import { enquirySchema, STEP_FIELDS, type EnquiryFormValues } from "@/lib/validation";
import { buildEnquiryMessage, generateReference } from "@/lib/enquiry";
import { downloadEnquiryReceipt } from "@/lib/receipt";
import { isEmailJsConfigured, sendEnquiryEmail, type EmailSendResult } from "@/lib/emailjs";
import { whatsappLink } from "@/lib/whatsapp";
import { track } from "@/lib/analytics";
import { cn } from "@/lib/utils";
import { buttonClass } from "@/components/ui/Button";

type Step = 1 | 2;
type BookingSection = "rental" | "lesson" | "package";

const STEPS: { id: Step; label: string; short: string }[] = [
  { id: 1, label: "Choose service", short: "1. Choose" },
  { id: 2, label: "Date, details & book", short: "2. Details & Book" },
];

const SECTIONS: {
  id: BookingSection;
  label: string;
  shortLabel: string;
  hint: string;
  icon: typeof Waves;
}[] = [
  {
    id: "rental",
    label: "Board Rental",
    shortLabel: "Rentals",
    hint: `${formatLKR(RENTAL_RATES.hourly)}/hr · ${formatLKR(RENTAL_RATES.daily)}/day`,
    icon: Waves,
  },
  {
    id: "lesson",
    label: "Surf Lessons",
    shortLabel: "Lessons",
    hint: "Beginner · Group · Inter · 1-to-1",
    icon: Sun,
  },
  {
    id: "package",
    label: "Surf Packages",
    shortLabel: "Packages",
    hint: "3, 5 & 7 days + perks",
    icon: Sparkles,
  },
];

const PERIODS: RentalPeriod[] = ["hourly", "daily"];

function tomorrowColombo(): string {
  const today = nowInColombo();
  const parsed = parseWall(today.date, "08:00");
  if (!parsed) return today.date;
  parsed.setUTCDate(parsed.getUTCDate() + 1);
  return toWall(parsed).date;
}

export function BookingWizard() {
  const baseId = useId();
  const searchParams = useSearchParams();
  const wizardTopRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const confirmDialogRef = useRef<HTMLDialogElement>(null);
  const appliedQueryRef = useRef<string | null>(null);

  const [step, setStep] = useState<Step>(1);
  const [section, setSection] = useState<BookingSection>("rental");
  const [todayDate, setTodayDate] = useState<string>("");
  const [reference, setReference] = useState<string>("");
  const [announcement, setAnnouncement] = useState<string>("");
  const [sending, setSending] = useState(false);
  const [emailResult, setEmailResult] = useState<EmailSendResult | null>(null);
  const [whatsappOpened, setWhatsappOpened] = useState(false);
  const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">("idle");
  const [receiptState, setReceiptState] = useState<"idle" | "saving" | "saved" | "failed">("idle");

  const {
    register,
    control,
    setValue,
    getValues,
    trigger,
    reset,
    formState: { errors },
  } = useForm<EnquiryFormValues>({
    resolver: zodResolver(enquirySchema),
    mode: "onTouched",
    reValidateMode: "onChange",
    defaultValues: {
      service: "rental",
      quantity: 1,
      period: "hourly",
      duration: 1,
      sessionId: singleLessons[0].id,
      participants: 1,
      date: "",
      time: "08:00",
      name: "",
      channel: "whatsapp",
      email: "",
      whatsapp: "",
      notes: "",
      acceptTerms: false,
    },
  });

  // Pre-select the right booking section from URL params.
  // When a specific package, lesson, or rental period is linked, jump directly to Step 2
  // so guests only fill in the needed details and finish booking right away.
  const queryKey = searchParams.toString();
  useEffect(() => {
    const today = nowInColombo().date;
    setTodayDate(today);
    if (!getValues("date")) {
      setValue("date", tomorrowColombo(), { shouldValidate: false });
    }

    if (appliedQueryRef.current === queryKey) return;
    appliedQueryRef.current = queryKey;

    const serviceParam = searchParams.get("service");
    const sessionParam = searchParams.get("session");
    const tabParam = searchParams.get("tab");
    const periodParam = searchParams.get("period");

    const matchedLesson = sessionParam ? getLessonBySlug(sessionParam) ?? getLessonById(sessionParam) : undefined;
    const wantsPackageTab = tabParam === "package" || serviceParam === "package" || matchedLesson?.kind === "package";
    const wantsLesson = serviceParam === "lesson" || wantsPackageTab || Boolean(matchedLesson);

    if (wantsLesson) {
      setValue("service", "lesson", { shouldValidate: false });
      const target = matchedLesson ?? (wantsPackageTab ? surfPackages[1] ?? surfPackages[0] : singleLessons[0]);
      setSection(target.kind === "package" ? "package" : "lesson");
      setValue("sessionId", target.id, { shouldValidate: false });

      if (matchedLesson) {
        setReference((prev) => prev || generateReference());
        setStep(2);
        setAnnouncement(`${matchedLesson.name} selected. Complete your date and details to book.`);
      } else {
        setStep(1);
      }
      return;
    }

    if (serviceParam === "rental" || (periodParam && PERIODS.includes(periodParam as RentalPeriod))) {
      setValue("service", "rental", { shouldValidate: false });
      setSection("rental");
      if (periodParam && PERIODS.includes(periodParam as RentalPeriod)) {
        const p = periodParam as RentalPeriod;
        setValue("period", p, { shouldValidate: false });
        setValue("duration", 1, { shouldValidate: false });
        setReference((prev) => prev || generateReference());
        setStep(2);
        setAnnouncement(`${periodConfig[p].label} surfboard rental selected. Complete your date and details to book.`);
      } else {
        setStep(1);
      }
    }
  }, [queryKey, searchParams, getValues, setValue]);

  // Live watched form values
  const values = useWatch({ control });
  const service = values.service ?? "rental";
  const quantity = values.quantity ?? 1;
  const period = values.period ?? "hourly";
  const duration = values.duration ?? 1;
  const sessionId = values.sessionId ?? singleLessons[0].id;
  const participants = values.participants ?? 1;
  const date = values.date ?? "";
  const time = values.time ?? "08:00";
  const notes = values.notes ?? "";

  const selectedLesson = getLessonById(sessionId);
  const periodCfg = periodConfig[period];
  const timeOptions = useMemo(() => collectionSlots(), []);

  // Live price estimate
  const estimate = useMemo(() => {
    if (service === "lesson") {
      return lessonEstimate(sessionId, participants);
    }
    return rentalEstimate(period, duration, quantity);
  }, [service, sessionId, participants, period, duration, quantity]);

  // Live expected return / package duration
  const returnWall = useMemo(() => {
    if (!date || !time) return null;
    if (service === "lesson") {
      return selectedLesson
        ? expectedLessonEnd(date, time, selectedLesson.durationHours, selectedLesson.days ?? 1)
        : null;
    }
    return expectedReturn(date, time, period, duration);
  }, [date, time, service, selectedLesson, period, duration]);

  // Live plain-text enquiry summary for WhatsApp, Copy & EmailJS
  const fullData = getValues();
  const activeRef = reference || "SW-PENDING";
  const enquiryText = useMemo(
    () => (step === 2 ? buildEnquiryMessage({ ...fullData, ...values } as EnquiryFormValues, activeRef) : ""),
    [step, fullData, values, activeRef],
  );
  const waHref = useMemo(() => (enquiryText ? whatsappLink(enquiryText) : whatsappLink()), [enquiryText]);

  function scrollToWizard(next: Step) {
    setAnnouncement(next === 1 ? "Step 1 of 2: Choose what you want to book." : "Step 2 of 2: Date, details and confirm booking.");
    requestAnimationFrame(() => {
      wizardTopRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      headingRef.current?.focus({ preventScroll: true });
    });
  }

  function selectSection(next: BookingSection) {
    setSection(next);
    if (next === "rental") {
      setValue("service", "rental", { shouldValidate: true });
    } else {
      setValue("service", "lesson", { shouldValidate: true });
      const current = getLessonById(sessionId);
      if (!current || current.kind !== next) {
        const target = next === "package" ? surfPackages[1] ?? surfPackages[0] : singleLessons[0];
        setValue("sessionId", target.id, { shouldValidate: true });
      }
    }
  }

  function changePeriod(next: RentalPeriod) {
    setValue("period", next, { shouldValidate: true, shouldTouch: true });
    const cfg = periodConfig[next];
    if (duration < cfg.min || duration > cfg.max) {
      setValue("duration", 1, { shouldValidate: true });
    }
  }

  async function goToDetails() {
    const ok = await trigger(STEP_FIELDS[1], { shouldFocus: true });
    if (!ok) {
      setAnnouncement("Please check your selection before continuing.");
      return;
    }
    if (!reference) setReference(generateReference());
    setStep(2);
    track("booking_step", { step: 2, service });
    scrollToWizard(2);
  }

  function backToChoose() {
    setEmailResult(null);
    setStep(1);
    scrollToWizard(1);
  }

  // Safari light-dismiss fallback for native <dialog>
  useEffect(() => {
    const dialog = confirmDialogRef.current;
    if (!dialog || "closedBy" in HTMLDialogElement.prototype) return;
    const outside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    let downOutside = false;
    const onDown = (e: PointerEvent) => {
      downOutside = outside(e);
    };
    const onUp = (e: PointerEvent) => {
      if (downOutside && outside(e)) dialog.close();
    };
    dialog.addEventListener("pointerdown", onDown);
    dialog.addEventListener("pointerup", onUp);
    return () => {
      dialog.removeEventListener("pointerdown", onDown);
      dialog.removeEventListener("pointerup", onUp);
    };
  }, []);

  function openConfirmationPopup() {
    if (confirmDialogRef.current && !confirmDialogRef.current.open) {
      confirmDialogRef.current.showModal();
    }
  }

  async function handleConfirmBooking() {
    if (sending) return;
    const ok = await trigger(undefined, { shouldFocus: true });
    if (!ok) {
      setAnnouncement("Please complete the highlighted fields before booking.");
      return;
    }
    const ref = reference || generateReference();
    if (!reference) setReference(ref);

    // Show instant confirmation popup with 1-click WhatsApp & receipt download
    openConfirmationPopup();
    setAnnouncement("Booking enquiry sent! Our team will contact you within a few hours to confirm.");

    // Automatically send email to Salty Waves in the background
    if (isEmailJsConfigured() && !emailResult?.ok) {
      setSending(true);
      setEmailResult(null);
      const result = await sendEnquiryEmail(getValues(), ref);
      setSending(false);
      setEmailResult(result);
      if (result.ok) {
        track("enquiry_email_sent", { service });
      } else {
        track("enquiry_email_failed", { service, reason: result.reason ?? "error" });
      }
    }
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(enquiryText);
      setCopyState("copied");
      track("enquiry_copied", { service });
      setAnnouncement("Booking summary copied to clipboard.");
    } catch {
      try {
        const ta = document.createElement("textarea");
        ta.value = enquiryText;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
        setCopyState("copied");
        track("enquiry_copied", { service });
        setAnnouncement("Booking summary copied to clipboard.");
      } catch {
        setCopyState("failed");
      }
    }
    setTimeout(() => setCopyState("idle"), 3500);
  }

  async function handleDownloadReceipt() {
    if (receiptState === "saving") return;
    const ref = reference || generateReference();
    if (!reference) setReference(ref);
    setReceiptState("saving");
    const ok = await downloadEnquiryReceipt(getValues(), ref);
    if (ok) {
      setReceiptState("saved");
      track("enquiry_receipt_downloaded", { service });
      setAnnouncement("Booking enquiry receipt downloaded.");
    } else {
      setReceiptState("failed");
    }
    setTimeout(() => setReceiptState("idle"), 3500);
  }

  function startNewEnquiry() {
    reset({
      service: "rental",
      quantity: 1,
      period: "hourly",
      duration: 1,
      sessionId: singleLessons[0].id,
      participants: 1,
      date: tomorrowColombo(),
      time: "08:00",
      name: "",
      channel: "whatsapp",
      email: "",
      whatsapp: "",
      notes: "",
      acceptTerms: false,
    });
    setSection("rental");
    setReference("");
    setEmailResult(null);
    setWhatsappOpened(false);
    setCopyState("idle");
    setReceiptState("idle");
    setStep(1);
    scrollToWizard(1);
  }

  const visibleLessons = section === "package" ? surfPackages : singleLessons;

  return (
    <div ref={wizardTopRef} className="scroll-mt-20">
      <div aria-live="polite" aria-atomic="true" className="visually-hidden">
        {announcement}
      </div>

      {/* Compact 2-step indicator */}
      <nav aria-label="Booking progress" className="mb-4 sm:mb-7">
        <ol className="grid grid-cols-2 gap-2 sm:gap-4">
          {STEPS.map((s) => {
            const done = step > s.id;
            const current = step === s.id;
            const clickable = done;
            return (
              <li key={s.id}>
                <button
                  type="button"
                  disabled={!clickable}
                  onClick={() => clickable && backToChoose()}
                  aria-current={current ? "step" : undefined}
                  className={cn(
                    "flex w-full items-center gap-2.5 rounded-2xl border px-3 py-2.5 text-left transition-colors sm:px-5 sm:py-3.5",
                    current && "border-ocean bg-ocean text-white shadow-soft",
                    done && "cursor-pointer border-teal/35 bg-white text-ocean hover:border-teal",
                    !current && !done && "cursor-default border-ocean/10 bg-white/60 text-ink/45",
                  )}
                >
                  <span
                    className={cn(
                      "inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold sm:h-7 sm:w-7",
                      current && "bg-sunset text-white",
                      done && "bg-teal text-white",
                      !current && !done && "bg-sand text-ink/50",
                    )}
                  >
                    {done ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : s.id}
                  </span>
                  <span className="min-w-0 truncate font-display text-xs font-bold sm:text-sm">
                    <span className="sm:hidden">{s.short}</span>
                    <span className="hidden sm:inline">{s.label}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </nav>

      {/* Main grid: form left + sticky desktop summary right */}
      <div className="grid items-start gap-8 lg:grid-cols-[1.45fr_0.9fr]">
        <form
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            if (step === 1) {
              void goToDetails();
            } else {
              void handleConfirmBooking();
            }
          }}
          className="rounded-3xl bg-white p-4 shadow-soft ring-1 ring-ocean/8 sm:rounded-[2rem] sm:p-8"
        >
          {/* ================= STEP 1: DEDICATED BOOKING SECTIONS ================= */}
          {step === 1 && (
            <section aria-labelledby={`${baseId}-s1`} className="step-enter">
              <p className="text-[0.7rem] font-bold uppercase tracking-[0.2em] text-teal sm:text-xs">Step 1 of 2</p>
              <h2
                id={`${baseId}-s1`}
                ref={headingRef}
                tabIndex={-1}
                className="mt-1 text-2xl font-bold text-ocean outline-none sm:mt-1.5 sm:text-3xl"
              >
                What would you like to book?
              </h2>

              {/* 3 Dedicated Booking Section Tabs */}
              <div
                role="tablist"
                aria-label="Booking type"
                className="mt-4 grid grid-cols-3 gap-1.5 rounded-2xl bg-sand p-1.5 sm:mt-5 sm:gap-2"
              >
                {SECTIONS.map((sec) => {
                  const active = section === sec.id;
                  return (
                    <button
                      key={sec.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => selectSection(sec.id)}
                      className={cn(
                        "flex flex-col items-center justify-center gap-1 rounded-xl px-2 py-2.5 text-center transition-all sm:px-3 sm:py-3",
                        active
                          ? "bg-ocean text-white shadow-soft"
                          : "text-ocean/75 hover:bg-white/60 hover:text-ocean",
                      )}
                    >
                      <sec.icon
                        className={cn("h-4 w-4 sm:h-5 sm:w-5", active ? "text-sunset" : "text-teal")}
                        aria-hidden="true"
                      />
                      <span className="font-display text-xs font-bold sm:text-sm">
                        <span className="sm:hidden">{sec.shortLabel}</span>
                        <span className="hidden sm:inline">{sec.label}</span>
                      </span>
                      <span
                        className={cn(
                          "hidden text-[0.68rem] leading-tight sm:block",
                          active ? "text-white/75" : "text-ink/55",
                        )}
                      >
                        {sec.hint}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* --- SECTION 1: SURFBOARD RENTAL --- */}
              {section === "rental" && (
                <div className="mt-4 space-y-4 sm:mt-6 sm:space-y-5">
                  <fieldset>
                    <legend className="mb-2 text-xs font-bold text-ocean sm:text-sm">
                      Choose hourly or daily hire
                    </legend>
                    <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
                      {PERIODS.map((p) => {
                        const cfg = periodConfig[p];
                        const active = period === p;
                        return (
                          <button
                            key={p}
                            type="button"
                            onClick={() => changePeriod(p)}
                            aria-pressed={active}
                            className={cn(
                              "flex flex-col justify-between gap-1 rounded-2xl border-2 p-3 text-left transition-all sm:flex-row sm:items-center sm:p-4",
                              active
                                ? "border-sunset bg-sunset/[0.06] text-ocean shadow-sm"
                                : "border-ocean/12 bg-white text-ocean hover:border-ocean/30",
                            )}
                          >
                            <div>
                              <span className="block font-display text-sm font-bold sm:text-base">
                                {cfg.label} rental
                              </span>
                              <span className="text-[0.7rem] text-ink/60 sm:text-xs">
                                {cfg.min}–{cfg.max} {cfg.unitPlural}
                              </span>
                            </div>
                            <div className="sm:text-right">
                              <span className="font-display text-base font-bold text-sunset sm:block sm:text-xl">
                                {formatLKR(cfg.rate)}
                              </span>
                              <span className="ml-1 text-[0.7rem] text-ink/55 sm:ml-0 sm:text-xs">/ {cfg.unit}</span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </fieldset>

                  <div className="grid grid-cols-2 gap-2.5 sm:gap-4">
                    <div className="rounded-2xl bg-sand-50 p-3 ring-1 ring-ocean/8 sm:p-4">
                      <label htmlFor={`${baseId}-qty`} className="block text-xs font-bold text-ocean sm:text-sm">
                        Boards
                      </label>
                      <div className="mt-2.5 flex items-center justify-between gap-1.5">
                        <button
                          type="button"
                          onClick={() => setValue("quantity", Math.max(1, quantity - 1), { shouldValidate: true })}
                          disabled={quantity <= 1}
                          aria-label="Decrease boards"
                          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-ocean shadow-xs ring-1 ring-ocean/15 hover:bg-sand disabled:opacity-40 sm:h-11 sm:w-11"
                        >
                          <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <output id={`${baseId}-qty`} className="font-display text-lg font-bold text-ocean sm:text-2xl">
                          {quantity}
                        </output>
                        <button
                          type="button"
                          onClick={() =>
                            setValue("quantity", Math.min(MAX_QUANTITY, quantity + 1), { shouldValidate: true })
                          }
                          disabled={quantity >= MAX_QUANTITY}
                          aria-label="Increase boards"
                          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-ocean shadow-xs ring-1 ring-ocean/15 hover:bg-sand disabled:opacity-40 sm:h-11 sm:w-11"
                        >
                          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>

                    <div className="rounded-2xl bg-sand-50 p-3 ring-1 ring-ocean/8 sm:p-4">
                      <label htmlFor={`${baseId}-dur`} className="block text-xs font-bold text-ocean sm:text-sm">
                        How many {periodCfg.unitPlural}?
                      </label>
                      <div className="mt-2.5 flex items-center justify-between gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            setValue("duration", Math.max(periodCfg.min, duration - 1), { shouldValidate: true })
                          }
                          disabled={duration <= periodCfg.min}
                          aria-label={`Decrease ${periodCfg.unitPlural}`}
                          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-ocean shadow-xs ring-1 ring-ocean/15 hover:bg-sand disabled:opacity-40 sm:h-11 sm:w-11"
                        >
                          <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <output id={`${baseId}-dur`} className="text-center font-display text-lg font-bold text-ocean sm:text-2xl">
                          {duration}
                          <span className="ml-1 text-xs font-semibold text-ink/65">
                            {duration === 1 ? periodCfg.unit : periodCfg.unitPlural}
                          </span>
                        </output>
                        <button
                          type="button"
                          onClick={() =>
                            setValue("duration", Math.min(periodCfg.max, duration + 1), { shouldValidate: true })
                          }
                          disabled={duration >= periodCfg.max}
                          aria-label={`Increase ${periodCfg.unitPlural}`}
                          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-ocean shadow-xs ring-1 ring-ocean/15 hover:bg-sand disabled:opacity-40 sm:h-11 sm:w-11"
                        >
                          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5 rounded-2xl bg-teal/8 p-3 text-xs text-ocean ring-1 ring-teal/20 sm:text-sm">
                    <Info className="mt-0.5 h-4 w-4 shrink-0 text-teal" aria-hidden="true" />
                    <p className="text-ink/80">
                      <strong>We fit your board on Weligama Beach</strong> for your height, level &amp; waves. Leash
                      included.
                    </p>
                  </div>
                </div>
              )}

              {/* --- SECTION 2 & 3: SINGLE SURF LESSONS OR MULTI-DAY PACKAGES --- */}
              {(section === "lesson" || section === "package") && (
                <div className="mt-4 space-y-3.5 sm:mt-6 sm:space-y-4">
                  {section === "package" && (
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 rounded-2xl bg-ocean/5 px-3.5 py-2.5 text-[0.7rem] font-semibold text-ocean ring-1 ring-ocean/10 sm:text-xs">
                      <span className="inline-flex items-center gap-1.5">
                        <Umbrella className="h-3.5 w-3.5 text-sunset" aria-hidden="true" /> 1h/day free sun bed
                      </span>
                      <span aria-hidden="true" className="text-ocean/30">·</span>
                      <span className="inline-flex items-center gap-1.5">
                        <Droplets className="h-3.5 w-3.5 text-teal" aria-hidden="true" /> Free fresh cool king coconut or water
                      </span>
                    </div>
                  )}

                  <fieldset>
                    <legend className="mb-2 text-xs font-bold text-ocean sm:text-sm">
                      {section === "package" ? "Pick your surf package" : "Pick your surf lesson"}{" "}
                      <span className="font-normal text-ink/60">(board, leash &amp; rash vest included)</span>
                    </legend>
                    <div className="space-y-2 sm:space-y-2.5">
                      {visibleLessons.map((l) => {
                        const active = sessionId === l.id;
                        return (
                          <label
                            key={l.id}
                            className={cn(
                              "flex cursor-pointer items-center justify-between gap-2.5 rounded-2xl border-2 p-3 transition-all has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-teal has-[:focus-visible]:ring-offset-2 sm:p-4",
                              active
                                ? "border-sunset bg-sunset/[0.06] shadow-sm"
                                : "border-ocean/10 bg-white hover:border-ocean/25",
                            )}
                          >
                            <input
                              type="radio"
                              name="lesson-session-choice"
                              value={l.id}
                              checked={active}
                              onChange={() => setValue("sessionId", l.id, { shouldValidate: true })}
                              className="visually-hidden"
                            />
                            <div className="min-w-0 flex-1">
                              <span className="flex flex-wrap items-center gap-1.5 font-display text-sm font-bold text-ocean sm:text-base">
                                {l.name}
                                {l.featured && (
                                  <span className="rounded-full bg-teal/12 px-2 py-0.5 text-[0.6rem] font-bold uppercase tracking-wider text-teal">
                                    Popular
                                  </span>
                                )}
                              </span>
                              <span className="mt-0.5 block text-[0.7rem] font-semibold text-teal sm:text-xs">
                                {l.kind === "package"
                                  ? `${l.days} daily lessons · ${l.days}× 1h sun bed · king coconut or water`
                                  : `${l.groupSize} · ${l.level}`}
                              </span>
                            </div>
                            <div className="flex shrink-0 items-center gap-2 text-right">
                              <div>
                                <span className="block font-display text-sm font-bold text-sunset sm:text-lg">
                                  {formatLKR(l.pricePerPerson)}
                                </span>
                                <span className="text-[0.65rem] text-ink/55 sm:text-xs">/ person</span>
                              </div>
                              {active && (
                                <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-sunset text-white sm:h-6 sm:w-6">
                                  <Check className="h-3 w-3 sm:h-3.5 sm:w-3.5" aria-hidden="true" />
                                </span>
                              )}
                            </div>
                          </label>
                        );
                      })}
                    </div>
                  </fieldset>

                  {/* Compact Surfers stepper */}
                  <div className="flex items-center justify-between gap-3 rounded-2xl bg-sand-50 px-3.5 py-3 ring-1 ring-ocean/8 sm:px-4">
                    <div>
                      <label htmlFor={`${baseId}-pax`} className="block text-xs font-bold text-ocean sm:text-sm">
                        Number of surfers
                      </label>
                      <p className="text-[0.7rem] text-ink/60">1 to {MAX_PARTICIPANTS} participants</p>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() =>
                          setValue("participants", Math.max(1, participants - 1), { shouldValidate: true })
                        }
                        disabled={participants <= 1}
                        aria-label="Decrease participants"
                        className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white text-ocean shadow-xs ring-1 ring-ocean/15 hover:bg-sand disabled:opacity-40 sm:h-10 sm:w-10"
                      >
                        <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <output id={`${baseId}-pax`} className="min-w-[1.75rem] text-center font-display text-xl font-bold text-ocean">
                        {participants}
                      </output>
                      <button
                        type="button"
                        onClick={() =>
                          setValue("participants", Math.min(MAX_PARTICIPANTS, participants + 1), {
                            shouldValidate: true,
                          })
                        }
                        disabled={participants >= MAX_PARTICIPANTS}
                        aria-label="Increase participants"
                        className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white text-ocean shadow-xs ring-1 ring-ocean/15 hover:bg-sand disabled:opacity-40 sm:h-10 sm:w-10"
                      >
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Desktop Step 1 CTA */}
              <div className="mt-7 hidden justify-end border-t border-ocean/10 pt-5 lg:flex">
                <button type="button" onClick={() => void goToDetails()} className={buttonClass("primary", "lg")}>
                  Continue to date &amp; details <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </section>
          )}

          {/* ================= STEP 2: DEDICATED QUICK BOOKING SCREEN ================= */}
          {step === 2 && (
            <section aria-labelledby={`${baseId}-s2`} className="step-enter">
              {/* Tailored Selected Service Card — adjust quantity/surfers right here or switch */}
              <div className="rounded-2xl border border-sunset/30 bg-sunset/[0.06] p-3.5 sm:p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="inline-flex items-center gap-1.5 text-[0.65rem] font-bold uppercase tracking-[0.18em] text-sunset sm:text-xs">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      {service === "lesson"
                        ? selectedLesson?.kind === "package"
                          ? "Multi-Day Surf Package"
                          : "Surf Lesson"
                        : "Surfboard Rental"}
                    </p>
                    <h2
                      id={`${baseId}-s2`}
                      ref={headingRef}
                      tabIndex={-1}
                      className="mt-0.5 font-display text-xl font-bold text-ocean outline-none sm:text-2xl"
                    >
                      {service === "lesson"
                        ? selectedLesson?.name ?? "Surf Lesson"
                        : `${periodCfg.label} Surfboard Rental`}
                    </h2>
                    <p className="mt-0.5 text-xs text-ink/70">
                      {service === "lesson"
                        ? selectedLesson?.kind === "package"
                          ? `${selectedLesson.days} daily lessons · 1h/day free sun bed · fresh cool king coconut or water`
                          : "Board, leash & rash vest included"
                        : `${formatLKR(periodCfg.rate)} / ${periodCfg.unit} per board · Fitted on the beach`}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={backToChoose}
                    className="inline-flex min-h-[2rem] shrink-0 items-center gap-1 rounded-full bg-white px-3 text-xs font-bold text-ocean ring-1 ring-ocean/15 hover:bg-sand"
                  >
                    <Edit3 className="h-3 w-3" aria-hidden="true" /> Change
                  </button>
                </div>

                {/* Inline quick adjusters tailored ONLY to the chosen service */}
                {service === "rental" ? (
                  <div className="mt-3 space-y-2.5 border-t border-ocean/10 pt-3">
                    <div className="flex items-center gap-2">
                      {PERIODS.map((p) => {
                        const active = period === p;
                        return (
                          <button
                            key={p}
                            type="button"
                            onClick={() => changePeriod(p)}
                            className={cn(
                              "flex-1 rounded-xl px-3 py-1.5 text-xs font-bold transition-colors",
                              active
                                ? "bg-ocean text-white"
                                : "bg-white text-ocean ring-1 ring-ocean/12 hover:bg-sand",
                            )}
                          >
                            {periodConfig[p].label} ({formatLKR(periodConfig[p].rate)}/{periodConfig[p].unit})
                          </button>
                        );
                      })}
                    </div>
                    <div className="grid grid-cols-2 gap-2.5">
                      <div className="flex items-center justify-between rounded-xl bg-white px-3 py-2 ring-1 ring-ocean/10">
                        <span className="text-xs font-bold text-ocean">Boards</span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setValue("quantity", Math.max(1, quantity - 1), { shouldValidate: true })}
                            disabled={quantity <= 1}
                            aria-label="Decrease boards"
                            className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-sand-50 text-ocean ring-1 ring-ocean/15 disabled:opacity-40"
                          >
                            <Minus className="h-3 w-3" aria-hidden="true" />
                          </button>
                          <output className="min-w-[1.25rem] text-center font-display text-sm font-bold text-ocean">
                            {quantity}
                          </output>
                          <button
                            type="button"
                            onClick={() =>
                              setValue("quantity", Math.min(MAX_QUANTITY, quantity + 1), { shouldValidate: true })
                            }
                            disabled={quantity >= MAX_QUANTITY}
                            aria-label="Increase boards"
                            className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-sand-50 text-ocean ring-1 ring-ocean/15 disabled:opacity-40"
                          >
                            <Plus className="h-3 w-3" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                      <div className="flex items-center justify-between rounded-xl bg-white px-3 py-2 ring-1 ring-ocean/10">
                        <span className="text-xs font-bold capitalize text-ocean">{periodCfg.unitPlural}</span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              setValue("duration", Math.max(periodCfg.min, duration - 1), { shouldValidate: true })
                            }
                            disabled={duration <= periodCfg.min}
                            aria-label={`Decrease ${periodCfg.unitPlural}`}
                            className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-sand-50 text-ocean ring-1 ring-ocean/15 disabled:opacity-40"
                          >
                            <Minus className="h-3 w-3" aria-hidden="true" />
                          </button>
                          <output className="min-w-[1.25rem] text-center font-display text-sm font-bold text-ocean">
                            {duration}
                          </output>
                          <button
                            type="button"
                            onClick={() =>
                              setValue("duration", Math.min(periodCfg.max, duration + 1), { shouldValidate: true })
                            }
                            disabled={duration >= periodCfg.max}
                            aria-label={`Increase ${periodCfg.unitPlural}`}
                            className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-sand-50 text-ocean ring-1 ring-ocean/15 disabled:opacity-40"
                          >
                            <Plus className="h-3 w-3" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="mt-3 flex items-center justify-between gap-3 border-t border-ocean/10 pt-3">
                    <div>
                      <p className="text-xs font-bold text-ocean">Number of surfers</p>
                      <p className="text-[0.7rem] text-ink/60">
                        {selectedLesson ? `${formatLKR(selectedLesson.pricePerPerson)} per person` : ""}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setValue("participants", Math.max(1, participants - 1), { shouldValidate: true })
                        }
                        disabled={participants <= 1}
                        aria-label="Decrease participants"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white text-ocean shadow-xs ring-1 ring-ocean/15 hover:bg-sand disabled:opacity-40"
                      >
                        <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <output className="min-w-[1.75rem] text-center font-display text-lg font-bold text-ocean">
                        {participants}
                      </output>
                      <button
                        type="button"
                        onClick={() =>
                          setValue("participants", Math.min(MAX_PARTICIPANTS, participants + 1), {
                            shouldValidate: true,
                          })
                        }
                        disabled={participants >= MAX_PARTICIPANTS}
                        aria-label="Increase participants"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white text-ocean shadow-xs ring-1 ring-ocean/15 hover:bg-sand disabled:opacity-40"
                      >
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* A. Date & Time */}
              <div className="mt-5">
                <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.16em] text-teal">
                  <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
                  1. When would you like to surf?
                </p>
                <div className="mt-2.5 grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
                  <div>
                    <label htmlFor={`${baseId}-date`} className="mb-1 block text-xs font-bold text-ocean sm:text-sm">
                      {service === "lesson"
                        ? selectedLesson?.kind === "package"
                          ? "Package start date"
                          : "Lesson date"
                        : "Collection date"}
                    </label>
                    <input
                      id={`${baseId}-date`}
                      type="date"
                      min={todayDate || undefined}
                      aria-invalid={errors.date ? "true" : "false"}
                      aria-describedby={errors.date ? `${baseId}-date-err` : undefined}
                      className="field-input min-h-[2.9rem]"
                      {...register("date")}
                    />
                    {errors.date && (
                      <p id={`${baseId}-date-err`} className="mt-1 text-xs font-semibold text-orange-700">
                        {errors.date.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <label htmlFor={`${baseId}-time`} className="mb-1 block text-xs font-bold text-ocean sm:text-sm">
                      {service === "lesson" ? "Start time (Sri Lanka)" : "Collection time (Sri Lanka)"}
                    </label>
                    <select
                      id={`${baseId}-time`}
                      aria-invalid={errors.time ? "true" : "false"}
                      aria-describedby={errors.time ? `${baseId}-time-err` : undefined}
                      className="field-input min-h-[2.9rem]"
                      {...register("time")}
                    >
                      {timeOptions.map((slot) => (
                        <option key={slot} value={slot}>
                          {slot} (Sri Lanka time)
                        </option>
                      ))}
                    </select>
                    {errors.time && (
                      <p id={`${baseId}-time-err`} className="mt-1 text-xs font-semibold text-orange-700">
                        {errors.time.message}
                      </p>
                    )}
                  </div>
                </div>

                {/* Compact schedule info strip */}
                <p className="mt-2 flex items-center gap-1.5 text-xs text-ink/65">
                  <Clock className="h-3.5 w-3.5 shrink-0 text-teal" aria-hidden="true" />
                  {service === "rental" ? (
                    <span>
                      Expected return:{" "}
                      <strong className="text-ocean">{returnWall ? formatWall(returnWall) : "—"}</strong> · Open{" "}
                      {business.hours.open}–{business.hours.close}
                    </span>
                  ) : selectedLesson?.kind === "package" ? (
                    <span>
                      Duration: <strong className="text-ocean">{formatLessonDuration(selectedLesson)}</strong> · Open{" "}
                      {business.hours.open}–{business.hours.close}
                    </span>
                  ) : (
                    <span>
                      Book any time between {business.hours.open} and {business.hours.close} (Sri Lanka time)
                    </span>
                  )}
                </p>
              </div>

              {/* B. Your Details */}
              <div className="mt-5 border-t border-ocean/10 pt-5">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-teal">2. Your details</p>
                <div className="mt-3 space-y-3">
                  <div>
                    <label htmlFor={`${baseId}-name`} className="mb-1 block text-xs font-bold text-ocean sm:text-sm">
                      Full name <span className="text-sunset">*</span>
                    </label>
                    <input
                      id={`${baseId}-name`}
                      type="text"
                      autoComplete="name"
                      placeholder="e.g. Alex Taylor"
                      aria-invalid={errors.name ? "true" : "false"}
                      aria-describedby={errors.name ? `${baseId}-name-err` : undefined}
                      className="field-input min-h-[2.9rem]"
                      {...register("name")}
                    />
                    {errors.name && (
                      <p id={`${baseId}-name-err`} className="mt-1 text-xs font-semibold text-orange-700">
                        {errors.name.message}
                      </p>
                    )}
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2 sm:gap-4">
                    <div>
                      <label htmlFor={`${baseId}-wa`} className="mb-1 block text-xs font-bold text-ocean sm:text-sm">
                        WhatsApp number <span className="text-sunset">*</span>
                      </label>
                      <input
                        id={`${baseId}-wa`}
                        type="tel"
                        autoComplete="tel"
                        placeholder="+44 7700 900123"
                        aria-invalid={errors.whatsapp ? "true" : "false"}
                        aria-describedby={errors.whatsapp ? `${baseId}-wa-err` : `${baseId}-wa-hint`}
                        className="field-input min-h-[2.9rem]"
                        {...register("whatsapp")}
                      />
                      {errors.whatsapp ? (
                        <p id={`${baseId}-wa-err`} className="mt-1 text-xs font-semibold text-orange-700">
                          {errors.whatsapp.message}
                        </p>
                      ) : (
                        <p id={`${baseId}-wa-hint`} className="mt-1 text-[0.7rem] text-ink/55">
                          Include country code (e.g. +94, +44, +49).
                        </p>
                      )}
                    </div>

                    <div>
                      <label htmlFor={`${baseId}-email`} className="mb-1 block text-xs font-bold text-ocean sm:text-sm">
                        Email <span className="font-normal text-ink/50">(optional)</span>
                      </label>
                      <input
                        id={`${baseId}-email`}
                        type="email"
                        autoComplete="email"
                        placeholder="you@example.com"
                        aria-invalid={errors.email ? "true" : "false"}
                        aria-describedby={errors.email ? `${baseId}-email-err` : undefined}
                        className="field-input min-h-[2.9rem]"
                        {...register("email")}
                      />
                      {errors.email && (
                        <p id={`${baseId}-email-err`} className="mt-1 text-xs font-semibold text-orange-700">
                          {errors.email.message}
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    <div className="mb-1 flex items-baseline justify-between">
                      <label htmlFor={`${baseId}-notes`} className="block text-xs font-bold text-ocean sm:text-sm">
                        Notes or surf level <span className="font-normal text-ink/50">(optional)</span>
                      </label>
                      <span className="text-[0.7rem] text-ink/50">{notes.length}/500</span>
                    </div>
                    <textarea
                      id={`${baseId}-notes`}
                      rows={2}
                      maxLength={500}
                      placeholder="Experience level, rash vest size, or any questions…"
                      aria-invalid={errors.notes ? "true" : "false"}
                      className="field-input resize-y"
                      {...register("notes")}
                    />
                  </div>

                  {/* Terms checkbox */}
                  <div className="rounded-2xl bg-sand-50 p-3.5 ring-1 ring-ocean/10">
                    <label className="flex cursor-pointer items-start gap-2.5">
                      <input
                        id={`${baseId}-terms`}
                        type="checkbox"
                        aria-invalid={errors.acceptTerms ? "true" : "false"}
                        aria-describedby={errors.acceptTerms ? `${baseId}-terms-err` : undefined}
                        className="mt-0.5 h-5 w-5 shrink-0 accent-ocean"
                        {...register("acceptTerms")}
                      />
                      <span className="text-xs leading-relaxed text-ink/80 sm:text-sm">
                        I understand we confirm manually, sign a quick beach agreement on arrival, and I accept the{" "}
                        <Link
                          href="/rental-terms/"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-bold text-teal underline underline-offset-2"
                        >
                          Rental &amp; Lesson Terms
                        </Link>{" "}
                        and{" "}
                        <Link
                          href="/privacy-policy/"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-bold text-teal underline underline-offset-2"
                        >
                          Privacy Policy
                        </Link>
                        . <span className="text-sunset">*</span>
                      </span>
                    </label>
                    {errors.acceptTerms && (
                      <p id={`${baseId}-terms-err`} className="mt-1.5 pl-7 text-xs font-semibold text-orange-700">
                        {errors.acceptTerms.message}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* C. Confirm & Book CTA */}
              <div className="mt-6 space-y-3 rounded-3xl bg-ocean p-5 text-white sm:p-6">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="text-xs text-white/75 sm:text-sm">Estimated total (pay on the beach)</span>
                  <span className="font-display text-2xl font-bold text-sunset sm:text-3xl">
                    {estimate ? formatLKR(estimate.total) : "TBC"}
                  </span>
                </div>

                <button
                  type="submit"
                  disabled={sending}
                  className={buttonClass("primary", "lg", "min-h-[3.3rem] w-full text-base")}
                >
                  {sending ? (
                    <>
                      <Loader2 className="h-5 w-5 motion-safe:animate-spin" aria-hidden="true" />
                      Sending booking request…
                    </>
                  ) : (
                    <>
                      <Send className="h-5 w-5" aria-hidden="true" />
                      Confirm &amp; Book Now
                    </>
                  )}
                </button>

                <p className="text-center text-[0.7rem] leading-relaxed text-white/75 sm:text-xs">
                  No online payment required. Your booking is emailed automatically, with 1-click WhatsApp &amp; receipt
                  download right after.
                </p>
              </div>

              {/* Status banners if closed popup */}
              {emailResult?.ok && (
                <div role="status" className="mt-4 flex items-start gap-3 rounded-2xl border border-teal/30 bg-teal/10 p-4 text-sm text-ocean">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-teal" aria-hidden="true" />
                  <div className="flex-1">
                    <p className="font-bold">Booking enquiry sent ({activeRef})</p>
                    <p className="mt-1 text-xs text-ink/80 sm:text-sm">
                      Our team will contact you within a few hours to confirm your booking.
                    </p>
                    <div className="mt-2.5 flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={() => void handleDownloadReceipt()}
                        className="inline-flex items-center gap-1 text-xs font-bold text-ocean underline underline-offset-2"
                      >
                        <Download className="h-3.5 w-3.5 text-sunset" aria-hidden="true" />
                        {receiptState === "saved" ? "Receipt saved!" : "Download receipt"}
                      </button>
                      <button
                        type="button"
                        onClick={openConfirmationPopup}
                        className="inline-flex items-center gap-1 text-xs font-bold text-teal underline underline-offset-2"
                      >
                        Open WhatsApp popup
                      </button>
                      <button
                        type="button"
                        onClick={startNewEnquiry}
                        className="inline-flex items-center gap-1 text-xs font-bold text-ink/65 underline underline-offset-2"
                      >
                        New booking
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {emailResult && !emailResult.ok && (
                <div role="alert" className="mt-4 flex items-start gap-3 rounded-2xl border border-orange-300 bg-orange-50 p-4 text-xs text-orange-950 sm:text-sm">
                  <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-orange-700" aria-hidden="true" />
                  <div>
                    <p className="font-bold">Email could not be sent automatically</p>
                    <p className="mt-1 text-orange-900/90">
                      Use the 1-click WhatsApp button or download your receipt below to send directly.
                    </p>
                  </div>
                </div>
              )}

              {/* Desktop Back link */}
              <div className="mt-5 hidden items-center justify-between border-t border-ocean/10 pt-4 lg:flex">
                <button
                  type="button"
                  onClick={backToChoose}
                  className={buttonClass("ghost", "sm", "border border-ocean/15")}
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Change service
                </button>
                <button
                  type="button"
                  onClick={() => void handleDownloadReceipt()}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-ocean/75 hover:text-ocean"
                >
                  <Download className="h-3.5 w-3.5 text-sunset" aria-hidden="true" />
                  {receiptState === "saved" ? "Receipt saved!" : "Download receipt"}
                </button>
              </div>
            </section>
          )}
        </form>

        {/* Sticky desktop estimate & reassurance sidebar */}
        <aside className="hidden space-y-5 lg:sticky lg:top-28 lg:block" aria-label="Booking summary">
          <div className="rounded-[2rem] bg-ocean p-7 text-white shadow-lift">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-teal-200">Live estimate</p>
              {reference && <span className="font-mono text-xs text-white/75">{reference}</span>}
            </div>

            <p className="mt-3 font-display text-4xl font-bold">
              {estimate ? formatLKR(estimate.total) : "TBC"}
            </p>
            {estimate && (
              <p className="mt-1 text-xs text-white/70">
                {service === "lesson"
                  ? `${participants} × ${formatLKR(estimate.rate)} per surfer`
                  : `${quantity} ${quantity === 1 ? "board" : "boards"} × ${durationLabel(period, duration)} × ${formatLKR(estimate.rate)}`}
              </p>
            )}

            <dl className="mt-6 space-y-2.5 border-t border-white/15 pt-5 text-sm">
              <div className="flex justify-between gap-3">
                <dt className="text-white/65">Booking</dt>
                <dd className="text-right font-semibold">
                  {service === "lesson"
                    ? selectedLesson?.name ?? "Surf Lesson"
                    : `Board rental (${periodCfg.label})`}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-white/65">{service === "lesson" ? "Surfers" : "Details"}</dt>
                <dd className="text-right font-semibold">
                  {service === "lesson"
                    ? `${participants} ${participants === 1 ? "surfer" : "surfers"}`
                    : `${quantity} ${quantity === 1 ? "board" : "boards"} · ${durationLabel(period, duration)}`}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-white/65">Start</dt>
                <dd className="text-right font-semibold">{date && time ? formatWall({ date, time }) : "Not set"}</dd>
              </div>
              {service === "rental" && (
                <div className="flex justify-between gap-3">
                  <dt className="text-white/65">Return</dt>
                  <dd className="text-right font-semibold">{returnWall ? formatWall(returnWall) : "—"}</dd>
                </div>
              )}
              {service === "lesson" && selectedLesson?.kind === "package" && (
                <div className="flex justify-between gap-3">
                  <dt className="text-white/65">Includes</dt>
                  <dd className="text-right font-semibold">1h/day sun bed + king coconut or water</dd>
                </div>
              )}
            </dl>

            <div className="mt-5 rounded-2xl bg-white/10 p-3.5 text-xs leading-relaxed text-white/85">
              <strong>No online payment:</strong> Confirm on WhatsApp or email within a few hours, sign our quick beach
              agreement, and pay in person.
            </div>
          </div>

          <div className="rounded-3xl bg-white p-6 shadow-soft ring-1 ring-ocean/8">
            <h3 className="flex items-center gap-2 font-display text-base font-bold text-ocean">
              <ShieldCheck className="h-5 w-5 text-sunset" aria-hidden="true" /> How confirmation works
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-ink/75">
              <li>• Sending this form emails your booking request to Salty Waves.</li>
              <li>• Our team contacts you within a few hours to confirm.</li>
              <li>• Download a PNG receipt or send on WhatsApp in 1 click.</li>
            </ul>
          </div>
        </aside>
      </div>

      {/* Sticky mobile bottom checkout bar — instant thumb access without scrolling */}
      <div className="safe-bottom fixed inset-x-0 bottom-0 z-40 border-t border-ocean/12 bg-white/96 px-4 pt-3 shadow-[0_-10px_30px_-10px_rgb(9_11_13/0.2)] backdrop-blur-xl lg:hidden">
        <div className="mx-auto flex max-w-lg items-center justify-between gap-2.5 pb-1">
          <div className="flex min-w-0 items-center gap-2.5">
            {step === 2 && (
              <button
                type="button"
                onClick={backToChoose}
                aria-label="Change booking type"
                className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-ocean/15 bg-sand-50 text-ocean active:scale-95"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
            <div className="min-w-0">
              <p className="text-[0.65rem] font-bold uppercase tracking-wider text-ink/55">
                Est. total · Pay on beach
              </p>
              <p className="truncate font-display text-lg font-bold leading-tight text-ocean">
                {estimate ? formatLKR(estimate.total) : "TBC"}
              </p>
            </div>
          </div>

          {step === 1 ? (
            <button
              type="button"
              onClick={() => void goToDetails()}
              className={buttonClass("primary", "md", "min-h-[2.9rem] shrink-0 px-5 text-sm")}
            >
              Continue
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => void handleConfirmBooking()}
              disabled={sending}
              className={buttonClass("primary", "md", "min-h-[2.9rem] shrink-0 px-5 text-sm")}
            >
              {sending ? (
                <>
                  <Loader2 className="h-4 w-4 motion-safe:animate-spin" aria-hidden="true" />
                  Sending…
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" aria-hidden="true" />
                  Confirm &amp; Book
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {/* Confirmation Popup Modal */}
      <dialog
        ref={confirmDialogRef}
        data-lenis-prevent
        aria-labelledby={`${baseId}-confirm-title`}
        {...({ closedby: "any" } as Record<string, string>)}
        className="lightbox-dialog m-auto w-[min(32rem,92vw)] max-w-none overflow-hidden rounded-[2rem] bg-white p-0 text-ocean shadow-lift"
      >
        <div className="relative bg-ocean px-6 pb-6 pt-7 text-center text-white sm:px-8">
          <button
            type="button"
            onClick={() => confirmDialogRef.current?.close()}
            aria-label="Close confirmation popup"
            className="absolute right-4 top-4 inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/12 text-white transition-colors hover:bg-white/25"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
          <span className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-full bg-[#22C35E]/20 text-[#22C35E] ring-1 ring-[#22C35E]/40">
            <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
          </span>
          <p className="mt-4 font-mono text-xs font-bold uppercase tracking-[0.2em] text-teal-200">
            Reference · {activeRef}
          </p>
          <h3 id={`${baseId}-confirm-title`} className="mt-1.5 font-display text-2xl font-bold sm:text-3xl">
            Booking Enquiry Sent!
          </h3>
        </div>

        <div className="space-y-4 p-6 text-center sm:p-8">
          <p className="text-sm leading-relaxed text-ink/80 sm:text-base">
            Thank you{values.name ? `, ${values.name.trim()}` : ""}! Your enquiry for{" "}
            <strong className="text-ocean">
              {service === "lesson" ? selectedLesson?.name ?? "Surf Lesson" : `Surfboard Rental (${periodCfg.label})`}
            </strong>{" "}
            has been prepared. Our team will contact you <strong>within a few hours</strong> to confirm your booking.
          </p>

          <div className="rounded-2xl bg-sand-50 p-4 text-left text-xs text-ink/75 ring-1 ring-ocean/8">
            <div className="flex justify-between gap-2 py-1">
              <span>Date &amp; time:</span>
              <strong className="text-ocean">{date && time ? formatWall({ date, time }) : "—"}</strong>
            </div>
            <div className="flex justify-between gap-2 border-t border-ocean/8 py-1">
              <span>Estimated total:</span>
              <strong className="text-sunset">{estimate ? formatLKR(estimate.total) : "TBC"}</strong>
            </div>
            <div className="flex justify-between gap-2 border-t border-ocean/8 py-1">
              <span>Status:</span>
              <strong className="text-teal">
                {sending
                  ? "Sending email…"
                  : emailResult?.ok
                    ? "Email sent · We'll confirm within hours"
                    : "Ready · Open WhatsApp below for fastest reply"}
              </strong>
            </div>
          </div>

          <div className="space-y-2.5 pt-1">
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => {
                setWhatsappOpened(true);
                track("enquiry_whatsapp_opened", { service, location: "confirm_modal" });
              }}
              className={buttonClass("whatsapp", "md", "min-h-[3.1rem] w-full text-sm")}
            >
              <MessageCircle className="h-5 w-5" aria-hidden="true" />
              {whatsappOpened ? "Open WhatsApp Again" : "Send on WhatsApp Now"}
              <ExternalLink className="h-3.5 w-3.5 opacity-80" aria-hidden="true" />
            </a>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => void handleDownloadReceipt()}
                disabled={receiptState === "saving"}
                className="inline-flex min-h-[2.75rem] items-center justify-center gap-1.5 rounded-full border border-ocean/20 bg-sand-50 px-3 text-xs font-bold text-ocean transition-colors hover:bg-sand disabled:opacity-60"
              >
                {receiptState === "saving" ? (
                  <Loader2 className="h-3.5 w-3.5 motion-safe:animate-spin" aria-hidden="true" />
                ) : (
                  <Download className="h-3.5 w-3.5 text-sunset" aria-hidden="true" />
                )}
                {receiptState === "saved" ? "Saved!" : "Download receipt"}
              </button>
              <button
                type="button"
                onClick={() => void handleCopy()}
                className="inline-flex min-h-[2.75rem] items-center justify-center gap-1.5 rounded-full border border-ocean/15 bg-white px-3 text-xs font-bold text-ocean transition-colors hover:bg-sand-50"
              >
                <Copy className="h-3.5 w-3.5 text-teal" aria-hidden="true" />
                {copyState === "copied" ? "Copied!" : "Copy text"}
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                confirmDialogRef.current?.close();
                startNewEnquiry();
              }}
              className="inline-flex min-h-[2.4rem] w-full items-center justify-center gap-1.5 rounded-full text-xs font-semibold text-ink/65 transition-colors hover:text-ocean"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              Start a new booking
            </button>
          </div>
        </div>
      </dialog>
    </div>
  );
}
