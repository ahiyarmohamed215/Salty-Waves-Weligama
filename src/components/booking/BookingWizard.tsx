"use client";

import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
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
  User,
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
import type { EnquiryService, LessonKind } from "@/types/booking";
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

type Step = 1 | 2 | 3 | 4;

const STEPS: { id: Step; label: string; short: string; icon: typeof Waves }[] = [
  { id: 1, label: "Service & options", short: "Service", icon: Waves },
  { id: 2, label: "Schedule", short: "Schedule", icon: CalendarDays },
  { id: 3, label: "Your details", short: "Details", icon: User },
  { id: 4, label: "Review & send", short: "Review", icon: Send },
];

const PERIODS: RentalPeriod[] = ["hourly", "daily"];

function tomorrowColombo(): string {
  const today = nowInColombo();
  const parsed = parseWall(today.date, "08:00");
  if (!parsed) return today.date;
  parsed.setUTCDate(parsed.getUTCDate() + 1);
  return toWall(parsed).date;
}

const useIsomorphicLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

export function BookingWizard() {
  const baseId = useId();
  const wizardTopRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const confirmDialogRef = useRef<HTMLDialogElement>(null);

  const [step, setStep] = useState<Step>(1);
  const [lessonTab, setLessonTab] = useState<LessonKind>("lesson");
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

  // Apply URL query prefill (?service=, ?period=, ?session=, ?tab=package) and Asia/Colombo date before paint
  useIsomorphicLayoutEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const serviceParam = params.get("service");
    const sessionParam = params.get("session");
    const tabParam = params.get("tab");
    const periodParam = params.get("period");

    const matchedLesson = sessionParam ? getLessonBySlug(sessionParam) ?? getLessonById(sessionParam) : undefined;
    const wantsPackageTab = tabParam === "package" || matchedLesson?.kind === "package";
    const nextService: EnquiryService =
      serviceParam === "lesson" || serviceParam === "package" || Boolean(matchedLesson) || tabParam === "package"
        ? "lesson"
        : "rental";

    if (nextService === "lesson") {
      setValue("service", "lesson", { shouldValidate: false });
      const s = matchedLesson ?? (wantsPackageTab ? surfPackages[1] ?? surfPackages[0] : singleLessons[0]);
      setLessonTab(s.kind);
      setValue("sessionId", s.id, { shouldValidate: false });
    }

    if (periodParam && PERIODS.includes(periodParam as RentalPeriod)) {
      const p = periodParam as RentalPeriod;
      setValue("period", p, { shouldValidate: false });
      setValue("duration", 1, { shouldValidate: false });
    }

    const today = nowInColombo().date;
    setTodayDate(today);
    if (!getValues("date")) {
      setValue("date", tomorrowColombo(), { shouldValidate: false });
    }
  }, [getValues, setValue]);

  // Watch live values for calculations and summary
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
  const timeOptions = useMemo(() => collectionSlots(), []);

  // Keep estimate live from single pricing source
  const estimate = useMemo(() => {
    if (service === "lesson") {
      return lessonEstimate(sessionId, participants);
    }
    return rentalEstimate(period, duration, quantity);
  }, [service, sessionId, participants, period, duration, quantity]);

  // Expected return / end time in Asia/Colombo
  const returnWall = useMemo(() => {
    if (!date || !time) return null;
    if (service === "lesson") {
      return selectedLesson
        ? expectedLessonEnd(date, time, selectedLesson.durationHours, selectedLesson.days ?? 1)
        : null;
    }
    return expectedReturn(date, time, period, duration);
  }, [date, time, service, selectedLesson, period, duration]);

  // Plain-text summary message for Step 4
  const fullData = getValues();
  const activeRef = reference || "SW-PENDING";
  const enquiryText = useMemo(
    () => (step === 4 ? buildEnquiryMessage({ ...fullData, ...values } as EnquiryFormValues, activeRef) : ""),
    [step, fullData, values, activeRef],
  );
  const waHref = useMemo(() => (enquiryText ? whatsappLink(enquiryText) : whatsappLink()), [enquiryText]);

  function focusHeading(next: Step) {
    setAnnouncement(`Step ${next} of 4: ${STEPS[next - 1].label}`);
    requestAnimationFrame(() => {
      wizardTopRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      headingRef.current?.focus({ preventScroll: true });
    });
  }

  function changePeriod(next: RentalPeriod) {
    setValue("period", next, { shouldValidate: true, shouldTouch: true });
    const cfg = periodConfig[next];
    if (duration < cfg.min || duration > cfg.max) {
      setValue("duration", 1, { shouldValidate: true });
    }
  }

  function changeService(next: EnquiryService) {
    setValue("service", next, { shouldValidate: true });
    if (next === "lesson") {
      const current = getLessonById(sessionId);
      const s = current ?? (lessonTab === "package" ? surfPackages[0] : singleLessons[0]);
      setLessonTab(s.kind);
      setValue("sessionId", s.id);
    }
  }

  function switchLessonTab(nextTab: LessonKind) {
    setLessonTab(nextTab);
    const current = getLessonById(sessionId);
    if (!current || current.kind !== nextTab) {
      const target = nextTab === "package" ? surfPackages[0] : singleLessons[0];
      setValue("sessionId", target.id, { shouldValidate: true });
    }
  }

  async function goNext() {
    if (step === 4) return;
    const fields = STEP_FIELDS[step];
    const ok = await trigger(fields, { shouldFocus: true });
    if (!ok) {
      setAnnouncement("Please check the highlighted fields before continuing.");
      return;
    }
    const next = (step + 1) as Step;
    if (next === 4 && !reference) {
      setReference(generateReference());
    }
    setStep(next);
    track("booking_step", { step: next, service });
    focusHeading(next);
  }

  function goToStep(target: Step) {
    if (target >= step) return;
    setEmailResult(null);
    setStep(target);
    focusHeading(target);
  }

  // Safari light-dismiss fallback for the native confirmation <dialog>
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
      setAnnouncement("Some details need attention before booking.");
      return;
    }
    const ref = reference || generateReference();
    if (!reference) setReference(ref);

    // Open confirmation popup immediately on click so guests see instant feedback & 1-click WhatsApp
    openConfirmationPopup();
    setAnnouncement("Booking request sent! Our team will contact you within a few hours to confirm.");

    // Automatically send email enquiry in the background when EmailJS is configured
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
      setAnnouncement("Enquiry summary copied to clipboard.");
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
        setAnnouncement("Enquiry summary copied to clipboard.");
      } catch {
        setCopyState("failed");
        setAnnouncement("Could not copy automatically. Please select and copy the summary text.");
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
      setAnnouncement("Could not download the receipt image. You can still copy the text summary.");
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
    setLessonTab("lesson");
    setReference("");
    setEmailResult(null);
    setWhatsappOpened(false);
    setCopyState("idle");
    setReceiptState("idle");
    setStep(1);
    focusHeading(1);
  }

  const periodCfg = periodConfig[period];
  const visibleSessions = lessonTab === "package" ? surfPackages : singleLessons;

  return (
    <div ref={wizardTopRef} className="scroll-mt-20">
      {/* Single polite live region for step changes & status announcements */}
      <div aria-live="polite" aria-atomic="true" className="visually-hidden">
        {announcement}
      </div>

      {/* Step progress bar */}
      <nav aria-label="Enquiry progress" className="mb-4 sm:mb-8">
        <ol className="grid grid-cols-4 gap-1.5 sm:gap-4">
          {STEPS.map((s) => {
            const done = step > s.id;
            const current = step === s.id;
            const clickable = done;
            return (
              <li key={s.id}>
                <button
                  type="button"
                  disabled={!clickable}
                  onClick={() => clickable && goToStep(s.id)}
                  aria-current={current ? "step" : undefined}
                  className={cn(
                    "flex w-full flex-col items-center gap-1 rounded-xl border px-1 py-2 text-center transition-colors sm:flex-row sm:gap-2.5 sm:rounded-2xl sm:px-4 sm:py-3.5 sm:text-left",
                    current && "border-ocean bg-ocean text-white shadow-soft",
                    done && "cursor-pointer border-teal/30 bg-white text-ocean hover:border-teal",
                    !current && !done && "cursor-default border-ocean/10 bg-white/60 text-ink/45",
                  )}
                >
                  <span
                    className={cn(
                      "inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[0.7rem] font-bold sm:h-8 sm:w-8 sm:text-xs",
                      current && "bg-sunset text-white",
                      done && "bg-teal text-white",
                      !current && !done && "bg-sand text-ink/50",
                    )}
                  >
                    {done ? <Check className="h-3 w-3 sm:h-4 sm:w-4" aria-hidden="true" /> : s.id}
                  </span>
                  <span className="min-w-0 max-w-full">
                    <span className="hidden truncate font-display text-sm font-bold sm:block">{s.label}</span>
                    <span className="block truncate font-display text-[0.65rem] font-bold sm:hidden">{s.short}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </nav>

      {/* Main grid: form left + sticky estimate summary right */}
      <div className="grid items-start gap-8 lg:grid-cols-[1.45fr_0.9fr]">
        <form
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            if (step < 4) void goNext();
          }}
          className="rounded-3xl bg-white p-4 shadow-soft ring-1 ring-ocean/8 sm:rounded-[2rem] sm:p-9"
        >
          {/* ================= STEP 1: SERVICE & OPTIONS ================= */}
          {step === 1 && (
            <section aria-labelledby={`${baseId}-s1`} className="step-enter">
              <p className="text-[0.7rem] font-bold uppercase tracking-[0.2em] text-teal sm:text-xs">Step 1 of 4</p>
              <h2
                id={`${baseId}-s1`}
                ref={headingRef}
                tabIndex={-1}
                className="mt-1 text-2xl font-bold text-ocean outline-none sm:mt-2 sm:text-4xl"
              >
                Choose rental or surf lesson
              </h2>

              {/* Primary service switch — compact 2-col on mobile */}
              <fieldset className="mt-4 sm:mt-6">
                <legend className="mb-2 text-xs font-bold text-ocean sm:mb-2.5 sm:text-sm">
                  What would you like to book?
                </legend>
                <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
                  {[
                    {
                      value: "rental" as const,
                      icon: Waves,
                      title: "Board Rental",
                      desktopTitle: "Surfboard Rental",
                      desc: `${formatLKR(RENTAL_RATES.hourly)}/hr · ${formatLKR(RENTAL_RATES.daily)}/day`,
                    },
                    {
                      value: "lesson" as const,
                      icon: Sun,
                      title: "Lessons & Packs",
                      desktopTitle: "Surf Lessons & Packages",
                      desc: "Single or multi-day",
                    },
                  ].map((opt) => {
                    const active = service === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => changeService(opt.value)}
                        aria-pressed={active}
                        className={cn(
                          "relative flex flex-col items-start gap-2 rounded-2xl border-2 p-3 text-left transition-all sm:min-h-[4.75rem] sm:flex-row sm:gap-3.5 sm:p-4",
                          active
                            ? "border-sunset bg-sunset/[0.06] text-ocean shadow-sm"
                            : "border-ocean/12 bg-sand-50/70 text-ink/75 hover:border-ocean/25",
                        )}
                      >
                        <div className="flex w-full items-center justify-between sm:w-auto">
                          <span
                            className={cn(
                              "inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl sm:mt-0.5 sm:h-10 sm:w-10",
                              active ? "bg-sunset text-white" : "bg-white text-ocean ring-1 ring-ocean/10",
                            )}
                          >
                            <opt.icon className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
                          </span>
                          {active && (
                            <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-sunset text-white sm:hidden">
                              <Check className="h-3 w-3" aria-hidden="true" />
                            </span>
                          )}
                        </div>
                        <span className="min-w-0 flex-1">
                          <span className="block font-display text-sm font-bold text-ocean sm:hidden">{opt.title}</span>
                          <span className="hidden font-display text-base font-bold text-ocean sm:block">
                            {opt.desktopTitle}
                          </span>
                          <span className="mt-0.5 block text-[0.7rem] leading-snug text-ink/65 sm:text-xs">
                            {opt.desc}
                          </span>
                        </span>
                        {active && (
                          <span className="hidden h-6 w-6 shrink-0 items-center justify-center rounded-full bg-sunset text-white sm:inline-flex">
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              {service === "rental" ? (
                <>
                  {/* Hourly vs Daily rate cards — 2-col side by side on mobile */}
                  <fieldset className="mt-4 sm:mt-7">
                    <legend className="mb-2 text-xs font-bold text-ocean sm:mb-2.5 sm:text-sm">
                      Hourly or daily rental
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
                              "flex flex-col justify-between gap-1.5 rounded-2xl border-2 p-3 text-left transition-all sm:flex-row sm:items-center sm:gap-3 sm:p-4",
                              active
                                ? "border-ocean bg-ocean text-white shadow-soft"
                                : "border-ocean/12 bg-white text-ocean hover:border-ocean/30",
                            )}
                          >
                            <div>
                              <span className="block font-display text-sm font-bold sm:text-lg">
                                {cfg.label}
                                <span className="hidden sm:inline"> rental</span>
                              </span>
                              <span
                                className={cn(
                                  "mt-0.5 block text-[0.7rem] sm:text-xs",
                                  active ? "text-white/75" : "text-ink/60",
                                )}
                              >
                                {cfg.min}–{cfg.max} {cfg.unitPlural}
                              </span>
                            </div>
                            <div className="sm:text-right">
                              <span
                                className={cn(
                                  "font-display text-base font-bold sm:block sm:text-xl",
                                  active ? "text-sunset" : "text-ocean",
                                )}
                              >
                                {formatLKR(cfg.rate)}
                              </span>
                              <span
                                className={cn(
                                  "ml-1 text-[0.7rem] sm:ml-0 sm:text-xs",
                                  active ? "text-white/70" : "text-ink/55",
                                )}
                              >
                                / {cfg.unit}
                              </span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </fieldset>

                  {/* Quantity & duration steppers — compact 2-col side by side on mobile */}
                  <div className="mt-4 grid grid-cols-2 gap-2.5 sm:mt-7 sm:gap-5">
                    <div className="rounded-2xl bg-sand-50 p-3 ring-1 ring-ocean/8 sm:p-5">
                      <label htmlFor={`${baseId}-qty`} className="block text-xs font-bold text-ocean sm:text-sm">
                        Boards
                      </label>
                      <p className="hidden text-xs text-ink/60 sm:block">1 to {MAX_QUANTITY} boards</p>
                      <div className="mt-2.5 flex items-center justify-between gap-1.5 sm:mt-3.5 sm:gap-3">
                        <button
                          type="button"
                          onClick={() => setValue("quantity", Math.max(1, quantity - 1), { shouldValidate: true })}
                          disabled={quantity <= 1}
                          aria-label="Decrease board quantity"
                          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-ocean shadow-sm ring-1 ring-ocean/15 hover:bg-sand disabled:opacity-40 sm:h-12 sm:w-12"
                        >
                          <Minus className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
                        </button>
                        <output id={`${baseId}-qty`} className="text-center font-display text-lg font-bold text-ocean sm:text-2xl">
                          {quantity}
                          <span className="hidden sm:inline"> {quantity === 1 ? "board" : "boards"}</span>
                        </output>
                        <button
                          type="button"
                          onClick={() =>
                            setValue("quantity", Math.min(MAX_QUANTITY, quantity + 1), { shouldValidate: true })
                          }
                          disabled={quantity >= MAX_QUANTITY}
                          aria-label="Increase board quantity"
                          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-ocean shadow-sm ring-1 ring-ocean/15 hover:bg-sand disabled:opacity-40 sm:h-12 sm:w-12"
                        >
                          <Plus className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>

                    <div className="rounded-2xl bg-sand-50 p-3 ring-1 ring-ocean/8 sm:p-5">
                      <label htmlFor={`${baseId}-dur`} className="block text-xs font-bold text-ocean sm:text-sm">
                        How many {periodCfg.unitPlural}?
                      </label>
                      <p className="hidden text-xs text-ink/60 sm:block">
                        {periodCfg.min} to {periodCfg.max} {periodCfg.unitPlural} ({formatLKR(periodCfg.rate)}/{periodCfg.unit})
                      </p>
                      <div className="mt-2.5 flex items-center justify-between gap-1.5 sm:mt-3.5 sm:gap-3">
                        <button
                          type="button"
                          onClick={() =>
                            setValue("duration", Math.max(periodCfg.min, duration - 1), { shouldValidate: true })
                          }
                          disabled={duration <= periodCfg.min}
                          aria-label={`Decrease ${periodCfg.unitPlural}`}
                          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-ocean shadow-sm ring-1 ring-ocean/15 hover:bg-sand disabled:opacity-40 sm:h-12 sm:w-12"
                        >
                          <Minus className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
                        </button>
                        <output id={`${baseId}-dur`} className="text-center font-display text-lg font-bold text-ocean sm:text-2xl">
                          {duration}
                          <span className="ml-1 text-xs font-semibold text-ink/65 sm:hidden">
                            {duration === 1 ? periodCfg.unit : periodCfg.unitPlural}
                          </span>
                          <span className="hidden sm:inline">
                            {" "}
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
                          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-ocean shadow-sm ring-1 ring-ocean/15 hover:bg-sand disabled:opacity-40 sm:h-12 sm:w-12"
                        >
                          <Plus className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
                        </button>
                      </div>
                      {errors.duration && (
                        <p className="mt-2 text-xs font-semibold text-orange-700">{errors.duration.message}</p>
                      )}
                    </div>
                  </div>

                  {/* Beach fitting reassurance */}
                  <div className="mt-4 flex items-start gap-2.5 rounded-2xl bg-teal/8 p-3 text-xs text-ocean ring-1 ring-teal/20 sm:mt-6 sm:gap-3 sm:p-4 sm:text-sm">
                    <Info className="mt-0.5 h-4 w-4 shrink-0 text-teal sm:h-5 sm:w-5" aria-hidden="true" />
                    <p className="leading-relaxed text-ink/80">
                      <strong>We fit your board on Weligama Beach</strong> for your height, level &amp; waves. Leash
                      included.
                    </p>
                  </div>
                </>
              ) : (
                <>
                  {/* Single Lessons vs Multi-Day Packages tab switcher — 2-col on mobile */}
                  <div className="mt-4 sm:mt-7">
                    <p className="mb-2 text-xs font-bold text-ocean sm:mb-2.5 sm:text-sm">
                      Single lesson or surf package?
                    </p>
                    <div
                      role="group"
                      aria-label="Lesson format"
                      className="grid grid-cols-2 gap-1.5 rounded-2xl bg-sand p-1.5"
                    >
                      <button
                        type="button"
                        onClick={() => switchLessonTab("lesson")}
                        aria-pressed={lessonTab === "lesson"}
                        className={cn(
                          "flex min-h-[2.75rem] flex-col items-center justify-center rounded-xl px-2.5 py-2 text-center transition-colors sm:min-h-[3.25rem] sm:px-4",
                          lessonTab === "lesson"
                            ? "bg-ocean text-white shadow-sm"
                            : "text-ocean/80 hover:bg-white/60 hover:text-ocean",
                        )}
                      >
                        <span className="font-display text-xs font-bold sm:text-sm">
                          Single Lessons ({singleLessons.length})
                        </span>
                        <span
                          className={cn(
                            "hidden text-[0.7rem] sm:block",
                            lessonTab === "lesson" ? "text-white/75" : "text-ink/55",
                          )}
                        >
                          Beginner · Group · Intermediate · Private 1-to-1
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => switchLessonTab("package")}
                        aria-pressed={lessonTab === "package"}
                        className={cn(
                          "flex min-h-[2.75rem] flex-col items-center justify-center rounded-xl px-2.5 py-2 text-center transition-colors sm:min-h-[3.25rem] sm:px-4",
                          lessonTab === "package"
                            ? "bg-ocean text-white shadow-sm"
                            : "text-ocean/80 hover:bg-white/60 hover:text-ocean",
                        )}
                      >
                        <span className="inline-flex items-center gap-1 font-display text-xs font-bold sm:gap-1.5 sm:text-sm">
                          <Sparkles className="h-3.5 w-3.5 text-sunset" aria-hidden="true" />
                          Surf Packages ({surfPackages.length})
                        </span>
                        <span
                          className={cn(
                            "hidden text-[0.7rem] sm:block",
                            lessonTab === "package" ? "text-white/75" : "text-ink/55",
                          )}
                        >
                          Daily lesson + 1h free sun bed + king coconut &amp; water
                        </span>
                      </button>
                    </div>
                  </div>

                  {/* Package perks callout when Packages tab is active */}
                  {lessonTab === "package" && (
                    <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 rounded-2xl bg-ocean/5 px-3.5 py-2.5 text-[0.7rem] font-semibold text-ocean ring-1 ring-ocean/10 sm:mt-4 sm:px-4 sm:py-3 sm:text-xs">
                      <span className="inline-flex items-center gap-1.5">
                        <Umbrella className="h-3.5 w-3.5 text-sunset sm:h-4 sm:w-4" aria-hidden="true" /> 1h/day free sun bed
                      </span>
                      <span aria-hidden="true" className="text-ocean/30">·</span>
                      <span className="inline-flex items-center gap-1.5">
                        <Droplets className="h-3.5 w-3.5 text-teal sm:h-4 sm:w-4" aria-hidden="true" /> Free king coconut &amp; water
                      </span>
                    </div>
                  )}

                  {/* Session / Package choice cards — compact horizontal rows on mobile */}
                  <fieldset className="mt-4 sm:mt-5">
                    <legend className="mb-2 text-xs font-bold text-ocean sm:mb-3 sm:text-sm">
                      {lessonTab === "package" ? "Select a surf package" : "Select a surf lesson"}{" "}
                      <span className="hidden font-normal text-ink/60 sm:inline">(board, leash &amp; rash vest included)</span>
                    </legend>
                    <div className="space-y-2 sm:space-y-3">
                      {visibleSessions.map((l) => {
                        const active = sessionId === l.id;
                        return (
                          <label
                            key={l.id}
                            className={cn(
                              "flex cursor-pointer items-center justify-between gap-2.5 rounded-2xl border-2 p-3 transition-all has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-teal has-[:focus-visible]:ring-offset-2 sm:gap-3 sm:p-4",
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
                              onChange={() => {
                                setValue("sessionId", l.id, { shouldValidate: true });
                              }}
                              className="visually-hidden"
                            />
                            <div className="min-w-0 flex-1">
                              <span className="flex flex-wrap items-center gap-1.5 font-display text-sm font-bold text-ocean sm:gap-2 sm:text-lg">
                                {l.name}
                                {l.featured && (
                                  <span className="rounded-full bg-teal/12 px-2 py-0.5 text-[0.6rem] font-bold uppercase tracking-wider text-teal sm:text-[0.65rem]">
                                    Popular
                                  </span>
                                )}
                              </span>
                              <span className="mt-0.5 hidden text-xs text-ink/65 sm:block">{l.short}</span>
                              <span className="mt-0.5 block text-[0.7rem] font-semibold text-teal sm:mt-1 sm:text-xs">
                                {l.kind === "package"
                                  ? `${l.days} lessons · ${l.days}× 1h sun bed · king coconut`
                                  : `${l.groupSize} · ${l.level}`}
                              </span>
                            </div>
                            <div className="flex shrink-0 items-center gap-2 text-right sm:gap-3">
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

                  {/* Participants stepper — compact single row on mobile */}
                  <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl bg-sand-50 px-3.5 py-3 ring-1 ring-ocean/8 sm:mt-6 sm:block sm:max-w-xs sm:p-5">
                    <div>
                      <label htmlFor={`${baseId}-pax`} className="block text-xs font-bold text-ocean sm:text-sm">
                        Number of surfers
                      </label>
                      <p className="text-[0.7rem] text-ink/60 sm:text-xs">1 to {MAX_PARTICIPANTS} participants</p>
                    </div>
                    <div className="flex items-center gap-2.5 sm:mt-3.5 sm:justify-between sm:gap-3">
                      <button
                        type="button"
                        onClick={() =>
                          setValue("participants", Math.max(1, participants - 1), { shouldValidate: true })
                        }
                        disabled={participants <= 1}
                        aria-label="Decrease participants"
                        className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white text-ocean shadow-sm ring-1 ring-ocean/15 hover:bg-sand disabled:opacity-40 sm:h-12 sm:w-12"
                      >
                        <Minus className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
                      </button>
                      <output id={`${baseId}-pax`} className="min-w-[1.75rem] text-center font-display text-xl font-bold text-ocean sm:text-2xl">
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
                        className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white text-ocean shadow-sm ring-1 ring-ocean/15 hover:bg-sand disabled:opacity-40 sm:h-12 sm:w-12"
                      >
                        <Plus className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </>
              )}
            </section>
          )}

          {/* ================= STEP 2: SCHEDULE ================= */}
          {step === 2 && (
            <section aria-labelledby={`${baseId}-s2`} className="step-enter">
              <p className="text-[0.7rem] font-bold uppercase tracking-[0.2em] text-teal sm:text-xs">Step 2 of 4</p>
              <h2
                id={`${baseId}-s2`}
                ref={headingRef}
                tabIndex={-1}
                className="mt-1 text-2xl font-bold text-ocean outline-none sm:mt-2 sm:text-4xl"
              >
                Pick your date &amp; time
              </h2>
              <p className="mt-1.5 text-xs text-ink/70 sm:mt-2 sm:text-sm">
                All times are in <strong>Sri Lanka time (UTC+05:30)</strong>. {business.hours.display}.
              </p>

              <div className="mt-4 grid gap-3.5 sm:mt-7 sm:grid-cols-2 sm:gap-5">
                <div>
                  <label htmlFor={`${baseId}-date`} className="mb-1.5 block text-sm font-bold text-ocean">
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
                    className="field-input min-h-[3rem]"
                    {...register("date")}
                  />
                  {errors.date && (
                    <p id={`${baseId}-date-err`} className="mt-1.5 text-sm font-semibold text-orange-700">
                      {errors.date.message}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor={`${baseId}-time`} className="mb-1.5 block text-sm font-bold text-ocean">
                    {service === "lesson" ? "Start time (Sri Lanka)" : "Collection time (Sri Lanka)"}
                  </label>
                  <select
                    id={`${baseId}-time`}
                    aria-invalid={errors.time ? "true" : "false"}
                    aria-describedby={errors.time ? `${baseId}-time-err` : undefined}
                    className="field-input min-h-[3rem]"
                    {...register("time")}
                  >
                    {timeOptions.map((slot) => (
                      <option key={slot} value={slot}>
                        {slot} (Sri Lanka time)
                      </option>
                    ))}
                  </select>
                  {errors.time && (
                    <p id={`${baseId}-time-err`} className="mt-1.5 text-sm font-semibold text-orange-700">
                      {errors.time.message}
                    </p>
                  )}
                </div>
              </div>

              {/* Calculated return preview */}
              <div className="mt-4 rounded-2xl bg-sand p-3.5 ring-1 ring-ocean/8 sm:mt-7 sm:p-5">
                <div className="flex items-start gap-3">
                  <Clock className="mt-0.5 h-5 w-5 shrink-0 text-teal" aria-hidden="true" />
                  <div className="text-sm">
                    <p className="font-bold text-ocean">Expected schedule</p>
                    <p className="mt-1 text-ink/80">
                      <span className="font-semibold">Start:</span>{" "}
                      {date && time ? `${formatWall({ date, time })} Sri Lanka time` : "Choose a date & time"}
                    </p>
                    {service === "rental" ? (
                      <p className="mt-0.5 text-ink/80">
                        <span className="font-semibold">Expected return:</span>{" "}
                        {returnWall ? `${formatWall(returnWall)} Sri Lanka time` : "—"}
                      </p>
                    ) : selectedLesson?.kind === "package" ? (
                      <p className="mt-0.5 text-ink/80">
                        <span className="font-semibold">Package duration:</span> {formatLessonDuration(selectedLesson)}
                      </p>
                    ) : null}
                    <p className="mt-2 text-xs text-ink/60">
                      Book any time between {business.hours.open} and {business.hours.close} (Sri Lanka time). Hourly
                      rentals finish by closing time ({business.hours.close}).
                    </p>
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* ================= STEP 3: CUSTOMER DETAILS ================= */}
          {step === 3 && (
            <section aria-labelledby={`${baseId}-s3`} className="step-enter">
              <p className="text-[0.7rem] font-bold uppercase tracking-[0.2em] text-teal sm:text-xs">Step 3 of 4</p>
              <h2
                id={`${baseId}-s3`}
                ref={headingRef}
                tabIndex={-1}
                className="mt-1 text-2xl font-bold text-ocean outline-none sm:mt-2 sm:text-4xl"
              >
                Your contact details
              </h2>
              <p className="mt-1.5 text-xs text-ink/70 sm:mt-2 sm:text-sm">
                No account or payment needed — just how we can confirm your booking.
              </p>

              <div className="mt-4 space-y-3.5 sm:mt-7 sm:space-y-5">
                <div>
                  <label htmlFor={`${baseId}-name`} className="mb-1.5 block text-sm font-bold text-ocean">
                    Full name <span className="text-sunset">*</span>
                  </label>
                  <input
                    id={`${baseId}-name`}
                    type="text"
                    autoComplete="name"
                    placeholder="e.g. Alex Taylor"
                    aria-invalid={errors.name ? "true" : "false"}
                    aria-describedby={errors.name ? `${baseId}-name-err` : undefined}
                    className="field-input"
                    {...register("name")}
                  />
                  {errors.name && (
                    <p id={`${baseId}-name-err`} className="mt-1.5 text-sm font-semibold text-orange-700">
                      {errors.name.message}
                    </p>
                  )}
                </div>

                <div className="grid gap-3.5 sm:grid-cols-2 sm:gap-5">
                  <div>
                    <label htmlFor={`${baseId}-wa`} className="mb-1.5 block text-sm font-bold text-ocean">
                      WhatsApp number <span className="text-sunset">*</span>
                    </label>
                    <input
                      id={`${baseId}-wa`}
                      type="tel"
                      autoComplete="tel"
                      placeholder="+44 7700 900123"
                      aria-invalid={errors.whatsapp ? "true" : "false"}
                      aria-describedby={errors.whatsapp ? `${baseId}-wa-err` : `${baseId}-wa-hint`}
                      className="field-input"
                      {...register("whatsapp")}
                    />
                    {errors.whatsapp ? (
                      <p id={`${baseId}-wa-err`} className="mt-1.5 text-sm font-semibold text-orange-700">
                        {errors.whatsapp.message}
                      </p>
                    ) : (
                      <p id={`${baseId}-wa-hint`} className="mt-1 text-xs text-ink/55">
                        Include your country code (e.g. +94, +44, +49, +61).
                      </p>
                    )}
                  </div>

                  <div>
                    <label htmlFor={`${baseId}-email`} className="mb-1.5 block text-sm font-bold text-ocean">
                      Email address <span className="font-normal text-ink/50">(optional)</span>
                    </label>
                    <input
                      id={`${baseId}-email`}
                      type="email"
                      autoComplete="email"
                      placeholder="you@example.com"
                      aria-invalid={errors.email ? "true" : "false"}
                      aria-describedby={errors.email ? `${baseId}-email-err` : undefined}
                      className="field-input"
                      {...register("email")}
                    />
                    {errors.email && (
                      <p id={`${baseId}-email-err`} className="mt-1.5 text-sm font-semibold text-orange-700">
                        {errors.email.message}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <div className="mb-1.5 flex items-baseline justify-between">
                    <label htmlFor={`${baseId}-notes`} className="block text-sm font-bold text-ocean">
                      Special requests or experience level{" "}
                      <span className="font-normal text-ink/50">(optional)</span>
                    </label>
                    <span className="text-xs text-ink/50">{notes.length}/500</span>
                  </div>
                  <textarea
                    id={`${baseId}-notes`}
                    rows={2}
                    maxLength={500}
                    placeholder="Surf experience, rash vest size, or any questions…"
                    aria-invalid={errors.notes ? "true" : "false"}
                    aria-describedby={errors.notes ? `${baseId}-notes-err` : undefined}
                    className="field-input resize-y"
                    {...register("notes")}
                  />
                  {errors.notes && (
                    <p id={`${baseId}-notes-err`} className="mt-1.5 text-sm font-semibold text-orange-700">
                      {errors.notes.message}
                    </p>
                  )}
                </div>

                {/* Rental terms & privacy acknowledgement */}
                <div className="rounded-2xl bg-sand-50 p-4 ring-1 ring-ocean/10">
                  <label className="flex cursor-pointer items-start gap-3">
                    <input
                      id={`${baseId}-terms`}
                      type="checkbox"
                      aria-invalid={errors.acceptTerms ? "true" : "false"}
                      aria-describedby={errors.acceptTerms ? `${baseId}-terms-err` : undefined}
                      className="mt-1 h-5 w-5 shrink-0 accent-ocean"
                      {...register("acceptTerms")}
                    />
                    <span className="text-sm leading-relaxed text-ink/80">
                      I understand this is an <strong>enquiry (not an instant booking)</strong>, that I&apos;ll sign a
                      brief safety agreement on-site before taking a board or starting a lesson, and I accept the{" "}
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
                    <p id={`${baseId}-terms-err`} className="mt-2 pl-8 text-sm font-semibold text-orange-700">
                      {errors.acceptTerms.message}
                    </p>
                  )}
                </div>
              </div>
            </section>
          )}

          {/* ================= STEP 4: REVIEW & SEND ================= */}
          {step === 4 && (
            <section aria-labelledby={`${baseId}-s4`} className="step-enter">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-[0.7rem] font-bold uppercase tracking-[0.2em] text-teal sm:text-xs">Step 4 of 4</p>
                <span className="rounded-full bg-ocean px-3 py-1 font-mono text-[0.7rem] font-bold text-white sm:px-3.5 sm:text-xs">
                  Ref: {activeRef}
                </span>
              </div>
              <h2
                id={`${baseId}-s4`}
                ref={headingRef}
                tabIndex={-1}
                className="mt-1 text-2xl font-bold text-ocean outline-none sm:mt-2 sm:text-4xl"
              >
                Review &amp; send your enquiry
              </h2>
              <p className="mt-2 text-sm text-ink/70">
                Check your details below and tap <strong>Confirm &amp; Book Now</strong> — we&apos;ll receive your
                enquiry automatically and give you a 1-click WhatsApp link for the fastest confirmation.
              </p>

              {/* Summary blocks with Edit links */}
              <div className="mt-6 space-y-3">
                <div className="flex items-start justify-between gap-4 rounded-2xl bg-sand-50 p-4 ring-1 ring-ocean/8">
                  <div className="text-sm">
                    <p className="text-xs font-bold uppercase tracking-wider text-teal">1. Selection</p>
                    {service === "lesson" ? (
                      <>
                        <p className="mt-1 font-display text-base font-bold text-ocean">
                          {selectedLesson?.name ?? "Surf lesson"}
                        </p>
                        <p className="text-ink/70">
                          {participants} {participants === 1 ? "surfer" : "surfers"} ·{" "}
                          {selectedLesson ? formatLessonDuration(selectedLesson) : "—"}
                        </p>
                      </>
                    ) : (
                      <>
                        <p className="mt-1 font-display text-base font-bold text-ocean">
                          Surfboard Rental ({periodCfg.label})
                        </p>
                        <p className="text-ink/70">
                          {quantity} {quantity === 1 ? "board" : "boards"} · {durationLabel(period, duration)} ·{" "}
                          {formatLKR(periodCfg.rate)}/{periodCfg.unit}
                        </p>
                      </>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => goToStep(1)}
                    className="inline-flex min-h-[2.25rem] items-center gap-1 rounded-full bg-white px-3 text-xs font-bold text-ocean ring-1 ring-ocean/15 hover:bg-sand"
                  >
                    <Edit3 className="h-3.5 w-3.5" aria-hidden="true" /> Edit
                  </button>
                </div>

                <div className="flex items-start justify-between gap-4 rounded-2xl bg-sand-50 p-4 ring-1 ring-ocean/8">
                  <div className="text-sm">
                    <p className="text-xs font-bold uppercase tracking-wider text-teal">2. Schedule (Sri Lanka time)</p>
                    <p className="mt-1 font-bold text-ocean">{formatWall({ date, time })}</p>
                    {service === "rental" && (
                      <p className="text-ink/70">Expected return: {formatWall(returnWall)}</p>
                    )}
                    {service === "lesson" && selectedLesson?.kind === "package" && (
                      <p className="text-ink/70">{formatLessonDuration(selectedLesson)}</p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => goToStep(2)}
                    className="inline-flex min-h-[2.25rem] items-center gap-1 rounded-full bg-white px-3 text-xs font-bold text-ocean ring-1 ring-ocean/15 hover:bg-sand"
                  >
                    <Edit3 className="h-3.5 w-3.5" aria-hidden="true" /> Edit
                  </button>
                </div>

                <div className="flex items-start justify-between gap-4 rounded-2xl bg-sand-50 p-4 ring-1 ring-ocean/8">
                  <div className="text-sm">
                    <p className="text-xs font-bold uppercase tracking-wider text-teal">3. Contact</p>
                    <p className="mt-1 font-bold text-ocean">{values.name}</p>
                    <p className="text-ink/70">
                      WhatsApp: {values.whatsapp?.trim() || "Not provided"} · Email:{" "}
                      {values.email?.trim() || "Not provided"}
                    </p>
                    {values.notes?.trim() && (
                      <p className="mt-1 text-xs text-ink/65">Notes: {values.notes.trim()}</p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => goToStep(3)}
                    className="inline-flex min-h-[2.25rem] items-center gap-1 rounded-full bg-white px-3 text-xs font-bold text-ocean ring-1 ring-ocean/15 hover:bg-sand"
                  >
                    <Edit3 className="h-3.5 w-3.5" aria-hidden="true" /> Edit
                  </button>
                </div>
              </div>

              {/* Single primary Booking action */}
              <div className="mt-7 space-y-3 rounded-3xl bg-ocean p-6 text-white">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="text-sm text-white/75">Estimated total (pay on the beach)</span>
                  <span className="font-display text-3xl font-bold text-sunset">
                    {estimate ? formatLKR(estimate.total) : "TBC"}
                  </span>
                </div>

                <div className="pt-2">
                  <button
                    type="button"
                    onClick={handleConfirmBooking}
                    disabled={sending}
                    className={buttonClass("primary", "lg", "min-h-[3.5rem] w-full text-base")}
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
                </div>

                <p className="text-center text-xs leading-relaxed text-white/75">
                  No online payment required. Your booking is sent automatically, with 1-click WhatsApp ready on the
                  next screen.
                </p>
              </div>

              {/* Honest delivery feedback banners */}
              {emailResult?.ok && (
                <div role="status" className="mt-4 flex items-start gap-3 rounded-2xl border border-teal/30 bg-teal/10 p-4 text-sm text-ocean">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-teal" aria-hidden="true" />
                  <div>
                    <p className="font-bold">Enquiry received by email ({activeRef})</p>
                    <p className="mt-1 text-ink/80">{emailResult.message}</p>
                    <button
                      type="button"
                      onClick={startNewEnquiry}
                      className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-teal underline underline-offset-2"
                    >
                      <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" /> Start a new enquiry
                    </button>
                  </div>
                </div>
              )}

              {emailResult && !emailResult.ok && (
                <div role="alert" className="mt-4 flex items-start gap-3 rounded-2xl border border-orange-300 bg-orange-50 p-4 text-sm text-orange-950">
                  <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-orange-700" aria-hidden="true" />
                  <div>
                    <p className="font-bold">Email was not sent</p>
                    <p className="mt-1 text-orange-900/90">{emailResult.message}</p>
                  </div>
                </div>
              )}

              {whatsappOpened && (
                <div role="status" className="mt-4 flex items-start gap-3 rounded-2xl border border-ocean/15 bg-sand p-4 text-sm text-ocean">
                  <Info className="mt-0.5 h-5 w-5 shrink-0 text-teal" aria-hidden="true" />
                  <div>
                    <p className="font-bold">WhatsApp opened — remember to press Send</p>
                    <p className="mt-1 text-ink/75">
                      We can&apos;t tell automatically whether the message was sent in WhatsApp. Once you press Send
                      with reference <strong>{activeRef}</strong>, our team will confirm availability manually.
                    </p>
                  </div>
                </div>
              )}

              {/* Exact message preview + quick receipt download */}
              <div className="mt-5 flex flex-wrap items-center justify-between gap-2.5">
                <button
                  type="button"
                  onClick={() => void handleDownloadReceipt()}
                  disabled={receiptState === "saving"}
                  className="inline-flex min-h-[2.5rem] items-center gap-1.5 rounded-full border border-ocean/15 bg-white px-4 text-xs font-bold text-ocean shadow-xs transition-colors hover:bg-sand disabled:opacity-60"
                >
                  {receiptState === "saving" ? (
                    <Loader2 className="h-3.5 w-3.5 motion-safe:animate-spin" aria-hidden="true" />
                  ) : (
                    <Download className="h-3.5 w-3.5 text-sunset" aria-hidden="true" />
                  )}
                  {receiptState === "saved" ? "Receipt saved!" : "Download receipt"}
                </button>
                <button
                  type="button"
                  onClick={() => void handleCopy()}
                  className="inline-flex min-h-[2.5rem] items-center gap-1.5 rounded-full border border-ocean/15 bg-sand-50 px-4 text-xs font-bold text-ocean transition-colors hover:bg-sand"
                >
                  <Copy className="h-3.5 w-3.5 text-teal" aria-hidden="true" />
                  {copyState === "copied" ? "Copied!" : "Copy summary"}
                </button>
              </div>

              <details className="mt-3 rounded-2xl bg-sand-50 ring-1 ring-ocean/10">
                <summary className="cursor-pointer px-4 py-3 text-xs font-bold uppercase tracking-wider text-ocean">
                  Preview exact message text
                </summary>
                <pre className="overflow-x-auto whitespace-pre-wrap border-t border-ocean/10 px-4 py-3 font-mono text-xs leading-relaxed text-ink/80">
                  {enquiryText}
                </pre>
              </details>
            </section>
          )}

          {/* Step navigation footer (desktop only — mobile uses the sticky bottom bar below) */}
          <div className="mt-6 hidden items-center justify-between gap-3 border-t border-ocean/10 pt-6 lg:flex">
            {step > 1 ? (
              <button
                type="button"
                onClick={() => goToStep((step - 1) as Step)}
                className={buttonClass("ghost", "md", "border border-ocean/15")}
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back
              </button>
            ) : (
              <span />
            )}

            {step < 4 && (
              <button type="button" onClick={() => void goNext()} className={buttonClass("primary", "lg")}>
                {step === 3 ? "Review enquiry" : "Continue"} <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </form>

        {/* Sticky desktop estimate & reassurance sidebar (hidden on mobile; live estimate is in the sticky bottom bar) */}
        <aside className="hidden space-y-5 lg:sticky lg:top-28 lg:block" aria-label="Enquiry summary">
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
                <dt className="text-white/65">Service</dt>
                <dd className="text-right font-semibold">
                  {service === "lesson"
                    ? selectedLesson?.kind === "package"
                      ? "Multi-day surf package"
                      : "Surf lesson"
                    : `Board rental (${periodCfg.label})`}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-white/65">
                  {service === "lesson" ? (selectedLesson?.kind === "package" ? "Package" : "Lesson") : "Quantity"}
                </dt>
                <dd className="text-right font-semibold">
                  {service === "lesson"
                    ? selectedLesson?.name ?? "—"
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
                  <dt className="text-white/65">Package</dt>
                  <dd className="text-right font-semibold">{selectedLesson.days} days</dd>
                </div>
              )}
            </dl>

            <div className="mt-5 rounded-2xl bg-white/10 p-3.5 text-xs leading-relaxed text-white/85">
              <strong>Status:</strong> Awaiting manual confirmation. Final schedule and availability are confirmed by
              Salty Waves on WhatsApp or email.
            </div>
          </div>

          <div className="rounded-3xl bg-white p-6 shadow-soft ring-1 ring-ocean/8">
            <h3 className="flex items-center gap-2 font-display text-base font-bold text-ocean">
              <ShieldCheck className="h-5 w-5 text-sunset" aria-hidden="true" /> How confirmation works
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-ink/75">
              <li>• Sending this form submits your booking enquiry.</li>
              <li>• Our team will contact you within a few hours to confirm your booking.</li>
              <li>• No online payment required — sign our Customer Agreement &amp; pay on the beach.</li>
            </ul>
          </div>
        </aside>
      </div>

      {/* Sticky mobile checkout bar — instant thumb access without scrolling */}
      <div className="safe-bottom fixed inset-x-0 bottom-0 z-40 border-t border-ocean/12 bg-white/96 px-4 pt-3 shadow-[0_-10px_30px_-10px_rgb(9_11_13/0.2)] backdrop-blur-xl lg:hidden">
        <div className="mx-auto flex max-w-lg items-center justify-between gap-2.5 pb-1">
          <div className="flex min-w-0 items-center gap-2.5">
            {step > 1 && (
              <button
                type="button"
                onClick={() => goToStep((step - 1) as Step)}
                aria-label="Go to previous step"
                className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-ocean/15 bg-sand-50 text-ocean active:scale-95"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
            <div className="min-w-0">
              <p className="text-[0.65rem] font-bold uppercase tracking-wider text-ink/55">
                Est. total · Step {step}/4
              </p>
              <p className="truncate font-display text-lg font-bold leading-tight text-ocean">
                {estimate ? formatLKR(estimate.total) : "TBC"}
              </p>
            </div>
          </div>

          {step < 4 ? (
            <button
              type="button"
              onClick={() => void goNext()}
              className={buttonClass("primary", "md", "min-h-[2.9rem] shrink-0 px-5 text-sm")}
            >
              {step === 3 ? "Review" : "Continue"}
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
                onClick={handleCopy}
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
              Start a new booking enquiry
            </button>
          </div>
        </div>
      </dialog>
    </div>
  );
}
