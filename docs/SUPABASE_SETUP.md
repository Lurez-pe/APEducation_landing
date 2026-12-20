# Configuración de Supabase (AP Education)

Guía de los pasos usados para crear y dejar funcionando la base de datos de Supabase en este proyecto. Todo lo que aquí aparece sale de los archivos reales del repositorio: `supabase/setup_complete.sql`, `src/lib/supabase.ts`, `src/lib/contentApi.ts`, `src/context/AuthContext.tsx` y `package.json`.

Supabase es el servicio que guarda los datos del sitio en la nube (usuarios, textos del inicio, anuncios e imágenes). Si no está configurado, la web sigue funcionando con los datos de respaldo que ya viven en el código.

## Resumen del proceso

```mermaid
flowchart LR
    A[Crear proyecto en Supabase] --> B[Obtener URL y clave anonima]
    B --> C[Definir variables de entorno]
    C --> D[Ejecutar setup_complete.sql]
    D --> E[Crear usuarios y dar rol admin]
    E --> F[Verificar web y panel]
```

## 1. Crear el proyecto en Supabase

En el panel de Supabase se crea un proyecto nuevo. De ahí se toman dos datos que necesita la web:

- **Project URL**: la dirección del proyecto.
- **anon public key**: la clave pública de lectura, llamada `anon` en Supabase.

Estos dos valores no se inventan: el código los lee desde variables de entorno (ver paso 2).

**Datos confirmados del proyecto:**

| Dato | Valor |
| --- | --- |
| Proyecto | `ap-education-web` |
| Región | `us-west-2` |

## 2. Configurar las variables de entorno

El archivo `src/lib/supabase.ts` lee exactamente dos variables:

| Variable | Dónde se obtiene | Uso |
| --- | --- | --- |
| `VITE_SUPABASE_URL` | Project URL de Supabase | Dirección del proyecto |
| `VITE_SUPABASE_ANON_KEY` | anon public key de Supabase | Clave pública de acceso |

El propio archivo determina si Supabase está activo con esta comprobación:

```ts
const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY;
export const isSupabaseConfigured = Boolean(url && key);
```

Si falta alguna de las dos, `isSupabaseConfigured` es `false` y la web usa los datos de respaldo (`src/data.ts`). Para un despliegue con Vite, estas variables se definen en el entorno del servidor de build o en un archivo `.env` local con este formato:

```env
VITE_SUPABASE_URL=https://<tu-proyecto>.supabase.co
VITE_SUPABASE_ANON_KEY=<tu-clave-anonima>
```

El proyecto ya incluye la dependencia `@supabase/supabase-js` (versión `^2.120.1` en `package.json`), así que no hace falta instalar nada más para conectarse.

## 3. Ejecutar el script de creación

Se abre el **SQL Editor** de Supabase, se pega el contenido completo de `supabase/setup_complete.sql` y se ejecuta. El script va envuelto en `begin;` y `commit;`, así que aplica todos los cambios como una sola operación. Es repetible: usa `create table if not exists`, `create or replace` y `drop policy if exists`, por lo que se puede volver a ejecutar sin duplicar tablas ni reglas.

Lo que hace el script, en orden:

### 3.1 Extensiones y tablas

Activa `pgcrypto` para poder generar identificadores únicos con `gen_random_uuid()` y crea tres tablas en el esquema `public`:

| Tabla | Para qué sirve | Campos principales |
| --- | --- | --- |
| `profiles` | Usuarios y su rol | `id`, `email`, `full_name`, `role`, `is_active` |
| `hero_slides` | Diapositivas del inicio | `slug`, `title`, `subtitle`, `description`, imágenes, `sort_order`, `published` |
| `announcements` | Anuncios y convocatorias | `slug`, `type`, `date_label`, `title`, `description`, `meta`, imágenes, `expires_at`, `published` |

Los roles permitidos en `profiles` son `admin`, `editor` y `viewer`, controlados por una restricción `check`. El valor por defecto al crear un perfil es `viewer`.

### 3.2 Fecha de actualización automática

Crea la función `public.set_updated_at()` y tres disparadores (`trigger`) para que `updated_at` se actualice solo al modificar `profiles`, `hero_slides` y `announcements`. Antes de crearlos, elimina los disparadores del mismo nombre para no duplicarlos.

### 3.3 Perfiles de usuarios nuevos

Crea la función `public.handle_new_user()` y el disparador `on_auth_user_created` sobre `auth.users`. Cuando entra un usuario nuevo en Supabase Auth, se crea automáticamente su fila en `profiles` con su correo, su nombre (si viene en los metadatos) y rol `viewer`.

Además, el script incluye una sentencia que crea perfiles para los usuarios que ya existieran antes de ejecutarlo:

```sql
insert into public.profiles (id, email, full_name, role)
select id, email, coalesce(raw_user_meta_data->>'full_name',''), 'viewer'
from auth.users where email is not null
on conflict (id) do nothing;
```

### 3.4 Seguridad (RLS)

