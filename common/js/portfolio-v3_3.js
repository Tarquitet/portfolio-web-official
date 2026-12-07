import { CONFIG } from "./modules/config.min.js";
import { Renderer } from "./modules/renderer.min.js";
import { UI } from "./modules/ui.min.js";

const localeUrls = {
  es: new URL("../locales/v3_3/es.json", import.meta.url),
  en: new URL("../locales/v3_3/en.json", import.meta.url),
};
const githubCacheKey = "tarquitet.ver3_3.github";
const githubCacheLifetime = 12 * 60 * 60 * 1000;
const categoryFilters = [
  { id: "all", nameKey: "projects.filters.all", icon: "all" },
  { id: "personal", nameKey: "projects.filters.personal", icon: "person" },
  { id: "university", nameKey: "projects.filters.academic", icon: "academic" },
  { id: "professional", nameKey: "projects.filters.professional", icon: "professional" },
];
const platformFilters = [
  { id: "all", nameKey: "projects.filters.all", icon: "all" },
  { id: "web", nameKey: "projects.filters.web", icon: "web" },
  { id: "code", nameKey: "projects.filters.code", icon: "code" },
  { id: "other", nameKey: "projects.filters.other", icon: "other" },
  { id: "youtube", nameKey: "projects.filters.youtube", icon: "youtube" },
  { id: "thumbnails", nameKey: "projects.filters.thumbnails", icon: "thumbnail" },
  { id: "figma", nameKey: "projects.filters.figma", icon: "figma", toolKeywords: ["figma"] },
  { id: "photoshop", nameKey: "projects.filters.photoshop", icon: "photoshop", toolKeywords: ["photoshop"] },
  { id: "maya", nameKey: "projects.filters.maya", icon: "maya", toolKeywords: ["maya"] },
  { id: "unity", nameKey: "projects.filters.unity", icon: "unity", toolKeywords: ["unity"] },
  { id: "unreal", nameKey: "projects.filters.unreal", icon: "unreal", toolKeywords: ["unreal"] },
  { id: "python", nameKey: "projects.filters.python", icon: "python", toolKeywords: ["python"] },
  { id: "csharp", nameKey: "projects.filters.csharp", icon: "csharp", toolKeywords: ["c#"] },
  { id: "davinci", nameKey: "projects.filters.davinci", icon: "davinci", toolKeywords: ["davinci resolve"] },
];
const filterIconAssets = {
  figma: "../assets/icons/figma.svg",
  photoshop: "../assets/icons/photoshop.svg",
  maya: "../assets/icons/maya.svg",
  unity: "../assets/icons/unity.svg",
  python: "../assets/icons/code.svg",
  csharp: "../assets/icons/csharp.svg",
  davinci: "../assets/icons/davinci.svg",
};
const filterIconPaths = {
  all: "M3 3h7v7H3z M14 3h7v7h-7z M14 14h7v7h-7z M3 14h7v7H3z",
  person: "M20 21a8 8 0 0 0-16 0 M12 13a4 4 0 1 0 0-8 4 4 0 0 0 0 8z",
  academic: "m2 9 10-6 10 6-10 6L2 9z M6 12v5c3 3 9 3 12 0v-5",
  professional: "M3 7h18v14H3z M8 7V4h8v3 M3 12h18 M10 12v2h4v-2",
  web: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z M2 12h20 M12 2a15 15 0 0 1 0 20 M12 2a15 15 0 0 0 0 20",
  code: "m8 8-4 4 4 4m8-8 4 4-4 4m-3-10-2 12",
  other: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z M12 8v.01 M12 12v4",
  youtube: "M22 12s0-3-1-4-3-1-9-1-6 0-9 1-1 1-1 4 0 3 1 4 3 1 9 1 6 0 9-1 1-1 1-4z M10 9l5 3-5 3z",
  thumbnail: "M3 4h18v16H3z M3 16l5-5 4 4 3-3 6 6",
  unreal: "M12 3 21 8v8l-9 5-9-5V8l9-5z M3 8l9 5 9-5 M12 13v8",
};

const state = {
  language: "es",
  translations: {},
  localProjects: [],
  githubProjects: [],
  youtubeProjects: [],
  allProjects: [],
  activeCategory: "all",
  activePlatform: "all",
  activeSelection: null,
  slides: [],
  activeIndex: 0,
  reelTimer: null,
  reeling: false,
  githubStatus: { key: "githubLoading", values: {} },
  youtubeStatus: { key: "youtubeLoading", values: {} },
};

