/**
 * Catalog of games shown on the hub landing page.
 * Adding a game later:
 *  1. Append an entry here (id, href, copy, tags).
 *  2. Teach scripts/build.mjs how to assemble dist/<id>/.
 *  3. Redeploy Cloudflare Pages.
 */
export const GAMES = [
  {
    id: "czolgi",
    href: "/czolgi/",
    year: "2026",
    title: {
      en: "Czołgi AI 2026",
      pl: "Czołgi AI 2026",
    },
    blurb: {
      en: "Amiga Scorched Earth clone in modern web tech — 2–4 players, AI opponents, armory shop, and replays.",
      pl: "Klon Amiga Scorched Earth w nowoczesnych technologiach web — 2–4 graczy, przeciwnicy AI, sklep zbrojeniowy i powtórki.",
    },
    tags: {
      en: ["2–4 players", "AI", "Armory", "Replays"],
      pl: ["2–4 graczy", "AI", "Zbrojownia", "Powtórki"],
    },
  },
  {
    id: "kret",
    href: "/kret/",
    year: "1991",
    title: {
      en: "KRET (1991)",
      pl: "KRET (1991)",
    },
    blurb: {
      en: "Retro clone of the 1991 Polish DOS puzzle-arcade game — bilingual PL/EN, CRT styling, touch controls, and local high scores.",
      pl: "Retro klon polskiej gry zręcznościowo-logicznej z 1991 (DOS) — PL/EN, styl CRT, sterowanie dotykowe i lokalne rekordy.",
    },
    tags: {
      en: ["Puzzle-arcade", "CRT", "Touch", "High scores"],
      pl: ["Logiczna", "CRT", "Dotyk", "Rekordy"],
    },
  },
];
