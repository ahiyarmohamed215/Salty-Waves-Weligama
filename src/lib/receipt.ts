import type { EnquiryData } from "@/types/booking";
import { business } from "@/data/business";
import { getLessonById } from "@/data/lessons";
import { describeSelection } from "@/lib/enquiry";
import { formatWall } from "@/lib/datetime";

export interface ReceiptRow {
  label: string;
  value: string;
}

export interface ReceiptModel {
  filename: string;
  reference: string;
  serviceLabel: string;
  headline: string;
  subheadline: string;
  estimateText: string;
  rows: ReceiptRow[];
  statusTitle: string;
  statusNote: string;
  footerLine1: string;
  footerLine2: string;
}

/**
 * Pure data builder for the downloadable booking enquiry receipt.
 * Keeps wording aligned with owner-confirmed rules (no lesson hour durations,
 * single WhatsApp contact, clear awaiting-confirmation status).
 */
export function buildReceiptModel(data: EnquiryData, reference: string): ReceiptModel {
  const s = describeSelection(data);
  const session = data.service === "lesson" && data.sessionId ? getLessonById(data.sessionId) : undefined;
  const isPackage = data.service === "lesson" && session?.kind === "package";

  const serviceLabel =
    data.service === "lesson"
      ? isPackage
        ? "Multi-Day Surf Package"
        : "Surf Lesson"
      : "Surfboard Rental";

  const subheadline =
    data.service === "lesson"
      ? isPackage
        ? `${data.participants} ${data.participants === 1 ? "surfer" : "surfers"} · ${s.durationText}`
        : `${data.participants} ${data.participants === 1 ? "surfer" : "surfers"}`
      : `${data.quantity} ${data.quantity === 1 ? "board" : "boards"} · ${s.durationText}`;

  const collectionText = `${formatWall({ date: data.date, time: data.time })} (Sri Lanka time)`;
  const wa = data.whatsapp?.trim() || "Not provided";
  const em = data.email?.trim() || "Not provided";
  const notes = data.notes?.trim() || "";

  const rows: ReceiptRow[] = [
    {
      label: data.service === "lesson" ? (isPackage ? "Package" : "Lesson") : "Service",
      value: `${s.itemLabel} — ${subheadline}`,
    },
    {
      label: data.service === "lesson" ? "Start Date & Time" : "Collection Time",
      value: collectionText,
    },
  ];

  if (data.service === "rental") {
    rows.push({
      label: "Expected Return",
      value: `${formatWall(s.returnWall)} (${s.durationText})`,
    });
  } else {
    rows.push({
      label: "Arrival (Compulsory)",
      value: "Arrive 15 minutes before your lesson time to prepare (check-in, board & rash vest fitting)",
    });
    if (isPackage) {
      rows.push({
        label: "Package Includes",
        value: "1 surf lesson/day · 1 hr/day free sun bed · Free fresh cool king coconut or water",
      });
    }
  }

  rows.push(
    { label: "Guest Name", value: data.name.trim() || "Guest" },
    { label: "WhatsApp", value: wa },
    { label: "Email", value: em },
  );

  if (notes) {
    rows.push({ label: "Special Requests", value: notes });
  }

  const safeRef = reference.replace(/[^a-zA-Z0-9_-]/g, "").toLowerCase() || "enquiry";

  return {
    filename: `salty-waves-enquiry-${safeRef}.png`,
    reference,
    serviceLabel,
    headline: s.itemLabel,
    subheadline,
    estimateText: s.estimateText,
    rows,
    statusTitle: "STATUS: AWAITING CONFIRMATION",
    statusNote:
      "Our team will contact you within a few hours to confirm availability & final schedule. Pay in person on the beach — no online payment required.",
    footerLine1: `${business.name} · ${business.address.locality}, ${business.address.countryName}`,
    footerLine2: `WhatsApp: ${business.phoneDisplay}  ·  ${business.email}  ·  saltywavesweligama.com`,
  };
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function wrapText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const paragraphs = text.split(/\r?\n/);
  const lines: string[] = [];

  for (const para of paragraphs) {
    const words = para.trim().split(/\s+/).filter(Boolean);
    if (words.length === 0) {
      lines.push("");
      continue;
    }
    let current = words[0];
    for (let i = 1; i < words.length; i++) {
      const next = `${current} ${words[i]}`;
      if (ctx.measureText(next).width <= maxWidth) {
        current = next;
      } else {
        lines.push(current);
        current = words[i];
      }
    }
    lines.push(current);
  }
  return lines.length > 0 ? lines : [""];
}

function loadImageWithTimeout(src: string, timeoutMs = 1500): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    let settled = false;
    const done = (val: HTMLImageElement | null) => {
      if (settled) return;
      settled = true;
      resolve(val);
    };
    const timer = window.setTimeout(() => done(null), timeoutMs);
    img.onload = () => {
      window.clearTimeout(timer);
      done(img);
    };
    img.onerror = () => {
      window.clearTimeout(timer);
      done(null);
    };
    img.src = src;
  });
}

