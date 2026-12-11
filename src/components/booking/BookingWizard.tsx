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
  Compass,
  Copy,
  Edit3,
  ExternalLink,
  Info,
  Loader2,
  Mail,
  MessageCircle,
  Minus,
  Plus,
  RefreshCw,
  Send,
  ShieldCheck,
  User,
  Waves,
} from "lucide-react";
import { boards, categoryLabels, getBoardById, getBoardBySlug, HELP_ME_CHOOSE, skillLabels } from "@/data/boards";
import { getLessonById, getLessonBySlug, lessons } from "@/data/lessons";
import { MAX_PARTICIPANTS, MAX_QUANTITY, periodConfig } from "@/data/pricing";
import { business } from "@/data/business";
import type { RentalPeriod } from "@/types/board";
import type { ContactChannel, EnquiryService } from "@/types/booking";
import { durationLabel, formatLKR, lessonEstimate, rentalEstimate } from "@/lib/pricing";
import { addHours, collectionSlots, expectedReturn, formatWall, nowInColombo, parseWall, toWall } from "@/lib/datetime";
import { enquirySchema, STEP_FIELDS, type EnquiryFormValues } from "@/lib/validation";
import { buildEnquiryMessage, generateReference } from "@/lib/enquiry";
import { isEmailJsConfigured, sendEnquiryEmail, type EmailSendResult } from "@/lib/emailjs";
import { whatsappLink } from "@/lib/whatsapp";
import { track } from "@/lib/analytics";
import { cn } from "@/lib/utils";
import { buttonClass } from "@/components/ui/Button";
import { PlaceholderBadge } from "@/components/ui/Primitives";
import { BoardArt } from "@/components/boards/BoardArt";

type Step = 1 | 2 | 3 | 4;

const STEPS: { id: Step; label: string; short: string; icon: typeof Waves }[] = [
  { id: 1, label: "Board & rental", short: "Rental", icon: Waves },
  { id: 2, label: "Schedule", short: "Schedule", icon: CalendarDays },
  { id: 3, label: "Your details", short: "Details", icon: User },
  { id: 4, label: "Review & send", short: "Review", icon: Send },
];