Activa **Row Level Security** (reglas por fila) en las tres tablas. Luego crea estas políticas:

| Política | Tabla | Efecto |
| --- | --- | --- |
| `profiles_select` | `profiles` | Cada usuario ve su perfil; los administradores ven todos |
| `profiles_update` | `profiles` | Solo administradores pueden modificar perfiles |
| `hero_read` | `hero_slides` | Lectura pública solo de lo publicado; administradores ven todo |
| `hero_admin` | `hero_slides` | Administradores pueden crear, editar y borrar |
| `announcements_read` | `announcements` | Lectura pública de lo publicado y no vencido; administradores ven todo |
| `announcements_admin` | `announcements` | Administradores pueden crear, editar y borrar |

La comprobación de administrador la hace la función `public.is_admin()`, que mira si el usuario actual (`auth.uid()`) tiene rol `admin` y `is_active = true` en `profiles`.

También se dan permisos de tabla: lectura de `profiles` a usuarios autenticados; lectura de `hero_slides` y `announcements` a público y autenticados; escritura de esas dos tablas solo a autenticados. El resto lo deciden las políticas RLS.

### 3.5 Almacenamiento de imágenes

Crea el bucket público `media` en Supabase Storage y cuatro políticas sobre `storage.objects`:

- `media_public_read`: cualquiera puede ver los archivos del bucket.
- `media_admin_insert`, `media_admin_update`, `media_admin_delete`: solo administradores, y solo dentro de las carpetas `hero/` y `anuncios/`.

El código de subida (`src/lib/contentApi.ts`) usa ese bucket y guarda los archivos con rutas como `hero/<uuid>-nombre` o `anuncios/<uuid>-nombre`. Acepta imágenes webp, png y jpeg de hasta 5 MB, y vídeo mp4 de hasta 20 MB.

### 3.6 Datos iniciales (seed)

El script termina insertando ejemplos reales ya usados por la web, con `on conflict(slug) do nothing` para no sobrescribirlos si se ejecuta de nuevo:

- 6 diapositivas de héroe con sus `slug`, textos y rutas de imagen (`summer-camp-2027`, `nasa-space-apps-2026`, `capital-semilla-mtpe`, `mentoras-trainee`, `centro-psicologico-interactua`, `embajadora-stem-women`).
- 3 anuncios (`capacitacion-abp-del-problema-al-prototipo`, `equipo-nasa`, `comunidad-mentoras-stem`).

El comentario del propio script avisa de que, si cambia el contenido en `src/data.ts`, hay que completar los textos desde ahí.

## 4. Crear usuarios y darles rol de administrador

En **Authentication > Users** se crean los usuarios con correo y contraseña. Al crearse, el disparador del paso 3.3 les da rol `viewer`. Para que puedan entrar al panel de administración hay que subirlos a `admin`.

El mismo `setup_complete.sql` deja la sentencia lista al final, comentada. Se descomenta y se rellenan los correos reales de las cuentas administradoras (no se publican en este repositorio):

```sql
update public.profiles
set role = 'admin', is_active = true
where email in ('admin1@ejemplo.com', 'admin2@ejemplo.com');
```

El panel comprueba el rol leyendo `profiles` desde `AuthContext.tsx`: solo considera administrador a quien tiene `role === 'admin'` y `is_active === true`. El inicio de sesión usa `signInWithPassword`, y el restablecimiento de contraseña usa `resetPasswordForEmail`.

## 5. Comprobar que funciona

Una vez aplicado el script y con las variables de entorno definidas:

1. Arrancar la web con `npm run dev` (puerto 3000) o revisar el build con `npm run preview`.
2. La página pública debe leer héroes y anuncios desde Supabase. El código de `contentApi.ts` pide solo filas con `published = true` y las ordena por `sort_order`.
3. Entrar al panel de administración con uno de los correos marcados como `admin`.
4. Probar que se pueden editar diapositivas y anuncios, y subir una imagen a `media/hero/` o `media/anuncios/`.

Si Supabase no está configurado o hay un error de lectura, `contentApi.ts` usa automáticamente los datos de `src/data.ts` y devuelve `source: 'fallback'`. Ese comportamiento está implementado, no es una suposición.

## Registro de cambios

- Los cambios de esta documentación se registran en [CHANGELOG.md](../CHANGELOG.md).
- Regla de trabajo: cada vez que se hagan cambios en la configuración o en la documentación de Supabase, revisar este documento y actualizar el changelog.

## Vacíos que requiere confirmación del equipo

- Los valores reales de `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY`. El documento explica dónde se obtienen, pero no los incluye para no exponer credenciales.
- Si se usó un entorno de build concreto (por ejemplo GitHub Pages con secrets) para definir las variables de entorno. El repositorio documenta GitHub Pages en `README.md`, pero no muestra esos secrets.
- La fecha exacta en que se ejecutó `setup_complete.sql` por primera vez y quién lo ejecutó. No está registrada en los archivos.
