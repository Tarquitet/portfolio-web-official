const supportedLanguages = ["es", "en"];
let currentLanguage = "es";
let translations = {};

function getStoredLanguage() {
  const storedLanguage = localStorage.getItem("lang");
  return supportedLanguages.includes(storedLanguage) ? storedLanguage : "es";
}

function getTranslation(key) {
  return key.split(".").reduce((value, part) => value && value[part], translations);
}

function applyTranslations() {
  document.documentElement.lang = currentLanguage;

  document.querySelectorAll("[data-i18n]").forEach((element) => {
    const value = getTranslation(element.dataset.i18n);
    if (typeof value === "string") element.textContent = value;
  });

  const languageButton = document.getElementById("language-toggle");
  languageButton.textContent = currentLanguage === "es" ? "EN" : "ES";
  languageButton.setAttribute("aria-label", getTranslation("language.switch"));
}

async function setLanguage(language) {
  if (!supportedLanguages.includes(language)) {
    throw new Error(`Unsupported language: ${language}`);
  }

  const response = await fetch(`locales/${language}.json`);
  if (!response.ok) {
    throw new Error(`Could not load ${language} translations (${response.status})`);
  }

  translations = await response.json();
  currentLanguage = language;
  localStorage.setItem("lang", language);
  applyTranslations();
  document.dispatchEvent(new CustomEvent("languagechange", { detail: { language } }));
}

export function getCurrentLanguage() {
  return currentLanguage;
}

export function getCurrentTranslations() {
  return translations;
}

export async function initI18n() {
  await setLanguage(getStoredLanguage());
  document.getElementById("language-toggle").addEventListener("click", () => {
    const nextLanguage = currentLanguage === "es" ? "en" : "es";
    setLanguage(nextLanguage).catch((error) => {
      console.error("Could not change language:", error);
    });
  });
}
