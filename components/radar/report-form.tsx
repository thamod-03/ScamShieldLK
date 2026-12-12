"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { getReportIntakeAvailability, radarCategories, radarChannels, radarDistricts, submitCommunityReport, type RadarCategory, type RadarChannel, type RadarDistrict } from "../../lib/api/radar";
import { useLocale } from "../localization/locale-provider";
import { TranslationNotice } from "../localization/translation-notice";
import type { MessageKey } from "../../messages/en";
import { districtName } from "../../lib/i18n/district-names";

const categoryKeys: Record<RadarCategory, MessageKey> = {
  bank_impersonation: "radarCategory_bank_impersonation", fake_job: "radarCategory_fake_job",
  investment: "radarCategory_investment", delivery_fee: "radarCategory_delivery_fee",
  prize: "radarCategory_prize", phishing: "radarCategory_phishing", other: "radarCategory_other",
};
const channelKeys: Record<RadarChannel, MessageKey> = {
  sms: "radarChannel_sms", phone_call: "radarChannel_phone_call", messaging_app: "radarChannel_messaging_app",
  social_media: "radarChannel_social_media", email: "radarChannel_email", website: "radarChannel_website",
  other: "radarChannel_other",
};
function todayLocal() {
  const now = new Date();
  return [now.getFullYear(), String(now.getMonth() + 1).padStart(2, "0"), String(now.getDate()).padStart(2, "0")].join("-");
}

