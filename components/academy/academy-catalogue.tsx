"use client";

import type { ReactNode } from "react";
import {
  ArrowRight,
  BookOpen,
  BriefcaseBusiness,
  CircleCheck,
  CircleDashed,
  CirclePlay,
  GraduationCap,
  Landmark,
  Languages,
  Link2Off,
  Search,
  ShieldCheck,
  TrendingUp,
  Trophy,
  Truck,
} from "lucide-react";
import { localeNames, type Locale } from "../../lib/i18n/catalog";
import type { AcademyCopy, Lesson } from "../../messages/academy";
import { Badge, Button, Callout, Card, Checkbox, EmptyState, LinkButton, PageHeader, StatusMessage, ToggleGroup } from "../ui";

const LESSON_LANGUAGES: Locale[] = ["en", "si", "ta"];

const categoryIcons: Record<string, ReactNode> = {
  "bank-impersonation": <Landmark aria-hidden="true" size={22} />,
  "fake-jobs": <BriefcaseBusiness aria-hidden="true" size={22} />,
  investment: <TrendingUp aria-hidden="true" size={22} />,
  "delivery-messages": <Truck aria-hidden="true" size={22} />,
  prize: <Trophy aria-hidden="true" size={22} />,
  phishing: <Link2Off aria-hidden="true" size={22} />,
};

type LessonStatus = "completed" | "in_progress" | "not_started";

function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) => (key in values ? String(values[key]) : match));
}

export type AcademySyncControls = {
  accessToken: string | null;
  syncEnabled: boolean;
  syncBusy: boolean;
  syncError: boolean;
  syncMessage: string;
  onChangeSync: (enabled: boolean) => void;
  onDeleteSaved: () => void;
};