function normalize(value) {
  return String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

function localize(value) {
  if (typeof value === "string") return value;
  return value?.[state.language] || value?.es || "";
}

function translation(key) {
  return key.split(".").reduce((value, part) => value?.[part], state.translations) || "";
}

function formatMessage(template, values) {
  return template.replace(/\{(\w+)\}/g, (_, key) => String(values[key] ?? ""));
}

function updateSourceStatus() {
  document.getElementById("github-status").textContent = formatMessage(
    translation(`status.${state.githubStatus.key}`),
    state.githubStatus.values,
  );
  document.getElementById("youtube-status").textContent = formatMessage(
    translation(`status.${state.youtubeStatus.key}`),
    state.youtubeStatus.values,
  );
}

function renderFooter() {
  new Renderer([], []).renderFooter();
  document.querySelector("#contact-inject a[href='https://web.tarquitet.com']")?.remove();
  const artisticNetworks = Array.from(document.querySelectorAll("#contact-inject .c-item")).find(
    (item) => item.querySelector(".c-label")?.textContent.trim() === "REDES ARTÍSTICAS",
  );
  artisticNetworks?.remove();
  document.getElementById("theme-label").textContent = translation("footer.theme");
  document.getElementById("footer-contact-label").textContent = translation("footer.contact");
  document.getElementById("footer-year").textContent = String(new Date().getFullYear());

  const labels = document.querySelectorAll("#contact-inject .c-label");
  if (labels[0]) labels[0].textContent = translation("footer.email");
  if (labels[1]) labels[1].textContent = translation("footer.professionalNetworks");
}

async function setLanguage(language) {
  if (!Object.hasOwn(localeUrls, language)) throw new Error(`Unsupported language: ${language}`);
  const response = await fetch(localeUrls[language]);
  if (!response.ok) throw new Error(`Could not load ${language} translations (${response.status})`);
  state.translations = await response.json();
  state.language = language;
  document.documentElement.lang = language;
  localStorage.setItem("lang", language);

  document.querySelectorAll("[data-i18n]").forEach((element) => {
    const value = translation(element.dataset.i18n);
    if (value) element.textContent = value;
  });
  const languageButton = document.getElementById("language-toggle");
  languageButton.textContent = language === "es" ? "EN" : "ES";
  languageButton.setAttribute("aria-label", translation("language.switch"));

  renderFooter();
  updateSourceStatus();
  renderProgramButtons();
  if (state.activeSelection) {
    const currentSlide = state.slides[state.activeIndex];
    if (currentSlide) {
      const currentElement = document.querySelectorAll(".v32-carousel-slide")[state.activeIndex];
      if (currentElement) currentElement.replaceWith(createSlide(currentSlide, state.activeIndex));
    }
    document.getElementById("carousel-title").textContent = selectionName(
      state.activeSelection.category,
      state.activeSelection.platform,
    );
  }
}

function setInitialTheme() {
  const themes = ["theme-bauhaus", "theme-fire", "theme-pop", "theme-industrial", "theme-cyber"];
  const storedTheme = localStorage.getItem("portfolio-theme-v3_3");
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  const selectedTheme = themes.includes(storedTheme) ? storedTheme : prefersDark ? "theme-fire" : "theme-bauhaus";

  document.documentElement.setAttribute("data-theme", selectedTheme);
  document.querySelectorAll(".theme-btn").forEach((button) => {
    button.classList.toggle("active", button.dataset.theme === selectedTheme);
    button.setAttribute("aria-label", button.title);
    button.addEventListener("click", () => {
      try {
        localStorage.setItem("portfolio-theme-v3_3", button.dataset.theme);
      } catch (error) {
        console.warn("Could not save the selected theme:", error);
      }
    });
  });
}

function getToolText(project) {
  return normalize((project.tools || []).join(" | "));
}

function matchesPlatform(project, platformId) {
  if (platformId === "all") return true;
  const tools = getToolText(project);
  if (platformId === "web") {
    return ["web", "html", "css", "javascript", "frontend", "backend", "seo", "wix", "webgl"].some((word) =>
      tools.includes(normalize(word)),
    );
  }
  if (platformId === "code") {
    return project.type === "development" || Boolean(repositorySlug(project.link));
  }
  if (platformId === "youtube") {
    return project.type === "video" || tools.includes("youtube") || Boolean(extractYoutubeId(project.link));
  }
  if (platformId === "thumbnails") {
    return (
      tools.includes("miniatura") ||
      tools.includes("thumbnail") ||
      /miniatura|thumbnail/i.test(localize(project.title))
    );
  }
  const toolFilter = platformFilters.find((filter) => filter.id === platformId);
  if (toolFilter?.toolKeywords) {
    return toolFilter.toolKeywords.some((keyword) => tools.includes(normalize(keyword)));
  }
  if (platformId === "other") {
    return !platformFilters
      .filter((filter) => !["all", "other"].includes(filter.id))
      .some((filter) => matchesPlatform(project, filter.id));
  }
  return false;
}

function filterProjects(categoryId, platformId) {
  return state.allProjects.filter(
    (project) =>
      (categoryId === "all" || normalize(project.category) === categoryId) &&
      matchesPlatform(project, platformId),
  );
}

function filterName(id, filters) {
  const filter = filters.find((item) => item.id === id);
  return translation(filter?.nameKey || "") || id.toUpperCase();
}

function selectionName(categoryId, platformId) {
  if (categoryId === "all") return filterName(platformId, platformFilters);
  if (platformId === "all") return filterName(categoryId, categoryFilters);
  return `${filterName(categoryId, categoryFilters)} / ${filterName(platformId, platformFilters)}`;
}

function createFilterIcon(name) {
  if (filterIconAssets[name]) {
    const image = document.createElement("img");
    image.src = new URL(filterIconAssets[name], document.baseURI).href;
    image.alt = "";
    image.setAttribute("aria-hidden", "true");
    image.decoding = "async";
    return image;
  }

  const namespace = "http://www.w3.org/2000/svg";
  const icon = document.createElementNS(namespace, "svg");
  icon.setAttribute("viewBox", "0 0 24 24");
  icon.setAttribute("aria-hidden", "true");
  icon.setAttribute("focusable", "false");
  const path = document.createElementNS(namespace, "path");
  path.setAttribute("d", filterIconPaths[name]);
  icon.append(path);
  return icon;
}

function renderFilterGroup(containerId, filters, group) {
  const container = document.getElementById(containerId);
  const fragment = document.createDocumentFragment();

  filters.forEach((filter) => {
    const categoryId = group === "category" ? filter.id : state.activeCategory;
    const platformId = group === "platform" ? filter.id : state.activePlatform;
    const count = filterProjects(categoryId, platformId).length;
    const button = document.createElement("button");
    button.className = "v33-filter-button";
    button.type = "button";
    button.dataset.filterGroup = group;
    button.dataset.filter = filter.id;
    button.setAttribute(
      "aria-pressed",
      String((group === "category" ? state.activeCategory : state.activePlatform) === filter.id),
    );
    button.disabled = filter.id !== "all" && count === 0;

    const icon = document.createElement("span");
    icon.className = "v33-filter-icon";
    icon.append(createFilterIcon(filter.icon));
    const name = document.createElement("span");
    name.className = "v33-filter-name";
    name.textContent = filterName(filter.id, filters);
    const countLabel = document.createElement("span");
    countLabel.className = "v33-filter-count";
    countLabel.textContent = String(count).padStart(2, "0");

    button.append(icon, name, countLabel);
    button.addEventListener("click", () => {
      if (group === "category") state.activeCategory = filter.id;
      else state.activePlatform = filter.id;
      openProgram(state.activeCategory, state.activePlatform);
    });
    fragment.append(button);
  });

  container.replaceChildren(fragment);
}

function renderProgramButtons() {
  renderFilterGroup("category-filter-list", categoryFilters, "category");
  renderFilterGroup("platform-filter-list", platformFilters, "platform");
}

function extractYoutubeId(url) {
  if (!url) return "";
  try {
    const parsed = new URL(url, document.baseURI);
    const host = parsed.hostname.replace(/^www\./, "");
    let candidate = "";
    if (host === "youtu.be") {
      candidate = parsed.pathname.split("/").filter(Boolean)[0] || "";
    } else if (host === "youtube.com" || host === "m.youtube.com" || host === "youtube-nocookie.com") {
      candidate =
        parsed.searchParams.get("v") ||
        parsed.pathname.match(/^\/(?:embed|shorts|live)\/([^/?]+)/)?.[1] ||
        "";
    }
    return /^[\w-]{11}$/.test(candidate) ? candidate : "";
  } catch {
    return "";
  }
}

function repositorySlug(link) {
  const match = link?.match(/^https?:\/\/(?:www\.)?github\.com\/([^/]+\/[^/?#]+)/i);
  return match ? match[1].replace(/\.git$/i, "").toLowerCase() : "";
}

function readGithubCache() {
  try {
    const cached = JSON.parse(localStorage.getItem(githubCacheKey) || "null");
    if (
      !cached ||
      !Array.isArray(cached.projects) ||
      Date.now() - cached.savedAt > githubCacheLifetime
    ) {
      return null;
    }
    return cached;
  } catch (error) {
    console.warn("Could not read the cached GitHub projects:", error);
    return null;
  }
}

function writeGithubCache(data) {
  try {
    localStorage.setItem(githubCacheKey, JSON.stringify({ ...data, savedAt: Date.now() }));
  } catch (error) {
    console.warn("Could not save the GitHub project cache:", error);
  }
}

async function loadGithubProjects() {
  try {
    const response = await fetch(
      "https://api.github.com/users/tarquitet/repos?type=owner&sort=updated&per_page=100",
      { headers: { Accept: "application/vnd.github+json" } },
    );
    if (!response.ok) throw new Error(`GitHub API returned ${response.status}`);
    const repos = await response.json();
    if (!Array.isArray(repos)) throw new Error("GitHub API response was not a repository list");

    const existing = new Set(state.localProjects.map((project) => repositorySlug(project.link)).filter(Boolean));
    const forks = repos.filter((repo) => repo.fork).length;
    const projects = repos
      .filter((repo) => !repo.fork && !existing.has(repo.full_name.toLowerCase()))
      .map((repo) => ({
        id: `github-${repo.id}`,
        title: { es: repo.name.replace(/-/g, " "), en: repo.name.replace(/-/g, " ") },
        description: {
          es: repo.description || "Repositorio público en GitHub.",
          en: repo.description || "Public repository on GitHub.",
        },
        category: "personal",
        type: "development",
        tools: ["GitHub", repo.language || "Software"],
        link: repo.html_url,
        image: "",
        date: repo.updated_at?.slice(0, 10) || "",
      }));
    const result = { projects, repositories: repos.length, forks };
    writeGithubCache(result);
    return { ...result, cached: false };
  } catch (error) {
    const cached = readGithubCache();
    if (cached) {
      console.warn("GitHub is unavailable; using cached repositories:", error);
      return { ...cached, cached: true };
    }
    throw error;
  }
}

async function loadYoutubeProjects() {
  const response = await fetch(`${CONFIG.API.rssBase}${CONFIG.API.youtubeChannel}`);
  if (!response.ok) throw new Error(`YouTube feed returned ${response.status}`);
  const feed = await response.json();
  if (feed.status !== "ok" || !Array.isArray(feed.items)) {
    throw new Error("YouTube feed did not contain a video list");
  }

  const archivedVideoIds = new Set(
    state.localProjects
      .filter((project) => project.type === "video")
      .map((project) => extractYoutubeId(project.link))
      .filter(Boolean),
  );

  return feed.items
    .map((item) => {
      const link = item.link || "";
      const videoId = extractYoutubeId(link);
      if (!videoId || archivedVideoIds.has(videoId)) return null;
      archivedVideoIds.add(videoId);
      return {
        id: `youtube-${videoId}`,
        title: { es: item.title || "Video de YouTube", en: item.title || "YouTube video" },
        description: {
          es: "Video reciente del canal de Tarquitet.",
          en: "Recent video from Tarquitet's channel.",
        },
        category: "personal",
        type: "video",
        tools: ["YouTube", "Video"],
        link,
        image: `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
        date: item.pubDate?.split(" ")[0] || "",
      };
    })
    .filter(Boolean);
}

function recomputeProjects() {
  const seenIds = new Set();
  const seenVideoIds = new Set();
  state.allProjects = [...state.localProjects, ...state.youtubeProjects, ...state.githubProjects].filter((project) => {
    if (seenIds.has(project.id)) return false;
    seenIds.add(project.id);

    if (project.type === "video") {
      const videoId = extractYoutubeId(project.link);
      if (videoId && seenVideoIds.has(videoId)) return false;
      if (videoId) seenVideoIds.add(videoId);
    }
    return true;
  });
  renderProgramButtons();
}

function getImageUrl(project) {
  if (project.image) return new URL(project.image, document.baseURI).href;
  const videoId = extractYoutubeId(project.link);
  if (videoId) return `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;

  const repoSlug = repositorySlug(project.link);
  if (repoSlug === "tarquitet/generate-lab") {
    return new URL("../assets/images/design/generate-lab-preview.webp", document.baseURI).href;
  }
  if (repoSlug === "tarquitet/portfolio-web-official") {
    return new URL("../assets/images/design/portfolio-web-preview.svg", document.baseURI).href;
  }
  if (repoSlug === "tarquitet/minify-asset-optimizer") {
    return new URL("../assets/images/design/minify-asset-optimizer.svg", document.baseURI).href;
  }
  return "";
}

function categoryName(project) {
  const category = project.category || "other";
  return translation(`carousel.${category}`) || category.toUpperCase();
}

function createSlide(project, index) {
  const slide = document.createElement("article");
  slide.className = "v32-carousel-slide";
  slide.dataset.projectId = project.id;
  slide.dataset.projectCategory = project.category || "";
  slide.setAttribute("aria-label", `${index + 1} / ${state.slides.length}`);

  const visual = document.createElement("div");
  visual.className = "v32-project-visual";
  const placeholder = document.createElement("span");
  placeholder.className = "v32-project-monogram";
  placeholder.setAttribute("aria-hidden", "true");
  placeholder.textContent = localize(project.title)
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0] || "")
    .join("")
    .toUpperCase();
  visual.append(placeholder);

  const imageUrl = getImageUrl(project);
  if (imageUrl) {
    const image = document.createElement("img");
    image.src = imageUrl;
    image.alt = localize(project.title);
    image.loading = index === 0 || index === state.slides.length - 1 ? "eager" : "lazy";
    image.decoding = "async";
    image.addEventListener(
      "error",
      () => {
        image.remove();
        visual.classList.add("is-placeholder");
      },
      { once: true },
    );
    visual.append(image);
  } else {
    visual.classList.add("is-placeholder");
  }

  const info = document.createElement("div");
  info.className = "v32-project-info";
  const kicker = document.createElement("span");
  kicker.className = "v32-project-kicker";
  kicker.textContent = `${categoryName(project)} / ${project.type || "project"}`.toUpperCase();

  const title = document.createElement("h4");
  title.className = "v32-project-title";
  title.textContent = localize(project.title);

  const description = document.createElement("p");
  description.className = "v32-project-description";
  description.textContent = localize(project.description);

  const tools = document.createElement("div");
  tools.className = "v32-project-tools";
  (project.tools || []).slice(0, 5).forEach((tool) => {
    const tag = document.createElement("span");
    tag.className = "v32-project-tool";
    tag.textContent = tool;
    tools.append(tag);
  });

  info.append(kicker, title, description, tools);
  if (project.link && project.link !== "=" && project.link !== "#") {
    const action = document.createElement("a");
    action.className = "v32-project-action";
    action.href = project.link;
    action.textContent = translation("carousel.viewProject");
    action.append(document.createTextNode(" ↗"));
    if (/^https?:\/\//i.test(project.link)) {
      action.target = "_blank";
      action.rel = "noopener noreferrer";
    }
    info.append(action);
  }

  slide.append(visual, info);
  return slide;
}

function updateCarouselPosition() {
  const track = document.getElementById("carousel-track");
  track.style.transform = `translate3d(-${state.activeIndex * 100}%, 0, 0)`;
  document.getElementById("carousel-position").textContent = String(state.activeIndex + 1).padStart(2, "0");
  document.getElementById("carousel-total").textContent = String(state.slides.length).padStart(2, "0");
  document.getElementById("carousel-previous").disabled = state.activeIndex === 0;
  document.getElementById("carousel-next").disabled = state.activeIndex >= state.slides.length - 1;
}

function stopReel() {
  if (state.reelTimer !== null) window.clearTimeout(state.reelTimer);
  state.reelTimer = null;
  state.reeling = false;
}

function runReel(nextIndex) {
  if (nextIndex >= state.slides.length) {
    state.reeling = false;
    state.reelTimer = null;
    document.getElementById("reel-status").textContent = translation("carousel.stopped");
    return;
  }

  const progress = nextIndex / Math.max(1, state.slides.length - 1);
  const duration = Math.round(65 + progress ** 5 * 620);
  state.reelTimer = window.setTimeout(() => {
    state.activeIndex = nextIndex;
    const track = document.getElementById("carousel-track");
    track.style.setProperty("--v32-slide-speed", `${duration}ms`);
    const image = track.children[nextIndex]?.querySelector("img");
    if (image) image.loading = "eager";
    updateCarouselPosition();
    runReel(nextIndex + 1);
  }, duration);
}

function openProgram(categoryId, platformId, shouldScroll = true) {
  stopReel();
  const items = filterProjects(categoryId, platformId);
  if (!items.length) return;

  state.activeCategory = categoryId;
  state.activePlatform = platformId;
  state.activeSelection = { category: categoryId, platform: platformId };
  state.slides = items.slice();
  for (let index = state.slides.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [state.slides[index], state.slides[randomIndex]] = [state.slides[randomIndex], state.slides[index]];
  }
  state.activeIndex = 0;

  const panel = document.getElementById("carousel-panel");
  const track = document.getElementById("carousel-track");
  const fragment = document.createDocumentFragment();
  state.slides.forEach((project, index) => fragment.append(createSlide(project, index)));
  track.replaceChildren(fragment);
  track.style.setProperty("--v32-slide-speed", "0ms");
  track.style.transform = "translate3d(0, 0, 0)";
  document.getElementById("carousel-title").textContent = selectionName(categoryId, platformId);
  document.getElementById("reel-status").textContent = "";
  panel.hidden = false;
  state.reeling = state.slides.length > 1 && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  updateCarouselPosition();
  renderProgramButtons();

  if (state.reeling) {
    window.requestAnimationFrame(() => {
      track.style.setProperty("--v32-slide-speed", "65ms");
      runReel(1);
    });
  } else {
    document.getElementById("reel-status").textContent = translation("carousel.stopped");
  }

  if (shouldScroll) panel.scrollIntoView({ behavior: "smooth", block: "start" });
}

function moveCarousel(delta) {
  if (!state.slides.length) return;
  stopReel();
  state.activeIndex = Math.max(0, Math.min(state.slides.length - 1, state.activeIndex + delta));
  document.getElementById("carousel-track").style.setProperty("--v32-slide-speed", "520ms");
  document.getElementById("reel-status").textContent = translation("carousel.stopped");
  updateCarouselPosition();
}

function closeCarousel() {
  stopReel();
  state.activeSelection = null;
  state.slides = [];
  state.activeIndex = 0;
  document.getElementById("carousel-panel").hidden = true;
  document.getElementById("carousel-track").replaceChildren();
  renderProgramButtons();
}

function initializeCarouselControls() {
  document.getElementById("carousel-previous").addEventListener("click", () => moveCarousel(-1));
  document.getElementById("carousel-next").addEventListener("click", () => moveCarousel(1));
  document.getElementById("carousel-close").addEventListener("click", closeCarousel);
  document.getElementById("carousel-window").addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") moveCarousel(-1);
    if (event.key === "ArrowRight") moveCarousel(1);
  });
  document.getElementById("language-toggle").addEventListener("click", () => {
    setLanguage(state.language === "es" ? "en" : "es").catch((error) => {
      console.error("Could not change language:", error);
    });
  });
}

function initializeLocationEasterEgg() {
  const button = document.getElementById("location-easter-egg");
  const hint = button.querySelector("[data-i18n='profile.locationHint']");
  const location = button.querySelector(".v33-location-name");
  button.addEventListener("click", () => {
    if (button.getAttribute("aria-expanded") === "true" || button.classList.contains("is-revealing")) return;
    button.classList.add("is-revealing");
    window.setTimeout(() => {
      hint.hidden = true;
      location.hidden = false;
      button.setAttribute("aria-expanded", "true");
      button.classList.remove("is-revealing");
      button.classList.add("colombia-mode");
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => location.classList.add("is-visible"));
      });
    }, 1600);
  });
}

