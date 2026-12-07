# Version 3.4

Conserva el diseño y las interacciones de `ver3_3`, reutilizando sus archivos por referencia. No contiene archivos JavaScript propios ni copias del diseño o de los datos.

## Recursos reutilizados

- Diseño: `../ver3_3/css/site.css` y `../common/css/styles_v2.min.css`; sin parámetros de caché en las rutas.
- Datos y utilidades: `../common/js/utils.min.js`, `../common/js/projects-opti.min.js` y `../common/js/cv_data.min.js`.
- Controlador compartido: `../common/js/portfolio-v3_3.js`, que conserva filtros, carrusel, cambio de idioma y estados de carga.
- Traducciones compartidas: `../common/locales/v3_3/`.
- Módulos compartidos minificados: `config.min.js`, `renderer.min.js` y `ui.min.js`.

## Datos de proyectos

El catálogo de `projects-opti.min.js` se adapta al formato que ya consume el carrusel de 3_3. Los proyectos, imágenes, categorías y herramientas se siguen manteniendo en `common`; el controlador solo los presenta con el diseño existente. Si se abre `ver3_3` sin ese catálogo compartido, conserva su carga anterior.

## Ajustes de interfaz 3.4

- El control de idioma muestra la bandera SVG local del idioma al que cambiará.
- Los selectores de tema se encuentran en el menú desplegable **Temas** de la navegación, no en el footer.
- Los estilos específicos de estos controles están en `css/site.css`; el diseño base sigue reutilizando el CSS de 3_3.
