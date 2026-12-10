# Version 3.5

Es una copia de `ver3_4` con ajustes de responsive móvil en archivos propios de esta versión. Los estilos y el controlador compartidos no se modifican.

## Recursos reutilizados

- Diseño: `../ver3_3/css/site.css` y `../common/css/styles_v2.min.css`; conserva también los ajustes locales de `css/site.css`.
- Datos y utilidades: `../common/js/utils.min.js`, `../common/js/projects-opti.min.js` y `../common/js/cv_data.min.js`.
- Controlador compartido: `../common/js/portfolio-v3_3.js`, que conserva filtros, carrusel, cambio de idioma y estados de carga.
- Interacciones responsive: `js/responsive.js`, con cierre del menú móvil y gesto táctil del carrusel.
- Traducciones compartidas: `../common/locales/v3_3/`.
- Módulos compartidos minificados: `config.min.js`, `renderer.min.js` y `ui.min.js`.

## Datos de proyectos

El catálogo de `projects-opti.min.js` se adapta al formato que ya consume el carrusel de 3_3. Los proyectos, imágenes, categorías y herramientas se siguen manteniendo en `common`; el controlador solo los presenta con el diseño existente. Si se abre `ver3_3` sin ese catálogo compartido, conserva su carga anterior.

## Ajustes de interfaz 3.5

- El control de idioma muestra la bandera SVG local del idioma al que cambiará.
- Los selectores de tema se encuentran en el menú desplegable **Temas** de la navegación, no en el footer.
- En móvil, la navegación se recoge en un menú hamburguesa; el texto del perfil queda completamente visible.
- Los botones de filtro «Todo» no se muestran; en móvil también se ocultan las flechas del carrusel, que se recorre con gestos táctiles.
- La foto de perfil conserva el recorte rectangular (260 px de ancho) en escritorio y es circular en móvil (230 px); en móvil se oculta el botón de ubicación.
- En móvil, los filtros de proyectos y plataformas forman carruseles horizontales con botones alineados, más amplios y desplazables al tacto.
- Los estilos responsive y los recursos de banderas son propios de esta copia; el diseño base sigue reutilizando el CSS de 3_3.