export function ReportForm() {
  const { locale, t } = useLocale();
  const [intakeStatus, setIntakeStatus] = useState<"checking" | "enabled" | "disabled" | "unavailable">("checking");
  const [availabilityAttempt, setAvailabilityAttempt] = useState(0);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<"invalid" | "limited" | "unavailable" | "consent" | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [followUp, setFollowUp] = useState(false);
  const [evidenceFile, setEvidenceFile] = useState<File | null>(null);
  const [evidenceError, setEvidenceError] = useState<"invalid" | "large" | null>(null);

  useEffect(() => {
    let active = true;
    void getReportIntakeAvailability().then((enabled) => {
      if (active) setIntakeStatus(enabled ? "enabled" : "disabled");
    }).catch(() => {
      if (active) setIntakeStatus("unavailable");
    });
    return () => { active = false; };
  }, [availabilityAttempt]);

  function retryAvailability() {
    setIntakeStatus("checking");
    setAvailabilityAttempt((attempt) => attempt + 1);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    setError(null);
    if (evidenceError) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    if (data.get("retention_acknowledged") !== "on") {
      setError("consent");
      return;
    }
    setPending(true);
    let evidence_image_base64: string | undefined;
    if (evidenceFile) {
      try {
        const dataUrl = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onerror = () => reject(new Error("file"));
          reader.onload = () => typeof reader.result === "string" ? resolve(reader.result) : reject(new Error("file"));
          reader.readAsDataURL(evidenceFile);
        });
        evidence_image_base64 = dataUrl.split(",", 2)[1];
        if (!evidence_image_base64) throw new Error("file");
      } catch {
        setEvidenceError("invalid");
        setPending(false);
        return;
      }
    }
    try {
      await submitCommunityReport({
        category: data.get("category") as RadarCategory,
        encounter_channel: data.get("encounter_channel") as RadarChannel,
        district: (data.get("district") || undefined) as RadarDistrict | undefined,
        occurred_on: String(data.get("occurred_on")),
        language: String(data.get("language")) as "en" | "si" | "ta",
        description: String(data.get("description") || "").trim(),
        follow_up_consent: data.get("follow_up_consent") === "on",
        follow_up_email: data.get("follow_up_consent") === "on" ? String(data.get("follow_up_email") || "").trim() : undefined,
        retention_acknowledged: true,
        ...(evidenceFile && evidence_image_base64 ? {
          evidence_image_mime_type: evidenceFile.type as "image/jpeg" | "image/png" | "image/webp",
          evidence_image_base64,
        } : {}),
      });
      setSubmitted(true);
      form.reset();
      setEvidenceFile(null);
    } catch (caught) {
      const reason = caught instanceof Error ? caught.message : "report_unavailable";
      if (reason === "report_intake_disabled") {
        setIntakeStatus("disabled");
        return;
      }
      setError(reason === "report_invalid" ? "invalid" : reason === "report_rate_limited" ? "limited" : "unavailable");
    } finally {
      setPending(false);
    }
  }

  if (submitted) {
    return (
      <main id="main-content" tabIndex={-1} className="radar-page">
        <div className="shell radar-shell">
          <TranslationNotice />
          <section className="report-success" role="status" aria-live="polite">
            <div className="radar-icon"><ShieldCheck size={24} aria-hidden="true" /></div>
            <h1>{t("reportSuccessTitle")}</h1>
            <p>{t("reportSuccessCopy")}</p>
            <p>{t("reportAfterSubmit")}</p>
            <Link className="button" href="/radar">{t("reportBackToRadar")}</Link>
          </section>
        </div>
      </main>
    );
  }

  if (intakeStatus !== "enabled") {
    const checking = intakeStatus === "checking";
    const disabled = intakeStatus === "disabled";
    return (
      <main id="main-content" tabIndex={-1} className="radar-page">
        <div className="shell radar-shell report-shell">
          <TranslationNotice />
          <Link className="radar-back" href="/radar"><ArrowLeft size={16} aria-hidden="true" /> {t("reportBackToRadar")}</Link>
          <div className="radar-heading">
            <span className="eyebrow">ScamShield LK</span>
            <h1>{t("reportPageTitle")}</h1>
          </div>
          <section className="radar-state" role={checking ? "status" : disabled ? "status" : "alert"} aria-live="polite">
            <p>{checking ? t("reportIntakeChecking") : disabled ? t("reportIntakeDisabled") : t("reportIntakeUnavailable")}</p>
            {!checking && !disabled && <button className="button button-secondary" type="button" onClick={retryAvailability}>{t("retryAction")}</button>}
          </section>
        </div>
      </main>
    );
  }

  return (
    <main id="main-content" tabIndex={-1} className="radar-page">
      <div className="shell radar-shell report-shell">
        <TranslationNotice />
        <Link className="radar-back" href="/radar"><ArrowLeft size={16} aria-hidden="true" /> {t("reportBackToRadar")}</Link>
        <div className="radar-heading">
          <span className="eyebrow">ScamShield LK</span>
          <h1>{t("reportPageTitle")}</h1>
          <p>{t("reportPageIntro")}</p>
        </div>
        <div className="radar-disclaimer" role="note"><ShieldCheck size={19} aria-hidden="true" /><p>{t("reportNeverShare")}</p></div>

        <form className="report-form" onSubmit={submit}>
          <div className="report-form-grid">
            <label>{t("reportCategory")}<select name="category" required defaultValue="">
              <option value="" disabled>{t("reportCategory")}</option>
              {radarCategories.map((value) => <option key={value} value={value}>{t(categoryKeys[value])}</option>)}
            </select></label>
            <label>{t("reportChannel")}<select name="encounter_channel" required defaultValue="">
              <option value="" disabled>{t("reportChannel")}</option>
              {radarChannels.map((value) => <option key={value} value={value}>{t(channelKeys[value])}</option>)}
            </select></label>
            <label>{t("reportDistrict")}<select name="district" defaultValue="">
              <option value="">{t("radarAllDistricts")}</option>
              {radarDistricts.map((value) => <option key={value} value={value}>{districtName(value, locale)}</option>)}
            </select></label>
            <label>{t("reportOccurredOn")}<input name="occurred_on" type="date" required max={todayLocal()} defaultValue={todayLocal()} /></label>
            <label>{t("reportLanguage")}<select name="language" defaultValue={locale}>
              <option value="en">{t("localeEnglish")}</option><option value="si">{t("localeSinhala")}</option><option value="ta">{t("localeTamil")}</option>
            </select></label>
          </div>
          <label className="report-description-label" htmlFor="report-description">{t("reportDescription")}</label>
          <textarea id="report-description" name="description" maxLength={1500} rows={5} aria-describedby="report-description-hint" />
          <p className="report-hint" id="report-description-hint">{t("reportDescriptionHint")}</p>

          <div className="report-evidence">
            <label htmlFor="report-evidence">{t("reportEvidenceLabel")}</label>
            <p className="report-hint">{t("reportEvidenceFormatHint")} {t("reportEvidenceInstructions")}</p>
            <p className="report-hint">{t("reportEvidencePrivacy")}</p>
            <input id="report-evidence" type="file" accept="image/jpeg,image/png,image/webp" disabled={pending}
              onChange={(event) => {
                const file = event.currentTarget.files?.[0] ?? null;
                setEvidenceError(null);
                if (file && !["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
                  setEvidenceError("invalid");
                  event.currentTarget.value = "";
                }
                else if (file && file.size > 5 * 1024 * 1024) {
                  setEvidenceError("large");
                  event.currentTarget.value = "";
                }
                else setEvidenceFile(file);
                if (file && (file.size > 5 * 1024 * 1024 || !["image/jpeg", "image/png", "image/webp"].includes(file.type))) setEvidenceFile(null);
              }} />
            {evidenceFile && <p role="status">{t("reportEvidenceSelected")} · {(evidenceFile.size / 1024 / 1024).toFixed(1)} MiB <button type="button" className="button button-secondary" onClick={() => { setEvidenceFile(null); setEvidenceError(null); }}>{t("reportEvidenceRemove")}</button></p>}
            {evidenceError && <p className="report-error" role="alert">{evidenceError === "large" ? t("reportEvidenceTooLarge") : t("reportEvidenceInvalid")}</p>}
          </div>

          <label className="report-check">
            <input type="checkbox" name="retention_acknowledged" required />
            <span>{t("reportRetentionConsent")}</span>
          </label>
          <label className="report-check">
            <input type="checkbox" name="follow_up_consent" checked={followUp} onChange={(event) => setFollowUp(event.target.checked)} />
            <span>{t("reportFollowUpConsent")}</span>
          </label>
          {followUp && <label className="report-email">{t("reportEmail")}<input name="follow_up_email" type="email" maxLength={254} autoComplete="email" required /></label>}

          {error && <p className="report-error" role="alert" aria-live="polite">
            {error === "invalid" ? t("reportValidationError") : error === "limited" ? t("reportRateLimited") : error === "consent" ? t("reportConsentRequired") : t("reportUnavailable")}
          </p>}
          <button className="button report-submit" type="submit" disabled={pending || evidenceError !== null} aria-busy={pending}>
            {pending ? t("reportSubmitting") : t("reportSubmit")}
          </button>
        </form>
      </div>
    </main>
  );
}