/** /academy catalogue (Stitch "scam_academy"). Lesson state lives in AcademyWorkspace. */
export function AcademyCatalogue({ copy, locale, completed, lastLessonId, search, category, onSearch, onCategory, onOpen, sync, hasDeviceProgress, deviceMessage, onClearDevice }: {
  copy: AcademyCopy;
  locale: string;
  completed: ReadonlySet<string>;
  lastLessonId: string | null;
  search: string;
  category: string;
  onSearch: (value: string) => void;
  onCategory: (value: string) => void;
  onOpen: (id: string) => void;
  sync: AcademySyncControls;
  hasDeviceProgress: boolean;
  deviceMessage: string;
  onClearDevice: () => void;
}) {
  const categories = [...new Map(copy.lessons.map((item) => [item.categoryId, item.category])).entries()];
  const query = search.trim().toLocaleLowerCase(locale);
  const lessons = copy.lessons.filter((item) => {
    const matchesCategory = category === "all" || item.categoryId === category;
    const matchesSearch = !query || `${item.title} ${item.category} ${item.goal}`.toLocaleLowerCase(locale).includes(query);
    return matchesCategory && matchesSearch;
  });

  const statusOf = (id: string): LessonStatus => completed.has(id) ? "completed" : id === lastLessonId ? "in_progress" : "not_started";
  const continueLesson = lastLessonId && !completed.has(lastLessonId) ? copy.lessons.find((item) => item.id === lastLessonId) : undefined;
  const meta = (lesson: Lesson) => fill(copy.durationLevel, { duration: lesson.duration, level: lesson.level });

  const statusBadge = (status: LessonStatus) => status === "completed"
    ? <Badge tone="success" size="sm" icon={<CircleCheck aria-hidden="true" size={14} />}>{copy.completedStatus}</Badge>
    : status === "in_progress"
      ? <Badge tone="info" size="sm" icon={<CirclePlay aria-hidden="true" size={14} />}>{copy.inProgress}</Badge>
      : <Badge tone="neutral" size="sm" icon={<CircleDashed aria-hidden="true" size={14} />}>{copy.notStarted}</Badge>;
  const actionLabel = (status: LessonStatus) => status === "completed" ? copy.reviewLesson : status === "in_progress" ? copy.resume : copy.start;

  return (
    <>
      <PageHeader id="academy-title" eyebrow={copy.catalogueEyebrow} eyebrowIcon={<GraduationCap aria-hidden="true" size={16} />} title={copy.catalogueTitle} intro={copy.catalogueIntro} />

      <Callout tone="privacy" title={copy.privacyTitle}>
        <p className="m-0">{copy.privacyBody}</p>
        <div className="mt-3 grid gap-3">
          {sync.accessToken ? (
            <>
              <Checkbox
                id="academy-sync"
                label={copy.syncProgress}
                description={copy.syncProgressHelp}
                checked={sync.syncEnabled}
                disabled={sync.syncBusy}
                onChange={(event) => sync.onChangeSync(event.target.checked)}
              />
              <div className="flex flex-wrap gap-x-5">
                <Button variant="text" disabled={sync.syncBusy} onClick={sync.onDeleteSaved}>{copy.deleteProgress}</Button>
                {hasDeviceProgress && <Button variant="text" onClick={onClearDevice}>{copy.clearDeviceProgress}</Button>}
              </div>
            </>
          ) : (
            <div className="flex flex-wrap items-center gap-x-5">
              <p className="m-0">{copy.syncSignInShort}</p>
              <LinkButton href="/sign-in" variant="text">{copy.signIn}</LinkButton>
              {hasDeviceProgress && <Button variant="text" onClick={onClearDevice}>{copy.clearDeviceProgress}</Button>}
            </div>
          )}
          <div className="empty:hidden">
            {sync.syncMessage && <StatusMessage state={sync.syncError ? "error" : "success"}>{sync.syncMessage}</StatusMessage>}
            {deviceMessage && <StatusMessage state="success">{deviceMessage}</StatusMessage>}
          </div>
        </div>
      </Callout>

      {continueLesson && (
        <section aria-labelledby="academy-continue-heading" className="mt-8">
          <Card tone="info" padding="lg" className="flex flex-col gap-4 md:flex-row md:items-center">
            <span className="grid size-14 shrink-0 place-items-center rounded-xl bg-primary-container text-on-primary" aria-hidden="true">
              {categoryIcons[continueLesson.categoryId] ?? <BookOpen aria-hidden="true" size={22} />}
            </span>
            <div className="min-w-0 flex-1">
              <h2 id="academy-continue-heading" className="m-0 flex items-center gap-2 font-label text-label-lg text-primary">
                <CirclePlay size={16} aria-hidden="true" />{copy.continueLearning}
              </h2>
              <p className="mt-1 mb-0 text-title-lg text-on-surface">{continueLesson.title}</p>
              <p className="mt-1 mb-0 text-body-md text-on-surface-variant">{continueLesson.goal}</p>
              <p className="mt-1 mb-0 font-label text-label-md text-on-surface-variant">{meta(continueLesson)}</p>
            </div>
            <Button className="self-start md:self-center" trailingIcon={<ArrowRight size={16} aria-hidden="true" />} onClick={() => onOpen(continueLesson.id)}>
              {copy.resume}
            </Button>
          </Card>
        </section>
      )}

      <section aria-labelledby="academy-lessons-heading" className="mt-10">
        <h2 id="academy-lessons-heading" className="sr-only">{copy.lessonsHeading}</h2>
        <div className="grid gap-4">
          <div className="relative max-w-xl">
            <label htmlFor="academy-search" className="sr-only">{copy.search}</label>
            <Search size={18} aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-on-surface-variant" />
            <input
              id="academy-search"
              type="search"
              value={search}
              placeholder={copy.search}
              onChange={(event) => onSearch(event.target.value)}
              className="min-h-touch w-full rounded-full border border-outline bg-surface-container-lowest py-2 pr-4 pl-10 text-body-lg text-on-surface placeholder:text-on-surface-variant/80"
            />
          </div>
          <ToggleGroup
            name="academy-category"
            legend={copy.category}
            hideLegend
            value={category}
            onChange={onCategory}
            options={[{ value: "all", label: copy.allCategories }, ...categories.map(([value, label]) => ({ value, label }))]}
          />
          <p className="m-0 font-label text-label-md text-on-surface-variant" aria-live="polite">
            {fill(copy.showing, { shown: lessons.length, total: copy.lessons.length })}
          </p>
        </div>

        {lessons.length === 0 ? (
          <EmptyState
            className="mt-6"
            icon={<Search aria-hidden="true" size={24} />}
            title={copy.noLessonsTitle}
            action={<Button variant="outline" onClick={() => { onSearch(""); onCategory("all"); }}>{copy.clearFilters}</Button>}
          >
            <p className="m-0">{copy.noLessonsHint}</p>
          </EmptyState>
        ) : (
          <ul className="m-0 mt-6 grid list-none gap-5 p-0 md:grid-cols-2 lg:grid-cols-3">
            {lessons.map((lesson) => {
              const status = statusOf(lesson.id);
              return (
                <li key={lesson.id}>
                  <Card as="article" aria-labelledby={`lesson-${lesson.id}-title`} className="flex h-full flex-col gap-3">
                    <div className="flex items-start justify-between gap-3">
                      <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-surface-container text-primary-container" aria-hidden="true">
                        {categoryIcons[lesson.categoryId] ?? <BookOpen aria-hidden="true" size={22} />}
                      </span>
                      <Badge tone="success" size="sm" icon={<ShieldCheck aria-hidden="true" size={14} />}>{copy.safeSimulation}</Badge>
                    </div>
                    <p className="m-0 font-label text-label-md text-on-surface-variant">{lesson.category}</p>
                    <h3 id={`lesson-${lesson.id}-title`} className="m-0 text-title-lg text-on-surface">{lesson.title}</h3>
                    <p className="m-0 text-body-md text-on-surface-variant">{lesson.goal}</p>
                    <div className="mt-auto grid gap-3 pt-2">
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                        <span className="font-label text-label-md text-on-surface-variant">{meta(lesson)}</span>
                        {statusBadge(status)}
                      </div>
                      <p className="m-0 flex items-center gap-1.5 text-body-sm text-on-surface-variant">
                        <Languages size={14} aria-hidden="true" />
                        <span>{LESSON_LANGUAGES.map((code, index) => <span key={code}>{index > 0 && " / "}<span lang={code}>{localeNames[code]}</span></span>)}</span>
                      </p>
                      <Button
                        variant={status === "completed" ? "outline" : "primary"}
                        fullWidth
                        trailingIcon={<ArrowRight size={16} aria-hidden="true" />}
                        aria-describedby={`lesson-${lesson.id}-title`}
                        onClick={() => onOpen(lesson.id)}
                      >
                        {actionLabel(status)}
                      </Button>
                    </div>
                  </Card>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <p className="mt-8 mb-0 flex items-start gap-2 text-body-md text-on-surface-variant">
        <ShieldCheck size={16} aria-hidden="true" className="mt-0.5 shrink-0 text-tertiary" />{copy.educationalOnly}
      </p>
    </>
  );
}
