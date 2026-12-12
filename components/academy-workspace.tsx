"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Check, ShieldCheck, Trophy } from "lucide-react";
import { AcademyCatalogue } from "./academy/academy-catalogue";
import { AcademyLesson } from "./academy/academy-lesson";
import { EmptyState, Button } from "./ui";
import { lessonPractice, lessonScreenCopy } from "../messages/academy-practice";
import { TranslationNotice } from "./localization/translation-notice";
import { useLocale } from "./localization/locale-provider";
import { academyCopy } from "../messages/academy";
import { createClient } from "../lib/supabase/client";
import { deleteAcademyProgress, loadAcademyProgress, saveAcademyCompletion, type AcademyLessonId } from "../lib/api/academy";
import { clearLocalAcademyProgress, markLessonCompleted, markLessonOpened, useLocalAcademyProgress } from "../lib/academy/local-progress";

type Screen = "catalog" | "lesson" | "quiz" | "result";

export function AcademyWorkspace({ initialScreen, lessonSlug }: { initialScreen: Screen; lessonSlug?: string }) {
  const { locale } = useLocale();
  const copy = academyCopy[locale];
  const [screen, setScreen] = useState<Screen>(initialScreen);
  const [selectedId, setSelectedId] = useState<string | null>(lessonSlug ?? null);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizAnswers, setQuizAnswers] = useState<number[]>([]);
  // Completion = markers saved on this device (D3) plus, when sync is on, markers loaded from the account.
  const localProgress = useLocalAcademyProgress();
  const [syncedCompleted, setSyncedCompleted] = useState<string[]>([]);
  const completed = useMemo(() => new Set([...localProgress.completed, ...syncedCompleted]), [localProgress.completed, syncedCompleted]);
  const [deviceMessage, setDeviceMessage] = useState("");
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [syncEnabled, setSyncEnabled] = useState(false);
  const [syncBusy, setSyncBusy] = useState(false);
  const [syncError, setSyncError] = useState(false);
  const [syncMessage, setSyncMessage] = useState("");
  const accountId = useRef<string | null>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const previousRoute = useRef({ screen, selectedId });

  useEffect(() => {
    const changed = previousRoute.current.screen !== screen || previousRoute.current.selectedId !== selectedId;
    previousRoute.current = { screen, selectedId };
    if (!changed) return;
    if (screen === "catalog") {
      const heading = document.getElementById("academy-title");
      heading?.setAttribute("tabindex", "-1");
      heading?.focus();
      return;
    }
    if (screen === "lesson") {
      (document.getElementById("lesson-title") ?? document.getElementById("lesson-missing-title"))?.focus();
      return;
    }
    const target = screen === "quiz"
          ? ".academy-quiz-heading h2"
          : ".academy-result h2";
    contentRef.current?.querySelector<HTMLElement>(target)?.focus();
  }, [screen, selectedId]);

  useEffect(() => {
    const supabase = createClient();
    if (!supabase) return;
    void supabase.auth.getSession().then(({ data, error }) => {
      if (!error) {
        accountId.current = data.session?.user.id ?? null;
        setAccessToken(data.session?.access_token ?? null);
      }
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setAccessToken(session?.access_token ?? null);
      const nextAccountId = session?.user.id ?? null;
      if (accountId.current !== nextAccountId) {
        accountId.current = nextAccountId;
        setSyncedCompleted([]);
        setSyncEnabled(false);
        setSyncMessage("");
      }
    });
    return () => subscription.unsubscribe();
  }, []);

  const lesson = copy.lessons.find((item) => item.id === selectedId) ?? null;
  const lessonId = lesson?.id ?? null;
  const lessonIndex = lesson ? copy.lessons.indexOf(lesson) : -1;
  const nextLesson = lessonIndex >= 0 ? copy.lessons[lessonIndex + 1] ?? null : null;
  const lessonText = lessonScreenCopy[locale];
  // Screens already rebuilt on the Stitch design system; quiz and result follow in UI-10.
  const modern = screen === "catalog" || screen === "lesson";

  // Remember the last opened lesson on this device for "Continue learning".
  useEffect(() => {
    if (screen !== "catalog" && lessonId) markLessonOpened(lessonId);
  }, [screen, lessonId]);

  function navigateTo(nextScreen: Screen, nextLessonId: string | null = selectedId) {
    const path = nextScreen === "catalog" || !nextLessonId
      ? "/academy"
      : nextScreen === "quiz" || nextScreen === "result"
        ? `/academy/${encodeURIComponent(nextLessonId)}/quiz`
        : `/academy/${encodeURIComponent(nextLessonId)}`;
    if (window.location.pathname !== path) window.history.pushState(null, "", path);
    setScreen(nextScreen);
    setSelectedId(nextLessonId);
  }

  useEffect(() => {
    function restoreRoute() {
      const parts = window.location.pathname.split("/").filter(Boolean);
      if (parts[0] !== "academy") return;
      if (!parts[1]) {
        setScreen("catalog");
        setSelectedId(null);
      } else if (parts[2] === "quiz") {
        setScreen("quiz");
        setSelectedId(parts[1]);
      } else {
        setScreen("lesson");
        setSelectedId(parts[1]);
      }
    }
    window.addEventListener("popstate", restoreRoute);
    return () => window.removeEventListener("popstate", restoreRoute);
  }, []);

  function openLesson(id: string) {
    setSelectedId(id);
    navigateTo("lesson", id);
  }

  function beginQuiz() {
    setQuizIndex(0);
    setQuizAnswers([]);
    navigateTo("quiz");
  }

  function chooseAnswer(index: number) {
    setQuizAnswers((current) => {
      const next = [...current];
      next[quizIndex] = index;
      return next;
    });
  }

  async function advanceQuiz() {
    if (quizAnswers[quizIndex] === undefined) return;
    if (quizIndex < copy.quiz.length - 1) {
      setQuizIndex((current) => current + 1);
      return;
    }
    if (selectedId) {
      markLessonCompleted(selectedId);
      if (syncEnabled && accessToken && !syncedCompleted.includes(selectedId)) {
        setSyncBusy(true);
        try {
          await saveAcademyCompletion(accessToken, selectedId as AcademyLessonId);
          setSyncedCompleted((current) => [...new Set([...current, selectedId])]);
          setSyncError(false);
          setSyncMessage(copy.syncSaved);
        } catch {
          setSyncError(true);
          setSyncMessage(copy.syncUnavailable);
        } finally {
          setSyncBusy(false);
        }
      }
    }
    setScreen("result");
  }

  async function changeSync(enabled: boolean) {
    if (!accessToken) return;
    setSyncBusy(true);
    setSyncMessage("");
    try {
      if (enabled) {
        const stored = await loadAcademyProgress(accessToken);
        setSyncedCompleted(stored);
        setSyncEnabled(true);
        setSyncError(false);
        setSyncMessage(copy.syncSaved);
      } else {
        if (!window.confirm(copy.confirmDeleteProgress)) return;
        await deleteAcademyProgress(accessToken);
          setSyncedCompleted([]);
        setSyncEnabled(false);
        setSyncError(false);
        setSyncMessage(copy.progressPrivate);
      }
    } catch {
      setSyncError(true);
      setSyncMessage(copy.syncUnavailable);
    } finally {
      setSyncBusy(false);
    }
  }

  async function clearSavedProgress() {
    if (!accessToken || !window.confirm(copy.confirmDeleteProgress)) return;
    setSyncBusy(true);
    try {
      await deleteAcademyProgress(accessToken);
      setSyncedCompleted([]);
      setSyncEnabled(false);
      setSyncError(false);
      setSyncMessage(copy.progressPrivate);
    } catch {
      setSyncError(true);
      setSyncMessage(copy.syncUnavailable);
    } finally {
      setSyncBusy(false);
    }
  }

  function clearDeviceProgress() {
    if (!window.confirm(copy.confirmClearDevice)) return;
    clearLocalAcademyProgress();
    setDeviceMessage(copy.deviceProgressCleared);
  }

  const quizScore = copy.quiz.reduce((score, question, index) => score + (quizAnswers[index] === question.answer ? 1 : 0), 0);

  return (
    <main id="main-content" tabIndex={-1} className={modern ? undefined : "academy-page"}>
      <div className={screen === "catalog" ? "mx-auto w-full max-w-6xl px-4 py-10 md:px-6 md:py-14" : modern ? "mx-auto w-full max-w-4xl px-4 py-10 md:px-6 md:py-14" : "shell academy-shell"} ref={contentRef}>
        <TranslationNotice />
        {/* Quiz and result screens keep the legacy header until UI-10. */}
        {!modern && (
          <header className="academy-header">
            <span className="eyebrow">ScamShield LK · {copy.practice}</span>
            <h1 tabIndex={-1}>{copy.title}</h1>
            <p>{copy.intro}</p>
          </header>
        )}

        {screen !== "catalog" && !lesson && (
          <EmptyState
            titleAs="h1"
            title={<span id="lesson-missing-title" tabIndex={-1}>{lessonText.notFoundTitle}</span>}
            action={<Button onClick={() => navigateTo("catalog", null)}>{lessonText.backToAcademy}</Button>}
          >
            <p className="m-0">{lessonText.notFoundBody}</p>
          </EmptyState>
        )}

        {screen === "catalog" && (
          <AcademyCatalogue
            copy={copy}
            locale={locale}
            completed={completed}
            lastLessonId={localProgress.lastLessonId}
            search={search}
            category={category}
            onSearch={setSearch}
            onCategory={setCategory}
            onOpen={openLesson}
            hasDeviceProgress={localProgress.completed.length > 0 || localProgress.lastLessonId !== null}
            deviceMessage={deviceMessage}
            onClearDevice={clearDeviceProgress}
            sync={{
              accessToken,
              syncEnabled,
              syncBusy,
              syncError,
              syncMessage,
              onChangeSync: (enabled) => void changeSync(enabled),
              onDeleteSaved: () => void clearSavedProgress(),
            }}
          />
        )}

        {screen === "lesson" && lesson && (
          <AcademyLesson
            key={lesson.id}
            copy={copy}
            text={lessonText}
            practice={lessonPractice[locale][lesson.id as AcademyLessonId]}
            lesson={lesson}
            lessonNumber={lessonIndex + 1}
            totalLessons={copy.lessons.length}
            hasNext={Boolean(nextLesson)}
            onBack={() => navigateTo("catalog", null)}
            onSkip={() => (nextLesson ? openLesson(nextLesson.id) : navigateTo("catalog", null))}
            onQuiz={beginQuiz}
          />
        )}

        {screen === "quiz" && lesson && (
          <section className="academy-quiz">
            <button className="academy-back" type="button" onClick={() => navigateTo("lesson")}><ArrowLeft size={16} /> {copy.back}</button>
            <div className="academy-quiz-heading"><span className="academy-tag">{lesson?.category}</span><h2 tabIndex={-1}>{copy.quizTitle}</h2>
              <p>{copy.questionOf} {quizIndex + 1} / {copy.quiz.length}</p><progress value={quizIndex + 1} max={copy.quiz.length} aria-label={`${copy.questionOf} ${quizIndex + 1} / ${copy.quiz.length}`} />
            </div>
            <fieldset className="academy-signs"><legend>{copy.quiz[quizIndex].question}</legend>
              {copy.quiz[quizIndex].choices.map((choice, index) => (
                <label className="academy-option" key={choice}>
                  <input type="radio" name={`academy-quiz-${quizIndex}`} checked={quizAnswers[quizIndex] === index} onChange={() => chooseAnswer(index)} />
                  <span>{choice}</span>
                </label>
              ))}
            </fieldset>
            {quizAnswers[quizIndex] !== undefined && <p className="academy-answer-hint" role="status">{copy.quiz[quizIndex].explanation}</p>}
            <button className="button" type="button" disabled={quizAnswers[quizIndex] === undefined || syncBusy} onClick={advanceQuiz}>
              {quizIndex === copy.quiz.length - 1 ? copy.finishQuiz : copy.nextQuestion} <ArrowRight size={16} />
            </button>
          </section>
        )}

        {screen === "result" && lesson && (
          <section className="academy-result" aria-live="polite">
            <div className="academy-result-icon"><Trophy size={25} aria-hidden="true" /></div>
            <h2 tabIndex={-1}>{copy.resultTitle}</h2>
            <p className="academy-score">{copy.score}: {quizScore} / {copy.quiz.length}</p>
            <p>{copy.scoreNote}</p>
            <div className="academy-review-list">{copy.quiz.map((question, index) => (
              <article key={question.question}><h3>{quizAnswers[index] === question.answer ? <Check size={16} /> : <span aria-hidden="true">•</span>} {question.question}</h3><p>{question.explanation}</p></article>
            ))}</div>
            <p className="academy-disclaimer"><ShieldCheck size={16} aria-hidden="true" />{copy.educationalOnly}</p>
            <div className="academy-result-actions">
              <button className="button button-outline" type="button" onClick={() => { setQuizIndex(0); setQuizAnswers([]); setScreen("quiz"); }}>{copy.retry}</button>
              {selectedId && copy.lessons.findIndex((item) => item.id === selectedId) < copy.lessons.length - 1 && (
                <button className="button" type="button" onClick={() => openLesson(copy.lessons[copy.lessons.findIndex((item) => item.id === selectedId) + 1].id)}>{copy.nextLesson} <ArrowRight size={16} /></button>
              )}
              <button className="academy-back" type="button" onClick={() => navigateTo("catalog", null)}>{copy.allLessons}</button>
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