/**
 * Generates a crisp PNG receipt card in the browser and downloads it so guests
 * can save it to Photos or attach it directly in WhatsApp.
 */
export async function downloadEnquiryReceipt(data: EnquiryData, reference: string): Promise<boolean> {
  if (typeof document === "undefined") return false;

  const model = buildReceiptModel(data, reference);

  const W = 1080;
  const PAD = 56;
  const CARD_X = PAD;
  const CARD_W = W - PAD * 2;
  const INNER_X = CARD_X + 44;
  const INNER_W = CARD_W - 88;
  const LABEL_W = 240;
  const VALUE_X = INNER_X + LABEL_W + 20;
  const VALUE_W = INNER_W - LABEL_W - 20;

  const fontSans = 'ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
  const fontMono = 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace';

  // Measure dynamic row heights first using a scratch canvas
  const measureCanvas = document.createElement("canvas");
  const mctx = measureCanvas.getContext("2d");
  if (!mctx) return false;

  mctx.font = `600 24px ${fontSans}`;
  const measuredRows = model.rows.map((row) => {
    const lines = wrapText(mctx, row.value, VALUE_W);
    const height = Math.max(54, lines.length * 32 + 26);
    return { ...row, lines, height };
  });

  mctx.font = `500 22px ${fontSans}`;
  const statusLines = wrapText(mctx, model.statusNote, INNER_W - 48);

  const HEADER_H = 228;
  const SUMMARY_H = 154;
  const ROWS_H = measuredRows.reduce((acc, r) => acc + r.height, 0);
  const STATUS_H = 56 + statusLines.length * 30 + 26;
  const FOOTER_H = 114;
  const CARD_H = HEADER_H + 34 + SUMMARY_H + 26 + ROWS_H + 28 + STATUS_H + 34 + FOOTER_H;
  const H = CARD_H + PAD * 2;

  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return false;

  // Outer warm sand canvas background
  ctx.fillStyle = "#EDE7DC";
  ctx.fillRect(0, 0, W, H);

  // Main white receipt card with subtle shadow & border
  ctx.save();
  ctx.shadowColor = "rgba(9, 11, 13, 0.14)";
  ctx.shadowBlur = 32;
  ctx.shadowOffsetY = 14;
  drawRoundedRect(ctx, CARD_X, PAD, CARD_W, CARD_H, 34);
  ctx.fillStyle = "#FFFFFF";
  ctx.fill();
  ctx.restore();

  // Clip inside card for crisp header corners
  ctx.save();
  drawRoundedRect(ctx, CARD_X, PAD, CARD_W, CARD_H, 34);
  ctx.clip();

  // Header band (Ocean ink #111417)
  ctx.fillStyle = "#111417";
  ctx.fillRect(CARD_X, PAD, CARD_W, HEADER_H);

  // Subtle terracotta accent bar along bottom of header
  ctx.fillStyle = "#C96A3F";
  ctx.fillRect(CARD_X, PAD + HEADER_H - 6, CARD_W, 6);

  // Optional circular brand emblem
  const logoImg = await loadImageWithTimeout("/logo/logo-badge.png");
  let titleX = INNER_X;
  if (logoImg) {
    const logoSize = 92;
    const logoY = PAD + 66;
    ctx.save();
    ctx.beginPath();
    ctx.arc(INNER_X + logoSize / 2, logoY + logoSize / 2, logoSize / 2, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();
    ctx.fillStyle = "#FAF8F4";
    ctx.fillRect(INNER_X, logoY, logoSize, logoSize);
    ctx.drawImage(logoImg, INNER_X, logoY, logoSize, logoSize);
    ctx.restore();
    titleX = INNER_X + logoSize + 24;
  }

  // Header text
  ctx.fillStyle = "#D8DFDD";
  ctx.font = `700 18px ${fontSans}`;
  ctx.fillText("SALTY WAVES WELIGAMA  ·  SRI LANKA", titleX, PAD + 92);

  ctx.fillStyle = "#FFFFFF";
  ctx.font = `800 40px ${fontSans}`;
  ctx.fillText("Booking Enquiry Receipt", titleX, PAD + 144);

  ctx.fillStyle = "rgba(255,255,255,0.75)";
  ctx.font = `500 20px ${fontSans}`;
  ctx.fillText(model.serviceLabel, titleX, PAD + 180);

  // Reference badge on top-right of header
  ctx.font = `700 21px ${fontMono}`;
  const refText = model.reference;
  const refPillW = Math.max(210, ctx.measureText(refText).width + 44);
  const refPillX = CARD_X + CARD_W - 44 - refPillW;
  const refPillY = PAD + 66;
  drawRoundedRect(ctx, refPillX, refPillY, refPillW, 54, 27);
  ctx.fillStyle = "rgba(255, 255, 255, 0.12)";
  ctx.fill();
  ctx.strokeStyle = "rgba(255, 255, 255, 0.28)";
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = "#FFFFFF";
  ctx.textAlign = "center";
  ctx.fillText(refText, refPillX + refPillW / 2, refPillY + 34);
  ctx.textAlign = "left";

  // Summary strip (Sand #FAF8F4)
  let y = PAD + HEADER_H + 34;
  drawRoundedRect(ctx, INNER_X, y, INNER_W, SUMMARY_H, 24);
  ctx.fillStyle = "#FAF8F4";
  ctx.fill();
  ctx.strokeStyle = "#DDD5C6";
  ctx.lineWidth = 2;
  ctx.stroke();

  // Left side of summary strip
  ctx.fillStyle = "#33535A";
  ctx.font = `700 17px ${fontSans}`;
  ctx.fillText("SELECTED EXPERIENCE", INNER_X + 28, y + 42);

  ctx.fillStyle = "#111417";
  ctx.font = `800 30px ${fontSans}`;
  const headlineLines = wrapText(ctx, model.headline, INNER_W - 310);
  ctx.fillText(headlineLines[0], INNER_X + 28, y + 84);

  ctx.fillStyle = "#4A555C";
  ctx.font = `500 21px ${fontSans}`;
  ctx.fillText(model.subheadline, INNER_X + 28, y + 122);

  // Right side of summary strip: Estimated Total
  const rightEdge = INNER_X + INNER_W - 28;
  ctx.textAlign = "right";
  ctx.fillStyle = "#5D6B73";
  ctx.font = `700 16px ${fontSans}`;
  ctx.fillText("ESTIMATED TOTAL", rightEdge, y + 42);

  ctx.fillStyle = "#C96A3F";
  ctx.font = `800 38px ${fontSans}`;
  ctx.fillText(model.estimateText, rightEdge, y + 88);

  ctx.fillStyle = "#5D6B73";
  ctx.font = `600 18px ${fontSans}`;
  ctx.fillText("Pay in person on the beach", rightEdge, y + 122);
  ctx.textAlign = "left";

  // Structured details rows
  y += SUMMARY_H + 26;
  for (let i = 0; i < measuredRows.length; i++) {
    const row = measuredRows[i];

    if (i > 0) {
      ctx.strokeStyle = "#EDE7DC";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(INNER_X, y);
      ctx.lineTo(INNER_X + INNER_W, y);
      ctx.stroke();
    }

    ctx.fillStyle = "#5B6B73";
    ctx.font = `700 20px ${fontSans}`;
    ctx.fillText(row.label, INNER_X, y + 36);

    ctx.fillStyle = "#111417";
    ctx.font = `600 23px ${fontSans}`;
    row.lines.forEach((line, idx) => {
      ctx.fillText(line, VALUE_X, y + 36 + idx * 32);
    });

    y += row.height;
  }

  // Status banner (Teal tint)
  y += 28;
  drawRoundedRect(ctx, INNER_X, y, INNER_W, STATUS_H, 22);
  ctx.fillStyle = "#EFF4F4";
  ctx.fill();
  ctx.strokeStyle = "#B9CBCF";
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = "#33535A";
  ctx.font = `800 18px ${fontSans}`;
  ctx.fillText(model.statusTitle, INNER_X + 24, y + 38);

  ctx.fillStyle = "#26363C";
  ctx.font = `500 21px ${fontSans}`;
  statusLines.forEach((line, idx) => {
    ctx.fillText(line, INNER_X + 24, y + 72 + idx * 30);
  });

  // Footer band
  y += STATUS_H + 34;
  ctx.fillStyle = "#FAF8F4";
  ctx.fillRect(CARD_X, y, CARD_W, FOOTER_H);
  ctx.strokeStyle = "#E5DDD0";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(CARD_X, y);
  ctx.lineTo(CARD_X + CARD_W, y);
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.fillStyle = "#111417";
  ctx.font = `700 21px ${fontSans}`;
  ctx.fillText(model.footerLine1, W / 2, y + 46);

  ctx.fillStyle = "#4A5C64";
  ctx.font = `500 19px ${fontSans}`;
  ctx.fillText(model.footerLine2, W / 2, y + 80);
  ctx.textAlign = "left";

  ctx.restore();

  // Trigger instant PNG download
  return new Promise((resolve) => {
    const triggerDownload = (href: string, shouldRevoke: boolean) => {
      const link = document.createElement("a");
      link.href = href;
      link.download = model.filename;
      link.rel = "noopener";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      if (shouldRevoke) {
        window.setTimeout(() => URL.revokeObjectURL(href), 10_000);
      }
      resolve(true);
    };

    if (typeof canvas.toBlob === "function") {
      canvas.toBlob(
        (blob) => {
          if (blob) {
            triggerDownload(URL.createObjectURL(blob), true);
          } else {
            try {
              triggerDownload(canvas.toDataURL("image/png"), false);
            } catch {
              resolve(false);
            }
          }
        },
        "image/png",
        1,
      );
    } else {
      try {
        triggerDownload(canvas.toDataURL("image/png"), false);
      } catch {
        resolve(false);
      }
    }
  });
}