const PERIODS: RentalPeriod[] = ["hourly", "daily", "weekly"];
const CHANNELS: { value: ContactChannel; label: string; desc: string }[] = [
  { value: "whatsapp", label: "WhatsApp", desc: "Fastest reply with your prefilled message." },
  { value: "email", label: "Email", desc: "Direct email enquiry with reference number." },
  { value: "both", label: "Both", desc: "Share email & WhatsApp — same reference." },
];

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
  const headingRef = useRef<HTMLHeadingElement>(null);

  const [step, setStep] = useState<Step>(1);
  const [todayDate, setTodayDate] = useState<string>("");
  const [reference, setReference] = useState<string>("");
  const [announcement, setAnnouncement] = useState<string>("");
  const [sending, setSending] = useState(false);
  const [emailResult, setEmailResult] = useState<EmailSendResult | null>(null);
  const [whatsappOpened, setWhatsappOpened] = useState(false);
  const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">("idle");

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
      boardId: boards[0].id,
      quantity: 1,
      period: "hourly",
      duration: 2,
      sessionId: lessons[0].id,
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

  // Apply URL query prefill (?board=, ?period=, ?service=, ?session=) and Asia/Colombo date before paint
  useIsomorphicLayoutEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const serviceParam = params.get("service");
    const sessionParam = params.get("session");
    const boardParam = params.get("board");
    const periodParam = params.get("period");

    const matchedLesson = sessionParam ? getLessonBySlug(sessionParam) ?? getLessonById(sessionParam) : undefined;
    const nextService: EnquiryService = serviceParam === "lesson" || matchedLesson ? "lesson" : "rental";
    if (nextService === "lesson") {
      setValue("service", "lesson", { shouldValidate: false });
      const s = matchedLesson ?? lessons[0];
      setValue("sessionId", s.id, { shouldValidate: false });
      setValue("time", s.startTimes[0], { shouldValidate: false });
    }

    if (boardParam === HELP_ME_CHOOSE) {
      setValue("boardId", HELP_ME_CHOOSE, { shouldValidate: false });
    } else if (boardParam) {
      const found = getBoardBySlug(boardParam) ?? getBoardById(boardParam);
      if (found) setValue("boardId", found.id, { shouldValidate: false });
    }

    if (periodParam && PERIODS.includes(periodParam as RentalPeriod)) {
      const p = periodParam as RentalPeriod;
      setValue("period", p, { shouldValidate: false });
      setValue("duration", p === "hourly" ? 2 : 1, { shouldValidate: false });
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
  const boardId = values.boardId ?? boards[0].id;
  const quantity = values.quantity ?? 1;
  const period = values.period ?? "hourly";
  const duration = values.duration ?? 2;
  const sessionId = values.sessionId ?? lessons[0].id;
  const participants = values.participants ?? 1;
  const date = values.date ?? "";
  const time = values.time ?? "08:00";
  const channel = values.channel ?? "whatsapp";
  const notes = values.notes ?? "";

  const selectedBoard = boardId === HELP_ME_CHOOSE ? undefined : getBoardById(boardId);
  const selectedLesson = getLessonById(sessionId);
  const allSlots = useMemo(() => collectionSlots(), []);
  const timeOptions = service === "lesson" && selectedLesson ? selectedLesson.startTimes : allSlots;

  // Keep estimate live from single pricing source
  const estimate = useMemo(() => {
    if (service === "lesson") {
      const est = lessonEstimate(sessionId, participants);
      return est ? { ...est, isFromPrice: false } : null;
    }
    return rentalEstimate(boardId, period, duration, quantity);
  }, [service, sessionId, participants, boardId, period, duration, quantity]);

  // Expected return time in Asia/Colombo
  const returnWall = useMemo(() => {
    if (!date || !time) return null;
    if (service === "lesson") {
      return selectedLesson ? addHours(date, time, selectedLesson.durationHours) : null;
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
    requestAnimationFrame(() => headingRef.current?.focus());
  }

  function changePeriod(next: RentalPeriod) {
    setValue("period", next, { shouldValidate: true, shouldTouch: true });
    const cfg = periodConfig[next];
    if (duration < cfg.min || duration > cfg.max) {
      setValue("duration", next === "hourly" ? 2 : 1, { shouldValidate: true });
    }
  }

  function changeService(next: EnquiryService) {
    setValue("service", next, { shouldValidate: true });
    if (next === "lesson") {
      const s = getLessonById(sessionId) ?? lessons[0];
      setValue("sessionId", s.id);
      if (!s.startTimes.includes(time)) setValue("time", s.startTimes[0]);
    } else if (!allSlots.includes(time)) {
      setValue("time", "08:00");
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

  async function handleSendEmail() {
    if (sending) return;
    const ok = await trigger(undefined, { shouldFocus: true });
    if (!ok) {
      setAnnouncement("Some details need attention before sending.");
      return;
    }
    const ref = reference || generateReference();
    if (!reference) setReference(ref);

    setSending(true);
    setEmailResult(null);
    const result = await sendEnquiryEmail(getValues(), ref);
    setSending(false);
    setEmailResult(result);

    if (result.ok) {
      track("enquiry_email_sent", { service });
      setAnnouncement("Enquiry sent by email. Awaiting manual confirmation from Salty Waves.");
    } else {
      track("enquiry_email_failed", { service, reason: result.reason ?? "error" });
      setAnnouncement("Email could not be sent. Your form details are kept so you can retry or use WhatsApp.");
    }
  }

  function handleWhatsAppClick() {
    setWhatsappOpened(true);
    track("enquiry_whatsapp_opened", { service });
    setAnnouncement("WhatsApp opened with your enquiry message. Press Send inside WhatsApp to deliver it.");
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

  function startNewEnquiry() {
    reset({
      service: "rental",
      boardId: boards[0].id,
      quantity: 1,
      period: "hourly",
      duration: 2,
      sessionId: lessons[0].id,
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
    setReference("");
    setEmailResult(null);
    setWhatsappOpened(false);
    setCopyState("idle");
    setStep(1);
    focusHeading(1);
  }

  const emailConfigured = isEmailJsConfigured();
  const periodCfg = periodConfig[period];

  return (
    <div>
      {/* Single polite live region for step changes & status announcements */}
      <div aria-live="polite" aria-atomic="true" className="visually-hidden">
        {announcement}
      </div>

      {/* Step progress bar */}
      <nav aria-label="Enquiry progress" className="mb-6 sm:mb-8">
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
                    "flex w-full flex-col items-center gap-1 rounded-2xl border px-1.5 py-2.5 text-center transition-colors sm:flex-row sm:gap-2.5 sm:px-4 sm:py-3.5 sm:text-left",
                    current && "border-ocean bg-ocean text-white shadow-soft",
                    done && "cursor-pointer border-teal/30 bg-white text-ocean hover:border-teal",
                    !current && !done && "cursor-default border-ocean/10 bg-white/60 text-ink/45",
                  )}
                >
                  <span
                    className={cn(
                      "inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold sm:h-8 sm:w-8",
                      current && "bg-sunset text-white",
                      done && "bg-teal text-white",
                      !current && !done && "bg-sand text-ink/50",
                    )}
                  >
                    {done ? <Check className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" /> : s.id}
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
          className="rounded-[2rem] bg-white p-6 shadow-soft ring-1 ring-ocean/8 sm:p-9"
        >
          {/* ================= STEP 1: BOARD & RENTAL ================= */}
          {step === 1 && (
            <section aria-labelledby={`${baseId}-s1`} className="step-enter">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-teal">Step 1 of 4</p>
                <PlaceholderBadge label="Example rates — owner to confirm" />
              </div>
              <h2
                id={`${baseId}-s1`}
                ref={headingRef}
                tabIndex={-1}
                className="mt-2 text-3xl font-bold text-ocean outline-none sm:text-4xl"
              >
                Choose your board &amp; rental
              </h2>

              {/* Service switch */}
              <fieldset className="mt-6">
                <legend className="mb-2.5 text-sm font-bold text-ocean">What would you like to enquire about?</legend>
                <div className="grid grid-cols-1 gap-3 min-[380px]:grid-cols-2">
                  {[
                    { value: "rental" as const, title: "Surfboard rental", desc: "Hourly, daily or weekly" },
                    { value: "lesson" as const, title: "Beach surf session", desc: "Beginner coached session" },
                  ].map((opt) => {
                    const active = service === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => changeService(opt.value)}
                        aria-pressed={active}
                        className={cn(
                          "min-h-[4.25rem] rounded-2xl border-2 p-4 text-left transition-all",
                          active
                            ? "border-teal bg-teal/8 text-ocean shadow-sm"
                            : "border-ocean/12 bg-sand-50/70 text-ink/75 hover:border-ocean/25",
                        )}
                      >
                        <span className="block font-display text-base font-bold text-ocean">{opt.title}</span>
                        <span className="mt-0.5 block text-xs text-ink/60">{opt.desc}</span>
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              {service === "rental" ? (
                <>
                  {/* Rental period segmented control */}
                  <fieldset className="mt-8">
                    <legend className="mb-2.5 text-sm font-bold text-ocean">Rental period</legend>
                    <div className="grid grid-cols-3 gap-2 rounded-2xl bg-sand p-1.5">
                      {PERIODS.map((p) => {
                        const active = period === p;
                        return (
                          <button
                            key={p}
                            type="button"
                            onClick={() => changePeriod(p)}
                            aria-pressed={active}
                            className={cn(
                              "min-h-[2.75rem] rounded-xl px-3 text-sm font-bold transition-colors",
                              active ? "bg-ocean text-white shadow-sm" : "text-ocean/80 hover:text-ocean",
                            )}
                          >
                            {periodConfig[p].label}
                          </button>
                        );
                      })}
                    </div>
                  </fieldset>

                  {/* Board cards */}
                  <fieldset className="mt-8">
                    <legend className="mb-3 text-sm font-bold text-ocean">Select a board</legend>
                    <div className="grid gap-3 sm:grid-cols-2">
                      {boards.map((b) => {
                        const active = boardId === b.id;
                        return (
                          <label
                            key={b.id}
                            className={cn(
                              "relative flex cursor-pointer items-center gap-4 rounded-2xl border-2 p-3.5 transition-all",
                              active
                                ? "border-sunset bg-sunset/[0.06] shadow-sm"
                                : "border-ocean/10 bg-white hover:border-ocean/25",
                            )}
                          >
                            <input
                              type="radio"
                              value={b.id}
                              checked={active}
                              onChange={() => setValue("boardId", b.id, { shouldValidate: true, shouldTouch: true })}
                              className="visually-hidden"
                            />
                            <div className="flex h-20 w-[60px] shrink-0 items-center justify-center overflow-hidden rounded-xl bg-sand ring-1 ring-ocean/8">
                              {b.image ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img
                                  src={b.image}
                                  alt=""
                                  aria-hidden="true"
                                  loading="eager"
                                  className="h-full w-full object-cover object-center"
                                />
                              ) : (
                                <BoardArt category={b.category} art={b.art} className="h-16 w-auto" />
                              )}
                            </div>
                            <div className="min-w-0 flex-1">
                              <span className="block truncate font-display text-base font-bold text-ocean">{b.name}</span>
                              <span className="block text-xs text-ink/60">
                                {categoryLabels[b.category]} · {b.lengthLabel}
                                {b.volumeL ? ` · ${b.volumeL}L` : ""}
                              </span>
                              <span className="mt-0.5 block text-xs text-teal">
                                {b.skill.map((s) => skillLabels[s]).join(" / ")}
                              </span>
                              <span className="mt-1 block font-display text-sm font-bold text-ocean">
                                {formatLKR(b.rates[period])}{" "}
                                <span className="font-sans text-xs font-normal text-ink/55">/ {periodCfg.unit}</span>
                              </span>
                            </div>
                            {active && (
                              <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-sunset text-white">
                                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                              </span>
                            )}
                          </label>
                        );
                      })}

                      {/* Help me choose card */}
                      <label
                        className={cn(
                          "relative flex cursor-pointer items-center gap-4 rounded-2xl border-2 border-dashed p-3.5 transition-all sm:col-span-2",
                          boardId === HELP_ME_CHOOSE
                            ? "border-teal bg-teal/10 shadow-sm"
                            : "border-teal/35 bg-sand-50 hover:border-teal",
                        )}
                      >
                        <input
                          type="radio"
                          value={HELP_ME_CHOOSE}
                          checked={boardId === HELP_ME_CHOOSE}
                          onChange={() =>
                            setValue("boardId", HELP_ME_CHOOSE, { shouldValidate: true, shouldTouch: true })
                          }
                          className="visually-hidden"
                        />
                        <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-teal/15 text-teal">
                          <Compass className="h-6 w-6" aria-hidden="true" />
                        </span>
                        <div className="flex-1">
                          <span className="block font-display text-base font-bold text-ocean">
                            Help me choose a board
                          </span>
                          <span className="block text-xs text-ink/65">
                            Share your height, weight &amp; experience in Step 3 — we&apos;ll recommend the best fit.
                          </span>
                        </div>
                        {boardId === HELP_ME_CHOOSE && (
                          <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-teal text-white">
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          </span>
                        )}
                      </label>
                    </div>
                    {errors.boardId && (
                      <p id={`${baseId}-board-err`} className="mt-2 text-sm font-semibold text-orange-700">
                        {errors.boardId.message}
                      </p>
                    )}
                  </fieldset>

                  {/* Quantity & duration steppers */}
                  <div className="mt-8 grid gap-5 sm:grid-cols-2">
                    <div className="rounded-2xl bg-sand-50 p-4 ring-1 ring-ocean/8">
                      <label htmlFor={`${baseId}-qty`} className="block text-sm font-bold text-ocean">
                        Number of boards
                      </label>
                      <p className="text-xs text-ink/60">1 to {MAX_QUANTITY} boards</p>
                      <div className="mt-3 flex items-center justify-between gap-3">
                        <button
                          type="button"
                          onClick={() => setValue("quantity", Math.max(1, quantity - 1), { shouldValidate: true })}
                          disabled={quantity <= 1}
                          aria-label="Decrease board quantity"
                          className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-white text-ocean shadow-sm ring-1 ring-ocean/15 hover:bg-sand disabled:opacity-40"
                        >
                          <Minus className="h-4 w-4" aria-hidden="true" />
                        </button>
                        <output id={`${baseId}-qty`} className="font-display text-2xl font-bold text-ocean">
                          {quantity}
                        </output>
                        <button
                          type="button"
                          onClick={() =>
                            setValue("quantity", Math.min(MAX_QUANTITY, quantity + 1), { shouldValidate: true })
                          }
                          disabled={quantity >= MAX_QUANTITY}
                          aria-label="Increase board quantity"
                          className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-white text-ocean shadow-sm ring-1 ring-ocean/15 hover:bg-sand disabled:opacity-40"
                        >
                          <Plus className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>

                    <div className="rounded-2xl bg-sand-50 p-4 ring-1 ring-ocean/8">
                      <label htmlFor={`${baseId}-dur`} className="block text-sm font-bold text-ocean">
                        Duration ({periodCfg.unitPlural})
                      </label>
                      <p className="text-xs text-ink/60">
                        {periodCfg.min} to {periodCfg.max} {periodCfg.unitPlural}
                      </p>
                      <div className="mt-3 flex items-center justify-between gap-3">
                        <button
                          type="button"
                          onClick={() =>
                            setValue("duration", Math.max(periodCfg.min, duration - 1), { shouldValidate: true })
                          }
                          disabled={duration <= periodCfg.min}
                          aria-label={`Decrease ${periodCfg.unitPlural}`}
                          className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-white text-ocean shadow-sm ring-1 ring-ocean/15 hover:bg-sand disabled:opacity-40"
                        >
                          <Minus className="h-4 w-4" aria-hidden="true" />
                        </button>
                        <output id={`${baseId}-dur`} className="font-display text-2xl font-bold text-ocean">
                          {durationLabel(period, duration)}
                        </output>
                        <button
                          type="button"
                          onClick={() =>
                            setValue("duration", Math.min(periodCfg.max, duration + 1), { shouldValidate: true })
                          }
                          disabled={duration >= periodCfg.max}
                          aria-label={`Increase ${periodCfg.unitPlural}`}
                          className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-white text-ocean shadow-sm ring-1 ring-ocean/15 hover:bg-sand disabled:opacity-40"
                        >
                          <Plus className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                      {errors.duration && (
                        <p className="mt-2 text-xs font-semibold text-orange-700">{errors.duration.message}</p>
                      )}
                    </div>
                  </div>
                </>
              ) : (
                <>
                  {/* Lesson session picker */}
                  <div className="mt-5 rounded-2xl border border-dashed border-sunset/45 bg-sunset/8 px-4 py-3 text-xs text-ink/80">
                    <strong>Note:</strong> Beach surf sessions are pending owner confirmation (availability and coach
                    scheduling confirmed manually).
                  </div>
                  <fieldset className="mt-6">
                    <legend className="mb-3 text-sm font-bold text-ocean">Select a beach surf session</legend>
                    <div className="space-y-3">
                      {lessons.map((l) => {
                        const active = sessionId === l.id;
                        return (
                          <label
                            key={l.id}
                            className={cn(
                              "flex cursor-pointer flex-col justify-between gap-3 rounded-2xl border-2 p-4 transition-all sm:flex-row sm:items-center",
                              active
                                ? "border-sunset bg-sunset/[0.06] shadow-sm"
                                : "border-ocean/10 bg-white hover:border-ocean/25",
                            )}
                          >
                            <input
                              type="radio"
                              value={l.id}
                              checked={active}
                              onChange={() => {
                                setValue("sessionId", l.id, { shouldValidate: true });
                                if (!l.startTimes.includes(time)) setValue("time", l.startTimes[0]);
                              }}
                              className="visually-hidden"
                            />
                            <div>
                              <span className="font-display text-lg font-bold text-ocean">{l.name}</span>
                              <span className="mt-0.5 block text-xs text-ink/65">{l.short}</span>
                              <span className="mt-1 inline-block text-xs font-semibold text-teal">
                                {l.durationHours}h · {l.groupSize} · {l.level}
                              </span>
                            </div>
                            <div className="flex items-center gap-3 sm:text-right">
                              <div>
                                <span className="block font-display text-lg font-bold text-sunset">
                                  {formatLKR(l.pricePerPerson)}
                                </span>
                                <span className="text-xs text-ink/55">per person</span>
                              </div>
                              {active && (
                                <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-sunset text-white">
                                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                                </span>
                              )}
                            </div>
                          </label>
                        );
                      })}
                    </div>
                  </fieldset>

                  {/* Participants stepper */}
                  <div className="mt-6 rounded-2xl bg-sand-50 p-4 ring-1 ring-ocean/8 sm:max-w-xs">
                    <label htmlFor={`${baseId}-pax`} className="block text-sm font-bold text-ocean">
                      Number of surfers
                    </label>
                    <p className="text-xs text-ink/60">1 to {MAX_PARTICIPANTS} participants</p>
                    <div className="mt-3 flex items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() =>
                          setValue("participants", Math.max(1, participants - 1), { shouldValidate: true })
                        }
                        disabled={participants <= 1}
                        aria-label="Decrease participants"
                        className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-white text-ocean shadow-sm ring-1 ring-ocean/15 hover:bg-sand disabled:opacity-40"
                      >
                        <Minus className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <output id={`${baseId}-pax`} className="font-display text-2xl font-bold text-ocean">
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
                        className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-white text-ocean shadow-sm ring-1 ring-ocean/15 hover:bg-sand disabled:opacity-40"
                      >
                        <Plus className="h-4 w-4" aria-hidden="true" />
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
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-teal">Step 2 of 4</p>
              <h2
                id={`${baseId}-s2`}
                ref={headingRef}
                tabIndex={-1}
                className="mt-2 text-3xl font-bold text-ocean outline-none sm:text-4xl"
              >
                Pick your date &amp; time
              </h2>
              <p className="mt-2 text-sm text-ink/70">
                All times are in <strong>Sri Lanka time (Asia/Colombo, UTC+05:30)</strong>. {business.hours.display}.
              </p>

              <div className="mt-7 grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor={`${baseId}-date`} className="mb-1.5 block text-sm font-bold text-ocean">
                    {service === "lesson" ? "Session date" : "Collection date"}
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
              <div className="mt-7 rounded-2xl bg-sand p-5 ring-1 ring-ocean/8">
                <div className="flex items-start gap-3">
                  <Clock className="mt-0.5 h-5 w-5 shrink-0 text-teal" aria-hidden="true" />
                  <div className="text-sm">
                    <p className="font-bold text-ocean">Expected schedule</p>
                    <p className="mt-1 text-ink/80">
                      <span className="font-semibold">Start:</span>{" "}
                      {date && time ? `${formatWall({ date, time })} Sri Lanka time` : "Choose a date & time"}
                    </p>
                    <p className="mt-0.5 text-ink/80">
                      <span className="font-semibold">Expected {service === "lesson" ? "finish" : "return"}:</span>{" "}
                      {returnWall ? `${formatWall(returnWall)} Sri Lanka time` : "—"}
                    </p>
                    <p className="mt-2 text-xs text-ink/60">
                      Hourly rentals and beach sessions must finish by closing time ({business.hours.close}). Daily and
                      weekly return cut-offs are confirmed by the owner.
                    </p>
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* ================= STEP 3: CUSTOMER DETAILS ================= */}
          {step === 3 && (
            <section aria-labelledby={`${baseId}-s3`} className="step-enter">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-teal">Step 3 of 4</p>
              <h2
                id={`${baseId}-s3`}
                ref={headingRef}
                tabIndex={-1}
                className="mt-2 text-3xl font-bold text-ocean outline-none sm:text-4xl"
              >
                Your contact details
              </h2>
              <p className="mt-2 text-sm text-ink/70">
                No account or payment needed. We only use these details to confirm availability and reply to you.
              </p>

              <div className="mt-7 space-y-5">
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

                {/* Preferred channel */}
                <fieldset>
                  <legend className="mb-2 text-sm font-bold text-ocean">
                    How should we send confirmation? <span className="text-sunset">*</span>
                  </legend>
                  <div className="grid gap-2.5 sm:grid-cols-3">
                    {CHANNELS.map((c) => {
                      const active = channel === c.value;
                      return (
                        <label
                          key={c.value}
                          className={cn(
                            "cursor-pointer rounded-2xl border-2 p-3.5 transition-all",
                            active
                              ? "border-teal bg-teal/8 text-ocean"
                              : "border-ocean/10 bg-white hover:border-ocean/25",
                          )}
                        >
                          <input
                            type="radio"
                            value={c.value}
                            className="visually-hidden"
                            {...register("channel")}
                          />
                          <span className="block font-display text-sm font-bold text-ocean">{c.label}</span>
                          <span className="mt-0.5 block text-xs text-ink/60">{c.desc}</span>
                        </label>
                      );
                    })}
                  </div>
                </fieldset>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor={`${baseId}-wa`} className="mb-1.5 block text-sm font-bold text-ocean">
                      WhatsApp number{" "}
                      {channel === "whatsapp" || channel === "both" ? (
                        <span className="text-sunset">*</span>
                      ) : (
                        <span className="font-normal text-ink/50">(optional)</span>
                      )}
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
                      Email address{" "}
                      {channel === "email" || channel === "both" ? (
                        <span className="text-sunset">*</span>
                      ) : (
                        <span className="font-normal text-ink/50">(optional)</span>
                      )}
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
                      Special requests or board notes{" "}
                      <span className="font-normal text-ink/50">(optional)</span>
                    </label>
                    <span className="text-xs text-ink/50">{notes.length}/500</span>
                  </div>
                  <textarea
                    id={`${baseId}-notes`}
                    rows={3}
                    maxLength={500}
                    placeholder={
                      boardId === HELP_ME_CHOOSE
                        ? "Share your height, approximate weight and surfing experience so we can pick the right board."
                        : "Rash vest size, stance, experience level, or any questions…"
                    }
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
                      I understand this is a <strong>rental enquiry (not a confirmed booking)</strong> and I accept the{" "}
                      <Link
                        href="/rental-terms/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-bold text-teal underline underline-offset-2"
                      >
                        Rental Terms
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
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-teal">Step 4 of 4</p>
                <span className="rounded-full bg-ocean px-3.5 py-1 font-mono text-xs font-bold text-white">
                  Ref: {activeRef}
                </span>
              </div>
              <h2
                id={`${baseId}-s4`}
                ref={headingRef}
                tabIndex={-1}
                className="mt-2 text-3xl font-bold text-ocean outline-none sm:text-4xl"
              >
                Review &amp; send your enquiry
              </h2>
              <p className="mt-2 text-sm text-ink/70">
                Check everything below, then send by WhatsApp, email, or both — both channels use the exact same
                reference number so we don&apos;t double-book you.
              </p>

              {/* Summary blocks with Edit links */}
              <div className="mt-6 space-y-3">
                <div className="flex items-start justify-between gap-4 rounded-2xl bg-sand-50 p-4 ring-1 ring-ocean/8">
                  <div className="text-sm">
                    <p className="text-xs font-bold uppercase tracking-wider text-teal">1. Selection</p>
                    {service === "lesson" ? (
                      <>
                        <p className="mt-1 font-display text-base font-bold text-ocean">
                          {selectedLesson?.name ?? "Beach surf session"}
                        </p>
                        <p className="text-ink/70">
                          {participants} {participants === 1 ? "surfer" : "surfers"} · {selectedLesson?.durationHours}h
                          session
                        </p>
                      </>
                    ) : (
                      <>
                        <p className="mt-1 font-display text-base font-bold text-ocean">
                          {boardId === HELP_ME_CHOOSE ? "Help me choose" : `${selectedBoard?.name} (${selectedBoard?.id})`}
                        </p>
                        <p className="text-ink/70">
                          {quantity} {quantity === 1 ? "board" : "boards"} · {durationLabel(period, duration)} (
                          {periodCfg.label})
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
                    <p className="text-ink/70">
                      Expected {service === "lesson" ? "finish" : "return"}: {formatWall(returnWall)}
                    </p>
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

              {/* Delivery actions */}
              <div className="mt-7 space-y-3 rounded-3xl bg-ocean p-6 text-white">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="text-sm text-white/75">Estimated total (subject to confirmation)</span>
                  <span className="font-display text-3xl font-bold text-sunset">
                    {estimate ? `${estimate.isFromPrice ? "From " : ""}${formatLKR(estimate.total)}` : "TBC"}
                  </span>
                </div>

                <div className="grid gap-3 pt-2 sm:grid-cols-2">
                  {/* WhatsApp Click to Chat */}
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={handleWhatsAppClick}
                    className={buttonClass("whatsapp", "md", "min-h-[3.25rem] w-full text-sm")}
                  >
                    <MessageCircle className="h-5 w-5" aria-hidden="true" />
                    Open WhatsApp
                    <ExternalLink className="h-3.5 w-3.5 opacity-80" aria-hidden="true" />
                  </a>

                  {/* EmailJS send button */}
                  <button
                    type="button"
                    onClick={handleSendEmail}
                    disabled={sending}
                    className={buttonClass("primary", "md", "min-h-[3.25rem] w-full text-sm")}
                  >
                    {sending ? (
                      <>
                        <Loader2 className="h-4 w-4 motion-safe:animate-spin" aria-hidden="true" />
                        Sending email…
                      </>
                    ) : emailResult?.ok ? (
                      <>
                        <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                        Email enquiry sent
                      </>
                    ) : (
                      <>
                        <Mail className="h-4 w-4" aria-hidden="true" />
                        {emailResult && !emailResult.ok ? "Retry email" : "Send by email"}
                      </>
                    )}
                  </button>
                </div>

                <p className="text-xs leading-relaxed text-white/75">
                  <strong>WhatsApp opens a prefilled chat</strong> — please press <strong>Send</strong> inside WhatsApp
                  to deliver your request.
                  {!emailConfigured && " (EmailJS keys are not set yet in this build; WhatsApp and copy work immediately.)"}
                </p>

                <div className="pt-1">
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="btn-wave btn-wave-outline inline-flex min-h-[2.5rem] items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 text-xs font-bold text-white"
                  >
                    {copyState === "copied" ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-teal-200" aria-hidden="true" /> Copied enquiry summary
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" /> Copy summary text
                      </>
                    )}
                  </button>
                  {copyState === "failed" && (
                    <span className="ml-3 text-xs text-amber-200">Select the message below to copy manually.</span>
                  )}
                </div>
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

              {/* Exact message preview */}
              <details className="mt-5 rounded-2xl bg-sand-50 ring-1 ring-ocean/10">
                <summary className="cursor-pointer px-4 py-3 text-xs font-bold uppercase tracking-wider text-ocean">
                  Preview exact message text
                </summary>
                <pre className="overflow-x-auto whitespace-pre-wrap border-t border-ocean/10 px-4 py-3 font-mono text-xs leading-relaxed text-ink/80">
                  {enquiryText}
                </pre>
              </details>
            </section>
          )}

          {/* Compact mobile estimate bar */}
          <div className="mt-8 flex items-center justify-between rounded-2xl bg-sand px-4 py-3 lg:hidden">
            <div>
              <p className="text-[0.65rem] font-bold uppercase tracking-wider text-ink/55">Estimated total</p>
              <p className="font-display text-xl font-bold text-ocean">
                {estimate ? `${estimate.isFromPrice ? "From " : ""}${formatLKR(estimate.total)}` : "TBC"}
              </p>
            </div>
            <span className="text-right text-[0.7rem] text-ink/60">
              Subject to
              <br />
              confirmation
            </span>
          </div>

          {/* Step navigation footer */}
          <div className="mt-6 flex items-center justify-between gap-3 border-t border-ocean/10 pt-6">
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

        {/* Sticky desktop estimate & reassurance sidebar */}
        <aside className="space-y-5 lg:sticky lg:top-28" aria-label="Enquiry summary">
          <div className="rounded-[2rem] bg-ocean p-7 text-white shadow-lift">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-teal-200">Live estimate</p>
              {reference && <span className="font-mono text-xs text-white/75">{reference}</span>}
            </div>

            <p className="mt-3 font-display text-4xl font-bold">
              {estimate ? `${estimate.isFromPrice ? "From " : ""}${formatLKR(estimate.total)}` : "TBC"}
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
                  {service === "lesson" ? "Beach surf session" : "Surfboard rental"}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-white/65">{service === "lesson" ? "Session" : "Board"}</dt>
                <dd className="text-right font-semibold">
                  {service === "lesson"
                    ? selectedLesson?.name ?? "—"
                    : boardId === HELP_ME_CHOOSE
                      ? "Help me choose"
                      : selectedBoard?.name ?? "—"}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-white/65">Start</dt>
                <dd className="text-right font-semibold">{date && time ? formatWall({ date, time }) : "Not set"}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-white/65">Return</dt>
                <dd className="text-right font-semibold">{returnWall ? formatWall(returnWall) : "—"}</dd>
              </div>
            </dl>

            <div className="mt-5 rounded-2xl bg-white/10 p-3.5 text-xs leading-relaxed text-white/85">
              <strong>Status:</strong> Awaiting manual confirmation. Final price and availability are confirmed by Salty
              Waves before your rental starts.
            </div>
          </div>

          <div className="rounded-3xl bg-white p-6 shadow-soft ring-1 ring-ocean/8">
            <h3 className="flex items-center gap-2 font-display text-base font-bold text-ocean">
              <ShieldCheck className="h-5 w-5 text-sunset" aria-hidden="true" /> How confirmation works
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-ink/75">
              <li>• Sending this form is an <strong>enquiry</strong>, not an instant booking.</li>
              <li>• No online payment or card details required — pay in person when collecting.</li>
              <li>• We check real stock on the rack and confirm on WhatsApp or email.</li>
            </ul>
            <PlaceholderBadge className="mt-4" label="Illustrative rates — confirm with owner" />
          </div>
        </aside>
      </div>
    </div>
  );
}
