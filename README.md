# Coach Craft Playbook

Build a private, invite-only sports coaching library web application designed for a head coach to share training drills, exercises, and video tutorials with junior coaches.

### 1. Authentication & Access Control (Invite-Only Allowlist)
- **No public sign-up:** Remove any "Sign up" or "Create account" options.
- **Login Screen:** Clean, modern login page with an email input for Magic Link (OTP) authentication (or Google OAuth) using Supabase Auth.
- **Allowlist Validation:** Before sending a Magic Link or granting access, check if the entered email exists in a Supabase table called `allowed_users` (columns: `id`, `email`, `name`, `role` ['admin' | 'coach'], `created_at`).
- If the email is NOT in `allowed_users`, block login and show a clear message: *"Acceso restringido. Tu email no está habilitado. Contacta al administrador."*
- Protect all internal routes (`/dashboard`, `/drills`, `/admin`) so unauthenticated users are redirected to `/login`.

### 2. Main Library Dashboard (`/dashboard`)
- **Header:** App title, user info, a link to the Admin Panel (visible ONLY if `role === 'admin'`), and a Logout button.
- **Search & Multi-Filter Bar:**
  - Real-time search input (by title or description).
  - Filter dropdowns/pills by: **Category** (e.g., Técnica, Táctica, Físico, Porteros), **Age Group** (e.g., Sub-12, Sub-14, Sub-16, Mayores), and **Objective** (e.g., Pase y recepción, Definición, Presión).
- **Drills Grid:** Responsive card layout displaying each training drill with a video thumbnail preview, title, category badge, age group tag, and objective tag.
- **Drill Detail Modal / Page:** Clicking a card opens a clean view with an embedded responsive video player (supporting YouTube/Vimeo unlisted links), full explanation/instructions, key coaching points, and tags.

### 3. Admin Panel (`/admin` - Restricted to `role === 'admin'`)
Create a clean two-tab interface:
- **Tab 1: Manage Content (Drills)**
  - Form to create/edit/delete drills: Title, Description/Instructions, Video URL (YouTube/Vimeo), Category, Age Group, and Objective.
  - Table/list of existing drills with quick Edit and Delete actions.
- **Tab 2: Manage Allowed Coaches (Access Control)**
  - Simple form to add a new coach (`email`, `name`, `role` defaulting to `'coach'`).
  - List of allowed emails with a button to revoke/remove access immediately.

### 4. Design & Tech Stack
- **UI Style:** Clean, sporty, and modern dashboard aesthetic (dark/light mode friendly, high contrast, mobile-responsive so coaches can check drills right on the pitch). Use Lucide icons and Tailwind CSS.
- **Database:** Connect with Supabase (PostgreSQL + Auth) with proper Row Level Security (RLS) policies so only authenticated users in `allowed_users` can read drills, and only `'admin'` users can insert/update/delete drills and manage `allowed_users`.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/aa5b2bd9-38f7-436b-b279-2f824f2c0598).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
