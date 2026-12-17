"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { ArrowRight, CalendarDays, Clock3, Flag, HeartHandshake, MapPin, Radar, SearchX, ShieldCheck, Users } from "lucide-react";
import { getAlertDistricts, getPublicAlerts, radarCategories, radarDistricts, type DistrictCount, type PublicAlert, type RadarFilters } from "../../lib/api/radar";
import { districtName } from "../../lib/i18n/district-names";
import { formatRelativeDay } from "../../lib/i18n/relative-day";
import type { MessageKey } from "../../messages/en";
import { useLocale } from "../localization/locale-provider";
import { TranslationNotice } from "../localization/translation-notice";
import { Badge, Button, Callout, Card, EmptyState, Field, LinkButton, PageHeader, ProgressBar, Select, StatusMessage } from "../ui";

const categoryKeys: Record<PublicAlert["category"], MessageKey> = {
  bank_impersonation: "radarCategory_bank_impersonation",
  fake_job: "radarCategory_fake_job",
  investment: "radarCategory_investment",
  delivery_fee: "radarCategory_delivery_fee",
  prize: "radarCategory_prize",
  phishing: "radarCategory_phishing",
  other: "radarCategory_other",
};

type RangePreset = "all" | "7" | "30" | "90";
type FilterState = { category: string; district: string; language: string; range: RangePreset };
const EMPTY_FILTERS: FilterState = { category: "", district: "", language: "", range: "all" };

/**
 * Display rule for the district panel: a district is listed only when its published patterns
 * add up to at least this many community reports, to reduce re-identification in small areas.
 * The database function and the API both enforce it; this value only fills the note text.
 */
const DISTRICT_MIN_REPORTS = 3;
const MAX_DISTRICTS = 8;

function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) => (key in values ? String(values[key]) : match));
}

/** YYYY-MM-DD for `days` days before today in Sri Lanka time. */
function sriLankaDateDaysAgo(days: number, now = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Colombo", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(now);
  const get = (type: string) => Number(parts.find((part) => part.type === type)?.value);
  return new Date(Date.UTC(get("year"), get("month") - 1, get("day") - days)).toISOString().slice(0, 10);
}

function toApiFilters(filters: FilterState): RadarFilters {
  return {
    category: (filters.category || undefined) as RadarFilters["category"],
    district: (filters.district || undefined) as RadarFilters["district"],
    language: (filters.language || undefined) as RadarFilters["language"],
    date_from: filters.range === "all" ? undefined : sriLankaDateDaysAgo(Number(filters.range)),
  };
}

