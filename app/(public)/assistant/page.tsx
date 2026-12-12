"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { useLocale } from "../../../components/localization/locale-provider";
import { TranslationNotice } from "../../../components/localization/translation-notice";
import { askAssistant, getAssistantAvailability, sendAssistantFeedback, type AssistantAnswer, type AssistantAvailability } from "../../../lib/api/assistant";

const copy = {
  en: {
    title: "Safety Assistant",
    intro: "When the service is ready, you’ll be able to ask about suspicious messages, calls, links, or payment requests and get answers with citations to reviewed official sources.",
    status: "Source review in progress",
    detail: "Assistant answers stay disabled until reviewed sources and the chat service are ready.",
    recoveryTitle: "Already paid or shared account details?",
    recoveryIntro: "Take these general steps as soon as you can. You are not to blame, and they cannot guarantee that money will be recovered.",
    recoverySteps: [
      "Stop replying to the suspicious person. Do not send more money or share any codes.",
      "Contact your bank using its official app or the number printed on your card. Ask how to secure the affected account or card and review recent transactions.",
      "If you shared a password, change it through the official website or app. Change it anywhere else you reused it.",
      "Keep transaction references and messages. For a police or cybercrime report, find contact details on the agency’s own official website; do not use numbers from the suspicious message.",
    ],
    offline: "Assistant availability could not be checked. No answers are available right now.",
    offlineStatus: "Assistant status unavailable",
    checking: "Checking assistant availability…",
    reviewStatus: "Source review in progress",
    implementationStatus: "Chat service not connected",
    topicsTitle: "Planned topics",
    topics: ["Requests for OTPs, PINs, or passwords", "People impersonating banks or public institutions", "Job offers and advance-fee requests", "What to do after sharing money or account details"],
    reminder: "Please do not enter passwords, PINs, OTPs, full card numbers, or account credentials here.",
    action: "Check a message instead",
    back: "Back to home",
  },
  si: {
    title: "ආරක්ෂක සහකාරයා", intro: "සැක සහිත පණිවිඩයක්, ඇමතුමක්, සබැඳියක් හෝ ගෙවීම් ඉල්ලීමක් ගැන අසන්න. පිළිතුරු සමාලෝචනය කළ නිල මූලාශ්‍ර උපුටා දක්වනු ඇත.",
    recoveryTitle: "ඔබ මුදල් ගෙවා හෝ ගිණුම් විස්තර බෙදාගෙන තිබේ නම්",
    recoveryIntro: "හැකි ඉක්මනින් මෙම සාමාන්‍ය පියවර ගන්න. මෙය ඔබේ වරදක් නොවේ. මුදල් ආපසු ලබාගැනීම සහතික කළ නොහැක.",
    recoverySteps: [
      "සැක සහිත පුද්ගලයාට පිළිතුරු දීම නවත්වන්න. තවත් මුදල් හෝ කේත යවන්න එපා.",
      "ඔබේ බැංකුවේ නිල යෙදුම හෝ කාඩ්පතේ මුද්‍රිත අංකය භාවිත කර බැංකුව අමතන්න. අදාළ ගිණුම හෝ කාඩ්පත ආරක්ෂා කර ගනුදෙනු පරීක්ෂා කරන ලෙස ඉල්ලන්න.",
      "මුරපදයක් බෙදාගෙන ඇත්නම් නිල වෙබ් අඩවියෙන් හෝ යෙදුමෙන් එය වෙනස් කරන්න. නැවත භාවිත කළ වෙනත් තැන්වලද වෙනස් කරන්න.",
      "ගනුදෙනු අංක සහ පණිවිඩ තබාගන්න. පොලිස් හෝ සයිබර් පැමිණිල්ලක් සඳහා ආයතනයේ නිල වෙබ් අඩවියෙන් සම්බන්ධතා සොයන්න; සැක සහිත පණිවිඩයේ අංක භාවිත නොකරන්න.",
    ],
    status: "මූලාශ්‍ර සමාලෝචනය වෙමින් පවතී", detail: "මෙම සහකාරයා සඳහා ශ්‍රී ලංකාවේ ආරක්ෂක මූලාශ්‍ර සමාලෝචනය කරමින් පවතී. කතාබස් සේවාවද තවම සම්බන්ධ කර නැති නිසා පිළිතුරු ලබාගත නොහැක.",
    offline: "සහකාරයාගේ තත්ත්වය පරීක්ෂා කළ නොහැකි විය. මේ අවස්ථාවේ පිළිතුරු ලබාගත නොහැක.", offlineStatus: "සහකාරයාගේ තත්ත්වය පරීක්ෂා කළ නොහැක", checking: "සහකාරයාගේ තත්ත්වය පරීක්ෂා කරමින්…", reviewStatus: "මූලාශ්‍ර සමාලෝචනය වෙමින් පවතී", implementationStatus: "කතාබස් සේවාව තවම සම්බන්ධ කර නැත",
    topicsTitle: "සැලසුම් කර ඇති මාතෘකා", topics: ["OTP, PIN හෝ මුරපද ඉල්ලීම්", "බැංකු හෝ රාජ්‍ය ආයතන ලෙස පෙනී සිටීම", "රැකියා යෝජනා සහ පෙර ගෙවීම් ඉල්ලීම්", "මුදල් හෝ ගිණුම් තොරතුරු බෙදාගත් පසු කළ යුතු දේ"],
    reminder: "මුරපද, PIN, OTP, සම්පූර්ණ කාඩ්පත් අංක හෝ ගිණුම් තොරතුරු මෙහි ඇතුළත් නොකරන්න.", action: "ඒ වෙනුවට පණිවිඩයක් පරීක්ෂා කරන්න", back: "මුල් පිටුවට",
  },
  ta: {
    title: "பாதுகாப்பு உதவியாளர்", intro: "சந்தேகமான செய்தி, அழைப்பு, இணைப்பு அல்லது பணக் கோரிக்கை பற்றி கேளுங்கள். பதில்கள் மதிப்பாய்வு செய்யப்பட்ட அதிகாரப்பூர்வ ஆதாரங்களை மேற்கோள் காட்டும்.",
    recoveryTitle: "ஏற்கனவே பணம் செலுத்தியிருந்தால் அல்லது கணக்கு விவரங்களைப் பகிர்ந்திருந்தால்",
    recoveryIntro: "முடிந்தவரை விரைவாக இந்தப் பொதுவான நடவடிக்கைகளை எடுக்கவும். இது உங்கள் தவறு அல்ல; பணம் திரும்பக் கிடைக்கும் என இவை உறுதி செய்யாது.",
    recoverySteps: [
      "சந்தேகமான நபருடன் தொடர்பை நிறுத்துங்கள். மேலும் பணம் அனுப்பவோ குறியீடுகளைப் பகிரவோ வேண்டாம்.",
      "உங்கள் வங்கியின் அதிகாரப்பூர்வ செயலி அல்லது அட்டையில் அச்சிடப்பட்ட எண்ணைப் பயன்படுத்தி வங்கியைத் தொடர்புகொள்ளுங்கள். பாதிக்கப்பட்ட கணக்கு அல்லது அட்டையைப் பாதுகாத்து அண்மைய பரிவர்த்தனைகளைப் பார்க்கச் சொல்லுங்கள்.",
      "கடவுச்சொல்லைப் பகிர்ந்திருந்தால், அதிகாரப்பூர்வ இணையதளம் அல்லது செயலி மூலம் அதை மாற்றுங்கள். அதே கடவுச்சொல்லைப் பயன்படுத்திய மற்ற இடங்களிலும் மாற்றுங்கள்.",
      "பரிவர்த்தனை குறிப்புகளையும் செய்திகளையும் வைத்திருங்கள். காவல் அல்லது இணையக் குற்றப் புகாருக்கு, அந்த நிறுவனத்தின் அதிகாரப்பூர்வ இணையதளத்தில் தொடர்பு விவரங்களைத் தேடுங்கள்; சந்தேகமான செய்தியில் உள்ள எண்ணைப் பயன்படுத்த வேண்டாம்.",
    ],
    status: "ஆதாரங்கள் மதிப்பாய்வில் உள்ளன", detail: "இந்த உதவியாளருக்கான இலங்கை பாதுகாப்பு ஆதாரங்கள் மதிப்பாய்வு செய்யப்படுகின்றன; உரையாடல் சேவையும் இன்னும் இணைக்கப்படவில்லை. தற்போது பதில்கள் கிடைக்காது.",
    offline: "உதவியாளரின் நிலையைச் சரிபார்க்க முடியவில்லை. தற்போது பதில்கள் கிடைக்காது.", offlineStatus: "உதவியாளர் நிலை கிடைக்கவில்லை", checking: "உதவியாளரின் நிலையைச் சரிபார்க்கிறது…", reviewStatus: "ஆதாரங்கள் மதிப்பாய்வில் உள்ளன", implementationStatus: "உரையாடல் சேவை இன்னும் இணைக்கப்படவில்லை",
    topicsTitle: "திட்டமிடப்பட்ட தலைப்புகள்", topics: ["OTP, PIN அல்லது கடவுச்சொல் கோரிக்கைகள்", "வங்கி அல்லது அரசு நிறுவனமாக ஆள்மாறாட்டம்", "வேலை வாய்ப்புகள் மற்றும் முன்பணக் கோரிக்கைகள்", "பணம் அல்லது கணக்கு விவரங்களைப் பகிர்ந்த பிறகு செய்ய வேண்டியது"],
    reminder: "கடவுச்சொற்கள், PIN, OTP, முழு அட்டை எண்கள் அல்லது கணக்கு விவரங்களை இங்கே உள்ளிட வேண்டாம்.", action: "அதற்குப் பதிலாக செய்தியைச் சரிபார்க்கவும்", back: "முகப்புக்குத் திரும்பு",
  },
} as const;

