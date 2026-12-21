import { GAMES } from "./games.js";

const STRINGS = {
  en: {
    homeLink: "← poblocki.family",
    insertCoin: "INSERT COIN",
    brandLine1: "POBŁOCKI",
    brandLine2: "FAMILY GAMES",
    tagline: "A small arcade of family remakes — pick a cabinet and play.",
    gamesHeading: "Choose a game",
    play: "Play",
    footer: "Built for the Pobłocki family · Hosted on Cloudflare Pages",
    htmlLang: "en",
  },
  pl: {
    homeLink: "← poblocki.family",
    insertCoin: "WRZUĆ MONETĘ",
    brandLine1: "POBŁOCKI",
    brandLine2: "FAMILY GAMES",
    tagline: "Mała arkada rodzinnych remake’ów — wybierz szafkę i graj.",
    gamesHeading: "Wybierz grę",
    play: "Graj",
    footer: "Dla rodziny Pobłockich · Hostowane na Cloudflare Pages",
    htmlLang: "pl",
  },
};

const STORAGE_KEY = "pfg-lang";

function detectLang() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved === "en" || saved === "pl") return saved;

  const nav = (navigator.languages?.[0] || navigator.language || "en").toLowerCase();
  return nav.startsWith("pl") ? "pl" : "en";
}

function applyStaticCopy(lang) {
  const copy = STRINGS[lang];
  document.documentElement.lang = copy.htmlLang;

  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n");
    if (key && copy[key] != null) el.textContent = copy[key];
  });

  document.querySelectorAll(".lang-btn").forEach((btn) => {
    const isActive = btn.getAttribute("data-lang") === lang;
    btn.setAttribute("aria-pressed", String(isActive));
  });
}

function renderGames(lang) {
  const grid = document.getElementById("games-grid");
  if (!grid) return;

  grid.replaceChildren(
    ...GAMES.map((game) => {
      const card = document.createElement("a");
      card.className = "game-card";
      card.href = game.href;
      card.setAttribute("aria-label", `${game.title[lang]} — ${STRINGS[lang].play}`);

      const eyebrow = document.createElement("p");
      eyebrow.className = "game-card__eyebrow";
      eyebrow.textContent = game.year;

      const title = document.createElement("h3");
      title.className = "game-card__title";
      title.textContent = game.title[lang];

      const blurb = document.createElement("p");
      blurb.className = "game-card__blurb";
      blurb.textContent = game.blurb[lang];

      const meta = document.createElement("ul");
      meta.className = "game-card__meta";
      for (const tag of game.tags[lang]) {
        const li = document.createElement("li");
        li.textContent = tag;
        meta.appendChild(li);
      }

      const cta = document.createElement("span");
      cta.className = "game-card__cta";
      cta.textContent = STRINGS[lang].play;

      card.append(eyebrow, title, blurb, meta, cta);
      return card;
    }),
  );
}

function setLang(lang) {
  localStorage.setItem(STORAGE_KEY, lang);
  applyStaticCopy(lang);
  renderGames(lang);
}

function initLangToggle() {
  document.querySelectorAll(".lang-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const lang = btn.getAttribute("data-lang");
      if (lang === "en" || lang === "pl") setLang(lang);
    });
  });
}

const lang = detectLang();
applyStaticCopy(lang);
renderGames(lang);
initLangToggle();
