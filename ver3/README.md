# Version 3

Nueva iteración de diseño y estructura para el portafolio, con contenido de proyectos y traducciones externos a la página.

## Qué incluye

- Página de presentación con secciones de perfil, proyectos y contacto.
- Catálogo de proyectos en `data/projects.json`.
- Traducciones en archivos separados para español e inglés.
- Módulos JavaScript separados para inicialización, idioma y proyectos.
- Estilos organizados entre `main.css` y `components.css`.

## Qué se hizo

Se incorporó una organización modular para el contenido y la lógica: `main.js` coordina la página y `i18n.js` y `projects.js` atienden responsabilidades específicas. El catálogo JSON y los archivos de idioma permiten mantener esos datos fuera del HTML.

## Archivos principales

- `index.html`: estructura y carga de módulos.
- `js/main.js`, `js/i18n.js` y `js/projects.js`: lógica modular.
- `data/projects.json`: catálogo local.
- `locales/`: traducciones.
- `css/`: estilos de la versión.
