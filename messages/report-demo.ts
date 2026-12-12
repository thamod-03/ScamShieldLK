import type { Locale } from "../lib/i18n/catalog";

/** Demo (mock) version of the ScamRadar report form. Sinhala and Tamil are draft. */
export type ReportDemoCopy = {
  badge: string;
  notice: string;
  tryDemo: string;
  successNote: string;
  accountLink: string;
  accountLinkHint: string;
  accountLinkPreview: string;
};

export const reportDemoCopy: Record<Locale, ReportDemoCopy> = {
  en: {
    badge: "Demo form",
    notice: "This is a practice version of the report form. Nothing you enter is sent, uploaded or saved. It stays in this browser tab and is cleared when you leave the page.",
    tryDemo: "Try the demo form",
    successNote: "Demo only: this report was not sent to ScamShield LK moderators and nothing was saved.",
    accountLink: "Link this report to my account as @{username}",
    accountLinkHint: "Moderators would see your username instead of your email address. Your username is never shown publicly.",
    accountLinkPreview: "Preview of a planned option. The live form does not link reports to accounts yet.",
  },
  si: {
    badge: "ආදර්ශන පෝරමය",
    notice: "මෙය වාර්තා පෝරමයේ පුහුණු අනුවාදයකි. ඔබ ඇතුළත් කරන කිසිවක් යවනු, උඩුගත කරනු හෝ සුරකිනු නොලැබේ. එය මෙම බ්‍රවුසර ටැබයේ පමණක් රැඳී, ඔබ පිටුවෙන් ඉවත් වූ විට මැකේ.",
    tryDemo: "ආදර්ශන පෝරමය උත්සාහ කරන්න",
    successNote: "ආදර්ශනයක් පමණි: මෙම වාර්තාව ScamShield LK සමාලෝචකයින් වෙත යවා නැත, කිසිවක් සුරැකී නැත.",
    accountLink: "මෙම වාර්තාව @{username} ලෙස මගේ ගිණුමට සම්බන්ධ කරන්න",
    accountLinkHint: "සමාලෝචකයින්ට ඔබගේ ඊමේල් ලිපිනය වෙනුවට ඔබගේ පරිශීලක නාමය පෙනේ. ඔබගේ පරිශීලක නාමය කිසිවිටෙක පොදුවේ නොපෙන්වයි.",
    accountLinkPreview: "සැලසුම් කළ විකල්පයක පෙරදසුනකි. සජීවී පෝරමය තවම වාර්තා ගිණුම්වලට සම්බන්ධ නොකරයි.",
  },
  ta: {
    badge: "மாதிரிப் படிவம்",
    notice: "இது அறிக்கைப் படிவத்தின் பயிற்சிப் பதிப்பு. நீங்கள் உள்ளிடும் எதுவும் அனுப்பப்படாது, பதிவேற்றப்படாது, சேமிக்கப்படாது. இது இந்த உலாவித் தாவலில் மட்டுமே இருக்கும்; பக்கத்தை விட்டு வெளியேறும்போது அழிக்கப்படும்.",
    tryDemo: "மாதிரிப் படிவத்தை முயற்சிக்கவும்",
    successNote: "மாதிரி மட்டும்: இந்த அறிக்கை ScamShield LK மதிப்பாய்வாளர்களுக்கு அனுப்பப்படவில்லை, எதுவும் சேமிக்கப்படவில்லை.",
    accountLink: "இந்த அறிக்கையை @{username} ஆக என் கணக்குடன் இணைக்கவும்",
    accountLinkHint: "மதிப்பாய்வாளர்கள் உங்கள் மின்னஞ்சல் முகவரிக்குப் பதிலாக உங்கள் பயனர்பெயரைப் பார்ப்பார்கள். உங்கள் பயனர்பெயர் பொதுவில் ஒருபோதும் காட்டப்படாது.",
    accountLinkPreview: "திட்டமிடப்பட்ட விருப்பத்தின் முன்னோட்டம். நேரடிப் படிவம் இன்னும் அறிக்கைகளைக் கணக்குகளுடன் இணைக்கவில்லை.",
  },
};