/** /radar: moderator-published, anonymized ScamRadar summaries only (Stitch "scamradar_trends"). */
export function RadarPage() {
  const { locale, t } = useLocale();
  const [alerts, setAlerts] = useState<PublicAlert[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [districts, setDistricts] = useState<DistrictCount[]>([]);
  const [districtsFailed, setDistrictsFailed] = useState(false);
  const [filters, setFilters] = useState<FilterState>(EMPTY_FILTERS);

  const loadAlerts = useCallback(async (next: FilterState) => {
    setLoading(true);
    setFailed(false);
    setDistrictsFailed(false);
    const apiFilters = toApiFilters(next);
    // District totals come from every published alert matching the filters (not just the 50 shown),
    // and the client drops the district filter so the panel still compares districts.
    const [alertResult, districtResult] = await Promise.allSettled([
      getPublicAlerts(apiFilters),
      getAlertDistricts(apiFilters),
    ]);
    if (alertResult.status === "fulfilled") {
      setAlerts(alertResult.value);
    } else {
      setAlerts([]);
      setFailed(true);
    }
    if (districtResult.status === "fulfilled") {
      setDistricts(districtResult.value.slice(0, MAX_DISTRICTS));
    } else {
      setDistricts([]);
      setDistrictsFailed(true);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    let active = true;
    void Promise.resolve().then(() => {
      if (active) void loadAlerts(EMPTY_FILTERS);
    });
    return () => { active = false; };
  }, [loadAlerts]);

  function updateFilter(key: keyof FilterState, value: string) {
    const next = { ...filters, [key]: value } as FilterState;
    setFilters(next);
    void loadAlerts(next);
  }

  function clearFilters() {
    setFilters(EMPTY_FILTERS);
    void loadAlerts(EMPTY_FILTERS);
  }

  const lastReviewed = alerts.reduce<string | null>((latest, alert) => (!latest || alert.last_reviewed_at > latest ? alert.last_reviewed_at : latest), null);
  const lastUpdatedText = lastReviewed
    ? new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Colombo" }).format(new Date(lastReviewed))
    : null;
  const mediumDate = (value: string) => new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeZone: "UTC" }).format(new Date(value));

  const districtMax = districts[0]?.report_count ?? 0;

  const guidance = [
    { href: "/academy/bank-impersonation", label: t("radarGuideBank") },
    { href: "/assistant", label: t("radarGuideShared") },
    { href: "/academy/phishing-link", label: t("radarGuidePhishing") },
  ];

  return (
    <main id="main-content" tabIndex={-1}>
      <div className="mx-auto w-full max-w-6xl px-4 py-10 md:px-6 md:py-14">
        <TranslationNotice />
        <PageHeader
          eyebrow={t("radarEyebrow")}
          eyebrowIcon={<Radar aria-hidden="true" size={16} />}
          title={t("radarPageTitle")}
          intro={t("radarPageIntro")}
          actions={<LinkButton href="/radar/report" icon={<Flag size={18} aria-hidden="true" />}>{t("radarReportAction")}</LinkButton>}
        />

        <div className="grid gap-3">
          {lastUpdatedText && (
            <p className="m-0 flex flex-wrap items-center gap-x-2 gap-y-1 font-label text-label-md text-on-surface-variant">
              <span className="inline-flex items-start gap-2">
                <Clock3 size={16} aria-hidden="true" className="mt-0.5 shrink-0" />
                <span>{fill(t("radarLastUpdated"), { time: lastUpdatedText })}</span>
              </span>
              <span aria-hidden="true" className="hidden sm:inline">•</span>
              <span>{t("radarSource")}</span>
            </p>
          )}
          <Callout tone="info">{t("radarCountDisclaimer")}</Callout>
        </div>

        <Card as="form" className="mt-6" aria-label={t("radarPatternsHeading")} onSubmit={(event: React.FormEvent) => event.preventDefault()}>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Field id="radar-category" label={t("radarFilterCategory")}>
              {(props) => (
                <Select {...props} value={filters.category} onChange={(event) => updateFilter("category", event.target.value)}>
                  <option value="">{t("radarAllCategories")}</option>
                  {radarCategories.map((value) => <option key={value} value={value}>{t(categoryKeys[value])}</option>)}
                </Select>
              )}
            </Field>
            <Field id="radar-district" label={t("radarFilterDistrict")}>
              {(props) => (
                <Select {...props} value={filters.district} onChange={(event) => updateFilter("district", event.target.value)}>
                  <option value="">{t("radarAllDistricts")}</option>
                  {radarDistricts.map((value) => <option key={value} value={value}>{districtName(value, locale)}</option>)}
                </Select>
              )}
            </Field>
            <Field id="radar-language" label={t("radarFilterLanguage")}>
              {(props) => (
                <Select {...props} value={filters.language} onChange={(event) => updateFilter("language", event.target.value)}>
                  <option value="">{t("radarAllLanguages")}</option>
                  <option value="en" lang="en">{t("localeEnglish")}</option>
                  <option value="si" lang="si">{t("localeSinhala")}</option>
                  <option value="ta" lang="ta">{t("localeTamil")}</option>
                </Select>
              )}
            </Field>
            <Field id="radar-range" label={t("radarDateRange")}>
              {(props) => (
                <Select {...props} value={filters.range} onChange={(event) => updateFilter("range", event.target.value)}>
                  <option value="all">{t("radarRangeAll")}</option>
                  <option value="7">{t("radarRange7")}</option>
                  <option value="30">{t("radarRange30")}</option>
                  <option value="90">{t("radarRange90")}</option>
                </Select>
              )}
            </Field>
          </div>
        </Card>

        <div className="mt-8 grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
          <section aria-labelledby="radar-patterns-heading" aria-busy={loading}>
            <div className="mb-4 flex flex-wrap items-baseline justify-between gap-3">
              <h2 id="radar-patterns-heading" className="m-0 text-headline-sm text-on-surface">{t("radarPatternsHeading")}</h2>
              <p className="m-0 font-label text-label-md text-on-surface-variant" aria-live="polite">
                {!loading && !failed ? fill(t("radarShowing"), { count: alerts.length }) : ""}
              </p>
            </div>

            {loading && <StatusMessage state="loading">{t("radarLoading")}</StatusMessage>}
            {!loading && failed && (
              <StatusMessage state="error" action={<Button variant="outline" size="sm" onClick={() => void loadAlerts(filters)}>{t("radarRetry")}</Button>}>
                {t("radarLoadError")}
              </StatusMessage>
            )}
            {!loading && !failed && alerts.length === 0 && (
              <EmptyState
                icon={<SearchX aria-hidden="true" size={24} />}
                title={t("radarEmpty")}
                action={<Button variant="outline" onClick={clearFilters}>{t("radarClearFilters")}</Button>}
              >
                <p className="m-0">{t("radarEmptyHint")}</p>
              </EmptyState>
            )}
            {!loading && !failed && alerts.length > 0 && (
              <ul className="m-0 grid list-none gap-4 p-0">
                {alerts.map((alert) => (
                  <li key={alert.id}>
                    <Card as="article" aria-labelledby={`alert-${alert.id}-category`} className="grid gap-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge tone="info" size="sm"><span id={`alert-${alert.id}-category`}>{t(categoryKeys[alert.category])}</span></Badge>
                          <Badge tone="success" size="sm" icon={<ShieldCheck aria-hidden="true" size={14} />}>{t("radarReviewed")}</Badge>
                        </div>
                        <Badge tone="neutral" size="sm" icon={<Users aria-hidden="true" size={14} />}>{fill(t("radarSimilarReports"), { count: alert.report_count })}</Badge>
                      </div>
                      <p className="m-0 text-body-lg text-on-surface" lang={alert.language}>{alert.summary}</p>
                      <div className="flex flex-wrap gap-x-5 gap-y-1 text-body-md text-on-surface-variant">
                        <span className="inline-flex flex-wrap items-center gap-x-1.5">
                          <MapPin size={16} aria-hidden="true" />
                          {t("radarFilterDistrict")}: {alert.district ? districtName(alert.district, locale) : t("radarNoDistrict")}
                        </span>
                        <span className="inline-flex flex-wrap items-center gap-x-1.5">
                          <CalendarDays size={16} aria-hidden="true" />
                          {t("radarFirstSeen")}: <time dateTime={alert.first_seen}>{mediumDate(alert.first_seen)}</time>
                          <span aria-hidden="true">•</span>
                          {t("radarLastSeen")}: <time dateTime={alert.last_seen}>{formatRelativeDay(alert.last_seen, locale)}</time>
                        </span>
                      </div>
                    </Card>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <aside className="grid gap-5" aria-label={t("radarDistrictTitle")}>
            <Card as="section" aria-labelledby="radar-district-heading">
              <h2 id="radar-district-heading" className="m-0 text-title-lg text-on-surface">{t("radarDistrictTitle")}</h2>
              <p className="mt-1 mb-4 text-body-md text-on-surface-variant">{fill(t("radarDistrictNote"), { min: DISTRICT_MIN_REPORTS })}</p>
              {loading ? (
                <StatusMessage state="loading">{t("radarLoading")}</StatusMessage>
              ) : districtsFailed ? (
                <p className="m-0 text-body-md text-on-surface-variant">{t("radarDistrictUnavailable")}</p>
              ) : districts.length === 0 ? (
                <p className="m-0 text-body-md text-on-surface-variant">{t("radarDistrictEmpty")}</p>
              ) : (
                <ul className="m-0 grid list-none gap-3 p-0">
                  {districts.map(({ district, report_count: count }) => (
                    <li key={district}>
                      <ProgressBar id={`district-${district}`} value={count} max={districtMax} label={districtName(district, locale)} valueText={String(count)} />
                    </li>
                  ))}
                </ul>
              )}
            </Card>

            <Card as="section" aria-labelledby="radar-guidance-heading" tone="info">
              <h2 id="radar-guidance-heading" className="m-0 flex items-center gap-2 text-title-lg text-on-surface">
                <HeartHandshake size={20} aria-hidden="true" className="text-primary-container" />{t("radarGuidanceTitle")}
              </h2>
              <ul className="m-0 mt-3 grid list-none gap-1 p-0">
                {guidance.map((item) => (
                  <li key={item.href}>
                    <Link href={item.href} className="flex min-h-touch items-center justify-between gap-3 rounded-lg py-2 text-body-md font-medium text-primary-container underline-offset-4 hover:underline">
                      {item.label}<ArrowRight size={16} aria-hidden="true" className="shrink-0" />
                    </Link>
                  </li>
                ))}
              </ul>
              <p className="mt-2 mb-0 text-body-sm text-on-surface-variant">{t("radarGuidanceNote")}</p>
            </Card>
          </aside>
        </div>
      </div>
    </main>
  );
}
