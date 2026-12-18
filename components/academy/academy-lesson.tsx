"use client";

import { useState, type ReactNode } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CircleCheck,
  CircleHelp,
  CircleX,
  Clock3,
  Lightbulb,
  RotateCcw,
  SearchCheck,
  ShieldCheck,
  SkipForward,
  UserRound,
} from "lucide-react";
import Link from "next/link";
import { cn } from "../../lib/cn";
import { setLessonTextSize, useLessonTextSize, type LessonTextSize } from "../../lib/academy/text-size";
import type { AcademyCopy, Lesson } from "../../messages/academy";
import type { LessonPractice, LessonScreenCopy } from "../../messages/academy-practice";
import { Badge, Button, Callout, Card, CheckboxCard, ProgressBar, SegmentedControl } from "../ui";

function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) => (key in values ? String(values[key]) : match));
}

type Option = { id: string; label: string; description: string; isSign: boolean };

/** Places the distractor at a stable, lesson-specific position so it is not always last. */
function buildOptions(lesson: Lesson, practice: LessonPractice): Option[] {
  const options: Option[] = lesson.warningSigns.map((sign) => ({
    id: sign.id, label: sign.label, description: practice.signDescriptions[sign.id] ?? "", isSign: true,
  }));
  practice.distractors.forEach((distractor, index) => {
    const position = (lesson.id.length + index * 2) % (options.length + 1);
    options.splice(position, 0, { id: distractor.id, label: distractor.label, description: distractor.description, isSign: false });
  });
  return options;
}