async function loadProjectCatalog() {
  if (Array.isArray(window.mainPortfolio)) {
    const categoryMap = {
      PROFESSIONAL: "professional",
      UNIVERSITY: "university",
      PERSONAL: "personal",
    };
    const typeMap = {
      DEV: "development",
      DESIGN: "design",
      VIDEO: "video",
      ART: "art",
    };
    const imagePaths = window.PROJECT_CONFIG?.paths || {};

    return window.mainPortfolio
      .filter((project) => !project.pdfOnly)
      .map((project, index) => {
        const category = String(project.category || "").toUpperCase();
        const fileName = project.fileName || "";
        const image =
          !fileName || /^(?:https?:)?\/\//i.test(fileName) || fileName.startsWith("/")
            ? fileName
            : `${imagePaths[category] || imagePaths.DEFAULT || "../assets/images/"}${fileName}`;

        return {
          id: project.id || `common-${index}`,
          title: project.title || "Proyecto",
          description: project.desc || "",
          category: categoryMap[String(project.context || "").toUpperCase()] || "personal",
          type: typeMap[category] || "project",
          tools: Array.isArray(project.tools) ? project.tools : [],
          link: project.link || "",
          image,
          date: project.date || "",
        };
      });
  }

  const response = await fetch("../ver3/data/projects.json");
  if (!response.ok) throw new Error(`Project catalog returned ${response.status}`);
  const data = await response.json();
  if (!Array.isArray(data.projects)) throw new Error("Project catalog must contain a projects array");
  return data.projects;
}

