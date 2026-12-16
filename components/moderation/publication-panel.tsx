"use client";

import { Clock3, Globe, ShieldCheck, X } from "lucide-react";
import type { ModerationReason, ModerationReport } from "../../lib/api/moderation";
import { radarCategories, radarDistricts, type RadarCategory, type RadarDistrict } from "../../lib/api/radar";
import { districtName } from "../../lib/i18n/district-names";
import type { MessageKey } from "../../messages/en";
import type { ModerationScreenCopy } from "../../messages/moderation";
import { useLocale } from "../localization/locale-provider";
import { Button, Callout, Card, Checkbox, Field, Select, StatusMessage, Textarea } from "../ui";
import { categoryLabel, decisionReasons, fill, shortId } from "./moderation-shared";
import { hasLikelyName, hasLikelyPrivateData } from "./pii";

export type PublicationDraft = {
  category: RadarCategory;
  district: RadarDistrict | "";
  language: "en" | "si" | "ta";
  summary: string;
  reason: ModerationReason | "";
  confirmed: boolean;
};

/** Group-level publication: at least 3 related reports become one anonymized public alert. */
export function PublicationPanel({ text, draft, selected, busy, onChange, onRemove, onPublish }: {
  text: ModerationScreenCopy;
  draft: PublicationDraft;
  selected: ModerationReport[];
  busy: boolean;
  onChange: (next: Partial<PublicationDraft>) => void;
  onRemove: (id: string) => void;
  onPublish: () => void;
}) {
  const { locale, t } = useLocale();
  const dates = selected.map((report) => report.occurred_on).sort();
  const formatDate = (value?: string) => value ? new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeZone: "UTC" }).format(new Date(value)) : "—";
  const privacyFlag = hasLikelyPrivateData(draft.summary);
  // Warnings only: a moderator decides. The API separately refuses contact details and links.
  const summaryWarning = [privacyFlag && t("moderationPrivacyReview"), hasLikelyName(draft.summary) && text.nameWarning]
    .filter(Boolean).join(" ") || undefined;
  // Any edit to the draft clears the confirmation, so the moderator re-confirms what is published.
  const edit = (next: Partial<PublicationDraft>) => onChange({ ...next, confirmed: false });
  const canPublish = !busy && selected.length >= 3 && Boolean(draft.summary.trim()) && Boolean(draft.reason) && draft.confirmed;

  return (
    <Card as="form" aria-labelledby="publication-heading" padding="lg" className="grid gap-4" onSubmit={(event: React.FormEvent) => { event.preventDefault(); if (canPublish) onPublish(); }}>
      <h2 id="publication-heading" className="m-0 flex items-center gap-2 text-headline-sm text-on-surface">
        <Globe size={20} aria-hidden="true" className="text-primary-container" />{text.summaryTitle}
      </h2>
      <p className="m-0 -mt-2 text-body-md text-on-surface-variant">{t("moderationPublishHint")}</p>

      <section aria-labelledby="publication-group-heading" className="grid gap-2">
        <h3 id="publication-group-heading" className="m-0 font-label text-label-lg text-on-surface">{text.groupTitle} ({selected.length})</h3>
        {selected.length === 0 ? (
          <p className="m-0 text-body-md text-on-surface-variant">{text.groupEmpty}</p>
        ) : (
          <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
            {selected.map((report) => (
              <li key={report.id} className="inline-flex items-center gap-1 rounded-full bg-surface-container-low pl-3 font-mono text-label-md text-on-surface">
                {shortId(report.id)}
                <button type="button" aria-label={`${text.groupRemove}: ${shortId(report.id)}`} onClick={() => onRemove(report.id)}
                  className="grid min-h-touch min-w-touch place-items-center rounded-full text-on-surface-variant hover:bg-surface-container">
                  <X size={14} aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className="grid gap-4 sm:grid-cols-3">
        <Field id="publication-category" label={t("reportCategory")}>
          {(props) => (
            <Select {...props} value={draft.category} onChange={(event) => edit({ category: event.target.value as RadarCategory })}>
              {radarCategories.map((item) => <option key={item} value={item}>{t(categoryLabel[item])}</option>)}
            </Select>
          )}
        </Field>
        <Field id="publication-district" label={t("moderationDistrict")}>
          {(props) => (
            <Select {...props} value={draft.district} onChange={(event) => edit({ district: event.target.value as RadarDistrict | "" })}>
              <option value="">{t("radarNoDistrict")}</option>
              {radarDistricts.map((item) => <option key={item} value={item}>{districtName(item, locale)}</option>)}
            </Select>
          )}
        </Field>
        <Field id="publication-language" label={t("reportLanguage")}>
          {(props) => (
            <Select {...props} value={draft.language} onChange={(event) => edit({ language: event.target.value as "en" | "si" | "ta" })}>
              <option value="en" lang="en">{t("localeEnglish")}</option>
              <option value="si" lang="si">{t("localeSinhala")}</option>
              <option value="ta" lang="ta">{t("localeTamil")}</option>
            </Select>
          )}
        </Field>
      </div>

      <Field id="publication-summary" label={t("moderationPublicSummary")} error={summaryWarning}>
        {(props) => <Textarea {...props} rows={5} maxLength={500} value={draft.summary} onChange={(event) => edit({ summary: event.target.value })} />}
      </Field>

      <Field id="publication-reason" label={t("moderationPublicationReason")}>
        {(props) => (
          <Select {...props} value={draft.reason} onChange={(event) => onChange({ reason: event.target.value as ModerationReason | "" })}>
            <option value="">{t("moderationChooseReason")}</option>
            {decisionReasons.map((code) => <option key={code} value={code}>{t(`moderationReason_${code}` as MessageKey)}</option>)}
          </Select>
        )}
      </Field>

      <section aria-labelledby="publication-preview-heading" className="rounded-xl border border-dashed border-outline bg-surface-container-low p-4">
        <h3 id="publication-preview-heading" className="m-0 font-label text-label-lg text-on-surface">{t("moderationPreview")}</h3>
        <p className="mt-1 mb-0 text-body-md text-on-surface-variant">
          {t(categoryLabel[draft.category])} · {draft.district ? districtName(draft.district, locale) : t("radarNoDistrict")} · {t("radarFirstSeen")}: {formatDate(dates[0])} · {t("radarLastSeen")}: {formatDate(dates.at(-1))} · {fill(t("radarSimilarReports"), { count: selected.length })}
        </p>
        <p lang={draft.language} className="mt-2 mb-0 text-body-lg text-on-surface">{draft.summary.trim() || t("moderationPreviewEmpty")}</p>
      </section>

      <Callout tone="info" icon={<ShieldCheck aria-hidden="true" size={18} />}>{text.anonNotice}</Callout>
      <Checkbox id="publication-confirm" label={t("moderationConfirmText")} checked={draft.confirmed} onChange={(event) => onChange({ confirmed: event.target.checked })} />
      <p className="m-0 flex items-start gap-2 text-body-md text-on-surface-variant"><Clock3 size={16} aria-hidden="true" className="mt-0.5 shrink-0" />{t("moderationRetentionReminder")}</p>
      {selected.length > 0 && selected.length < 3 && <StatusMessage state="info">{text.groupMin}</StatusMessage>}
      <Button type="submit" size="lg" className="justify-self-start" disabled={!canPublish} loading={busy}>
        {busy ? t("moderationSaving") : t("moderationPublishConfirm")}
      </Button>
    </Card>
  );
}
