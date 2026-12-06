import { UI } from "../../common/js/modules/ui.js";

const catalogUrl = "../ver3/data/projects.json";
const localeUrl = (language) => `../ver3/locales/${language}.json`;
const supportedLanguages = ["es", "en"];
const filters = [
  { id: "all", labels: { es: "TODO", en: "ALL" } },
  { id: "games", labels: { es: "VIDEOJUEGOS", en: "GAMES" } },
  { id: "figma", labels: { es: "FIGMA", en: "FIGMA" } },
  { id: "web", labels: { es: "WEB", en: "WEB" } },
  { id: "python", labels: { es: "PYTHON", en: "PYTHON" } },
  { id: "video", labels: { es: "VIDEO", en: "VIDEO" } },
  { id: "photoshop", labels: { es: "PHOTOSHOP", en: "PHOTOSHOP" } },
];

let language = "es";
let translations = {};
let catalog = [];
let allProjects = [];
let activeFilter = "all";

function normalizeText(value) {
  return String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

function localized(value) {
  if (typeof value === "string") return value;
  return value?.[language] || value?.es || "";
}

async function loadTranslations(nextLanguage) {
  if (!supportedLanguages.includes(nextLanguage)) {
    throw new Error(`Unsupported language: ${nextLanguage}`);
  }
  const response = await fetch(localeUrl(nextLanguage));
  if (!response.ok) {
    throw new Error(`Could not load ${nextLanguage} translations (${response.status})`);
  }
  translations = await response.json();
  language = nextLanguage;
  localStorage.setItem("lang", language);
  document.documentElement.lang = language;
  document.querySelectorAll("[data-i18n]").forEach((element) => {
    const value = element.dataset.i18n.split(".").reduce((current, part) => current?.[part], translations);
    if (typeof value === "string") element.textContent = value;
  });
  document.getElementById("language-toggle").textContent = language === "es" ? "EN" : "ES";
  document.getElementById("language-toggle").setAttribute("aria-label", translations.language.switch);
  updateLanguageCopy();
  document.dispatchEvent(new CustomEvent("portfolio-language-change"));
}

function updateLanguageCopy() {
  const copy =
    language === "es"
      ? {
          greeting: "Hey! Soy",
          degree: "Ingeniero de Multimedia",
          now: "AHORA /",
          aboutKicker: "IDENTIDAD",
          aboutTitle: "Una mente,<br /><em>varios lenguajes.</em>",
          aboutNote:
            "Diseño y desarrollo experiencias digitales donde la claridad visual se encuentra con la lógica técnica.",
          workKicker: "ARCHIVO VIVO",
          workTitle: "Proyectos <em>en movimiento.</em>",
          filter: "FILTRAR /",
          workCount: "TRABAJOS",
          contactTitle: "¿Tienes una idea?<br /><em>Hagámosla real.</em>",
        }
      : {
          greeting: "Hey! I'm",
          degree: "Multimedia Engineer",
          now: "NOW /",
          aboutKicker: "IDENTITY",
          aboutTitle: "One mind,<br /><em>many languages.</em>",
          aboutNote:
            "I design and build digital experiences where visual clarity meets technical logic.",
          workKicker: "LIVE ARCHIVE",
          workTitle: "Projects <em>in motion.</em>",
          filter: "FILTER /",
          workCount: "PROJECTS",
          contactTitle: "Have an idea?<br /><em>Let's make it real.</em>",
        };

  document.querySelector(".greeting-line").textContent = copy.greeting;
  document.getElementById("hero-degree").textContent = copy.degree;
  document.getElementById("typewriter-label").textContent = copy.now;
  document.getElementById("about-kicker").textContent = copy.aboutKicker;
  document.getElementById("about-title").innerHTML = copy.aboutTitle;
  document.getElementById("about-note").textContent = copy.aboutNote;
  document.getElementById("work-kicker").textContent = copy.workKicker;
  document.getElementById("work-title").innerHTML = copy.workTitle;
  document.getElementById("filter-label").textContent = copy.filter;
  document.querySelector(".project-total small").textContent = copy.workCount;
  document.querySelector(".contact h2").innerHTML = copy.contactTitle;
}

async function loadProjectCatalog() {
  const response = await fetch(catalogUrl);
  if (!response.ok) {
    throw new Error(`Could not load project catalog (${response.status})`);
  }
  const data = await response.json();
  if (!Array.isArray(data.projects)) {
    throw new Error("Project catalog must contain a projects array");
  }
  return data.projects;
}

function projectText(project) {
  return normalizeText(
    [
      project.title?.es,
      project.title?.en,
      project.description?.es,
      project.description?.en,
      ...(project.tools || []),
    ].join(" "),
  );
}

function matchesFilter(project, filterId) {
  if (filterId === "all") return true;
  const tools = normalizeText((project.tools || []).join(" "));
  const content = `${projectText(project)} ${tools}`;
  if (filterId === "figma") return tools.includes("figma");
  if (filterId === "web") {
    return /\b(web|html|css|javascript|frontend|wordpress|website)\b/.test(content);
  }
  if (filterId === "python") return /\bpython\b/.test(tools);
  if (filterId === "video") {
    return project.type === "video" || /\b(video|youtube|davinci|premiere|after effects)\b/.test(content);
  }
  if (filterId === "photoshop") return tools.includes("photoshop");
  if (filterId === "games") {
    return /\b(videojuego|video game|game|gaming|minecraft|unity|unreal|gameplay)\b/.test(content);
  }
  return false;
}

function renderFilters() {
  const container = document.getElementById("project-filters");
  const fragment = document.createDocumentFragment();
  filters.forEach((filter) => {
    const button = document.createElement("button");
    button.className = "filter-button";
    button.type = "button";
    button.dataset.filter = filter.id;
    button.textContent = filter.labels[language];
    button.setAttribute("aria-pressed", String(filter.id === activeFilter));
    button.addEventListener("click", () => {
      activeFilter = filter.id;
      applyFilter();
    });
    fragment.append(button);
  });
  container.replaceChildren(fragment);
}

function imageUrl(image) {
  if (!image) return "";
  try {
    return new URL(image, document.baseURI).href;
  } catch {
    return "";
  }
}

function makeProjectCard(project, index) {
  const card = document.createElement("article");
  card.className = "project-card";
  card.dataset.type = project.type || "development";
  card.dataset.category = project.category || "personal";
  card.dataset.tools = normalizeText((project.tools || []).join("|"));
  card.style.animationDelay = `${Math.min((index % 12) * 28, 336)}ms`;

  const media = document.createElement("div");
  media.className = "project-media";
  const placeholder = document.createElement("span");
  placeholder.className = "media-placeholder";
  placeholder.setAttribute("aria-hidden", "true");
  placeholder.textContent = project.type === "video" ? "▶" : "T.";
  media.append(placeholder);

  const src = imageUrl(project.image);
  if (src) {
    const image = document.createElement("img");
    image.className = "project-image";
    image.src = src;
    image.alt = localized(project.title);
    image.loading = "lazy";
    image.decoding = "async";
    image.addEventListener(
      "error",
      () => {
        media.classList.add("is-placeholder");
        image.remove();
      },
      { once: true },
    );
    media.append(image);
  } else {
    media.classList.add("is-placeholder");
  }

  const indexLabel = document.createElement("span");
  indexLabel.className = "media-index";
  indexLabel.textContent = project.id?.startsWith("github-")
    ? "GH / REPOSITORY"
    : `WORK / ${String(index + 1).padStart(2, "0")}`;
  const typeLabel = document.createElement("span");
  typeLabel.className = "media-type";
  typeLabel.textContent = translations.projectTypes?.[project.type] || project.type || "Development";
  media.append(indexLabel, typeLabel);

  const info = document.createElement("div");
  info.className = "project-info";
  const meta = document.createElement("div");
  meta.className = "project-meta";
  const category = document.createElement("span");
  category.className = "project-category";
  category.textContent = translations.categories?.[project.category] || project.category || "Personal";
  const projectType = document.createElement("span");
  projectType.textContent = project.date || "";
  meta.append(category, projectType);

  const title = document.createElement("h3");
  title.className = "project-title";
  title.textContent = localized(project.title);

  const description = document.createElement("p");
  description.className = "project-description";
  description.textContent = localized(project.description);

  const tools = document.createElement("div");
  tools.className = "project-tools";
  (project.tools || []).slice(0, 5).forEach((tool) => {
    const tag = document.createElement("span");
    tag.className = "project-tool";
    tag.textContent = tool;
    tools.append(tag);
  });

  info.append(meta, title, description, tools);
  if (project.link) {
    const action = document.createElement("a");
    action.className = "project-action";
    action.href = project.link;
    action.target = "_blank";
    action.rel = "noopener noreferrer";
    const label = project.type === "video" ? translations.projects.viewVideo : translations.projects.view;
    action.append(document.createTextNode(label.toUpperCase()));
    const arrow = document.createElement("span");
    arrow.textContent = "↗";
    action.append(arrow);
    info.append(action);
  }

  card.append(media, info);
  return card;
}

function renderProjects() {
  const grid = document.getElementById("project-grid");
  const fragment = document.createDocumentFragment();
  allProjects.forEach((project, index) => {
    fragment.append(makeProjectCard(project, index));
  });
  grid.replaceChildren(fragment);
  applyFilter();
}

function applyFilter() {
  const cards = [...document.querySelectorAll(".project-card")];
  let visible = 0;
  cards.forEach((card, index) => {
    const project = allProjects[index];
    const show = matchesFilter(project, activeFilter);
    card.hidden = !show;
    if (show) visible += 1;
  });
  document.getElementById("project-count").textContent = String(visible);
  document.querySelectorAll(".filter-button").forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.filter === activeFilter));
  });
  const message = document.getElementById("project-message");
  message.hidden = visible > 0;
  if (visible === 0) message.textContent = translations.projects.empty;
}

