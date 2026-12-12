import { Inter, Manrope, Noto_Sans_Sinhala, Noto_Sans_Tamil, Public_Sans } from "next/font/google";

// next/font self-hosts these files at build time, so browsers never contact
// Google and the nonce Content Security Policy (font-src 'self') stays intact.

export const manrope = Manrope({ subsets: ["latin"], variable: "--font-manrope", display: "swap" });
export const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
export const publicSans = Public_Sans({ subsets: ["latin"], variable: "--font-public-sans", display: "swap" });

// Manrope, Inter and Public Sans have no Sinhala or Tamil glyphs. These fallbacks
// sit next in every font stack; their files are not preloaded and download only
// when a page actually renders Sinhala or Tamil characters (unicode-range).
export const notoSansSinhala = Noto_Sans_Sinhala({
  subsets: ["sinhala"],
  variable: "--font-noto-sinhala",
  display: "swap",
  preload: false,
});
export const notoSansTamil = Noto_Sans_Tamil({
  subsets: ["tamil"],
  variable: "--font-noto-tamil",
  display: "swap",
  preload: false,
});

export const fontVariables = [manrope, inter, publicSans, notoSansSinhala, notoSansTamil]
  .map((font) => font.variable)
  .join(" ");
