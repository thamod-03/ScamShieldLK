import type { Locale } from "../lib/i18n/catalog";
import type { MyReportStatus } from "../lib/api/radar";

/** Account-linked ScamRadar reports (RW-06). Sinhala and Tamil are draft. */
export type ReportAccountCopy = {
  accountLink: string;
  accountLinkHint: string;
  /** Shown under the checkbox on /radar/report/demo. */
  demoNote: string;
  linkedSuccess: string;
  errorSignIn: string;
  errorNeedsUsername: string;
  myReportsTitle: string;
  myReportsIntro: string;
  myReportsLoading: string;
  myReportsEmpty: string;
  myReportsUnavailable: string;
  myReportsSubmitted: string;
  myReportsDeletes: string;
  status: Record<MyReportStatus, { label: string; hint: string }>;
  moderatorLinked: string;
  moderatorAnonymous: string;
};

export const reportAccountCopy: Record<Locale, ReportAccountCopy> = {
  en: {
    accountLink: "Link this report to my account as @{username}",
    accountLinkHint: "Optional. Moderators see your username instead of your email address, and you can follow the report's status on your account page. Your username is never shown publicly.",
    demoNote: "Demo only: nothing is linked or saved.",
    linkedSuccess: "This report is linked to @{username}. You can follow its status on your account page.",
    errorSignIn: "Your sign-in has expired. Sign in again to link this report, or untick the box to send it anonymously.",
    errorNeedsUsername: "Choose a username on your account page before linking a report, or untick the box to send it anonymously.",
    myReportsTitle: "My reports",
    myReportsIntro: "Reports you chose to link to your account. Only the status is shown here; what you wrote stays private to moderators.",
    myReportsLoading: "Loading your reports…",
    myReportsEmpty: "You have no linked reports. Reports sent anonymously are not listed here.",
    myReportsUnavailable: "Your reports could not be loaded right now. Try again later.",
    myReportsSubmitted: "Sent {date}",
    myReportsDeletes: "Private details deleted by {date}",
    status: {
      received: { label: "Received", hint: "Waiting for a moderator." },
      in_review: { label: "In review", hint: "A moderator is looking at it." },
      included_in_alert: { label: "Included in an alert", hint: "Counted in an anonymised public alert." },
      closed: { label: "Closed", hint: "Reviewed and not published on its own. It may match a pattern already reported." },
    },
    moderatorLinked: "Linked account",
    moderatorAnonymous: "Anonymous report",
  },
  si: {
    accountLink: "මෙම වාර්තාව @{username} ලෙස මගේ ගිණුමට සම්බන්ධ කරන්න",
    accountLinkHint: "අත්‍යවශ්‍ය නොවේ. සමාලෝචකයින්ට ඔබගේ ඊමේල් ලිපිනය වෙනුවට ඔබගේ පරිශීලක නාමය පෙනෙන අතර, ඔබගේ ගිණුම් පිටුවෙන් වාර්තාවේ තත්ත්වය බැලිය හැක. ඔබගේ පරිශීලක නාමය කිසිවිටෙක පොදුවේ නොපෙන්වයි.",
    demoNote: "ආදර්ශනයක් පමණි: කිසිවක් සම්බන්ධ කරනු හෝ සුරකිනු නොලැබේ.",
    linkedSuccess: "මෙම වාර්තාව @{username} වෙත සම්බන්ධ කර ඇත. ඔබගේ ගිණුම් පිටුවෙන් එහි තත්ත්වය බැලිය හැක.",
    errorSignIn: "ඔබගේ පුරනය කල් ඉකුත් වී ඇත. මෙම වාර්තාව සම්බන්ධ කිරීමට නැවත පුරනය වන්න, නැතහොත් නිර්නාමිකව යැවීමට කොටුව ඉවත් කරන්න.",
    errorNeedsUsername: "වාර්තාවක් සම්බන්ධ කිරීමට පෙර ඔබගේ ගිණුම් පිටුවෙන් පරිශීලක නාමයක් තෝරන්න, නැතහොත් නිර්නාමිකව යැවීමට කොටුව ඉවත් කරන්න.",
    myReportsTitle: "මගේ වාර්තා",
    myReportsIntro: "ඔබ ඔබගේ ගිණුමට සම්බන්ධ කිරීමට තෝරාගත් වාර්තා. මෙහි පෙන්වන්නේ තත්ත්වය පමණි; ඔබ ලියූ දේ සමාලෝචකයින්ට පමණක් පෞද්ගලිකව පවතී.",
    myReportsLoading: "ඔබගේ වාර්තා පූරණය වෙමින්…",
    myReportsEmpty: "ඔබට සම්බන්ධ කළ වාර්තා නැත. නිර්නාමිකව යැවූ වාර්තා මෙහි ලැයිස්තුගත නොවේ.",
    myReportsUnavailable: "ඔබගේ වාර්තා දැන් පූරණය කළ නොහැක. පසුව නැවත උත්සාහ කරන්න.",
    myReportsSubmitted: "යැවූ දිනය {date}",
    myReportsDeletes: "පෞද්ගලික විස්තර {date} වන විට මකා දැමේ",
    status: {
      received: { label: "ලැබුණි", hint: "සමාලෝචකයෙකු එනතුරු රැඳී සිටී." },
      in_review: { label: "සමාලෝචනය වෙමින්", hint: "සමාලෝචකයෙකු එය පරීක්ෂා කරමින් සිටී." },
      included_in_alert: { label: "අනතුරු ඇඟවීමකට ඇතුළත් කළා", hint: "නිර්නාමික පොදු අනතුරු ඇඟවීමක ගණන් කර ඇත." },
      closed: { label: "වසා ඇත", hint: "සමාලෝචනය කළ නමුත් වෙනම ප්‍රකාශයට පත් නොකළා. එය දැනටමත් වාර්තා වූ රටාවකට ගැළපිය හැක." },
    },
    moderatorLinked: "සම්බන්ධ කළ ගිණුම",
    moderatorAnonymous: "නිර්නාමික වාර්තාව",
  },
  ta: {
    accountLink: "இந்த அறிக்கையை @{username} ஆக என் கணக்குடன் இணைக்கவும்",
    accountLinkHint: "விருப்பத்தேர்வு. மதிப்பாய்வாளர்கள் உங்கள் மின்னஞ்சல் முகவரிக்குப் பதிலாக உங்கள் பயனர்பெயரைப் பார்ப்பார்கள்; அறிக்கையின் நிலையை உங்கள் கணக்குப் பக்கத்தில் பார்க்கலாம். உங்கள் பயனர்பெயர் பொதுவில் ஒருபோதும் காட்டப்படாது.",
    demoNote: "மாதிரி மட்டும்: எதுவும் இணைக்கப்படவோ சேமிக்கப்படவோ இல்லை.",
    linkedSuccess: "இந்த அறிக்கை @{username} உடன் இணைக்கப்பட்டது. அதன் நிலையை உங்கள் கணக்குப் பக்கத்தில் பார்க்கலாம்.",
    errorSignIn: "உங்கள் உள்நுழைவு காலாவதியானது. இந்த அறிக்கையை இணைக்க மீண்டும் உள்நுழையவும், அல்லது பெயரின்றி அனுப்ப பெட்டியின் தேர்வை நீக்கவும்.",
    errorNeedsUsername: "அறிக்கையை இணைக்கும் முன் உங்கள் கணக்குப் பக்கத்தில் பயனர்பெயரைத் தேர்வுசெய்யவும், அல்லது பெயரின்றி அனுப்ப பெட்டியின் தேர்வை நீக்கவும்.",
    myReportsTitle: "என் அறிக்கைகள்",
    myReportsIntro: "உங்கள் கணக்குடன் இணைக்கத் தேர்ந்தெடுத்த அறிக்கைகள். இங்கே நிலை மட்டுமே காட்டப்படும்; நீங்கள் எழுதியது மதிப்பாய்வாளர்களுக்கு மட்டும் தனிப்பட்டதாக இருக்கும்.",
    myReportsLoading: "உங்கள் அறிக்கைகள் ஏற்றப்படுகின்றன…",
    myReportsEmpty: "இணைக்கப்பட்ட அறிக்கைகள் இல்லை. பெயரின்றி அனுப்பிய அறிக்கைகள் இங்கே காட்டப்படாது.",
    myReportsUnavailable: "உங்கள் அறிக்கைகளை இப்போது ஏற்ற முடியவில்லை. பின்னர் மீண்டும் முயற்சிக்கவும்.",
    myReportsSubmitted: "அனுப்பியது {date}",
    myReportsDeletes: "தனிப்பட்ட விவரங்கள் {date}க்குள் நீக்கப்படும்",
    status: {
      received: { label: "பெறப்பட்டது", hint: "மதிப்பாய்வாளருக்காகக் காத்திருக்கிறது." },
      in_review: { label: "மதிப்பாய்வில்", hint: "ஒரு மதிப்பாய்வாளர் பார்க்கிறார்." },
      included_in_alert: { label: "எச்சரிக்கையில் சேர்க்கப்பட்டது", hint: "பெயரறியாத பொது எச்சரிக்கையில் கணக்கிடப்பட்டது." },
      closed: { label: "மூடப்பட்டது", hint: "மதிப்பாய்வு செய்யப்பட்டது, தனியாக வெளியிடப்படவில்லை. ஏற்கனவே புகாரளிக்கப்பட்ட போக்குடன் பொருந்தலாம்." },
    },
    moderatorLinked: "இணைக்கப்பட்ட கணக்கு",
    moderatorAnonymous: "பெயரில்லா அறிக்கை",
  },
};
