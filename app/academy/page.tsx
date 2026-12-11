"use client";

import { useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, BookOpen, Check, Clock3, Search, ShieldCheck, Trophy } from "lucide-react";
import { TranslationNotice } from "../../components/localization/translation-notice";
import { useLocale } from "../../components/localization/locale-provider";
import { academyCopy } from "../../messages/academy";

type Screen = "catalog" | "lesson" | "quiz" | "result";

export default function AcademyPage() {
  const { locale } = useLocale();
  const copy = academyCopy[locale];
  const [screen, setScreen] = useState<Screen>("catalog");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [selectedSigns, setSelectedSigns] = useState<string[]>([]);
  const [signsChecked, setSignsChecked] = useState(false);
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizAnswers, setQuizAnswers] = useState<number[]>([]);
  const [completed, setCompleted] = useState<string[]>([]);

  const lesson = copy.lessons.find((item) => item.id === selectedId) ?? null;
  const categories = useMemo(
    () => [...new Map(copy.lessons.map((item) => [item.categoryId, item.category])).entries()],
    [copy.lessons],
  );
  const filteredLessons = copy.lessons.filter((item) => {
    const matchesCategory = category === "all" || item.categoryId === category;
    const matchesSearch = `${item.title} ${item.category} ${item.goal}`.toLocaleLowerCase(locale).includes(search.toLocaleLowerCase(locale));
    return matchesCategory && matchesSearch;
  });

  function openLesson(id: string) {
    setSelectedId(id);
    setSelectedSigns([]);
    setSignsChecked(false);
    setScreen("lesson");
  }

  function toggleSign(id: string) {
    setSelectedSigns((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
    setSignsChecked(false);
  }

  function beginQuiz() {
    setQuizIndex(0);
    setQuizAnswers([]);
    setScreen("quiz");
  }

  function chooseAnswer(index: number) {
    setQuizAnswers((current) => {
      const next = [...current];
      next[quizIndex] = index;
      return next;
    });
  }

  function advanceQuiz() {
    if (quizAnswers[quizIndex] === undefined) return;
    if (quizIndex < copy.quiz.length - 1) {
      setQuizIndex((current) => current + 1);
      return;
    }
    if (selectedId && !completed.includes(selectedId)) setCompleted((current) => [...current, selectedId]);
    setScreen("result");
  }

  const quizScore = copy.quiz.reduce((score, question, index) => score + (quizAnswers[index] === question.answer ? 1 : 0), 0);

  return (
    <main id="main-content" className="academy-page">
      <div className="shell academy-shell">
        <TranslationNotice />
        <header className="academy-header">
          <span className="eyebrow">ScamShield LK · {copy.practice}</span>
          <h1>{copy.title}</h1>
          <p>{copy.intro}</p>
        </header>

        {screen === "catalog" && (
          <>
            <section className="academy-progress" aria-label={copy.progress}>
              <div className="academy-progress-icon"><Trophy size={19} aria-hidden="true" /></div>
              <div><strong>{copy.progress}: {completed.length} / {copy.lessons.length}</strong><p>{copy.progressPrivate}</p></div>
            </section>
            <div className="academy-filters">
              <label className="academy-search"><Search size={17} aria-hidden="true" /><span className="visually-hidden">{copy.search}</span>
                <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder={copy.search} />
              </label>
              <label className="academy-category"><span>{copy.category}</span>
                <select value={category} onChange={(event) => setCategory(event.target.value)}>
                  <option value="all">{copy.allCategories}</option>
                  {categories.map(([id, label]) => <option key={id} value={id}>{label}</option>)}
                </select>
              </label>
            </div>
            <section className="academy-grid" aria-label={copy.title}>
              {filteredLessons.map((item) => (
                <article className="academy-card" key={item.id}>
                  <div className="academy-card-top"><span className="academy-tag">{item.category}</span>
                    {completed.includes(item.id) && <span className="academy-complete"><Check size={14} /> {copy.resultTitle}</span>}
                  </div>
                  <div className="academy-book"><BookOpen size={20} aria-hidden="true" /></div>
                  <h2>{item.title}</h2>
                  <p>{item.goal}</p>
                  <div className="academy-meta"><span><Clock3 size={14} /> {item.duration} {copy.duration}</span><span>{copy.level}: {item.level}</span></div>
                  <button className="button academy-start" type="button" onClick={() => openLesson(item.id)}>{copy.start} <ArrowRight size={16} /></button>
                </article>
              ))}
              {filteredLessons.length === 0 && <p className="academy-empty">{copy.noLessons}</p>}
            </section>
            <p className="academy-disclaimer"><ShieldCheck size={16} aria-hidden="true" />{copy.educationalOnly}</p>
          </>
        )}

        {screen === "lesson" && lesson && (
          <section className="academy-lesson">
            <button className="academy-back" type="button" onClick={() => setScreen("catalog")}><ArrowLeft size={16} /> {copy.back}</button>
            <div className="academy-lesson-heading"><span className="academy-tag">{lesson.category}</span><h2>{lesson.title}</h2><p>{copy.goal}: {lesson.goal}</p></div>
            <div className="academy-scenario"><div className="academy-scenario-label"><ShieldCheck size={16} /> {copy.fictional}</div><p>{lesson.scenario}</p></div>
            <fieldset className="academy-signs">
              <legend>{copy.spotSigns}</legend>
              {lesson.warningSigns.map((sign) => (
                <label className="academy-option" key={sign.id}>
                  <input type="checkbox" checked={selectedSigns.includes(sign.id)} onChange={() => toggleSign(sign.id)} />
                  <span>{sign.label}</span>
                </label>
              ))}
            </fieldset>
            <button className="button" type="button" onClick={() => setSignsChecked(true)}>{copy.checkAnswer}</button>
            {signsChecked && (
              <div className="academy-feedback" role="status" aria-live="polite">
                <h3>{selectedSigns.length === lesson.warningSigns.length ? copy.correct : copy.review}</h3>
                <ul>{lesson.warningSigns.map((sign) => <li key={sign.id}>{sign.explanation}</li>)}</ul>
                <h3>{copy.safeActions}</h3><ul>{lesson.safeActions.map((action) => <li key={action}>{action}</li>)}</ul>
                <button className="button" type="button" onClick={beginQuiz}>{copy.startQuiz} <ArrowRight size={16} /></button>
              </div>
            )}
            <p className="academy-disclaimer"><ShieldCheck size={16} aria-hidden="true" />{copy.educationalOnly}</p>
          </section>
        )}

        {screen === "quiz" && (
          <section className="academy-quiz">
            <button className="academy-back" type="button" onClick={() => setScreen("lesson")}><ArrowLeft size={16} /> {copy.back}</button>
            <div className="academy-quiz-heading"><span className="academy-tag">{lesson?.category}</span><h2>{copy.quizTitle}</h2>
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
            <button className="button" type="button" disabled={quizAnswers[quizIndex] === undefined} onClick={advanceQuiz}>
              {quizIndex === copy.quiz.length - 1 ? copy.finishQuiz : copy.nextQuestion} <ArrowRight size={16} />
            </button>
          </section>
        )}

        {screen === "result" && (
          <section className="academy-result" aria-live="polite">
            <div className="academy-result-icon"><Trophy size={25} aria-hidden="true" /></div>
            <h2>{copy.resultTitle}</h2>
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
              <button className="academy-back" type="button" onClick={() => setScreen("catalog")}>{copy.allLessons}</button>
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
