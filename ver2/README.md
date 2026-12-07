# Version 2

Rediseño del portafolio con una presentación visual más completa y contenido generado desde datos reutilizables.

## Qué incluye

- Página con navegación, precargador, secciones de perfil y servicios, proyectos, archivo y contacto.
- Proyectos, información del perfil y utilidades cargados desde archivos JavaScript compartidos en `common/js/`.
- Renderizado de contenido y controles de interfaz separados en módulos.
- Animaciones, navegación suave, temas, carruseles y adaptación de la presentación a distintos tamaños de pantalla.

## Qué se hizo

Se organizó la aplicación para no concentrar contenido y comportamiento en un único archivo: `main-opti.min.js` coordina los módulos y datos compartidos minificados. Esta separación es el patrón que se conserva en esta versión del sitio.

## Archivos principales

- `index.html`: estructura y carga de recursos.
- `js/main-opti.js` y `js/main-opti.min.js`: punto de entrada.
- `common/js/`: módulos y datos reutilizados por la página.
