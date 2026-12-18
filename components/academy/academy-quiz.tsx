"use client";

import { useEffect, useRef } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CircleCheck,
  Info,
  Lightbulb,
  LockKeyhole,
  RotateCcw,
  SearchCheck,
  ShieldCheck,
} from "lucide-react";
import { cn } from "../../lib/cn";
import type { AcademyCopy, Lesson } from "../../messages/academy";
import type { LessonScreenCopy } from "../../messages/academy-practice";
import type { QuizScreenCopy } from "../../messages/academy-quiz";
import type { PreCheckCopy } from "../../messages/academy-precheck";
import { Badge, Button, Callout, Card, LinkButton, ProgressBar, ScoreRing, StatusMessage } from "../ui";

function quizScore(copy: AcademyCopy, answers: number[]): number {
  return copy.quiz.filter((question, index) => answers[index] === question.answer).length;
}

function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) => (key in values ? String(values[key]) : match));
}

/**
 * One quiz question. Answers live in AcademyWorkspace state only and are never stored.
 * With `preCheck`, it is the optional check before a lesson (RW-18): no explanations are shown.
 */
export function AcademyQuizQuestion({ copy, lessonText, text, lesson, index, answer, busy, onChoose, onBack, onNext, preCheck }: {
  copy: AcademyCopy;
  lessonText: LessonScreenCopy;
  text: QuizScreenCopy;
  lesson: Lesson;
  index: number;
  answer: number | undefined;
  busy: boolean;
  onChoose: (choice: number) => void;
  onBack: () => void;
  onNext: () => void;
  preCheck?: { text: PreCheckCopy; onSkip: () => void };
}) {
  const question = copy.quiz[index];
  const total = copy.quiz.length;
  const legendRef = useRef<HTMLLegendElement>(null);
  const firstRender = useRef(true);

  // Move focus to the new question when advancing; the screen heading gets focus on entry.
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    legendRef.current?.focus();
  }, [index]);

  return (
    <div className="grid gap-6">
      <Card as="header" padding="lg" className="shadow-sm">
        <button type="button" onClick={onBack} className="inline-flex min-h-touch items-center gap-2 font-label text-label-lg text-primary-container underline-offset-4 hover:underline">
          <ArrowLeft size={16} aria-hidden="true" />{copy.back}
        </button>
        <p className="mt-3 mb-0 font-label text-label-md text-on-surface-variant">{lesson.category} • {lesson.title}</p>
        <h1 id={preCheck ? "precheck-title" : "quiz-title"} tabIndex={-1} className="mt-1 mb-0 text-headline-lg text-on-surface">{preCheck ? preCheck.text.title : copy.quizTitle}</h1>
        {preCheck && <p className="mt-2 mb-0 text-body-lg text-on-surface-variant">{preCheck.text.intro}</p>}
        <ProgressBar
          id="quiz-progress"
          className="mt-5"
          value={index + 1}
          max={total}
          label={fill(text.questionOf, { current: index + 1, total })}
        />
      </Card>

      <Card padding="lg">
        <fieldset className="m-0 min-w-0 border-0 p-0">
          <legend ref={legendRef} tabIndex={-1} className="mb-4 text-title-lg text-on-surface">{question.question}</legend>
          <div className="grid gap-3">
            {question.choices.map((choice, choiceIndex) => (
              <label
                key={choice}
                className={cn(
                  "flex min-h-touch cursor-pointer items-start gap-3 rounded-xl border border-outline bg-surface-container-lowest p-4 transition-colors hover:bg-surface-container-low",
                  "has-checked:border-2 has-checked:border-primary-container has-checked:bg-surface-container-low",
                  "has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary-container",
                )}
              >
                <input
                  type="radio"
                  name={`academy-${preCheck ? "precheck" : "quiz"}-${index}`}
                  className="mt-0.5 size-5 shrink-0 accent-primary-container"
                  checked={answer === choiceIndex}
                  onChange={() => onChoose(choiceIndex)}
                />
                <span className="text-body-lg text-on-surface">{choice}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className="mt-4 empty:hidden">
          {answer !== undefined && !preCheck && <StatusMessage state="info">{question.explanation}</StatusMessage>}
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <Button
            size="lg"
            disabled={answer === undefined || busy}
            loading={busy}
            aria-describedby={answer === undefined ? "quiz-choose-note" : undefined}
            trailingIcon={<ArrowRight size={18} aria-hidden="true" />}
            onClick={onNext}
          >
            {index === total - 1 ? (preCheck ? preCheck.text.finish : copy.finishQuiz) : copy.nextQuestion}
          </Button>
          {preCheck && <Button variant="text" onClick={preCheck.onSkip}>{preCheck.text.skip}</Button>}
          {answer === undefined && <p id="quiz-choose-note" className="m-0 text-body-md text-on-surface-variant">{text.chooseOne}</p>}
        </div>
      </Card>

      <p className="m-0 flex items-start gap-2 text-body-md text-on-surface-variant">
        <ShieldCheck size={16} aria-hidden="true" className="mt-0.5 shrink-0 text-tertiary" />{lessonText.practiceNote}
      </p>
    </div>
  );
}

/** Quiz completion (Stitch "quiz_completion"). Score and answers are shown here only and never stored. */
export function AcademyQuizResult({ copy, text, locale, lesson, answers, completedCount, nextLesson, syncMessage, syncError, onBack, onRetry, onNext, before }: {
  copy: AcademyCopy;
  text: QuizScreenCopy;
  locale: string;
  lesson: Lesson;
  answers: number[];
  completedCount: number;
  /** First lesson after this one that is not completed yet, if any. */
  nextLesson: Lesson | null;
  syncMessage: string;
  syncError: boolean;
  onBack: () => void;
  onRetry: () => void;
  onNext: (id: string) => void;
  /** Answers from the optional pre-lesson check in this visit (RW-18), if taken. */
  before?: { answers: number[]; text: PreCheckCopy };
}) {
  const total = copy.quiz.length;
  const results = copy.quiz.map((question, index) => ({ question, correct: answers[index] === question.answer }));
  const score = results.filter((item) => item.correct).length;
  const percent = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 0 }).format(total ? score / total : 0);
  const lessonsTotal = copy.lessons.length;

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button type="button" onClick={onBack} className="inline-flex min-h-touch items-center gap-2 font-label text-label-lg text-primary-container underline-offset-4 hover:underline">
          <ArrowLeft size={16} aria-hidden="true" />{copy.back}
        </button>
        <Badge tone="success" icon={<CircleCheck aria-hidden="true" size={16} />}>{text.completeBadge}</Badge>
      </div>

      <Card as="section" aria-labelledby="quiz-result-title" padding="lg" className="shadow-sm">
        <h1 id="quiz-result-title" tabIndex={-1} className="m-0 text-headline-lg text-on-surface">{fill(text.completedHeading, { lesson: lesson.title })}</h1>
        <p className="mt-2 mb-0 text-body-lg text-on-surface-variant">{text.encouragement}</p>

        <div className="mt-6 grid items-center gap-6 md:grid-cols-[auto_minmax(0,1fr)]">
          <ScoreRing value={score} max={total} percentLabel={percent} summary={fill(text.percentSummary, { score, total })} />
          <div className="grid gap-4">
            <div className="flex items-start gap-3 rounded-xl bg-secondary-container/60 p-4">
              <span className="grid size-11 shrink-0 place-items-center rounded-full bg-secondary-container text-on-secondary-container" aria-hidden="true"><Award aria-hidden="true" size={22} /></span>
              <div>
                <p className="m-0 font-label text-label-md text-on-secondary-fixed-variant">{text.badgeLabel}</p>
                <p className="m-0 text-title-lg text-on-surface">{fill(text.badgeName, { category: lesson.category })}</p>
                <p className="mt-0.5 mb-0 text-body-md text-on-surface-variant">{text.badgeNote}</p>
              </div>
            </div>
            <ProgressBar
              id="academy-overall-progress"
              value={completedCount}
              max={lessonsTotal}
              label={text.progressLabel}
              valueText={`${completedCount} / ${lessonsTotal}`}
            />
            <p className="m-0 flex items-start gap-2 text-body-md text-on-surface-variant">
              <LockKeyhole size={16} aria-hidden="true" className="mt-0.5 shrink-0 text-secondary" />
              {fill(text.progressNote, { done: completedCount, total: lessonsTotal })}
            </p>
            {syncMessage && <StatusMessage state={syncError ? "error" : "success"}>{syncMessage}</StatusMessage>}
          </div>
        </div>
      </Card>

      {before && <BeforeAfter text={before.text} beforeScore={quizScore(copy, before.answers)} afterScore={score} total={total} />}

      <div className="grid gap-5 md:grid-cols-2">
        <Card as="section" aria-labelledby="quiz-correct-heading" tone="success">
          <h2 id="quiz-correct-heading" className="m-0 flex items-center gap-2 text-title-lg text-on-surface">
            <CircleCheck size={20} aria-hidden="true" className="text-tertiary" />{text.correctTitle}
          </h2>
          {score === 0 ? (
            <p className="mt-3 mb-0 text-body-md text-on-surface-variant">{text.correctEmpty}</p>
          ) : (
            <ul className="m-0 mt-3 grid list-none gap-3 p-0">
              {results.filter((item) => item.correct).map(({ question }) => (
                <li key={question.question}>
                  <p className="m-0 font-medium text-body-lg text-on-surface">{question.question}</p>
                  <p className="mt-0.5 mb-0 text-body-md text-on-surface-variant">{question.explanation}</p>
                </li>
              ))}
            </ul>
          )}
        </Card>

        {score < total && (
          <Card as="section" aria-labelledby="quiz-missed-heading" tone="info">
            <h2 id="quiz-missed-heading" className="m-0 flex items-center gap-2 text-title-lg text-on-surface">
              <Info size={20} aria-hidden="true" className="text-primary-container" />{text.missedTitle}
            </h2>
            <p className="mt-1 mb-0 text-body-md text-on-surface-variant">{text.missedIntro}</p>
            <ul className="m-0 mt-3 grid list-none gap-3 p-0">
              {results.filter((item) => !item.correct).map(({ question }) => (
                <li key={question.question}>
                  <p className="m-0 font-medium text-body-lg text-on-surface">{question.question}</p>
                  <p className="mt-0.5 mb-0 text-body-md text-on-surface">
                    <span className="font-semibold">{text.correctAnswer}</span> {question.choices[question.answer]}
                  </p>
                  <p className="mt-0.5 mb-0 text-body-md text-on-surface-variant">{question.explanation}</p>
                </li>
              ))}
            </ul>
            <p className="mt-3 mb-0 text-body-md text-on-surface-variant">{text.missedReassure}</p>
            <Callout tone="info" icon={<Lightbulb aria-hidden="true" size={18} />} className="mt-3">{text.tip}</Callout>
          </Card>
        )}
      </div>

      <Card as="section" aria-labelledby="quiz-next-heading" padding="lg">
        <h2 id="quiz-next-heading" className="m-0 font-label text-label-lg text-primary">{text.nextStepTitle}</h2>
        {nextLesson ? (
          <>
            <p className="mt-2 mb-0 text-headline-sm text-on-surface">{nextLesson.title}</p>
            <p className="mt-1 mb-0 text-body-md text-on-surface-variant">{nextLesson.goal}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Badge size="sm">{fill(copy.durationLevel, { duration: nextLesson.duration, level: nextLesson.level })}</Badge>
              <Badge tone="success" size="sm" icon={<ShieldCheck aria-hidden="true" size={14} />}>{copy.safeSimulation}</Badge>
            </div>
          </>
        ) : (
          <>
            <p className="mt-2 mb-0 text-headline-sm text-on-surface">{text.allDoneTitle}</p>
            <p className="mt-1 mb-0 text-body-md text-on-surface-variant">{text.allDoneBody}</p>
          </>
        )}
        <div className="mt-5 flex flex-wrap gap-3">
          <Button variant="outline" icon={<RotateCcw size={16} aria-hidden="true" />} onClick={onRetry}>{text.retry}</Button>
          {nextLesson ? (
            <Button trailingIcon={<ArrowRight size={16} aria-hidden="true" />} onClick={() => onNext(nextLesson.id)}>{text.continueNext}</Button>
          ) : (
            <>
              <Button onClick={onBack}>{text.browseLessons}</Button>
              <LinkButton href="/detector" variant="text" icon={<SearchCheck size={16} aria-hidden="true" />}>{text.checkMessage}</LinkButton>
            </>
          )}
        </div>
      </Card>

      <p className="m-0 flex items-start gap-2 text-body-md text-on-surface-variant">
        <ShieldCheck size={16} aria-hidden="true" className="mt-0.5 shrink-0 text-tertiary" />{text.disclaimer}
      </p>
    </div>
  );
}

/** Pre-lesson check compared with the quiz. Display only (D18); the change is described without judgement. */
function BeforeAfter({ text, beforeScore, afterScore, total }: {
  text: PreCheckCopy;
  beforeScore: number;
  afterScore: number;
  total: number;
}) {
  const summary = afterScore > beforeScore ? text.improved : afterScore === beforeScore ? text.same : text.lower;
  return (
    <Card as="section" aria-labelledby="quiz-compare-heading" padding="lg">
      <h2 id="quiz-compare-heading" className="m-0 text-title-lg text-on-surface">{text.compareTitle}</h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <ProgressBar id="precheck-before" value={beforeScore} max={total} label={text.before} valueText={fill(text.scoreOf, { score: beforeScore, total })} />
        <ProgressBar id="precheck-after" value={afterScore} max={total} label={text.after} valueText={fill(text.scoreOf, { score: afterScore, total })} />
      </div>
      <p className="mt-4 mb-0 text-body-lg text-on-surface">{summary}</p>
      <p className="mt-2 mb-0 flex items-start gap-2 text-body-md text-on-surface-variant">
        <LockKeyhole size={16} aria-hidden="true" className="mt-0.5 shrink-0 text-secondary" />{text.compareNote}
      </p>
    </Card>
  );
}
