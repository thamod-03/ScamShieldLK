"use client";

import Link from "next/link";
import { FormEvent, useCallback, useEffect, useState } from "react";
import { ArrowLeft, CalendarDays, MapPin, ShieldCheck } from "lucide-react";
import { getPublicAlerts, radarCategories, radarDistricts, type PublicAlert, type RadarFilters } from "../../lib/api/radar";
import { useLocale } from "../localization/locale-provider";
import { TranslationNotice } from "../localization/translation-notice";
import type { MessageKey } from "../../messages/en";
import { districtName } from "../../lib/i18n/district-names";

const categoryKeys: Record<PublicAlert["category"], MessageKey> = {
  bank_impersonation: "radarCategory_bank_impersonation",
  fake_job: "radarCategory_fake_job",
  investment: "radarCategory_investment",
  delivery_fee: "radarCategory_delivery_fee",
  prize: "radarCategory_prize",
  phishing: "radarCategory_phishing",
  other: "radarCategory_other",
};

export function RadarPage() {
  const { locale, t } = useLocale();
  const [alerts, setAlerts] = useState<PublicAlert[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [rangeInvalid, setRangeInvalid] = useState(false);
  const [filters, setFilters] = useState({ category: "", district: "", language: "", date_from: "", date_to: "" });

  const loadAlerts = useCallback(async (nextFilters: RadarFilters = {}) => {
    setLoading(true);
    setFailed(false);
    try {
      setAlerts(await getPublicAlerts(nextFilters));
    } catch {
      setAlerts([]);
      setFailed(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    void Promise.resolve().then(() => {
      if (active) void loadAlerts({});
    });
    return () => { active = false; };
  }, [loadAlerts]);

  function currentFilters(): RadarFilters {
    return {
      category: filters.category ? filters.category as RadarFilters["category"] : undefined,
      district: filters.district ? filters.district as RadarFilters["district"] : undefined,
      language: filters.language ? filters.language as RadarFilters["language"] : undefined,
      date_from: filters.date_from || undefined,
      date_to: filters.date_to || undefined,
    };
  }

  function applyFilters(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setRangeInvalid(false);
    if (filters.date_from && filters.date_to && filters.date_from > filters.date_to) {
      setRangeInvalid(true);
      return;
    }
    void loadAlerts(currentFilters());
  }

  const displayDate = (value: string) => new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeZone: "UTC" }).format(new Date(value));

  return (
    <main id="main-content" tabIndex={-1} className="radar-page">
      <div className="shell radar-shell">
        <TranslationNotice />
        <Link className="radar-back" href="/"><ArrowLeft size={16} aria-hidden="true" /> {t("backHome")}</Link>
        <div className="radar-heading">
          <span className="eyebrow">ScamShield LK</span>
          <h1>{t("radarPageTitle")}</h1>
          <p>{t("radarPageIntro")}</p>
        </div>

        <div className="radar-disclaimer" role="note">
          <ShieldCheck size={19} aria-hidden="true" />
          <p>{t("radarCountDisclaimer")}</p>
        </div>

        <form className="radar-filters" onSubmit={applyFilters}>
          <label>{t("radarFilterCategory")}
            <select value={filters.category} onChange={(event) => setFilters({ ...filters, category: event.target.value })}>
              <option value="">{t("radarAllCategories")}</option>
              {radarCategories.map((value) => <option key={value} value={value}>{t(categoryKeys[value])}</option>)}
            </select>
          </label>
          <label>{t("radarFilterDistrict")}
            <select value={filters.district} onChange={(event) => setFilters({ ...filters, district: event.target.value })}>
              <option value="">{t("radarAllDistricts")}</option>
              {radarDistricts.map((value) => <option key={value} value={value}>{districtName(value, locale)}</option>)}
            </select>
          </label>
          <label>{t("radarFilterLanguage")}
            <select value={filters.language} onChange={(event) => setFilters({ ...filters, language: event.target.value })}>
              <option value="">{t("radarAllLanguages")}</option>
              <option value="en">{t("localeEnglish")}</option>
              <option value="si">{t("localeSinhala")}</option>
              <option value="ta">{t("localeTamil")}</option>
            </select>
          </label>
          <label>{t("radarFilterFrom")}<input type="date" value={filters.date_from} onChange={(event) => setFilters({ ...filters, date_from: event.target.value })} /></label>
          <label>{t("radarFilterTo")}<input type="date" value={filters.date_to} onChange={(event) => setFilters({ ...filters, date_to: event.target.value })} /></label>
          <button className="button radar-filter-button" type="submit" disabled={loading}>{t("radarApplyFilters")}</button>
        </form>
        {rangeInvalid && <p className="report-error" role="alert">{t("radarDateRangeInvalid")}</p>}

        <section className="radar-results" aria-label={t("radarPageTitle")} aria-live="polite" aria-busy={loading}>
          {loading && <p className="radar-state" role="status">{t("radarLoading")}</p>}
          {!loading && failed && (
            <div className="radar-state radar-error" role="alert">
              <p>{t("radarLoadError")}</p>
              <button className="button button-outline" type="button" onClick={() => void loadAlerts(currentFilters())}>{t("radarApplyFilters")}</button>
            </div>
          )}
          {!loading && !failed && alerts.length === 0 && <p className="radar-state">{t("radarEmpty")}</p>}
          {!loading && !failed && alerts.map((alert) => (
            <article className="radar-alert" key={alert.id}>
              <div className="radar-alert-top">
                <span className="radar-category">{t(categoryKeys[alert.category])}</span>
                <span className="radar-reviewed"><ShieldCheck size={14} aria-hidden="true" /> {t("radarReviewed")}</span>
              </div>
              <p className="radar-alert-summary" lang={alert.language}>{alert.summary}</p>
              <div className="radar-alert-meta">
                <span><MapPin size={15} aria-hidden="true" />{alert.district ? districtName(alert.district, locale) : t("radarNoDistrict")}</span>
                <span>{alert.report_count} {t("radarReportCount")}</span>
              </div>
              <div className="radar-alert-dates">
                <span><CalendarDays size={14} aria-hidden="true" />{t("radarFirstSeen")}: <time dateTime={alert.first_seen}>{displayDate(alert.first_seen)}</time></span>
                <span>{t("radarLastSeen")}: <time dateTime={alert.last_seen}>{displayDate(alert.last_seen)}</time></span>
                <span>{t("radarLastReviewed")}: <time dateTime={alert.last_reviewed_at}>{displayDate(alert.last_reviewed_at)}</time></span>
              </div>
            </article>
          ))}
        </section>

        <Link className="button radar-report-link" href="/radar/report">{t("radarReportAction")}</Link>
      </div>
    </main>
  );
}
