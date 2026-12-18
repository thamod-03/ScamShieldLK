import type { Locale } from "../lib/i18n/catalog";

/**
 * Optional knowledge check before a lesson, compared with the quiz afterwards (RW-18, D18:
 * display only). Answers stay in page memory and are never saved. Sinhala and Tamil are draft.
 */
export type PreCheckCopy = {
  promptTitle: string;
  promptBody: string;
  start: string;
  title: string;
  intro: string;
  finish: string;
  skip: string;
  doneNote: string;
  compareTitle: string;
  before: string;
  after: string;
  /** `{score}` and `{total}` are replaced. */
  scoreOf: string;
  improved: string;
  same: string;
  lower: string;
  compareNote: string;
};

export const preCheckCopy: Record<Locale, PreCheckCopy> = {
  en: {
    promptTitle: "Quick check before you start (optional)",
    promptBody: "Answer the same 3 questions as the end-of-lesson quiz, so you can see what you learned. Answers are not shown yet and nothing is saved.",
    start: "Take the quick check",
    title: "Quick check before the lesson",
    intro: "Choose the answer you think is right. You will see the explanations after the lesson.",
    finish: "Start the lesson",
    skip: "Skip the check",
    doneNote: "Quick check done. After the lesson quiz you will see how your answers compare.",
    compareTitle: "Before and after the lesson",
    before: "Before the lesson",
    after: "After the lesson",
    scoreOf: "{score} of {total} correct",
    improved: "You answered more questions correctly after the lesson.",
    same: "You got the same number right both times. The explanations above can still help.",
    lower: "Scores can go up and down. The explanations above show what to look for.",
    compareNote: "This compares two short checks from this visit only. Nothing is saved, and a score does not show how safe you are.",
  },
  si: {
    promptTitle: "ආරම්භ කිරීමට පෙර කෙටි පරීක්ෂණයක් (අත්‍යවශ්‍ය නොවේ)",
    promptBody: "ඔබ ඉගෙන ගත් දේ දැකීමට, පාඩම අවසානයේ ප්‍රශ්නාවලියේ ඇති ප්‍රශ්න 3ටම පිළිතුරු දෙන්න. පිළිතුරු තවම පෙන්වන්නේ නැති අතර කිසිවක් සුරැකෙන්නේ නැත.",
    start: "කෙටි පරීක්ෂණය කරන්න",
    title: "පාඩමට පෙර කෙටි පරීක්ෂණය",
    intro: "නිවැරදි යැයි ඔබ සිතන පිළිතුර තෝරන්න. පැහැදිලි කිරීම් පාඩමෙන් පසු දැකිය හැක.",
    finish: "පාඩම ආරම්භ කරන්න",
    skip: "පරීක්ෂණය මඟ හරින්න",
    doneNote: "කෙටි පරීක්ෂණය අවසන්. පාඩමේ ප්‍රශ්නාවලියෙන් පසු ඔබගේ පිළිතුරු සසඳන ආකාරය දැකිය හැක.",
    compareTitle: "පාඩමට පෙර සහ පසු",
    before: "පාඩමට පෙර",
    after: "පාඩමෙන් පසු",
    scoreOf: "{total}න් {score}ක් නිවැරදියි",
    improved: "පාඩමෙන් පසු ඔබ වැඩි ප්‍රශ්න ගණනකට නිවැරදිව පිළිතුරු දුන්නා.",
    same: "දෙවරම ඔබට එකම ගණනක් නිවැරදි විය. ඉහත පැහැදිලි කිරීම් තවමත් උපකාරී විය හැක.",
    lower: "ලකුණු ඉහළ පහළ යා හැක. සොයා බැලිය යුතු දේ ඉහත පැහැදිලි කිරීම්වල ඇත.",
    compareNote: "මෙය මෙම පිවිසුමේ කෙටි පරීක්ෂණ දෙකක් පමණක් සසඳයි. කිසිවක් සුරැකෙන්නේ නැති අතර, ලකුණු ඔබ කෙතරම් ආරක්ෂිතද යන්න නොපෙන්වයි.",
  },
  ta: {
    promptTitle: "தொடங்கும் முன் சிறு சோதனை (விருப்பத்தேர்வு)",
    promptBody: "நீங்கள் கற்றதைப் பார்க்க, பாடத்தின் முடிவில் உள்ள வினாடி வினாவின் அதே 3 கேள்விகளுக்குப் பதிலளிக்கவும். பதில்கள் இப்போது காட்டப்படாது; எதுவும் சேமிக்கப்படாது.",
    start: "சிறு சோதனையைச் செய்யவும்",
    title: "பாடத்திற்கு முன் சிறு சோதனை",
    intro: "சரி என்று நினைக்கும் பதிலைத் தேர்ந்தெடுக்கவும். விளக்கங்களைப் பாடத்திற்குப் பிறகு பார்க்கலாம்.",
    finish: "பாடத்தைத் தொடங்கவும்",
    skip: "சோதனையைத் தவிர்க்கவும்",
    doneNote: "சிறு சோதனை முடிந்தது. பாட வினாடி வினாவிற்குப் பிறகு உங்கள் பதில்கள் எப்படி ஒப்பிடுகின்றன என்று பார்க்கலாம்.",
    compareTitle: "பாடத்திற்கு முன்னும் பின்னும்",
    before: "பாடத்திற்கு முன்",
    after: "பாடத்திற்குப் பின்",
    scoreOf: "{total} இல் {score} சரி",
    improved: "பாடத்திற்குப் பிறகு அதிகக் கேள்விகளுக்குச் சரியாகப் பதிலளித்தீர்கள்.",
    same: "இரண்டு முறையும் அதே எண்ணிக்கை சரியாக இருந்தது. மேலே உள்ள விளக்கங்கள் இன்னும் உதவலாம்.",
    lower: "மதிப்பெண்கள் ஏறி இறங்கலாம். எதைக் கவனிக்க வேண்டும் என்பதை மேலே உள்ள விளக்கங்கள் காட்டுகின்றன.",
    compareNote: "இது இந்த வருகையின் இரண்டு சிறு சோதனைகளை மட்டுமே ஒப்பிடுகிறது. எதுவும் சேமிக்கப்படாது; மதிப்பெண் நீங்கள் எவ்வளவு பாதுகாப்பாக இருக்கிறீர்கள் என்பதைக் காட்டாது.",
  },
};
