# Guía de Configuración: Supabase Propio + Vercel

Este proyecto ya está desacoplado de Lovable (`@lovable.dev/cloud-auth-js` y `@lovable.dev/vite-tanstack-config` fueron eliminados). Sigue estos pasos para conectarlo a tu propia base de datos de Supabase y desplegarlo en Vercel.

---

## 1. Crear tu proyecto en Supabase

1. Ingresa a [supabase.com](https://supabase.com) y crea un proyecto nuevo.
2. Ve a **SQL Editor → New Query**, pega el contenido de [`sql/001_initial_schema.sql`](./sql/001_initial_schema.sql) y ejecuta **Run**.
3. En el mismo SQL Editor, agrega tu email como primer administrador:
   ```sql
   insert into public.allowed_users (email, name, role)
   values ('tu-email@ejemplo.com', 'Admin', 'admin')
   on conflict (email) do nothing;
   ```

## 2. Configurar Autenticación en Supabase

1. Ve a **Authentication → URL Configuration**:
   - **Site URL**: tu dominio de Vercel (ej. `https://tu-app.vercel.app`) o `http://localhost:3000` en desarrollo.
   - **Redirect URLs**: agrega ambos:
     - `http://localhost:3000/login`
     - `https://tu-app.vercel.app/login`
2. **Magic Link (Email)**: viene habilitado por defecto. Para producción, configura un SMTP propio en **Project Settings → Authentication → SMTP Settings** (ej. Resend).
3. **Google OAuth** (opcional si quieres el botón "Continue with Google"):
   - En [Google Cloud Console](https://console.cloud.google.com/apis/credentials), crea un **OAuth 2.0 Client ID** (Web application).
   - Agrega como *Authorized redirect URI*:
     `https://<TU-PROJECT-REF>.supabase.co/auth/v1/callback`
   - Copia el **Client ID** y **Client Secret** en **Supabase → Authentication → Providers → Google** y actívalo.

## 3. Variables de entorno locales (`.env`)

1. En **Supabase → Project Settings → API**, copia tu **Project URL** y tu **anon / publishable key**.
2. Reemplaza los valores en `.env` (puedes usar [`.env.example`](./.env.example) como referencia):
   ```env
   VITE_SUPABASE_URL="https://TU-PROJECT-REF.supabase.co"
   VITE_SUPABASE_PUBLISHABLE_KEY="tu-anon-o-publishable-key"
   SUPABASE_URL="https://TU-PROJECT-REF.supabase.co"
   SUPABASE_PUBLISHABLE_KEY="tu-anon-o-publishable-key"
   ```
3. Ejecuta `npm install` (o `bun install`) para limpiar el lockfile y luego `npm run dev`.

## 4. Desplegar en Vercel

1. Sube el proyecto a tu propio repositorio de GitHub/GitLab.
2. Importa el repositorio en [vercel.com](https://vercel.com):
   - **Build Command**: `npm run build` (Nitro detecta automáticamente el entorno de Vercel).
   - **Environment Variables**: agrega las 4 variables de arriba (`VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`).
3. Despliega y verifica que tu dominio de Vercel esté listado en **Supabase → Authentication → URL Configuration → Redirect URLs**.
