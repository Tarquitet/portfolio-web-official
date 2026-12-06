import { Renderer } from "../../common/js/modules/renderer.js";
import { UI } from "../../common/js/modules/ui.js";
import {
  getCurrentLanguage,
  getCurrentTranslations,
  initI18n,
} from "./i18n.js";
import {
  applyProjectFilters,
  createRendererProjects,
  initProjectFilters,
  loadProjectCatalog,
} from "./projects.js";

const sectionTranslationKeys = {
  "profile-section": "profile",
  "dev-section": "development",
  "video-section": "video",
  "ux-section": "design",
  "https://art.tarquitet.com": "commissions",
  contact: "contact",
};

let renderer;
let sourceCvData;
let originalSections;

function applySectionLanguage(translations) {
  const sections = originalSections
    .filter((section) => section.id !== "archive-section")
    .map((section) => {
      const localized = translations.sections?.[sectionTranslationKeys[section.id]];
      if (!localized) return { ...section };
      return {
        ...section,
        title: localized.title || section.title,
        subtitle: localized.subtitle || section.subtitle,
        menuTitle: localized.menu || section.menuTitle,
      };
    });

  window.cvData = { ...sourceCvData, sections };
  if (!renderer) return;

  const nav = document.querySelector(".nav-minimal");
  const sectionsByHref = new Map(
    sections.map((section) => [section.id.startsWith("http") ? section.id : `#${section.id}`, section]),
  );
  nav?.querySelectorAll("a").forEach((link) => {
    const section = sectionsByHref.get(link.getAttribute("href"));
    if (section) link.textContent = section.menuTitle || section.title;
  });
  const servicesTrigger = document.querySelector(".nav-trigger");
  if (servicesTrigger) servicesTrigger.textContent = translations.nav.services;
  sections.forEach((section) => {
    const container = document.getElementById(section.id);
    if (!container) return;
    const title = container.querySelector(".h-card h2");
    const subtitle = container.querySelector(".h-card p");
    if (title) title.innerHTML = section.title;
    if (subtitle) subtitle.textContent = section.subtitle || "";
  });
}

function applyFooterLanguage(translations) {
  const labels = [
    translations.footer.email,
    translations.footer.artNetworks,
    translations.footer.professionalNetworks,
  ];
  document.querySelectorAll(".footer-container .c-label").forEach((label, index) => {
    if (labels[index]) label.textContent = labels[index];
  });
}

async function renderProjectSections() {
  await Promise.all([renderer.renderDev(), renderer.renderVideo()]);
  renderer.renderDesign();
  renderer.renderGallery();
  if (window.Utils) window.Utils.initIcons();
  applyProjectFilters();
}

async function initializePortfolio() {
  const errorMessage = document.getElementById("projects-error");
  try {
    await initI18n();
    sourceCvData = window.cvData;
    originalSections = sourceCvData.sections;
    const catalog = await loadProjectCatalog();
    const language = getCurrentLanguage();

    applySectionLanguage(getCurrentTranslations());
    renderer = new Renderer(createRendererProjects(catalog, language), window.galleryData || []);
    renderer.includeUniversityProjects = true;
    renderer.maxProjectsPerSection = Infinity;

    renderer.renderStructure();
    renderer.renderMenu();
    const servicesTrigger = document.querySelector(".nav-trigger");
    if (servicesTrigger) servicesTrigger.textContent = getCurrentTranslations().nav.services;
    renderer.renderProfile();
    renderer.renderFooter();
    applyFooterLanguage(getCurrentTranslations());

    const ui = new UI();
    ui.initAll();
    document.getElementById("footer-year").textContent = new Date().getFullYear();
    await renderProjectSections();
    initProjectFilters(catalog);

    document.addEventListener("languagechange", () => {
      const translations = getCurrentTranslations();
      applySectionLanguage(translations);
      applyFooterLanguage(translations);
    });

    let resizeTimer;
    let windowWidth = window.innerWidth;
    window.addEventListener("resize", () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        if (window.innerWidth === windowWidth) return;
        windowWidth = window.innerWidth;
        renderProjectSections().catch((error) => {
          console.error("Could not refresh project layout:", error);
        });
      }, 200);
    });
  } catch (error) {
    console.error("Could not initialize the portfolio:", error);
    if (errorMessage) errorMessage.hidden = false;
    document.body.classList.remove("loading");
    const preloader = document.getElementById("preloader");
    if (preloader) preloader.style.display = "none";
  }
}

initializePortfolio();
