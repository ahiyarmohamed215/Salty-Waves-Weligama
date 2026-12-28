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
  Check,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  Loader2,
  MessageCircle,
  Minus,
  Plus,
  RefreshCw,
  X,
} from "lucide-react";
import {
  formatLessonDuration,
  getLessonById,
  getLessonBySlug,
  LESSON_EARLY_ARRIVAL_NOTICE,
  singleLessons,
  surfPackages,
} from "@/data/lessons";
import { MAX_PARTICIPANTS, MAX_QUANTITY, periodConfig } from "@/data/pricing";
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

const SECTIONS: { id: BookingSection; label: string; shortLabel: string }[] = [
  { id: "rental", label: "Board Rental", shortLabel: "Rentals" },
  { id: "lesson", label: "Surf Lessons", shortLabel: "Lessons" },
  { id: "package", label: "Surf Packages", shortLabel: "Packages" },
];

const PERIODS: RentalPeriod[] = ["hourly", "daily"];

function tomorrowColombo(): string {
  const today = nowInColombo();
  const parsed = parseWall(today.date, "08:00");
  if (!parsed) return today.date;
  parsed.setUTCDate(parsed.getUTCDate() + 1);
  return toWall(parsed).date;
}

function RadioDot({ active }: { active: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full border transition-all duration-200",
        active ? "border-ocean bg-ocean" : "border-ocean/30 bg-white",
      )}
    >
      <span
        className={cn(
          "h-1.5 w-1.5 rounded-full bg-white transition-transform duration-200",
          active ? "scale-100" : "scale-0",
        )}
      />
    </span>
  );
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

  const estimate = useMemo(() => {
    if (service === "lesson") {
      return lessonEstimate(sessionId, participants);
    }
    return rentalEstimate(period, duration, quantity);
  }, [service, sessionId, participants, period, duration, quantity]);

  const returnWall = useMemo(() => {
    if (!date || !time) return null;
    if (service === "lesson") {
      return selectedLesson
        ? expectedLessonEnd(date, time, selectedLesson.durationHours, selectedLesson.days ?? 1)
        : null;
    }
    return expectedReturn(date, time, period, duration);
  }, [date, time, service, selectedLesson, period, duration]);

  const fullData = getValues();
  const activeRef = reference || "SW-PENDING";
  const enquiryText = useMemo(
    () => (step === 2 ? buildEnquiryMessage({ ...fullData, ...values } as EnquiryFormValues, activeRef) : ""),
    [step, fullData, values, activeRef],
  );
  const waHref = useMemo(() => (enquiryText ? whatsappLink(enquiryText) : whatsappLink()), [enquiryText]);

  function scrollToWizard(next: Step) {
    setAnnouncement(next === 1 ? "Step 1 of 2: Select your service." : "Step 2 of 2: Date, details and confirm booking.");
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

    openConfirmationPopup();
    setAnnouncement("Booking enquiry sent! Our team will contact you within a few hours to confirm.");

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
      <div aria-live="polite" aria-atomic="true" className="sr-only">
        {announcement}
      </div>

      {/* Minimal editorial 2-step breadcrumb bar */}
      <nav aria-label="Booking progress" className="mb-5 flex items-center gap-3 sm:mb-7">
        <button
          type="button"
          onClick={() => step === 2 && backToChoose()}
          disabled={step === 1}
          aria-current={step === 1 ? "step" : undefined}
          className={cn(
            "inline-flex items-center gap-2 text-xs font-semibold transition-colors sm:text-sm",
            step === 1 ? "text-ocean" : "cursor-pointer text-ink/60 hover:text-ocean",
          )}
        >
          <span
            className={cn(
              "inline-flex h-6 w-6 items-center justify-center rounded-full text-[0.7rem] font-bold tabular-nums",
              step === 1 ? "bg-ocean text-white" : "bg-teal text-white",
            )}
          >
            {step === 2 ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : "1"}
          </span>
          <span>Select experience</span>
        </button>

        <span aria-hidden="true" className="h-px flex-1 max-w-[3.5rem] bg-ocean/15" />

        <span
          aria-current={step === 2 ? "step" : undefined}
          className={cn(
            "inline-flex items-center gap-2 text-xs font-semibold sm:text-sm",
            step === 2 ? "text-ocean" : "text-ink/40",
          )}
        >
          <span
            className={cn(
              "inline-flex h-6 w-6 items-center justify-center rounded-full text-[0.7rem] font-bold tabular-nums",
              step === 2 ? "bg-ocean text-white" : "border border-ocean/20 text-ink/45",
            )}
          >
            2
          </span>
          <span>Schedule &amp; book</span>
        </span>
      </nav>

      {/* Main layout: clean white sheet left + calm editorial summary right */}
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
          className="rounded-3xl border border-ocean/10 bg-white p-5 shadow-[0_14px_40px_-24px_rgb(9_11_13/0.2)] sm:p-9"
        >
          {/* ================= STEP 1: DEDICATED BOOKING SECTIONS ================= */}
          {step === 1 && (
            <section aria-labelledby={`${baseId}-s1`} className="step-enter">
              <div className="flex flex-col gap-4 border-b border-ocean/10 pb-5 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <h2
                    id={`${baseId}-s1`}
                    ref={headingRef}
                    tabIndex={-1}
                    className="font-display text-2xl font-bold tracking-tight text-ocean outline-none sm:text-3xl"
                  >
                    {section === "rental"
                      ? "Surfboard Rental"
                      : section === "lesson"
                        ? "Surf Lessons"
                        : "Surf Packages"}
                  </h2>
                  <p className="mt-1 text-xs text-ink/65 sm:text-sm">
                    {section === "rental"
                      ? "Flat rates across our rack — we fit the right board for you on the sand."
                      : section === "lesson"
                        ? "Coached on Weligama Bay with board, leash & rash vest included."
                        : "Daily surf lesson, 1 hr/day free sun bed, plus fresh cool king coconut or water."}
                  </p>
                </div>
              </div>

              {/* Clean typographic 3-tab segmented switcher (no cliché icons) */}
              <div
                role="tablist"
                aria-label="Booking type"
                className="mt-5 grid grid-cols-3 rounded-xl bg-sand p-1"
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
                        "min-h-[2.65rem] rounded-lg px-2 py-2 font-display text-xs font-bold transition-all sm:px-3 sm:text-sm",
                        active
                          ? "bg-ocean text-white shadow-xs"
                          : "text-ocean/70 hover:text-ocean",
                      )}
                    >
                      <span className="sm:hidden">{sec.shortLabel}</span>
                      <span className="hidden sm:inline">{sec.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* --- SECTION 1: SURFBOARD RENTAL --- */}
              {section === "rental" && (
                <div className="mt-6 space-y-5">
                  <fieldset>
                    <legend className="mb-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-ink/55">
                      Rental rate
                    </legend>
                    <div className="grid grid-cols-2 gap-3">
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
                              "flex flex-col justify-between gap-2 rounded-2xl border p-4 text-left transition-all",
                              active
                                ? "border-ocean bg-sand-50 ring-1 ring-ocean"
                                : "border-ocean/12 bg-white hover:border-ocean/30",
                            )}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <span className="block font-display text-base font-bold text-ocean">
                                  {cfg.label}
                                </span>
                                <span className="text-xs text-ink/55">
                                  {cfg.min}–{cfg.max} {cfg.unitPlural}
                                </span>
                              </div>
                              <RadioDot active={active} />
                            </div>
                            <p className="font-display text-lg font-bold tabular-nums text-ocean sm:text-xl">
                              {formatLKR(cfg.rate)}
                              <span className="ml-1 font-sans text-xs font-normal text-ink/55">/ {cfg.unit}</span>
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </fieldset>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-2xl border border-ocean/10 bg-sand-50/70 p-3.5 sm:p-4">
                      <label htmlFor={`${baseId}-qty`} className="block text-xs font-semibold text-ink/65">
                        Boards
                      </label>
                      <div className="mt-2.5 flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => setValue("quantity", Math.max(1, quantity - 1), { shouldValidate: true })}
                          disabled={quantity <= 1}
                          aria-label="Decrease boards"
                          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-ocean/15 bg-white text-ocean transition-colors hover:bg-sand disabled:opacity-35"
                        >
                          <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <output id={`${baseId}-qty`} className="font-display text-xl font-bold tabular-nums text-ocean">
                          {quantity}
                        </output>
                        <button
                          type="button"
                          onClick={() =>
                            setValue("quantity", Math.min(MAX_QUANTITY, quantity + 1), { shouldValidate: true })
                          }
                          disabled={quantity >= MAX_QUANTITY}
                          aria-label="Increase boards"
                          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-ocean/15 bg-white text-ocean transition-colors hover:bg-sand disabled:opacity-35"
                        >
                          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>

                    <div className="rounded-2xl border border-ocean/10 bg-sand-50/70 p-3.5 sm:p-4">
                      <label htmlFor={`${baseId}-dur`} className="block text-xs font-semibold text-ink/65">
                        {period === "hourly" ? "Hours" : "Days"}
                      </label>
                      <div className="mt-2.5 flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setValue("duration", Math.max(periodCfg.min, duration - 1), { shouldValidate: true })
                          }
                          disabled={duration <= periodCfg.min}
                          aria-label={`Decrease ${periodCfg.unitPlural}`}
                          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-ocean/15 bg-white text-ocean transition-colors hover:bg-sand disabled:opacity-35"
                        >
                          <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <output id={`${baseId}-dur`} className="font-display text-xl font-bold tabular-nums text-ocean">
                          {duration}
                        </output>
                        <button
                          type="button"
                          onClick={() =>
                            setValue("duration", Math.min(periodCfg.max, duration + 1), { shouldValidate: true })
                          }
                          disabled={duration >= periodCfg.max}
                          aria-label={`Increase ${periodCfg.unitPlural}`}
                          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-ocean/15 bg-white text-ocean transition-colors hover:bg-sand disabled:opacity-35"
                        >
                          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </div>

                  <p className="text-xs leading-relaxed text-ink/60">
                    No need to pick board sizes online — our crew matches your board to your height and the day&apos;s
                    waves when you arrive on Weligama Beach. Leash included.
                  </p>
                </div>
              )}

              {/* --- SECTION 2 & 3: SURF LESSONS OR SURF PACKAGES --- */}
              {(section === "lesson" || section === "package") && (
                <div className="mt-6 space-y-5">
                  <fieldset>
                    <legend className="mb-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-ink/55">
                      {section === "package" ? "Choose package" : "Choose lesson"}
                    </legend>
                    <div className="divide-y divide-ocean/10 overflow-hidden rounded-2xl border border-ocean/12">
                      {visibleLessons.map((l) => {
                        const active = sessionId === l.id;
                        return (
                          <label
                            key={l.id}
                            className={cn(
                              "flex cursor-pointer items-start justify-between gap-3.5 p-4 transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-[-2px] has-[:focus-visible]:outline-ocean sm:p-5",
                              active ? "bg-sand-50" : "bg-white hover:bg-sand-50/50",
                            )}
                          >
                            <input
                              type="radio"
                              name="lesson-session-choice"
                              value={l.id}
                              checked={active}
                              onChange={() => setValue("sessionId", l.id, { shouldValidate: true })}
                              className="sr-only"
                            />
                            <div className="flex min-w-0 flex-1 items-start gap-3">
                              <RadioDot active={active} />
                              <div className="min-w-0 flex-1">
                                <span className="flex flex-wrap items-center gap-2 font-display text-base font-bold text-ocean">
                                  {l.name}
                                  {l.featured && (
                                    <span className="rounded-md bg-ocean px-2 py-0.5 text-[0.62rem] font-semibold uppercase tracking-wider text-white">
                                      Most chosen
                                    </span>
                                  )}
                                </span>
                                <span className="mt-1 block text-xs leading-relaxed text-ink/65">
                                  {l.kind === "package"
                                    ? `${l.days} daily 1-hour lessons · 1 hr/day free sun bed · Fresh cool king coconut or water`
                                    : `1 hour · ${l.groupSize} · ${l.level} · Board, leash & rash vest`}
                                </span>
                              </div>
                            </div>
                            <div className="shrink-0 text-right">
                              <span className="block font-display text-base font-bold tabular-nums text-ocean sm:text-lg">
                                {formatLKR(l.pricePerPerson)}
                              </span>
                              <span className="text-[0.7rem] text-ink/50">per surfer</span>
                            </div>
                          </label>
                        );
                      })}
                    </div>
                  </fieldset>

                  {/* Clean horizontal Surfers stepper */}
                  <div className="flex items-center justify-between gap-3 rounded-2xl border border-ocean/10 bg-sand-50/70 px-4 py-3.5">
                    <div>
                      <label htmlFor={`${baseId}-pax`} className="block text-sm font-semibold text-ocean">
                        Surfers
                      </label>
                      <p className="text-xs text-ink/55">1 to {MAX_PARTICIPANTS} people</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() =>
                          setValue("participants", Math.max(1, participants - 1), { shouldValidate: true })
                        }
                        disabled={participants <= 1}
                        aria-label="Decrease surfers"
                        className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-ocean/15 bg-white text-ocean transition-colors hover:bg-sand disabled:opacity-35"
                      >
                        <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <output id={`${baseId}-pax`} className="min-w-[1.5rem] text-center font-display text-lg font-bold tabular-nums text-ocean">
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
                        aria-label="Increase surfers"
                        className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-ocean/15 bg-white text-ocean transition-colors hover:bg-sand disabled:opacity-35"
                      >
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  {/* Compulsory 15-minute early arrival notice for lessons & packages */}
                  <div
                    role="note"
                    className="flex items-start gap-2.5 rounded-2xl border border-sunset/35 bg-sunset/10 px-4 py-3 text-xs leading-relaxed text-ocean"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-sunset" aria-hidden="true" />
                    <p>
                      <strong>Compulsory early arrival:</strong>{" "}
                      {LESSON_EARLY_ARRIVAL_NOTICE.replace(/^Compulsory:\s*/i, "")}
                    </p>
                  </div>
                </div>
              )}

              {/* Desktop Step 1 CTA */}
              <div className="mt-7 hidden items-center justify-between border-t border-ocean/10 pt-5 lg:flex">
                <p className="text-xs text-ink/55">No online payment — confirm manually &amp; pay on the beach.</p>
                <button type="button" onClick={() => void goToDetails()} className={buttonClass("primary", "lg")}>
                  Continue <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </section>
          )}

          {/* ================= STEP 2: DEDICATED QUICK BOOKING SCREEN ================= */}
          {step === 2 && (
            <section aria-labelledby={`${baseId}-s2`} className="step-enter">
              {/* Calm editorial selection header */}
              <div className="rounded-2xl border border-ocean/12 bg-sand-50 p-4 sm:p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-teal">
                      {service === "lesson"
                        ? selectedLesson?.kind === "package"
                          ? "Surf Package"
                          : "Surf Lesson"
                        : "Surfboard Rental"}
                    </p>
                    <h2
                      id={`${baseId}-s2`}
                      ref={headingRef}
                      tabIndex={-1}
                      className="mt-0.5 font-display text-xl font-bold tracking-tight text-ocean outline-none sm:text-2xl"
                    >
                      {service === "lesson"
                        ? selectedLesson?.name ?? "Surf Lesson"
                        : `${periodCfg.label} Surfboard Rental`}
                    </h2>
                    <p className="mt-1 text-xs leading-relaxed text-ink/65">
                      {service === "lesson"
                        ? selectedLesson?.kind === "package"
                          ? `${selectedLesson.days} daily 1-hour lessons · 1 hr/day free sun bed · Fresh cool king coconut or water`
                          : "1-hour lesson · Board, leash & rash vest included"
                        : `${formatLKR(periodCfg.rate)} / ${periodCfg.unit} per board · Fitted on Weligama Beach`}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={backToChoose}
                    className="shrink-0 text-xs font-semibold text-teal underline underline-offset-4 hover:text-ocean"
                  >
                    Change
                  </button>
                </div>

                {/* Inline adjusters specific to the chosen service */}
                {service === "rental" ? (
                  <div className="mt-4 space-y-2.5 border-t border-ocean/10 pt-3.5">
                    <div className="grid grid-cols-2 rounded-lg bg-sand p-0.5">
                      {PERIODS.map((p) => {
                        const active = period === p;
                        return (
                          <button
                            key={p}
                            type="button"
                            onClick={() => changePeriod(p)}
                            className={cn(
                              "rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors",
                              active ? "bg-ocean text-white" : "text-ocean/70 hover:text-ocean",
                            )}
                          >
                            {periodConfig[p].label} · {formatLKR(periodConfig[p].rate)}
                          </button>
                        );
                      })}
                    </div>
                    <div className="grid grid-cols-2 gap-2.5">
                      <div className="flex items-center justify-between rounded-xl border border-ocean/10 bg-white px-3 py-2">
                        <span className="text-xs font-semibold text-ink/70">Boards</span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setValue("quantity", Math.max(1, quantity - 1), { shouldValidate: true })}
                            disabled={quantity <= 1}
                            aria-label="Decrease boards"
                            className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-ocean/15 text-ocean disabled:opacity-35"
                          >
                            <Minus className="h-3 w-3" aria-hidden="true" />
                          </button>
                          <output className="min-w-[1.25rem] text-center font-display text-sm font-bold tabular-nums text-ocean">
                            {quantity}
                          </output>
                          <button
                            type="button"
                            onClick={() =>
                              setValue("quantity", Math.min(MAX_QUANTITY, quantity + 1), { shouldValidate: true })
                            }
                            disabled={quantity >= MAX_QUANTITY}
                            aria-label="Increase boards"
                            className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-ocean/15 text-ocean disabled:opacity-35"
                          >
                            <Plus className="h-3 w-3" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                      <div className="flex items-center justify-between rounded-xl border border-ocean/10 bg-white px-3 py-2">
                        <span className="text-xs font-semibold capitalize text-ink/70">{periodCfg.unitPlural}</span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              setValue("duration", Math.max(periodCfg.min, duration - 1), { shouldValidate: true })
                            }
                            disabled={duration <= periodCfg.min}
                            aria-label={`Decrease ${periodCfg.unitPlural}`}
                            className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-ocean/15 text-ocean disabled:opacity-35"
                          >
                            <Minus className="h-3 w-3" aria-hidden="true" />
                          </button>
                          <output className="min-w-[1.25rem] text-center font-display text-sm font-bold tabular-nums text-ocean">
                            {duration}
                          </output>
                          <button
                            type="button"
                            onClick={() =>
                              setValue("duration", Math.min(periodCfg.max, duration + 1), { shouldValidate: true })
                            }
                            disabled={duration >= periodCfg.max}
                            aria-label={`Increase ${periodCfg.unitPlural}`}
                            className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-ocean/15 text-ocean disabled:opacity-35"
                          >
                            <Plus className="h-3 w-3" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="mt-3.5 flex items-center justify-between gap-3 border-t border-ocean/10 pt-3.5">
                    <div>
                      <p className="text-xs font-semibold text-ocean">Surfers</p>
                      <p className="text-[0.7rem] text-ink/55 tabular-nums">
                        {selectedLesson ? `${formatLKR(selectedLesson.pricePerPerson)} per person` : ""}
                      </p>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() =>
                          setValue("participants", Math.max(1, participants - 1), { shouldValidate: true })
                        }
                        disabled={participants <= 1}
                        aria-label="Decrease surfers"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-ocean/15 bg-white text-ocean disabled:opacity-35"
                      >
                        <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <output className="min-w-[1.5rem] text-center font-display text-base font-bold tabular-nums text-ocean">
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
                        aria-label="Increase surfers"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-ocean/15 bg-white text-ocean disabled:opacity-35"
                      >
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Date & Time */}
              <div className="mt-6">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink/55">Date &amp; time</p>
                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
                  <div>
                    <label htmlFor={`${baseId}-date`} className="mb-1 block text-xs font-semibold text-ocean sm:text-sm">
                      {service === "lesson"
                        ? selectedLesson?.kind === "package"
                          ? "Start date"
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
                    <label htmlFor={`${baseId}-time`} className="mb-1 block text-xs font-semibold text-ocean sm:text-sm">
                      {service === "lesson" ? "Start time" : "Collection time"}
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

                <p className="mt-2 text-xs text-ink/55">
                  {service === "rental" ? (
                    <>
                      Expected return:{" "}
                      <span className="font-semibold text-ocean">{returnWall ? formatWall(returnWall) : "—"}</span> ·
                      Open {business.hours.open}–{business.hours.close} (Sri Lanka time)
                    </>
                  ) : selectedLesson ? (
                    <>
                      {formatLessonDuration(selectedLesson)} · Open daily {business.hours.open}–{business.hours.close}{" "}
                      (Sri Lanka time)
                    </>
                  ) : (
                    <>
                      1-hour lesson · Open daily {business.hours.open}–{business.hours.close} (Sri Lanka time)
                    </>
                  )}
                </p>

                {service === "lesson" && (
                  <div
                    role="note"
                    className="mt-3 flex items-start gap-2.5 rounded-xl border border-sunset/35 bg-sunset/10 px-3.5 py-2.5 text-xs leading-relaxed text-ocean"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-sunset" aria-hidden="true" />
                    <p>
                      <strong>Arrive 15 minutes early (compulsory):</strong> Please be on the beach 15 minutes before
                      your lesson start time to sign in, fit your board &amp; rash vest, and prepare.
                    </p>
                  </div>
                )}
              </div>

              {/* Guest details */}
              <div className="mt-6 border-t border-ocean/10 pt-6">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink/55">Guest details</p>
                <div className="mt-3 space-y-3.5">
                  <div>
                    <label htmlFor={`${baseId}-name`} className="mb-1 block text-xs font-semibold text-ocean sm:text-sm">
                      Full name <span className="text-sunset">*</span>
                    </label>
                    <input
                      id={`${baseId}-name`}
                      type="text"
                      autoComplete="name"
                      placeholder="Alex Taylor"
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

                  <div className="grid gap-3.5 sm:grid-cols-2 sm:gap-4">
                    <div>
                      <label htmlFor={`${baseId}-wa`} className="mb-1 block text-xs font-semibold text-ocean sm:text-sm">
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
                        <p id={`${baseId}-wa-hint`} className="mt-1 text-[0.7rem] text-ink/50">
                          With country code (e.g. +94, +44, +49)
                        </p>
                      )}
                    </div>

                    <div>
                      <label htmlFor={`${baseId}-email`} className="mb-1 block text-xs font-semibold text-ocean sm:text-sm">
                        Email <span className="font-normal text-ink/45">(optional)</span>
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
                      <label htmlFor={`${baseId}-notes`} className="block text-xs font-semibold text-ocean sm:text-sm">
                        Notes <span className="font-normal text-ink/45">(optional)</span>
                      </label>
                      <span className="text-[0.7rem] tabular-nums text-ink/45">{notes.length}/500</span>
                    </div>
                    <textarea
                      id={`${baseId}-notes`}
                      rows={2}
                      maxLength={500}
                      placeholder="Surf level, rash vest size, or any request…"
                      aria-invalid={errors.notes ? "true" : "false"}
                      className="field-input resize-y"
                      {...register("notes")}
                    />
                  </div>

                  <label className="flex cursor-pointer items-start gap-2.5 pt-1">
                    <input
                      id={`${baseId}-terms`}
                      type="checkbox"
                      aria-invalid={errors.acceptTerms ? "true" : "false"}
                      aria-describedby={errors.acceptTerms ? `${baseId}-terms-err` : undefined}
                      className="mt-0.5 h-4 w-4 shrink-0 accent-ocean"
                      {...register("acceptTerms")}
                    />
                    <span className="text-xs leading-relaxed text-ink/75">
                      I understand Salty Waves confirms availability manually, I&apos;ll sign a quick safety agreement on
                      arrival, and I accept the{" "}
                      <Link
                        href="/rental-terms/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-semibold text-ocean underline underline-offset-2"
                      >
                        Rental &amp; Lesson Terms
                      </Link>{" "}
                      and{" "}
                      <Link
                        href="/privacy-policy/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-semibold text-ocean underline underline-offset-2"
                      >
                        Privacy Policy
                      </Link>
                      . <span className="text-sunset">*</span>
                    </span>
                  </label>
                  {errors.acceptTerms && (
                    <p id={`${baseId}-terms-err`} className="pl-6 text-xs font-semibold text-orange-700">
                      {errors.acceptTerms.message}
                    </p>
                  )}
                </div>
              </div>

              {/* Desktop submit footer (mobile uses the single sticky bottom checkout bar) */}
              <div className="mt-7 hidden border-t border-ocean/10 pt-6 lg:block">
                <div className="mb-4 flex items-baseline justify-between gap-2">
                  <div>
                    <p className="text-xs font-semibold text-ink/60">Estimated total</p>
                    <p className="text-[0.7rem] text-ink/50">
                      Pay in cash on the beach (LKR, USD, EUR, INR &amp; other currencies) · No deposit required
                    </p>
                  </div>
                  <p className="font-display text-2xl font-bold tabular-nums text-ocean sm:text-3xl">
                    {estimate ? formatLKR(estimate.total) : "TBC"}
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={sending}
                  className={buttonClass("primary", "lg", "min-h-[3.25rem] w-full text-base")}
                >
                  {sending ? (
                    <>
                      <Loader2 className="h-5 w-5 motion-safe:animate-spin" aria-hidden="true" />
                      Sending request…
                    </>
                  ) : (
                    <>
                      Confirm &amp; Book Now
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </>
                  )}
                </button>
              </div>

              {/* Inline feedback if confirmation modal was closed */}
              {emailResult?.ok && (
                <div role="status" className="mt-4 flex items-start gap-3 rounded-2xl border border-teal/30 bg-teal/8 p-4 text-sm text-ocean">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-teal" aria-hidden="true" />
                  <div className="flex-1">
                    <p className="font-semibold">Booking enquiry sent ({activeRef})</p>
                    <p className="mt-0.5 text-xs text-ink/75">
                      We&apos;ll reply within a few hours to confirm your booking.
                    </p>
                    <div className="mt-2.5 flex flex-wrap items-center gap-4">
                      <button
                        type="button"
                        onClick={() => void handleDownloadReceipt()}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-ocean underline underline-offset-2"
                      >
                        <Download className="h-3.5 w-3.5" aria-hidden="true" />
                        {receiptState === "saved" ? "Receipt saved" : "Download receipt"}
                      </button>
                      <button
                        type="button"
                        onClick={openConfirmationPopup}
                        className="text-xs font-semibold text-teal underline underline-offset-2"
                      >
                        Open WhatsApp popup
                      </button>
                      <button
                        type="button"
                        onClick={startNewEnquiry}
                        className="text-xs font-semibold text-ink/60 underline underline-offset-2"
                      >
                        New booking
                      </button>
                    </div>
                  </div>

                  {/* Compulsory 15-minute early arrival notice for lessons & packages */}
                  <div
                    role="note"
                    className="flex items-start gap-2.5 rounded-2xl border border-sunset/35 bg-sunset/10 px-4 py-3 text-xs leading-relaxed text-ocean"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-sunset" aria-hidden="true" />
                    <p>
                      <strong>Compulsory early arrival:</strong>{" "}
                      {LESSON_EARLY_ARRIVAL_NOTICE.replace(/^Compulsory:\s*/i, "")}
                    </p>
                  </div>
                </div>
              )}

              {emailResult && !emailResult.ok && (
                <div role="alert" className="mt-4 flex items-start gap-3 rounded-2xl border border-orange-300 bg-orange-50 p-4 text-xs text-orange-950">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-orange-700" aria-hidden="true" />
                  <p>
                    Automatic email could not be sent right now. Use the 1-click WhatsApp button or download your
                    receipt to share directly.
                  </p>
                </div>
              )}

              {/* Desktop secondary row */}
              <div className="mt-5 hidden items-center justify-between text-xs lg:flex">
                <button
                  type="button"
                  onClick={backToChoose}
                  className="inline-flex items-center gap-1.5 font-semibold text-ink/65 hover:text-ocean"
                >
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" /> Back to services
                </button>
                <button
                  type="button"
                  onClick={() => void handleDownloadReceipt()}
                  className="inline-flex items-center gap-1.5 font-semibold text-ink/65 hover:text-ocean"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  {receiptState === "saved" ? "Receipt saved" : "Download receipt"}
                </button>
              </div>
            </section>
          )}
        </form>

        {/* Calm editorial reservation summary (desktop) */}
        <aside className="hidden space-y-4 lg:sticky lg:top-28 lg:block" aria-label="Booking summary">
          <div className="rounded-3xl bg-ocean p-7 text-white shadow-lift">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-white/60">Summary</p>
              {reference && <span className="font-mono text-xs text-white/65">{reference}</span>}
            </div>

            <p className="mt-3 font-display text-4xl font-bold tabular-nums">
              {estimate ? formatLKR(estimate.total) : "TBC"}
            </p>
            {estimate && (
              <p className="mt-1 text-xs text-white/65 tabular-nums">
                {service === "lesson"
                  ? `${participants} × ${formatLKR(estimate.rate)} per surfer`
                  : `${quantity} ${quantity === 1 ? "board" : "boards"} × ${durationLabel(period, duration)} × ${formatLKR(estimate.rate)}`}
              </p>
            )}

            <dl className="mt-6 space-y-3 border-t border-white/12 pt-5 text-sm">
              <div className="flex justify-between gap-3">
                <dt className="text-white/60">Experience</dt>
                <dd className="text-right font-semibold">
                  {service === "lesson"
                    ? selectedLesson?.name ?? "Surf Lesson"
                    : `${periodCfg.label} Board Rental`}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-white/60">{service === "lesson" ? "Surfers" : "Hire"}</dt>
                <dd className="text-right font-semibold">
                  {service === "lesson"
                    ? `${participants} ${participants === 1 ? "surfer" : "surfers"}`
                    : `${quantity} ${quantity === 1 ? "board" : "boards"} · ${durationLabel(period, duration)}`}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-white/60">Start</dt>
                <dd className="text-right font-semibold">{date && time ? formatWall({ date, time }) : "Not set"}</dd>
              </div>
              {service === "rental" && (
                <div className="flex justify-between gap-3">
                  <dt className="text-white/60">Return</dt>
                  <dd className="text-right font-semibold">{returnWall ? formatWall(returnWall) : "—"}</dd>
                </div>
              )}
              {service === "lesson" && selectedLesson && (
                <div className="flex justify-between gap-3">
                  <dt className="text-white/60">Duration</dt>
                  <dd className="text-right font-semibold">{formatLessonDuration(selectedLesson)}</dd>
                </div>
              )}
              {service === "lesson" && (
                <div className="flex justify-between gap-3">
                  <dt className="text-white/60">Arrival</dt>
                  <dd className="text-right font-semibold text-amber-200">15 min before lesson (compulsory)</dd>
                </div>
              )}
              {service === "lesson" && selectedLesson?.kind === "package" && (
                <div className="flex justify-between gap-3">
                  <dt className="text-white/60">Included</dt>
                  <dd className="text-right font-semibold">1h/day sun bed · king coconut or water</dd>
                </div>
              )}
            </dl>

            <p className="mt-6 border-t border-white/12 pt-4 text-xs leading-relaxed text-white/70">
              No online payment required. Our team confirms within a few hours — sign our quick beach agreement and pay
              in cash on the beach (LKR, USD, EUR, INR &amp; other major currencies accepted).
            </p>
          </div>
        </aside>
      </div>

      {/* Sticky mobile bottom checkout bar — instant thumb access without scrolling */}
      <div className="safe-bottom fixed inset-x-0 bottom-0 z-40 border-t border-ocean/10 bg-white/96 px-4 pt-3 shadow-[0_-8px_28px_-12px_rgb(9_11_13/0.2)] backdrop-blur-xl lg:hidden">
        <div className="mx-auto flex max-w-lg items-center justify-between gap-2.5 pb-1">
          <div className="flex min-w-0 items-center gap-2.5">
            {step === 2 && (
              <button
                type="button"
                onClick={backToChoose}
                aria-label="Back to service selection"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-ocean/15 bg-sand-50 text-ocean active:scale-95"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
            <div className="min-w-0">
              <p className="text-[0.65rem] font-semibold text-ink/55">Est. total · Pay on beach</p>
              <p className="truncate font-display text-lg font-bold leading-tight tabular-nums text-ocean">
                {estimate ? formatLKR(estimate.total) : "TBC"}
              </p>
            </div>
          </div>

          {step === 1 ? (
            <button
              type="button"
              onClick={() => void goToDetails()}
              className={buttonClass("primary", "md", "min-h-[2.85rem] shrink-0 px-5 text-sm")}
            >
              Continue
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => void handleConfirmBooking()}
              disabled={sending}
              className={buttonClass("primary", "md", "min-h-[2.85rem] shrink-0 px-5 text-sm")}
            >
              {sending ? (
                <>
                  <Loader2 className="h-4 w-4 motion-safe:animate-spin" aria-hidden="true" />
                  Sending…
                </>
              ) : (
                <>
                  Confirm &amp; Book
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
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
            <div className="flex items-center justify-between gap-2 py-1.5">
              <span>Date &amp; time</span>
              <strong className="text-right text-ocean">{date && time ? formatWall({ date, time }) : "—"}</strong>
            </div>
            {service === "lesson" && (
              <div className="flex items-center justify-between gap-2 border-t border-ocean/8 py-1.5">
                <span>Arrival</span>
                <strong className="text-right text-sunset-600">15 min early (compulsory to prepare)</strong>
              </div>
            )}
            <div className="flex items-center justify-between gap-2 border-t border-ocean/8 py-1.5">
              <span>Estimated total</span>
              <strong className="tabular-nums text-sunset">{estimate ? formatLKR(estimate.total) : "TBC"}</strong>
            </div>
            <div className="flex items-center justify-between gap-2 border-t border-ocean/8 pt-2">
              <span>Status</span>
              {sending ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-ocean/8 px-2.5 py-1 text-[0.7rem] font-semibold text-ocean">
                  <Loader2 className="h-3 w-3 motion-safe:animate-spin" aria-hidden="true" />
                  Sending request…
                </span>
              ) : emailResult?.ok ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#22C35E]/14 px-2.5 py-1 text-[0.7rem] font-bold text-[#147A3A]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#22C35E]" aria-hidden="true" />
                  Request sent · Awaiting confirmation
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-sunset/14 px-2.5 py-1 text-[0.7rem] font-bold text-sunset-600">
                  <span className="h-1.5 w-1.5 rounded-full bg-sunset" aria-hidden="true" />
                  Awaiting confirmation
                </span>
              )}
            </div>
          </div>

          {/* Warm WhatsApp fast-reply nudge */}
          <div className="rounded-2xl border border-[#22C35E]/30 bg-[#22C35E]/[0.07] p-4 text-left">
            <p className="text-xs font-bold text-[#116831]">Want the fastest confirmation?</p>
            <p className="mt-0.5 text-xs leading-relaxed text-ink/75">
              Tap below to send your pre-filled booking details straight to our Weligama beach crew on WhatsApp — we
              usually reply in minutes.
            </p>
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => {
                setWhatsappOpened(true);
                track("enquiry_whatsapp_opened", { service, location: "confirm_modal" });
              }}
              className={buttonClass("whatsapp", "md", "mt-3 min-h-[3.1rem] w-full text-sm")}
            >
              <MessageCircle className="h-5 w-5" aria-hidden="true" />
              {whatsappOpened ? "Open WhatsApp Again" : "Send on WhatsApp for Fast Reply"}
              <ExternalLink className="h-3.5 w-3.5 opacity-80" aria-hidden="true" />
            </a>
          </div>

          <div className="space-y-2.5">
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => void handleDownloadReceipt()}
                disabled={receiptState === "saving"}
                className="inline-flex min-h-[2.75rem] items-center justify-center gap-1.5 rounded-full border border-ocean/15 bg-sand-50 px-3 text-xs font-semibold text-ocean transition-colors hover:bg-sand disabled:opacity-60"
              >
                {receiptState === "saving" ? (
                  <Loader2 className="h-3.5 w-3.5 motion-safe:animate-spin" aria-hidden="true" />
                ) : (
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                {receiptState === "saved" ? "Saved!" : "Download receipt"}
              </button>
              <button
                type="button"
                onClick={() => void handleCopy()}
                className="inline-flex min-h-[2.75rem] items-center justify-center gap-1.5 rounded-full border border-ocean/15 bg-white px-3 text-xs font-semibold text-ocean transition-colors hover:bg-sand-50"
              >
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                {copyState === "copied" ? "Copied!" : "Copy text"}
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                confirmDialogRef.current?.close();
                startNewEnquiry();
              }}
              className="inline-flex min-h-[2.4rem] w-full items-center justify-center gap-1.5 rounded-full text-xs font-semibold text-ink/60 transition-colors hover:text-ocean"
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
