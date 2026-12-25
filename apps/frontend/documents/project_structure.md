# Admin Panel Project Structure

This document defines the standardized directory structure for the ZaaZ Admin Panel (Next.js + React + TypeScript + Redux) to ensure architectural consistency across the project.

---

## 🏗️ Directory Hierarchy

```plaintext
src/
├── app/                    # Routes
│   ├── (auth)/             # Sign in, sign up, reset password, verify email
│   ├── (primary)/          # Home, pricing, checkout, contact, profile
│   ├── (dashboard)/admin/  # Admin panel
│   └── maintenance/
├── views/                  # The page behind each route
├── components/
│   ├── (auth)/ (client)/ (common)/  # Parts of one page
│   ├── appliers/           # Bring settings, menu, socket and toasts to life
│   ├── modals/             # One form or view dialog per record type
│   ├── partials/           # Shared parts: lists, forms, header, sidebar
│   ├── ui/                 # Base components: Button, Card, DataTable, Modal...
│   └── wrappers/           # AuthWrapper checks the role
├── assets/                 # Styles, and the menu in data/route-menu-items.tsx
├── builder/                # RouteMenu makes the sidebar and breadcrumbs
├── config/                 # Env vars, URLs, SEO
├── hooks/
├── lib/                    # Axios instance, session cookie
├── redux/                  # User, setting, menu and notification state
├── services/               # API calls, one file per backend module
├── types/
└── utils/
```

---

## 📂 Documentation Directory Details

-   **`memories/`**: Contains numbered ADR files (e.g., `001-state-management.md`).
-   **`plans/`**: Contains subfolders for specific feature implementions (e.g., `dashboard-widgets/`).
-   **`project_roles.md`**: Defines the "laws" of development for this repository.
