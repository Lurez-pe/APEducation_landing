# Changelog

Registro de cambios del proyecto AP Education (https://apeducationlatam.com). Formato simple, en español y en orden cronológico inverso.

Convención usada: no hay tags ni releases en el repositorio (`package.json` declara versión `1.0.0` como metadato). Los cambios se agrupan en secciones **Sin versión** por fecha o hito. Se distingue entre cambios commiteados y trabajo en desarrollo sin commit.

## [Sin versión] - 2026-12-16 (commiteado, en pruebas de producción)

Cambios publicados en el repositorio para pruebas en producción; pendientes de validación final en el entorno desplegado.

### Añadido
- Panel de administración de contenidos en `/admin` (fuera del layout público, con `noindex,nofollow`) para gestionar Hero y Anuncios.
- Acceso con Supabase Auth (correo y contraseña), lectura de perfil desde `public.profiles` y control de acceso por rol `admin` activo (`src/context/AuthContext.tsx`).
- Pantalla de acceso `AdminLoginCard`: inicio de sesión, recuperación de contraseña y registro condicionado a `VITE_ALLOW_PUBLIC_SIGNUP === 'true'`; aviso cuando faltan variables de Supabase.
- Editor de Hero: listar, crear, editar, publicar/despublicar, reordenar y eliminar diapositivas (título, subtítulo, slug, descripción, imágenes escritorio/móvil/móvil alto y CTA opcional).
- Editor de Anuncios: listar, crear, editar, publicar y eliminar anuncios (tipo, fecha, meta, descripción, imagen/video, CTA, destacado, expiración y orden).
- Subida de multimedia al bucket `media` de Supabase Storage (`MediaUploader`): imagen webp/png/jpeg hasta 5 MB o video MP4 hasta 20 MB, en carpetas `hero/` y `anuncios/`.
- Capa de datos CMS (`src/lib/supabase.ts`, `src/lib/contentApi.ts`, `src/hooks/useCmsContent.ts`, `src/types/cms.ts`, `src/schemas/cmsSchemas.ts`) con validación Zod y respaldo a datos locales de `src/data.ts` cuando Supabase no está configurado o falla la lectura.
- Script SQL repetible `supabase/setup_complete.sql`: tablas `profiles`, `hero_slides` y `announcements`, función `is_admin()`, triggers de actualización/perfil automático, RLS, bucket `media` y seed idempotente de 6 slides y 3 anuncios.
- Documentación `docs/SUPABASE_SETUP.md` con flujo de configuración, datos confirmados del proyecto y vacíos pendientes.
- `.env.example` con variables esperadas (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_ALLOW_PUBLIC_SIGNUP`).

### Cambiado
- `Hero`, `Announcements`, `AnnouncementsPage` y `AnnouncementPage` pasan a consumir hooks CMS con carga remota y respaldo local; anuncios muestran estado de carga y estado vacío.
- CTA de anuncios admite enlace interno (React Router) o externo con validación/sanitización de URL (`getSafeHref`).
- `src/App.tsx` incorpora la ruta `/admin`.
- `.github/workflows/deploy.yml` preparado para pasar variables de Supabase al build (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_ALLOW_PUBLIC_SIGNUP=false` desde secrets/entorno del workflow). No se confirma en esta nota que los secrets ya estén cargados.
- Dependencias añadidas: `@supabase/supabase-js` y `zod`; `.gitignore` actualizado para ignorar `.env` y `.env.local`.

### Seguridad
- RLS en tablas de contenido y perfiles; políticas de lectura pública solo para contenido publicado (anuncios además consideran vencimiento) y escritura limitada a administradores.
- Políticas de Storage limitadas a administradores y a rutas `hero/` y `anuncios/`.
- Validación de entradas de CMS (slugs, URLs, tipos/tamaños de archivo) y rechazo de enlaces `javascript:`.

### Documentación
- Confirmado proyecto Supabase: `ap-education-web` (región `us-west-2`).
- Confirmados administradores: `equipo@apeducationlatam.com`, `azahalia95@gmail.com`.
- Regla: cada cambio en configuración o documentación de Supabase debe reflejarse en `docs/SUPABASE_SETUP.md` y en este changelog.

## [Sin versión] - 2026-12-15 (commiteado)

### Añadido
- Blog en Markdown con listado y detalle (`/blog`, `/blog/:slug`), carga por `import.meta.glob` y frontmatter (`36fce02`).
- Notas iniciales del blog: "Aprendizaje Basado en Proyectos: aprender creando" (2026-11-10) y "Cómo elegir el programa ideal para tu estudiante" (2026-11-02) (`36fce02`).
- Páginas de programas de verano y base de rutas relacionadas (`36fce02`).
- Página completa de Ciclo de Verano 2027 (`/programas/ciclo-de-verano-2027`) con detalle del campamento STEAM, grupos, talleres, precios de preventa, beneficios de comunidad y material gráfico (`d37acf1`).
- Slide "SUMMER CAMP 2027" en el carrusel principal del Hero (`68b2228`).

## [Sin versión] - 2026-11-04 (commiteado)

### Cambiado
- Actualización del carrusel de anuncios con la capacitación gratuita "Aprendizaje Basado en Proyectos (ABP): Del problema al prototipo" (16 de noviembre, 7:00 p. m., virtual, ponente Ylich Villagra, formulario de inscripción) (`4e30a37`).
- Ajustes iterativos del modal/tarjeta de anuncio para mejorar lectura y visualización de contenido; la versión final conserva la descripción completa sin recorte de imagen (`4cbc700`, `733f3f7`, `5528f3b`, `b86bc51`, `b01ff1d`).

## [Sin versión] - 2026-10-09 (commiteado)

### Añadido
- Sección de paquetes de Matemática en Ciclo Escolar (Refuerzo Escolar, Adelanto Intermedio, Adelanto Avanzado) con imágenes y CTA por WhatsApp (`700061b`, `3f4557d`).

### Cambiado
- Reemplazo del anuncio anterior por contenido de Halloween con video (`e5406c7`) y ajuste de velocidad del carrusel de anuncios (`6801f82`).
- Refactor de centralización de contacto, limpieza de código, mejoras de accesibilidad y navbar (`e610caa`).

## [Sin versión] - 2026-10-06 al 2026-10-08 (commiteado)

### Cambiado
- Tarjetas de contacto/redes: se reemplazan tarjetas de WhatsApp/correo por redes sociales, se corrige nombre de Facebook y se agrega tarjeta de LinkedIn (`7b1fc78`, `cf3baee`).
- Dropdown de programas: renombrado y anillo con gradiente; cabeceras e imágenes actualizadas (`3d54f47`, `abe7b3c`).

## [Sin versión] - 2026-10-01 al 2026-10-02 (commiteado)

### Añadido
- Imágenes reales para los cuatro programas (`796230b`).
- Variante de imagen y altura responsive para el hero móvil (`6f5c60a`).

### Cambiado
- Ajustes de hero (proporción, altura, recorte, autoplay/interacción) y unificación de cifras de estudiantes/trayectoria; corrección de la cifra "12+ años" en Stats (`2e1c12c`, `415f4d1`, `d24199e`, `aa311d6`, `cbb1c12`, `979e398`, `62fa408`, `887757d`, `856d41f`).
- Ajuste de logo del header (`6061663`).

## [Sin versión] - 2026-09-30 (commiteado)

### Añadido
- Router de programas y páginas por ruta (`/programas/*`) (`2440481`).
- Hero responsive y ampliación de tarjetas de anuncios en el carrusel (`2440481`).

### Cambiado
- Separación de la sección Hero respecto de Anuncios (`0588bbb`).
- Eliminación de la barra de anuncios del navbar (`fc44245`).
- Ajustes visuales del hero (altura/proporción/recorte) y correcciones de revisión (`5822ddd`, `7e46185`, `26f5d02`, `ff37332`, `53094e7`, `c346352`, `41b3ada`).
- Actualización de correo de contacto y ajuste de copy del slide 2 (`f13e779`).

## [Sin versión] - 2026-09-27 (commiteado)

### Añadido
- Rediseño de estructura: imágenes de metodología, zona comunidad, logo en footer y sección de presencia internacional (`9ba3525`).

### Cambiado
- Rama `rediseno-estructura` incluida en el workflow de despliegue (`fe47720`).

## [Sin versión] - 2026-09-18 (commiteado)

### Añadido
- Sección de anuncios y convocatorias con carrusel (`893756e`).
- Navegación táctil/mejora de carrusel tipo Pillars (`71c85f9`).

### Corregido
- Enlace de formulario y tipo/badge de anuncio (`fa27a9c`).

## [Sin versión] - 2026-09-10 al 2026-09-11 (commiteado)

### Añadido
- Configuración de despliegue en GitHub Pages y workflow de Actions (`141a719`, `517f7bd`, `40ff7b8`, `7924938`).
- Dominio propio `apeducationlatam.com` mediante CNAME (`91885bb`; commits de CNAME previos en el historial).

### Cambiado
- Paleta visual más suave y limpieza de sobrecarga visual (`28e8536`).
- Limpieza de dependencias, unificación de workflows y actualización de README (`7924938`).

### Corregido
- Rutas de assets en GitHub Pages (botón WhatsApp y favicon) y logo de LinkedIn (`2cccc8b`, `3e4a1af`).

## [Sin versión] - 2026-09-03 al 2026-09-05 (commiteado)

### Añadido
- Primera versión de la landing page de AP Education (`d25b247`).
- Gamificación/estilo neumórfico, navegación simplificada y carrusel automático (`30e807c`, `2467f54`, `206cc24`, `fcdb58a`, `5daf579`).
- Logos, imágenes de marca y recursos de WhatsApp (`74cd05f`, `d011711`).

### Corregido
- Configuración de servidor/entorno de desarrollo (`a6f6b44`).
- Ajustes de responsive móvil, overflow horizontal y modal de planes en modo claro/móvil (`c1fb867`, `5ca8d0e`).

## Cómo se mantiene este changelog

- Registrar cambios relevantes de contenido, funcionalidad, configuración desplegada y documentación.
- No es necesario listar cada ajuste menor de copy, estilo o prueba interna.
- Distinguir siempre entre cambios commiteados y trabajo en desarrollo sin commit.
- Cada cambio en configuración o documentación de Supabase debe reflejarse aquí y en `docs/SUPABASE_SETUP.md`.
- Cuando exista una versión/release formal, mover las entradas correspondientes desde "Sin versión" a esa versión con fecha confirmada.
