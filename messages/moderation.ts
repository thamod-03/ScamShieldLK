import type { Locale } from "../lib/i18n/catalog";

/** Moderator queue (UI-13). Internal tool; Sinhala and Tamil are draft. */
export type ModerationScreenCopy = {
  reviewer: string;
  reviewerNote: string;
  sectionsLabel: string;
  tabQueue: string;
  tabAlerts: string;
  tabAnalytics: string;
  tabAudit: string;
  statusFilter: string;
  statusAll: string;
  search: string;
  showing: string;
  colId: string;
  colCategory: string;
  colDistrict: string;
  colDate: string;
  colStatus: string;
  openReport: string;
  noMatch: string;
  selectPrompt: string;
  submitted: string;
  evidenceTitle: string;
  evidenceBadge: string;
  maskTitle: string;
  maskEmail: string;
  maskPhone: string;
  maskNumber: string;
  maskUrl: string;
  maskNote: string;
  noDescription: string;
  removed: { email: string; url: string; phone: string; number: string };
  decisionTitle: string;
  requestEdits: string;
  groupAdd: string;
  groupRemove: string;
  summaryTitle: string;
  anonNotice: string;
  groupTitle: string;
  groupEmpty: string;
  groupMin: string;
  timelineTitle: string;
  timelineEmpty: string;
  actorYou: string;
  actor: string;
  openCandidate: string;
};