function initializeTypewriter() {
  const element = document.querySelector(".typing-text");
  const words = window.cvData?.identityData;
  if (!element || !Array.isArray(words) || words.length === 0) return;

  let index = 0;
  const runCycle = () => {
    const word = String(words[index] || "").trim();
    element.textContent = word;
    element.style.setProperty("--n-chars", String(word.length));
    element.style.setProperty("--typewriter-width", `${element.scrollWidth}px`);
    element.classList.remove("is-erasing");
    element.classList.add("is-typing");

    window.setTimeout(() => {
      element.classList.remove("is-typing");
      element.classList.add("is-erasing");
      window.setTimeout(() => {
        index = (index + 1) % words.length;
        runCycle();
      }, 900);
    }, 3200);
  };

  runCycle();
}

async function initialize() {
  setInitialTheme();
  const ui = new UI();
  ui.initThemeSwitcher();
  initializeTypewriter();
  ui.initCopyActions();
  initializeCarouselControls();
  initializeLocationEasterEgg();

  const profileImage = document.querySelector(".v32-portrait img");
  profileImage.addEventListener(
    "error",
    () => {
      profileImage.hidden = true;
      document.querySelector(".v32-portrait").classList.add("is-placeholder");
    },
    { once: true },
  );

  const savedLanguage = localStorage.getItem("lang");
  await setLanguage(savedLanguage === "en" ? "en" : "es");
  state.githubStatus = { key: "githubLoading", values: {} };
  state.youtubeStatus = { key: "youtubeLoading", values: {} };
  updateSourceStatus();

  state.localProjects = await loadProjectCatalog();
  recomputeProjects();

  loadGithubProjects()
    .then((result) => {
      state.githubProjects = result.projects;
      state.githubStatus = result.cached
        ? { key: "githubCached", values: { added: result.projects.length } }
        : {
            key: "githubLoaded",
            values: { repos: result.repositories, forks: result.forks, added: result.projects.length },
          };
      recomputeProjects();
      updateSourceStatus();
    })
    .catch((error) => {
      console.warn("Could not load GitHub repositories:", error);
      state.githubStatus = { key: "githubError", values: {} };
      updateSourceStatus();
    });

  loadYoutubeProjects()
    .then((projects) => {
      state.youtubeProjects = projects;
      state.youtubeStatus = { key: "youtubeLoaded", values: { added: projects.length } };
      recomputeProjects();
      updateSourceStatus();
    })
    .catch((error) => {
      console.warn("Could not load YouTube videos:", error);
      state.youtubeStatus = { key: "youtubeError", values: {} };
      updateSourceStatus();
    });
}

initialize().catch((error) => {
  console.error("Could not initialize ver3_3:", error);
  const container = document.getElementById("program-list");
  if (container) {
    container.textContent = translation("projects.error") || "No se pudieron cargar los proyectos.";
  }
});
