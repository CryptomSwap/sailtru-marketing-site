import { Heebo, Newsreader, Plus_Jakarta_Sans } from "next/font/google";
import localFont from "next/font/local";

/** Editorial display serif for EN headlines — crisp, warm, and literary (not soft/quirky). */
export const newsreader = Newsreader({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-serif",
  display: "swap"
});

/** Primary English sans for UI, body copy, navigation, and cards. */
export const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans-en",
  display: "swap"
});

/** Primary Hebrew sans for UI, body copy, and bold display headings. */
export const heebo = Heebo({
  subsets: ["hebrew", "latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-sans-he",
  display: "swap"
});

/** Crisp monospace for audit IDs (F01), URLs, timing readouts, and technical metrics. */
export const plexMono = localFont({
  src: [
    { path: "../../public/fonts/ibm-plex-mono-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "../../public/fonts/ibm-plex-mono-latin-500-normal.woff2", weight: "500", style: "normal" }
  ],
  variable: "--font-mono-face",
  display: "swap"
});

