import type { EnquiryData } from "@/types/booking";
import { getBoardById, HELP_ME_CHOOSE } from "@/data/boards";
import { getLessonById } from "@/data/lessons";
import { durationLabel, formatLKR, lessonEstimate, rentalEstimate } from "@/lib/pricing";
import { addHours, expectedReturn, formatWall, nowInColombo } from "@/lib/datetime";

// Unambiguous alphabet (excludes 0/O, 1/I/L)
const ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";

/**
 * Generate a client-side enquiry reference, e.g. SW-261215-K7Q2.
 * Uses the same reference across EmailJS, WhatsApp and copied text so the owner
 * can reconcile duplicate requests in one manual schedule.
 */
export function generateReference(date?: Date): string {
  const wall = nowInColombo(date ?? new Date());
  const yymmdd = wall.date.replace(/-/g, "").slice(2); // YYMMDD
  const bytes = new Uint8Array(4);
  if (typeof globalThis.crypto !== "undefined" && typeof globalThis.crypto.getRandomValues === "function") {
    globalThis.crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256);
  }
  let suffix = "";
  for (let i = 0; i < 4; i++) suffix += ALPHABET[bytes[i] % ALPHABET.length];
  return `SW-${yymmdd}-${suffix}`;
}

export function describeSelection(data: EnquiryData) {
  if (data.service === "lesson") {
    const session = data.sessionId ? getLessonById(data.sessionId) : undefined;
    const est = lessonEstimate(data.sessionId, data.participants);
    const ret = session ? addHours(data.date, data.time, session.durationHours) : null;
    return {
      heading: "SALTY WAVES — SURF SESSION ENQUIRY",
      itemLabel: session ? session.name : "Beach surf session",
      itemLine: `Session: ${session ? session.name : "Beach surf session"} | Participants: ${data.participants}`,
      durationText: session ? `${session.durationHours} ${session.durationHours === 1 ? "hour" : "hours"}` : "—",
      returnWall: ret,
      estimateText: est ? formatLKR(est.total) : "To be confirmed",
      estimateNumeric: est?.total ?? 0,
      isFromPrice: false,
    };
  }

  const isHelp = data.boardId === HELP_ME_CHOOSE;
  const board = data.boardId && !isHelp ? getBoardById(data.boardId) : undefined;
  const boardName = isHelp ? "Help me choose" : board ? `${board.name} (${board.id})` : "Selected board";
  const est = rentalEstimate(data.boardId, data.period, data.duration, data.quantity);
  const ret = expectedReturn(data.date, data.time, data.period, data.duration);
  const estimateText = est ? `${est.isFromPrice ? "From " : ""}${formatLKR(est.total)}` : "To be confirmed";

  return {
    heading: "SALTY WAVES — RENTAL ENQUIRY",
    itemLabel: boardName,
    itemLine: `Board: ${boardName} | Quantity: ${data.quantity}`,
    durationText: durationLabel(data.period, data.duration),
    returnWall: ret,
    estimateText,
    estimateNumeric: est?.total ?? 0,
    isFromPrice: est?.isFromPrice ?? false,
  };
}

/**
 * Plain-text enquiry message matching SRS Section 06B format.
 * Reused verbatim for WhatsApp wa.me links, clipboard copy and EmailJS body.
 */
export function buildEnquiryMessage(data: EnquiryData, reference: string): string {
  const s = describeSelection(data);
  const collection = formatWall({ date: data.date, time: data.time });
  const ret = formatWall(s.returnWall);
  const wa = data.whatsapp?.trim() || "Not provided";
  const em = data.email?.trim() || "Not provided";
  const notes = data.notes?.trim() || "None";

  return [
    s.heading,
    `Reference: ${reference}`,
    s.itemLine,
    `Collection: ${collection} Sri Lanka time`,
    `Return: ${ret} | Duration: ${s.durationText}`,
    `Estimated total: ${s.estimateText}`,
    `Customer: ${data.name.trim()} | WhatsApp: ${wa} | Email: ${em}`,
    `Special requests: ${notes}`,
    `Status: Awaiting confirmation. Please confirm availability and final price.`,
  ].join("\n");
}

/** Flat template parameters for the fixed owner-approved EmailJS template. */
export function buildEmailParams(data: EnquiryData, reference: string): Record<string, string> {
  const s = describeSelection(data);
  return {
    reference,
    service_type: data.service === "lesson" ? "Beach Surf Session" : "Surfboard Rental",
    item_summary: s.itemLine,
    item_name: s.itemLabel,
    quantity: String(data.service === "lesson" ? data.participants : data.quantity),
    collection_time: `${formatWall({ date: data.date, time: data.time })} Sri Lanka time`,
    return_time: formatWall(s.returnWall),
    duration: s.durationText,
    estimated_total: s.estimateText,
    customer_name: data.name.trim(),
    customer_email: data.email?.trim() || "Not provided",
    customer_whatsapp: data.whatsapp?.trim() || "Not provided",
    reply_to: data.email?.trim() || "",
    preferred_channel: data.channel,
    special_requests: data.notes?.trim() || "None",
    status: "Awaiting confirmation. Please confirm availability and final price.",
    full_message: buildEnquiryMessage(data, reference),
  };
}