export default function AssistantPage() {
  const { locale, t } = useLocale();
  const text = copy[locale];
  const [availability, setAvailability] = useState<AssistantAvailability | null | undefined>(undefined);
  const [question, setQuestion] = useState("");
  const [consent, setConsent] = useState(false);
  const [answer, setAnswer] = useState<AssistantAnswer | null>(null);
  const [answerLanguage, setAnswerLanguage] = useState<"en" | "si" | "ta">(locale);
  const [answerState, setAnswerState] = useState<"idle" | "loading" | "abstained" | "error">("idle");
  const [feedbackState, setFeedbackState] = useState<"idle" | "sending" | "sent" | "error">("idle");

  useEffect(() => {
    let active = true;
    void getAssistantAvailability().then((result) => {
      if (active) setAvailability(result);
    });
    return () => { active = false; };
  }, []);

  async function submitQuestion(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!consent || !question.trim() || !availability?.answers_enabled) return;
    setAnswer(null);
    setAnswerState("loading");
    setFeedbackState("idle");
    setConsent(false);
    try {
      const submittedLanguage = locale;
      const result = await askAssistant(question, submittedLanguage);
      if (result.status === "abstained") {
        setAnswerState("abstained");
      } else {
        setAnswer(result);
        setAnswerLanguage(submittedLanguage);
        setAnswerState("idle");
        setFeedbackState("idle");
      }
    } catch {
      setAnswerState("error");
    }
  }

  async function submitFeedback(helpful: boolean) {
    if (!answer || feedbackState === "sending" || feedbackState === "sent") return;
    setFeedbackState("sending");
    try {
      await sendAssistantFeedback(helpful, answerLanguage);
      setFeedbackState("sent");
    } catch {
      setFeedbackState("error");
    }
  }

  const statusText = availability?.status === "source_review_pending"
    ? text.reviewStatus
    : availability?.status === "provider_disabled"
      ? t("assistantProviderDisabled")
      : availability?.status === "ready"
        ? t("assistantReadyStatus")
      : availability === undefined ? text.checking : text.offlineStatus;
  return (
    <main id="main-content" tabIndex={-1} className="assistant-page">
      <div className="shell assistant-shell">
        <TranslationNotice />
        <header className="assistant-heading"><span className="eyebrow">ScamShield LK · Grounded guidance</span><h1>{text.title}</h1><p>{text.intro}</p></header>
        <section className="assistant-status" aria-labelledby="assistant-status-title">
          <div className="assistant-status-icon" aria-hidden="true">i</div>
          <div><h2 id="assistant-status-title">{statusText}</h2><p>{availability?.answers_enabled ? t("assistantReadyDetail") : availability ? text.detail : availability === undefined ? text.detail : text.offline}</p></div>
        </section>
        <section className="assistant-recovery" aria-labelledby="assistant-recovery-title">
          <h2 id="assistant-recovery-title">{text.recoveryTitle}</h2>
          <p>{text.recoveryIntro}</p>
          <ol>{text.recoverySteps.map((step) => <li key={step}>{step}</li>)}</ol>
        </section>
        {availability?.answers_enabled && <section className="assistant-conversation" aria-label={text.title}>
          <form onSubmit={(event) => void submitQuestion(event)}>
            <label className="moderation-label" htmlFor="assistant-question">{t("assistantQuestionLabel")}
              <textarea id="assistant-question" className="textarea" value={question} maxLength={1500} rows={5} required onChange={(event) => { setQuestion(event.target.value); setAnswer(null); setAnswerState("idle"); setFeedbackState("idle"); }} />
            </label>
            <p className="assistant-reminder">{text.reminder}</p>
            <p className="assistant-provider-disclosure">{t("assistantProviderDisclosure")} <a href="https://console.groq.com/docs/your-data" target="_blank" rel="noreferrer">{t("assistantProviderDetails")}</a></p>
            <label className="moderation-select"><input type="checkbox" checked={consent} required onChange={(event) => setConsent(event.target.checked)} />{t("assistantConsent")}</label>
            <button className="button" type="submit" disabled={!consent || !question.trim() || answerState === "loading"}>{answerState === "loading" ? t("assistantSubmitting") : t("assistantSubmit")}</button>
          </form>
          {answerState === "abstained" && <p className="assistant-answer-note" role="status">{t("assistantAbstained")}</p>}
          {answerState === "error" && <p className="assistant-answer-note" role="alert">{t("assistantAnswerError")}</p>}
          {answer && <section className="assistant-answer" aria-labelledby="assistant-answer-title">
            <h2 id="assistant-answer-title">{t("assistantAnswerTitle")}</h2>
            <p>{answer.answer}</p>
            <h3>{t("assistantCitations")}</h3>
            <ul>{answer.sources.map((source) => <li key={source.source_id}>
              <a href={source.canonical_url} target="_blank" rel="noreferrer">{source.title}</a>
              <span> · {source.publisher} · {source.section_title}</span>
              <p>{source.excerpt}</p>
            </li>)}</ul>
            <fieldset className="assistant-feedback" disabled={feedbackState === "sending" || feedbackState === "sent"}>
              <legend>{t("assistantFeedbackQuestion")}</legend>
              {feedbackState === "sent"
                ? <p role="status" aria-live="polite">{t("assistantFeedbackThanks")}</p>
                : <div className="assistant-feedback-actions">
                  <button className="button button-secondary" type="button" onClick={() => void submitFeedback(true)}>{t("assistantFeedbackHelpful")}</button>
                  <button className="button button-secondary" type="button" onClick={() => void submitFeedback(false)}>{t("assistantFeedbackNotHelpful")}</button>
                </div>}
              {feedbackState === "sending" && <p role="status" aria-live="polite">{t("assistantFeedbackSending")}</p>}
              {feedbackState === "error" && <p className="assistant-answer-note" role="alert">{t("assistantFeedbackError")}</p>}
            </fieldset>
          </section>}
        </section>}
        <section className="assistant-topics"><h2>{text.topicsTitle}</h2><ul>{text.topics.map((topic) => <li key={topic}>{topic}</li>)}</ul></section>
        {availability?.answers_enabled !== true && <p className="assistant-reminder">{text.reminder}</p>}
        <div className="assistant-actions"><Link className="button" href="/">{text.action}</Link><Link className="assistant-back" href="/">{text.back}</Link></div>
      </div>
    </main>
  );
}
