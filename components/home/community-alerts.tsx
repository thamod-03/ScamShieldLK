"use client";

import { useEffect, useState } from "react";
import { ArrowRight, MapPin, Radar } from "lucide-react";
import { getPublicAlerts, type PublicAlert, type RadarCategory } from "../../lib/api/radar";
import { districtName } from "../../lib/i18n/district-names";
import { formatRelativeDay } from "../../lib/i18n/relative-day";
import type { MessageKey } from "../../messages/en";
import { useLocale } from "../localization/locale-provider";
import { Badge, Card, CardHeader, EmptyState, LinkButton, StatusMessage } from "../ui";

const HOME_ALERT_LIMIT = 4;
type LoadState = "loading" | "ready" | "unavailable";

const categoryKeys: Record<RadarCategory, MessageKey> = {
  bank_impersonation: "radarCategory_bank_impersonation",
  fake_job: "radarCategory_fake_job",
  investment: "radarCategory_investment",
  delivery_fee: "radarCategory_delivery_fee",
  prize: "radarCategory_prize",
  phishing: "radarCategory_phishing",
  other: "radarCategory_other",
};

/**
 * Latest moderator-published ScamRadar summaries. Only data returned by the public
 * alerts API is shown (already human-reviewed, anonymized, and grouped from at least
 * three submissions). No sample or placeholder alerts are ever rendered.
 */
export function CommunityAlerts() {
  const { locale, t } = useLocale();
  const [state, setState] = useState<LoadState>("loading");
  const [alerts, setAlerts] = useState<PublicAlert[]>([]);

  useEffect(() => {
    let active = true;
    getPublicAlerts({}, { limit: HOME_ALERT_LIMIT })
      .then((rows) => { if (active) { setAlerts(rows); setState("ready"); } })
      .catch(() => { if (active) setState("unavailable"); });
    return () => { active = false; };
  }, []);

  const count = new Intl.NumberFormat(locale);

  return (
    <Card as="section" aria-labelledby="home-alerts-title" padding="lg" className="h-full">
      <CardHeader
        id="home-alerts-title"
        title={t("homeAlertsTitle")}
        description={t("homeAlertsIntro")}
        trailing={<LinkButton href="/radar" variant="text" trailingIcon={<ArrowRight size={16} aria-hidden="true" />}>{t("homeAlertsViewAll")}</LinkButton>}
      />

      <div aria-live="polite" aria-busy={state === "loading"}>
        {state === "loading" && <StatusMessage state="loading">{t("radarLoading")}</StatusMessage>}
        {state === "unavailable" && <StatusMessage state="info">{t("homeAlertsUnavailable")}</StatusMessage>}
        {state === "ready" && alerts.length === 0 && (
          <EmptyState icon={<Radar aria-hidden="true" size={22} />} title={t("homeAlertsEmpty")}>{t("radarCountDisclaimer")}</EmptyState>
        )}
        {state === "ready" && alerts.length > 0 && (
          <>
            <ul className="m-0 list-none divide-y divide-outline-variant p-0">
              {alerts.map((alert) => (
                <li key={alert.id} className="py-4 first:pt-0 last:pb-0">
                  <div className="mb-2 flex flex-wrap items-center gap-x-3 gap-y-1.5">
                    <Badge tone="accent" size="sm">{t(categoryKeys[alert.category])}</Badge>
                    <span className="inline-flex items-center gap-1 text-label-md font-label text-on-surface">
                      <MapPin size={14} aria-hidden="true" className="text-on-surface-variant" />
                      {alert.district ? districtName(alert.district, locale) : t("radarNoDistrict")}
                    </span>
                    <time dateTime={alert.last_seen} className="text-label-md font-label text-on-surface-variant">
                      {formatRelativeDay(alert.last_seen, locale)}
                    </time>
                    <span className="ml-auto text-label-md font-label text-primary">
                      {count.format(alert.report_count)} {t("radarReportCount")}
                    </span>
                  </div>
                  <p className="m-0 text-body-md text-on-surface" lang={alert.language}>{alert.summary}</p>
                </li>
              ))}
            </ul>
            <p className="mt-4 mb-0 text-body-md text-on-surface-variant">{t("radarCountDisclaimer")}</p>
          </>
        )}
      </div>
    </Card>
  );
}
