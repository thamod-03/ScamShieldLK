"use client";

import { FormEvent, useEffect, useState } from "react";
import { BadgeCheck, Eye, Flag, FlaskConical, Landmark, LockKeyhole, Radar, ShieldCheck, Siren, UsersRound } from "lucide-react";
import { loadMyProfile } from "../../lib/auth/actions";
import { getReportIntakeAvailability, radarCategories, radarChannels, radarDistricts, submitCommunityReport, type RadarCategory, type RadarChannel, type RadarDistrict } from "../../lib/api/radar";
import { districtName } from "../../lib/i18n/district-names";
import type { MessageKey } from "../../messages/en";
import { reportAccountCopy } from "../../messages/report-account";
import { reportDemoCopy } from "../../messages/report-demo";
import { createClient } from "../../lib/supabase/client";
import { useLocale } from "../localization/locale-provider";
import { TranslationNotice } from "../localization/translation-notice";
import { BackLink, Badge, Button, Callout, Card, Checkbox, Field, FileDrop, Input, LinkButton, PageHeader, Select, StatusMessage, Textarea, ToggleGroup } from "../ui";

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
const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

function todayLocal() {
  const now = new Date();
  return [now.getFullYear(), String(now.getMonth() + 1).padStart(2, "0"), String(now.getDate()).padStart(2, "0")].join("-");
}

const DEMO_DELAY_MS = 700;

/**
 * /radar/report (Stitch "report_scam_pattern"). Reports are private until a moderator publishes an anonymized summary.
 * mode "demo" (/radar/report/demo) is a clearly labelled mock: no network request, upload or storage happens.
 */
