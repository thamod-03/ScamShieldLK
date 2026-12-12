"use client";

import type { ReactNode } from "react";
import { CircleCheck, Clock3, Copy, EyeOff, SearchCheck } from "lucide-react";
import type { ModerationReason } from "../../lib/api/moderation";
import type { RadarCategory } from "../../lib/api/radar";
import type { MessageKey } from "../../messages/en";
import { Badge, type BadgeTone } from "../ui";

export const categoryLabel: Record<RadarCategory, MessageKey> = {
  bank_impersonation: "radarCategory_bank_impersonation",
  fake_job: "radarCategory_fake_job",
  investment: "radarCategory_investment",
  delivery_fee: "radarCategory_delivery_fee",
  prize: "radarCategory_prize",
  phishing: "radarCategory_phishing",
  other: "radarCategory_other",
};

export const decisionReasons: Exclude<ModerationReason, "duplicate_reviewed_distinct">[] = [
  "routine_triage", "redaction_required", "possible_duplicate", "submission_policy", "summary_reviewed",
];

export const queueStatuses = ["submitted", "triage", "needs_redaction", "duplicate_candidate", "approved_for_publication"] as const;
export type QueueStatus = typeof queueStatuses[number];

// Each status has its own icon and text, so meaning never depends on colour.
const statusStyle: Record<QueueStatus, { tone: BadgeTone; icon: ReactNode }> = {
  submitted: { tone: "neutral", icon: <Clock3 aria-hidden="true" size={14} /> },
  triage: { tone: "info", icon: <SearchCheck aria-hidden="true" size={14} /> },
  needs_redaction: { tone: "danger", icon: <EyeOff aria-hidden="true" size={14} /> },
  duplicate_candidate: { tone: "accent", icon: <Copy aria-hidden="true" size={14} /> },
  approved_for_publication: { tone: "success", icon: <CircleCheck aria-hidden="true" size={14} /> },
};

export function StatusBadge({ status, label }: { status: string; label: string }) {
  const style = statusStyle[status as QueueStatus] ?? statusStyle.submitted;
  return <Badge tone={style.tone} size="sm" icon={style.icon}>{label}</Badge>;
}

/** Opaque, short form of an internal UUID for display (D7). */
export function shortId(id: string): string {
  return id.slice(0, 8).toUpperCase();
}

export function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) => (key in values ? String(values[key]) : match));
}