/** Lesson screen (Stitch "academy_lesson"). Answers stay in component state and are never stored. */
export function AcademyLesson({ copy, text, practice, lesson, lessonNumber, totalLessons, hasNext, onBack, onSkip, onQuiz, intro }: {
  copy: AcademyCopy;
  text: LessonScreenCopy;
  practice: LessonPractice;
  lesson: Lesson;
  lessonNumber: number;
  totalLessons: number;
  hasNext: boolean;
  onBack: () => void;
  /** Next lesson, or the catalogue after the last lesson. Does not mark completion. */
  onSkip: () => void;
  onQuiz: () => void;
  /** Shown under the lesson header, e.g. the optional pre-lesson check (RW-18). */
  intro?: ReactNode;
}) {
  const textSize = useLessonTextSize();
  const [selected, setSelected] = useState<string[]>([]);
  const [submitted, setSubmitted] = useState(false);
  const [showHint, setShowHint] = useState(false);

  const options = buildOptions(lesson, practice);
  const signIds = lesson.warningSigns.map((sign) => sign.id);
  const foundCount = signIds.filter((id) => selected.includes(id)).length;
  const pickedDistractors = practice.distractors.filter((item) => selected.includes(item.id));
  const allFound = foundCount === signIds.length && pickedDistractors.length === 0;
  const step = submitted ? 2 : 1;

  function toggle(id: string) {
    setSelected((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
  }

  function submit() {
    if (selected.length === 0) return;
    setSubmitted(true);
    window.requestAnimationFrame(() => document.getElementById("lesson-feedback-heading")?.focus());
  }

  function retry() {
    setSelected([]);
    setSubmitted(false);
    window.requestAnimationFrame(() => document.getElementById("lesson-signs-legend")?.scrollIntoView({ block: "center" }));
  }

  return (
    <div className={cn("grid gap-6", textSize === "sm" && "lesson-text-sm", textSize === "lg" && "lesson-text-lg")}>
      <Card as="header" padding="lg" className="shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button type="button" onClick={onBack} className="inline-flex min-h-touch items-center gap-2 font-label text-label-lg text-primary-container underline-offset-4 hover:underline">
            <ArrowLeft size={16} aria-hidden="true" />{text.backToAcademy}
          </button>
          <div className="flex flex-wrap items-center gap-3">
            <span aria-hidden="true" className="font-label text-label-md text-on-surface-variant">{text.textSize}</span>
            <SegmentedControl<LessonTextSize>
              label={text.textSize}
              value={textSize}
              onChange={setLessonTextSize}
              options={[
                { value: "sm", label: <><span aria-hidden="true">A−</span><span className="sr-only">{text.textSmaller}</span></> },
                { value: "md", label: <><span aria-hidden="true">A</span><span className="sr-only">{text.textDefault}</span></> },
                { value: "lg", label: <><span aria-hidden="true">A+</span><span className="sr-only">{text.textLarger}</span></> },
              ]}
            />
            <Button variant="text" icon={<SkipForward size={16} aria-hidden="true" />} onClick={onSkip}>{text.skipLesson}</Button>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Badge tone="neutral" size="sm" icon={<Clock3 aria-hidden="true" size={14} />}>{fill(copy.durationLevel, { duration: lesson.duration, level: lesson.level })}</Badge>
          <span className="font-label text-label-md text-on-surface-variant">{fill(text.lessonOf, { current: lessonNumber, total: totalLessons, category: lesson.category })}</span>
        </div>
        <h1 id="lesson-title" tabIndex={-1} className="mt-3 mb-0 text-headline-lg text-on-surface">{lesson.title}</h1>
        <p className="mt-2 mb-0 text-body-lg text-on-surface-variant">{copy.goal}: {lesson.goal}</p>
        <ProgressBar
          id="lesson-step-progress"
          className="mt-5"
          value={step}
          max={3}
          label={fill(text.stepOf, { current: step, total: 3, step: text.steps[step - 1] })}
        />
      </Card>

      {intro}

      <section aria-labelledby="lesson-practice-heading">
        <h2 id="lesson-practice-heading" className="sr-only">{text.practicePill}</h2>
        <Callout tone="success" icon={<ShieldCheck aria-hidden="true" size={20} />} title={text.practicePill}>{text.practiceNote}</Callout>
        <figure className="m-0 mt-4 rounded-xl border-2 border-dashed border-outline bg-surface-container-low p-5 md:p-6">
          <figcaption className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <span className="flex items-center gap-3">
              <span className="grid size-10 place-items-center rounded-full bg-surface-container-high text-on-surface" aria-hidden="true"><UserRound aria-hidden="true" size={20} /></span>
              <span>
                <span className="block font-label text-label-lg text-on-surface">{text.fictionalSender}</span>
                <span className="block text-body-md text-on-surface-variant">{practice.channel}</span>
              </span>
            </span>
            <Badge tone="accent" size="sm">{text.simulatedLabel}</Badge>
          </figcaption>
          <blockquote className="lesson-scale m-0 text-body-lg text-on-surface">
            “{lesson.scenario}”
            {practice.disabledLink && (
              <span className="mt-2 block font-label text-label-md text-on-surface-variant" aria-disabled="true">{text.disabledLink}</span>
            )}
          </blockquote>
        </figure>
      </section>

      <section aria-labelledby="lesson-signs-legend">
        <fieldset className="m-0 min-w-0 border-0 p-0">
          <legend id="lesson-signs-legend" className="mb-3 text-title-lg text-on-surface">{text.spotSigns}</legend>
          <div className="grid gap-3 md:grid-cols-2">
            {options.map((option) => (
              <CheckboxCard
                key={option.id}
                checked={selected.includes(option.id)}
                disabled={submitted}
                onChange={() => toggle(option.id)}
                label={<span className="lesson-scale">{option.label}</span>}
                description={option.description ? <span className="lesson-scale-secondary">{option.description}</span> : undefined}
              />
            ))}
          </div>
        </fieldset>

        {!submitted && (
          <>
            {showHint && (
              <Callout tone="info" icon={<Lightbulb aria-hidden="true" size={20} />} className="mt-4">
                <p id="lesson-hint" className="lesson-scale-secondary m-0">{practice.hint}</p>
              </Callout>
            )}
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <Button variant="outline" icon={<Lightbulb size={16} aria-hidden="true" />} aria-expanded={showHint} onClick={() => setShowHint((value) => !value)}>
                {showHint ? text.hideHint : text.showHint}
              </Button>
              <Button disabled={selected.length === 0} aria-describedby={selected.length === 0 ? "lesson-submit-note" : undefined} onClick={submit}>
                {text.submit}
              </Button>
              {selected.length === 0 && <p id="lesson-submit-note" className="m-0 text-body-md text-on-surface-variant">{text.selectOne}</p>}
            </div>
          </>
        )}
      </section>

      {submitted && (
        <section aria-labelledby="lesson-feedback-heading" className="grid gap-5">
          <div className={cn(
            "flex items-start gap-3 rounded-xl border p-4 md:p-5",
            allFound ? "border-tertiary-fixed-dim bg-tertiary-fixed/40" : "border-primary-fixed-dim bg-surface-container-low",
          )}>
            {allFound
              ? <CircleCheck size={22} aria-hidden="true" className="mt-0.5 shrink-0 text-tertiary" />
              : <CircleHelp size={22} aria-hidden="true" className="mt-0.5 shrink-0 text-primary-container" />}
            <div>
              <h2 id="lesson-feedback-heading" tabIndex={-1} className="m-0 text-title-lg text-on-surface">
                {allFound ? fill(text.allFound, { total: signIds.length }) : fill(text.someFound, { found: foundCount, total: signIds.length })}
              </h2>
              {pickedDistractors.length > 0 && <p className="mt-1 mb-0 text-body-md text-on-surface-variant">{text.distractorPicked}</p>}
              <p className="mt-1 mb-0 text-body-md text-on-surface-variant">{allFound ? copy.correct : copy.review}</p>
            </div>
          </div>

          <ul className="m-0 grid list-none gap-3 p-0 md:grid-cols-2">
            {lesson.warningSigns.map((sign) => {
              const found = selected.includes(sign.id);
              return (
                <li key={sign.id}>
                  <Card className="h-full">
                    <p className="m-0 flex items-center gap-2 font-label text-label-md text-on-surface-variant">
                      {found
                        ? <CircleCheck size={16} aria-hidden="true" className="text-tertiary" />
                        : <CircleX size={16} aria-hidden="true" className="text-error" />}
                      {found ? text.found : text.missed}
                    </p>
                    <h3 className="lesson-scale mt-1 mb-0 text-title-lg text-on-surface">{sign.label}</h3>
                    <p className="lesson-scale-secondary mt-1 mb-0 text-body-md text-on-surface-variant">{sign.explanation}</p>
                  </Card>
                </li>
              );
            })}
            {pickedDistractors.map((item) => (
              <li key={item.id}>
                <Card tone="muted" className="h-full">
                  <p className="m-0 flex items-center gap-2 font-label text-label-md text-on-surface-variant">
                    <CircleHelp size={16} aria-hidden="true" className="text-primary-container" />{text.notASign}
                  </p>
                  <h3 className="lesson-scale mt-1 mb-0 text-title-lg text-on-surface">{item.label}</h3>
                  <p className="lesson-scale-secondary mt-1 mb-0 text-body-md text-on-surface-variant">{item.explanation}</p>
                </Card>
              </li>
            ))}
          </ul>

          <Card tone="success" padding="lg">
            <h2 className="m-0 flex items-center gap-2 text-headline-sm text-on-surface">
              <ShieldCheck size={22} aria-hidden="true" className="text-tertiary" />{text.safeNextSteps}
            </h2>
            <ul className="m-0 mt-4 grid list-none gap-3 p-0">
              {lesson.safeActions.map((action) => (
                <li key={action} className="lesson-scale flex items-start gap-3 text-body-lg text-on-surface">
                  <CircleCheck size={20} aria-hidden="true" className="mt-0.5 shrink-0 text-tertiary" />{action}
                </li>
              ))}
              <li className="lesson-scale flex items-start gap-3 text-body-lg text-on-surface">
                <SearchCheck size={20} aria-hidden="true" className="mt-0.5 shrink-0 text-tertiary" />
                <Link href="/detector" className="inline-flex min-h-touch items-center text-primary-container underline underline-offset-4">{text.checkRealMessage}</Link>
              </li>
            </ul>
          </Card>

          <div className="flex flex-wrap items-center gap-3">
            <Button size="lg" trailingIcon={<ArrowRight size={18} aria-hidden="true" />} onClick={onQuiz}>{text.takeQuiz}</Button>
            <Button variant="outline" icon={<RotateCcw size={16} aria-hidden="true" />} onClick={retry}>{text.tryAgain}</Button>
            <Button variant="text" icon={<SkipForward size={16} aria-hidden="true" />} onClick={onSkip}>{hasNext ? text.nextLesson : text.backToAcademy}</Button>
          </div>
        </section>
      )}

      <p className="m-0 flex items-start gap-2 text-body-md text-on-surface-variant">
        <ShieldCheck size={16} aria-hidden="true" className="mt-0.5 shrink-0 text-tertiary" />{copy.educationalOnly}
      </p>
    </div>
  );
}