export function ReportForm({ mode = "live" }: { mode?: "live" | "demo" }) {
  const { locale, t } = useLocale();
  const demo = mode === "demo";
  const demoText = reportDemoCopy[locale];
  const accountText = reportAccountCopy[locale];
  const [intakeStatus, setIntakeStatus] = useState<"checking" | "enabled" | "disabled" | "unavailable">(demo ? "enabled" : "checking");
  // Username of the signed-in person, if any; only then can a report be linked (RW-06).
  const [username, setUsername] = useState<string | null>(null);
  const [linkedAs, setLinkedAs] = useState<string | null>(null);
  const [availabilityAttempt, setAvailabilityAttempt] = useState(0);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<"invalid" | "limited" | "unavailable" | "consent" | "sign_in" | "needs_username" | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [followUp, setFollowUp] = useState(false);
  const [evidenceFile, setEvidenceFile] = useState<File | null>(null);
  const [evidenceError, setEvidenceError] = useState<"invalid" | "large" | null>(null);

  useEffect(() => {
    if (demo) return;
    let active = true;
    void getReportIntakeAvailability().then((enabled) => {
      if (active) setIntakeStatus(enabled ? "enabled" : "disabled");
    }).catch(() => {
      if (active) setIntakeStatus("unavailable");
    });
    return () => { active = false; };
  }, [availabilityAttempt, demo]);

  // Offer account linking only to a signed-in person who has a username.
  useEffect(() => {
    let active = true;
    void loadMyProfile().then((result) => {
      if (active && result.status === "ok") setUsername(result.username);
    }).catch(() => undefined);
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (submitted) document.getElementById("report-success-title")?.focus();
  }, [submitted]);

  function retryAvailability() {
    setIntakeStatus("checking");
    setAvailabilityAttempt((attempt) => attempt + 1);
  }

  function chooseEvidence(file: File | null) {
    setEvidenceError(null);
    if (file && !IMAGE_TYPES.includes(file.type)) {
      setEvidenceFile(null);
      setEvidenceError("invalid");
    } else if (file && file.size > MAX_IMAGE_BYTES) {
      setEvidenceFile(null);
      setEvidenceError("large");
    } else {
      setEvidenceFile(file);
    }
  }

  function startAnother() {
    setSubmitted(false);
    setLinkedAs(null);
    setFollowUp(false);
    setError(null);
    setEvidenceFile(null);
    setEvidenceError(null);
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
    if (demo) {
      // Mock submit: the form data and any chosen image are never read, sent or stored.
      await new Promise((resolve) => window.setTimeout(resolve, DEMO_DELAY_MS));
      form.reset();
      setEvidenceFile(null);
      setFollowUp(false);
      setSubmitted(true);
      setPending(false);
      return;
    }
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
    const accountLink = Boolean(username) && data.get("account_link") === "on";
    let accessToken: string | undefined;
    if (accountLink) {
      const { data: sessionData } = await createClient()?.auth.getSession() ?? { data: { session: null } };
      accessToken = sessionData.session?.access_token;
      if (!accessToken) {
        setError("sign_in");
        setPending(false);
        return;
      }
    }
    try {
      const receipt = await submitCommunityReport({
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
        ...(accountLink ? { account_link: true } : {}),
      }, accessToken);
      form.reset();
      setEvidenceFile(null);
      setLinkedAs(receipt.accountLinked ? username : null);
      setSubmitted(true);
    } catch (caught) {
      const reason = caught instanceof Error ? caught.message : "report_unavailable";
      if (reason === "report_intake_disabled") {
        setIntakeStatus("disabled");
        return;
      }
      setError(
        reason === "report_invalid" ? "invalid"
          : reason === "report_rate_limited" ? "limited"
          : reason === "report_sign_in_required" ? "sign_in"
          : reason === "report_account_link_needs_username" ? "needs_username"
          : "unavailable",
      );
    } finally {
      setPending(false);
    }
  }

  const channels = [
    { icon: <Landmark aria-hidden="true" size={20} />, name: t("reportChannelBank"), hint: t("reportChannelBankHint") },
    { icon: <ShieldCheck aria-hidden="true" size={20} />, name: t("reportChannelCert"), hint: t("reportChannelCertHint") },
    { icon: <Siren aria-hidden="true" size={20} />, name: t("reportChannelPolice"), hint: t("reportChannelPoliceHint") },
  ];

  let body: React.ReactNode;
  if (submitted) {
    body = (
      <Card as="section" aria-labelledby="report-success-title" padding="lg" className="shadow-sm">
        <span className="grid size-14 place-items-center rounded-full bg-tertiary-fixed text-on-tertiary-fixed-variant" aria-hidden="true"><BadgeCheck aria-hidden="true" size={28} /></span>
        <h1 id="report-success-title" tabIndex={-1} className="mt-4 mb-0 text-headline-lg text-on-surface">{t("reportSuccessTitle")}</h1>
        <p className="mt-2 mb-0 text-body-lg text-on-surface-variant">{t("reportSuccessCopy")}</p>
        {demo && <StatusMessage state="info" className="mt-4">{demoText.successNote}</StatusMessage>}
        {linkedAs && (
          <StatusMessage state="success" className="mt-4" action={<LinkButton href="/account" variant="outline" size="sm">{t("accountTitle")}</LinkButton>}>
            {accountText.linkedSuccess.replace("{username}", linkedAs)}
          </StatusMessage>
        )}
        <Callout tone="info" className="mt-5">{t("reportAfterSubmit")}</Callout>
        <h2 className="mt-6 mb-3 text-title-lg text-on-surface">{t("reportChannelsTitle")}</h2>
        <ul className="m-0 grid list-none gap-3 p-0">
          {channels.map((channel) => (
            <li key={channel.name} className="flex items-start gap-3">
              <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-surface-container text-primary-container" aria-hidden="true">{channel.icon}</span>
              <span>
                <span className="block font-label text-label-lg text-on-surface">{channel.name}</span>
                <span className="block text-body-md text-on-surface-variant">{channel.hint}</span>
              </span>
            </li>
          ))}
        </ul>
        <div className="mt-6 flex flex-wrap gap-3">
          <LinkButton href="/radar" icon={<Radar size={18} aria-hidden="true" />}>{t("reportViewTrends")}</LinkButton>
          <Button variant="outline" icon={<Flag size={16} aria-hidden="true" />} onClick={startAnother}>{t("reportSubmitAnother")}</Button>
        </div>
      </Card>
    );
  } else if (intakeStatus !== "enabled") {
    const checking = intakeStatus === "checking";
    const disabled = intakeStatus === "disabled";
    body = (
      <>
        <PageHeader eyebrow={t("reportEyebrow")} eyebrowIcon={<LockKeyhole aria-hidden="true" size={16} />} title={t("reportPageTitle")} />
        {checking ? (
          <StatusMessage state="loading">{t("reportIntakeChecking")}</StatusMessage>
        ) : disabled ? (
          <StatusMessage state="info" action={<LinkButton href="/radar" variant="outline" size="sm">{t("reportBackToRadar")}</LinkButton>}>
            {t("reportIntakeDisabled")}
          </StatusMessage>
        ) : (
          <StatusMessage state="error" action={<Button variant="outline" size="sm" onClick={retryAvailability}>{t("retryAction")}</Button>}>
            {t("reportIntakeUnavailable")}
          </StatusMessage>
        )}
        {!checking && (
          <LinkButton href="/radar/report/demo" variant="soft" className="mt-4" icon={<FlaskConical size={16} aria-hidden="true" />}>{demoText.tryDemo}</LinkButton>
        )}
      </>
    );
  } else {
    body = (
      <>
        <PageHeader eyebrow={t("reportEyebrow")} eyebrowIcon={<LockKeyhole aria-hidden="true" size={16} />} title={t("reportPageTitle")} intro={t("reportPageIntro")} />
        {demo && (
          <Callout tone="restricted" icon={<FlaskConical size={18} aria-hidden="true" />} title={demoText.badge} className="mb-4">{demoText.notice}</Callout>
        )}
        <Callout tone="danger">{t("reportNeverShare")}</Callout>

        <Card as="form" padding="lg" className="mt-6 grid gap-6 shadow-sm" onSubmit={(event: FormEvent<HTMLFormElement>) => void submit(event)} aria-labelledby="report-form-label">
          <p id="report-form-label" className="m-0 text-body-md text-on-surface-variant">{t("reportRequiredNote")}</p>

          <Field id="report-category" label={t("reportCategory")} required>
            {(props) => (
              <Select {...props} name="category" defaultValue="" disabled={pending}>
                <option value="" disabled>{t("reportChooseCategory")}</option>
                {radarCategories.map((value) => <option key={value} value={value}>{t(categoryKeys[value])}</option>)}
              </Select>
            )}
          </Field>

          <ToggleGroup<RadarChannel>
            name="encounter_channel"
            legend={t("reportChannel")}
            variant="tile"
            required
            options={radarChannels.map((value) => ({ value, label: t(channelKeys[value]), disabled: pending }))}
          />

          <div className="grid gap-6 md:grid-cols-3">
            <Field id="report-district" label={t("reportDistrict")} hint={t("reportDistrictHint")}>
              {(props) => (
                <Select {...props} name="district" defaultValue="" disabled={pending}>
                  <option value="">{t("reportDistrictPreferNot")}</option>
                  {radarDistricts.map((value) => <option key={value} value={value}>{districtName(value, locale)}</option>)}
                </Select>
              )}
            </Field>
            <Field id="report-date" label={t("reportOccurredOn")} required>
              {(props) => <Input {...props} name="occurred_on" type="date" max={todayLocal()} defaultValue={todayLocal()} disabled={pending} />}
            </Field>
            <Field id="report-language" label={t("reportLanguage")} required>
              {(props) => (
                <Select {...props} name="language" defaultValue={locale} disabled={pending}>
                  <option value="en" lang="en">{t("localeEnglish")}</option>
                  <option value="si" lang="si">{t("localeSinhala")}</option>
                  <option value="ta" lang="ta">{t("localeTamil")}</option>
                </Select>
              )}
            </Field>
          </div>

          <Field id="report-description" label={t("reportDescription")} hint={t("reportDescriptionHint")}>
            {(props) => <Textarea {...props} name="description" maxLength={1500} rows={5} disabled={pending} />}
          </Field>

          <div className="grid gap-2">
            <p className="m-0 font-label text-label-lg text-on-surface" id="report-evidence-label">{t("reportEvidenceLabel")}</p>
            <FileDrop
              id="report-evidence"
              accept={IMAGE_TYPES.join(",")}
              chooseLabel={t("reportEvidenceChoose")}
              dropLabel={t("reportEvidenceDrop")}
              hint={`${t("reportEvidenceFormatHint")} ${t("reportEvidenceInstructions")}`}
              selectedName={evidenceFile ? `${t("reportEvidenceSelected")} · ${(evidenceFile.size / 1024 / 1024).toFixed(1)} MiB` : null}
              removeLabel={t("reportEvidenceRemove")}
              disabled={pending}
              error={evidenceError === "large" ? t("reportEvidenceTooLarge") : evidenceError === "invalid" ? t("reportEvidenceInvalid") : undefined}
              onFile={chooseEvidence}
            />
            <p className="m-0 flex items-start gap-2 text-body-md text-on-surface-variant">
              <Eye size={16} aria-hidden="true" className="mt-0.5 shrink-0" />{t("reportEvidencePrivacy")}
            </p>
          </div>

          <div className="grid gap-4 border-t border-outline-variant pt-5">
            <Badge tone="success" icon={<BadgeCheck aria-hidden="true" size={16} />} className="justify-self-start">{t("reportAnonymous")}</Badge>
            <Checkbox
              id="report-follow-up"
              name="follow_up_consent"
              label={t("reportFollowUpConsent")}
              description={t("reportFollowUpHint")}
              checked={followUp}
              disabled={pending}
              onChange={(event) => setFollowUp(event.target.checked)}
            />
            {followUp && (
              <Field id="report-email" label={t("reportEmail")} required className="sm:max-w-md sm:pl-8">
                {(props) => <Input {...props} name="follow_up_email" type="email" maxLength={254} autoComplete="email" disabled={pending} />}
              </Field>
            )}
            {username && (
              <Checkbox
                id="report-account-link"
                name="account_link"
                label={accountText.accountLink.replace("{username}", username)}
                description={demo ? `${accountText.accountLinkHint} ${accountText.demoNote}` : accountText.accountLinkHint}
                disabled={pending}
              />
            )}
            <Checkbox id="report-retention" name="retention_acknowledged" required label={t("reportRetentionConsent")} disabled={pending} />
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            <div className="rounded-xl bg-surface-container-low p-4">
              <h2 className="m-0 flex items-center gap-2 font-label text-label-lg text-on-surface"><Eye size={16} aria-hidden="true" />{t("reportPublishedTitle")}</h2>
              <p className="mt-1 mb-0 text-body-md text-on-surface-variant">{t("reportPublishedBody")}</p>
            </div>
            <div className="rounded-xl bg-surface-container-low p-4">
              <h2 className="m-0 flex items-center gap-2 font-label text-label-lg text-on-surface"><UsersRound size={16} aria-hidden="true" />{t("reportModerationTitle")}</h2>
              <p className="mt-1 mb-0 text-body-md text-on-surface-variant">{t("reportModerationBody")}</p>
            </div>
          </div>

          <div className="empty:hidden">
            {error && (
              <StatusMessage state="error">
                {error === "invalid" ? t("reportValidationError") : error === "limited" ? t("reportRateLimited") : error === "consent" ? t("reportConsentRequired") : error === "sign_in" ? accountText.errorSignIn : error === "needs_username" ? accountText.errorNeedsUsername : t("reportUnavailable")}
              </StatusMessage>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button type="submit" size="lg" loading={pending} disabled={pending || evidenceError !== null} icon={<Flag size={18} aria-hidden="true" />}>
              {pending ? t("reportSubmitting") : t("reportSubmit")}
            </Button>
            <LinkButton href="/radar" variant="text">{t("reportCancel")}</LinkButton>
          </div>
        </Card>
      </>
    );
  }

  return (
    <main id="main-content" tabIndex={-1}>
      <div className="mx-auto w-full max-w-3xl px-4 py-10 md:px-6 md:py-14">
        <TranslationNotice />
        {!submitted && <BackLink href="/radar">{t("reportBackToRadar")}</BackLink>}
        {demo && <Badge tone="accent" icon={<FlaskConical size={14} aria-hidden="true" />} className="mb-4">{demoText.badge}</Badge>}
        {body}
      </div>
    </main>
  );
}