function repositorySlug(link) {
  const match = link?.match(/^https?:\/\/(?:www\.)?github\.com\/([^/]+\/[^/?#]+)/i);
  return match ? match[1].replace(/\.git$/i, "").toLowerCase() : "";
}

async function getReadmeImage(repo) {
  const branch = repo.default_branch || "main";
  const base = `https://raw.githubusercontent.com/${repo.full_name}/${branch}/`;
  try {
    const response = await fetch(`${base}README.md`);
    if (!response.ok) return "";
    const readme = await response.text();
    const expression = /!\[[^\]]*]\(([^)]+)\)|<img\b[^>]*src=["']([^"']+)["']/i;
    const match = readme.match(expression);
    const image = (match?.[1] || match?.[2] || "").trim();
    if (!image || /shields\.io|badge|\.svg(?:$|\?)/i.test(image)) return "";
    return /^https?:\/\//i.test(image) ? image : new URL(image.replace(/^\//, ""), base).href;
  } catch {
    return "";
  }
}

async function loadGithubProjects() {
  const response = await fetch(
    "https://api.github.com/users/tarquitet/repos?type=owner&sort=updated&per_page=100",
    { headers: { Accept: "application/vnd.github+json" } },
  );
  if (!response.ok) throw new Error(`GitHub API returned ${response.status}`);
  const repos = await response.json();
  if (!Array.isArray(repos)) throw new Error("GitHub API response was not a repository list");

  const existing = new Set(catalog.map((project) => repositorySlug(project.link)).filter(Boolean));
  const owned = repos.filter((repo) => !repo.fork && !existing.has(repo.full_name.toLowerCase()));
  return Promise.all(
    owned.map(async (repo) => ({
      id: `github-${repo.id}`,
      title: { es: repo.name.replace(/-/g, " "), en: repo.name.replace(/-/g, " ") },
      description: {
        es: repo.description || "Repositorio público en GitHub.",
        en: repo.description || "Public repository on GitHub.",
      },
      type: "development",
      category: "personal",
      tools: ["GitHub", repo.language || "Code"],
      link: repo.html_url,
      image: await getReadmeImage(repo),
      date: repo.updated_at?.slice(0, 10) || "",
    })),
  ).then((projects) => ({ projects, repoCount: repos.length, forkCount: repos.filter((repo) => repo.fork).length }));
}

function renderSocialLinks() {
  const container = document.getElementById("social-links");
  const iconPath = window.cvData?.config?.iconsPath || "../assets/icons/";
  const links = (window.cvData?.contact || []).filter(
    (contact) => contact.icon !== "mail" && contact.link && contact.link !== "-",
  );
  const fragment = document.createDocumentFragment();
  links.forEach((contact) => {
    const link = document.createElement("a");
    link.className = "social-link";
    link.href = contact.link;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    const icon = document.createElement("img");
    icon.src = new URL(`${contact.icon}.svg`, new URL(iconPath, document.baseURI)).href;
    icon.alt = "";
    icon.loading = "lazy";
    icon.addEventListener("error", () => icon.remove(), { once: true });
    const name = document.createElement("span");
    name.textContent = contact.text;
    link.append(icon, name);
    fragment.append(link);
  });
  container.replaceChildren(fragment);
}

function setProjectMessage(text, visible = true) {
  const message = document.getElementById("project-message");
  message.textContent = text;
  message.hidden = !visible;
}

async function initialize() {
  const savedLanguage = localStorage.getItem("lang");
  await loadTranslations(supportedLanguages.includes(savedLanguage) ? savedLanguage : "es");
  renderFilters();
  renderSocialLinks();
  new UI().initTypewriter();
  document.getElementById("current-year").textContent = String(new Date().getFullYear());
  document.getElementById("profile-image").addEventListener("error", (event) => {
    event.currentTarget.hidden = true;
    document.querySelector(".portrait").classList.add("is-placeholder");
  });
  document.getElementById("language-toggle").addEventListener("click", () => {
    loadTranslations(language === "es" ? "en" : "es")
      .then(() => {
        renderFilters();
      })
      .catch((error) => console.error("Could not change language:", error));
  });

  try {
    catalog = await loadProjectCatalog();
    allProjects = catalog;
    renderProjects();
  } catch (error) {
    console.error("Could not load the project catalog:", error);
    setProjectMessage(translations.projects.error);
    return;
  }

  document.addEventListener("portfolio-language-change", () => {
    if (allProjects.length) renderProjects();
  });

  const githubStatus = document.getElementById("github-status");
  try {
    const result = await loadGithubProjects();
    allProjects = [...catalog, ...result.projects];
    renderProjects();
    githubStatus.textContent = `GITHUB / ${result.repoCount} SCANNED / ${result.forkCount} FORKS EXCLUDED / ${result.projects.length} ADDED`;
  } catch (error) {
    console.warn("Could not load GitHub repositories:", error);
    githubStatus.textContent = `GITHUB / ${error.message} / SHOWING LOCAL CATALOG`;
  }
}

initialize().catch((error) => {
  console.error("Could not initialize the portfolio:", error);
  const message = document.getElementById("project-message");
  if (message) {
    message.textContent = "No se pudo iniciar el portafolio. Actualiza la página e inténtalo de nuevo.";
    message.hidden = false;
  }
});
