# Version 2 Beta

Prototipo de la segunda generación del portafolio, conservado como una versión independiente.

## Qué incluye

- Interfaz experimental con precargador, navegación, secciones dinámicas y controles visuales.
- Datos de perfil, proyectos y utilidades separados en archivos JavaScript.
- Hojas de estilo propias, además de sus archivos minificados.

## Qué se hizo

Se probaron la nueva organización de secciones y los efectos de la interfaz antes de consolidar el enfoque de la versión 2. La página carga `utils.js`, `projects.js`, `cv_data.js` y `script_v2.js` por separado; se mantienen también sus equivalentes minificados.

## Archivos principales

- `index.html`: vista beta.
- `js/script_v2.js`: inicialización y lógica de interfaz.
- `js/projects.js`, `js/cv_data.js` y `js/utils.js`: datos y utilidades.
- `css/styles_v2.css`: estilos del prototipo.
