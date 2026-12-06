import { getCurrentLanguage, getCurrentTranslations } from "./i18n.js";

const categoryMap = {
  development: "DEV",
  design: "DESIGN",
  video: "VIDEO",
  art: "ART",
};

const contextMap = {
  professional: "PROFESSIONAL",
  university: "UNIVERSITY",
  personal: "PERSONAL",
};

function localized(value, language) {
  return value?.[language] || value?.es || "";
}

function localImagePath(image) {
  if (!image || image.includes("://") || image.startsWith("data:")) return image || "";
  const assetPath = image.replace(/\\/g, "/").match(/(?:^|\/)assets\/images\/(.+)$/i);
  return assetPath ? `/assets/images/${assetPath[1]}` : image;
}

export async function loadProjectCatalog() {
  const response = await fetch("data/projects.json");
  if (!response.ok) {
    throw new Error(`Could not load projects (${response.status})`);
  }

  const data = await response.json();
  if (!Array.isArray(data.projects)) {
    throw new Error("Project data must contain a projects array");
  }
  return data.projects;
}

export function createRendererProjects(projects, language = getCurrentLanguage()) {
  return projects.map((project) => {
    const type = categoryMap[project.type];
    if (!type) throw new Error(`Unsupported project type: ${project.type}`);

    return {
      projectId: project.id,
      projectType: project.type,
      projectCategory: project.category,
      title: localized(project.title, language),
      category: type,
      context: contextMap[project.category] || "PERSONAL",
      tools: project.tools || [],
      link: project.link || "",
      img: localImagePath(project.image),
      desc: localized(project.description, language),
      date: project.date || "",
    };
  });
}

function addOption(select, value, label) {
  const option = document.createElement("option");
  option.value = value;
  option.textContent = label;
  select.append(option);
}

function populateFilters(projects) {
  const translations = getCurrentTranslations();
  const filters = [
    ["type-filter", "projectTypes", [...new Set(projects.map((project) => project.type))]],
    ["category-filter", "categories", [...new Set(projects.map((project) => project.category))]],
  ];

  filters.forEach(([id, translationKey, values]) => {
    const select = document.getElementById(id);
    const selected = select.value || "all";
    select.replaceChildren();
    addOption(select, "all", translations[translationKey].all);
    values.forEach((value) => {
      addOption(select, value, translations[translationKey][value] || value);
    });
    select.value = selected;
  });

  const toolFilter = document.getElementById("tool-filter");
  const selectedTool = toolFilter.value || "all";
  const tools = new Set(projects.flatMap((project) => project.tools || []));
  document.querySelectorAll(".uni-card[data-project-tools]").forEach((card) => {
    JSON.parse(card.dataset.projectTools).forEach((tool) => tools.add(tool));
  });
  toolFilter.replaceChildren();
  addOption(toolFilter, "all", translations.projects.allTools);
  [...tools]
    .sort((left, right) => left.localeCompare(right))
    .forEach((tool) => addOption(toolFilter, tool, tool));
  toolFilter.value = selectedTool;
}

export function applyProjectFilters() {
  const selectedType = document.getElementById("type-filter").value;
  const selectedCategory = document.getElementById("category-filter").value;
  const selectedTool = document.getElementById("tool-filter").value;
  let visibleCount = 0;

  document.querySelectorAll(".uni-card[data-project-type]").forEach((card) => {
    const tools = JSON.parse(card.dataset.projectTools || "[]");
    const matches =
      (selectedType === "all" || card.dataset.projectType === selectedType) &&
      (selectedCategory === "all" || card.dataset.projectCategory === selectedCategory) &&
      (selectedTool === "all" || tools.includes(selectedTool));

    card.classList.toggle("is-filtered-out", !matches);
    if (matches) visibleCount += 1;
  });

  document.getElementById("project-count").textContent = visibleCount;
  document.getElementById("projects-empty").hidden = visibleCount > 0;
}

export function updateProjectCardLanguage(projects, language) {
  const translations = getCurrentTranslations();
  const projectsById = new Map(projects.map((project) => [project.id, project]));

  document.querySelectorAll(".uni-card[data-project-id]").forEach((card) => {
    const project = projectsById.get(card.dataset.projectId);
    if (!project) return;

    const title = localized(project.title, language);
    const titleElement = card.querySelector(".uni-title");
    const image = card.querySelector(".card-img");
    const action = card.querySelector(".card-cta");
    if (titleElement) {
      titleElement.textContent = title.length > 40 ? `${title.substring(0, 40)}...` : title;
      titleElement.title = title.length > 40 ? title : "";
    }
    if (image) image.alt = title;
    if (action) {
      const actionLabel =
        project.type === "design"
          ? translations.projects.viewDesign
          : project.type === "video"
            ? translations.projects.viewVideo
            : translations.projects.view;
      action.textContent = `${actionLabel.toUpperCase()} ->`;
    }
  });
}

export function initProjectFilters(projects) {
  populateFilters(projects);
  applyProjectFilters();

  ["type-filter", "category-filter", "tool-filter"].forEach((id) => {
    document.getElementById(id).addEventListener("change", applyProjectFilters);
  });

  document.addEventListener("languagechange", () => {
    populateFilters(projects);
    updateProjectCardLanguage(projects, getCurrentLanguage());
    applyProjectFilters();
  });
}