export const moderationScreenCopy: Record<Locale, ModerationScreenCopy> = {
  en: {
    reviewer: "Signed in as {email}",
    reviewerNote: "Only you can see your email here. Other moderators see a short reviewer ID.",
    sectionsLabel: "Moderation sections",
    tabQueue: "Review queue",
    tabAlerts: "Published alerts",
    tabAnalytics: "Analytics",
    tabAudit: "Audit log",
    statusFilter: "Status",
    statusAll: "All",
    search: "Search by report ID, category, district or date",
    showing: "Showing {shown} of {total}",
    colId: "Report ID",
    colCategory: "Category",
    colDistrict: "District",
    colDate: "Encountered",
    colStatus: "Status",
    openReport: "Open report {id}",
    noMatch: "No reports match these filters.",
    selectPrompt: "Select a report from the queue to review it.",
    submitted: "Submitted {time}",
    evidenceTitle: "Private submitted evidence (restricted — never published)",
    evidenceBadge: "Internal eyes only",
    maskTitle: "Mask detected details in this view",
    maskEmail: "Emails ({count})",
    maskPhone: "Phone numbers ({count})",
    maskNumber: "Long numbers ({count})",
    maskUrl: "Links ({count})",
    maskNote: "Detection is pattern-based and can miss names, addresses and other details. Masking only changes this view; nothing is saved.",
    noDescription: "No description was submitted.",
    removed: { email: "[email]", url: "[link]", phone: "[phone]", number: "[number]" },
    decisionTitle: "Review decision",
    requestEdits: "Request edits (needs redaction)",
    groupAdd: "Add to publication group",
    groupRemove: "Remove from publication group",
    summaryTitle: "Proposed public summary (anonymized preview)",
    anonNotice: "Public alerts are aggregate and anonymized. No personal data, phone numbers, links or account details are ever published.",
    groupTitle: "Publication group",
    groupEmpty: "No reports selected yet. Add at least 3 related reports from the queue.",
    groupMin: "Select at least 3 related reports to publish.",
    timelineTitle: "Audit history",
    timelineEmpty: "No decisions recorded for this report yet.",
    actorYou: "you",
    actor: "reviewer {id}",
    openCandidate: "Open possible duplicate {id}",
  },
  si: {
    reviewer: "{email} ලෙස පුරනය වී ඇත",
    reviewerNote: "මෙහි ඔබේ ඊමේල් ලිපිනය දකින්නේ ඔබට පමණි. අනෙකුත් සමාලෝචකයින්ට කෙටි සමාලෝචක හැඳුනුම්පතක් පෙනේ.",
    sectionsLabel: "සමාලෝචන කොටස්",
    tabQueue: "සමාලෝචන පෝලිම",
    tabAlerts: "ප්‍රකාශිත අනතුරු ඇඟවීම්",
    tabAnalytics: "විශ්ලේෂණ",
    tabAudit: "විගණන සටහන",
    statusFilter: "තත්ත්වය",
    statusAll: "සියල්ල",
    search: "වාර්තා හැඳුනුම්පත, කාණ්ඩය, දිස්ත්‍රික්කය හෝ දිනය අනුව සොයන්න",
    showing: "{total}න් {shown}ක් පෙන්වයි",
    colId: "වාර්තා හැඳුනුම්පත",
    colCategory: "කාණ්ඩය",
    colDistrict: "දිස්ත්‍රික්කය",
    colDate: "මුහුණ දුන් දිනය",
    colStatus: "තත්ත්වය",
    openReport: "{id} වාර්තාව විවෘත කරන්න",
    noMatch: "මෙම පෙරහන්වලට ගැළපෙන වාර්තා නැත.",
    selectPrompt: "සමාලෝචනය කිරීමට පෝලිමෙන් වාර්තාවක් තෝරන්න.",
    submitted: "ඉදිරිපත් කළේ {time}",
    evidenceTitle: "පුද්ගලික ඉදිරිපත් කළ සාක්ෂි (සීමිතයි — කිසිවිටෙක ප්‍රකාශයට පත් නොකෙරේ)",
    evidenceBadge: "අභ්‍යන්තර භාවිතයට පමණි",
    maskTitle: "මෙම දසුනේ හඳුනාගත් විස්තර වසන්න",
    maskEmail: "ඊමේල් ({count})",
    maskPhone: "දුරකථන අංක ({count})",
    maskNumber: "දිගු අංක ({count})",
    maskUrl: "සබැඳි ({count})",
    maskNote: "හඳුනාගැනීම රටා මත පදනම් වන අතර නම්, ලිපින සහ වෙනත් විස්තර මඟ හැරිය හැකිය. වැසීම මෙම දසුන පමණක් වෙනස් කරයි; කිසිවක් සුරැකෙන්නේ නැත.",
    noDescription: "විස්තරයක් ඉදිරිපත් කර නැත.",
    removed: { email: "[ඊමේල්]", url: "[සබැඳිය]", phone: "[දුරකථනය]", number: "[අංකය]" },
    decisionTitle: "සමාලෝචන තීරණය",
    requestEdits: "සංස්කරණ ඉල්ලන්න (වැසීම අවශ්‍යයි)",
    groupAdd: "ප්‍රකාශන කණ්ඩායමට එක් කරන්න",
    groupRemove: "ප්‍රකාශන කණ්ඩායමෙන් ඉවත් කරන්න",
    summaryTitle: "යෝජිත පොදු සාරාංශය (නිර්නාමික පෙරදසුන)",
    anonNotice: "පොදු අනතුරු ඇඟවීම් එකතු කළ සහ නිර්නාමික ඒවා වේ. පුද්ගලික දත්ත, දුරකථන අංක, සබැඳි හෝ ගිණුම් විස්තර කිසිවිටෙක ප්‍රකාශයට පත් නොකෙරේ.",
    groupTitle: "ප්‍රකාශන කණ්ඩායම",
    groupEmpty: "තවම වාර්තා තෝරා නැත. පෝලිමෙන් සම්බන්ධ වාර්තා අවම වශයෙන් 3ක් එක් කරන්න.",
    groupMin: "ප්‍රකාශයට පත් කිරීමට සම්බන්ධ වාර්තා අවම වශයෙන් 3ක් තෝරන්න.",
    timelineTitle: "විගණන ඉතිහාසය",
    timelineEmpty: "මෙම වාර්තාව සඳහා තවම තීරණ සටහන් කර නැත.",
    actorYou: "ඔබ",
    actor: "සමාලෝචක {id}",
    openCandidate: "සමාන විය හැකි {id} විවෘත කරන්න",
  },
  ta: {
    reviewer: "{email} ஆக உள்நுழைந்துள்ளீர்கள்",
    reviewerNote: "இங்கே உங்கள் மின்னஞ்சலை நீங்கள் மட்டுமே பார்க்க முடியும். மற்ற மதிப்பாய்வாளர்கள் குறுகிய மதிப்பாய்வாளர் அடையாளத்தைப் பார்ப்பார்கள்.",
    sectionsLabel: "மதிப்பாய்வுப் பிரிவுகள்",
    tabQueue: "மதிப்பாய்வு வரிசை",
    tabAlerts: "வெளியிடப்பட்ட எச்சரிக்கைகள்",
    tabAnalytics: "பகுப்பாய்வு",
    tabAudit: "தணிக்கைப் பதிவு",
    statusFilter: "நிலை",
    statusAll: "அனைத்தும்",
    search: "அறிக்கை அடையாளம், வகை, மாவட்டம் அல்லது தேதி மூலம் தேடுங்கள்",
    showing: "{total}-இல் {shown} காட்டப்படுகிறது",
    colId: "அறிக்கை அடையாளம்",
    colCategory: "வகை",
    colDistrict: "மாவட்டம்",
    colDate: "எதிர்கொண்ட தேதி",
    colStatus: "நிலை",
    openReport: "{id} அறிக்கையைத் திற",
    noMatch: "இந்த வடிகட்டிகளுக்குப் பொருந்தும் அறிக்கைகள் இல்லை.",
    selectPrompt: "மதிப்பாய்வு செய்ய வரிசையிலிருந்து ஓர் அறிக்கையைத் தேர்ந்தெடுக்கவும்.",
    submitted: "சமர்ப்பிக்கப்பட்டது {time}",
    evidenceTitle: "தனிப்பட்ட சமர்ப்பிக்கப்பட்ட சான்று (கட்டுப்படுத்தப்பட்டது — ஒருபோதும் வெளியிடப்படாது)",
    evidenceBadge: "உள் பயன்பாட்டுக்கு மட்டும்",
    maskTitle: "இந்தக் காட்சியில் கண்டறிந்த விவரங்களை மறைக்கவும்",
    maskEmail: "மின்னஞ்சல்கள் ({count})",
    maskPhone: "தொலைபேசி எண்கள் ({count})",
    maskNumber: "நீண்ட எண்கள் ({count})",
    maskUrl: "இணைப்புகள் ({count})",
    maskNote: "கண்டறிதல் வடிவங்களை அடிப்படையாகக் கொண்டது; பெயர்கள், முகவரிகள் மற்றும் பிற விவரங்களைத் தவறவிடலாம். மறைத்தல் இந்தக் காட்சியை மட்டுமே மாற்றும்; எதுவும் சேமிக்கப்படாது.",
    noDescription: "விளக்கம் எதுவும் சமர்ப்பிக்கப்படவில்லை.",
    removed: { email: "[மின்னஞ்சல்]", url: "[இணைப்பு]", phone: "[தொலைபேசி]", number: "[எண்]" },
    decisionTitle: "மதிப்பாய்வு முடிவு",
    requestEdits: "திருத்தங்களைக் கோரு (மறைப்பு தேவை)",
    groupAdd: "வெளியீட்டுக் குழுவில் சேர்",
    groupRemove: "வெளியீட்டுக் குழுவிலிருந்து நீக்கு",
    summaryTitle: "முன்மொழியப்பட்ட பொதுச் சுருக்கம் (அநாமதேய முன்னோட்டம்)",
    anonNotice: "பொது எச்சரிக்கைகள் தொகுக்கப்பட்டவை, அநாமதேயமானவை. தனிப்பட்ட தரவு, தொலைபேசி எண்கள், இணைப்புகள் அல்லது கணக்கு விவரங்கள் ஒருபோதும் வெளியிடப்படாது.",
    groupTitle: "வெளியீட்டுக் குழு",
    groupEmpty: "இன்னும் அறிக்கைகள் தேர்ந்தெடுக்கப்படவில்லை. வரிசையிலிருந்து தொடர்புடைய குறைந்தது 3 அறிக்கைகளைச் சேர்க்கவும்.",
    groupMin: "வெளியிட தொடர்புடைய குறைந்தது 3 அறிக்கைகளைத் தேர்ந்தெடுக்கவும்.",
    timelineTitle: "தணிக்கை வரலாறு",
    timelineEmpty: "இந்த அறிக்கைக்கு இன்னும் முடிவுகள் பதிவு செய்யப்படவில்லை.",
    actorYou: "நீங்கள்",
    actor: "மதிப்பாய்வாளர் {id}",
    openCandidate: "சாத்தியமான நகல் {id}-ஐத் திற",
  },
};
