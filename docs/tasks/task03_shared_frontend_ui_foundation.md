# Task 03 — Shared Frontend UI Foundation

## Objective and Scope

Improve the shared presentation foundation used by the existing authentication, company/account, user-management, and profile pages. Preserve current API integration, workflows, permissions, and route behavior. This is a frontend presentation task; it does not implement Module 3 (Contacts and Leads).

## Findings

- `styles.css` mixed compressed legacy rules with newer Company-specific rules, causing inconsistent spacing, type scale, surfaces, and responsive behavior.
- Several selectors described by the existing CSS (`.auth`, `.auth-card`, `.shell`, `.notice`) did not match the active page classes (`.auth-page`, `.auth-panel`, `.app-shell`, `.feedback`). Authentication and feedback pages therefore missed intended styling.
- User/profile pages and company pages used different heading, button, and card conventions. Generic table styling was too small and status variants were inconsistent.
- The authenticated shell had a fixed sidebar but no shared top workspace bar, and mobile navigation did not provide a coherent hierarchy.

## Implementation Summary

- Replaced conflicting CSS with shared native CSS variables for color, typography, surfaces, borders, and shadows, plus consistent page headings, cards, form controls, feedback, buttons, badges, and tables.
- Added a shared authenticated top bar with page context, signed-in user and sign-out action; clarified sidebar navigation groups and preserved the Admin-only User Management link.
- Added responsive layouts for the sidebar/navigation, page headings, cards, forms, company details, user table and authentication layout at 1120px, 850px, 650px and 390px breakpoints. Added reduced-motion handling.
- Matched authentication layout selectors to the existing Login/Register markup and changed the brand links to React Router links.
- Updated frontend architecture documentation to describe the shared shell and native CSS foundation.
- Existing auth/company API calls, route restrictions, role checks, and data workflows were left intact. No dependencies were added.

## Files Changed

- `frontend/src/styles.css`
- `frontend/src/components/AppShell.jsx`
- `frontend/src/pages/LoginPage.jsx`
- `docs/architecture.md`
- `docs/tasks/task03_shared_frontend_ui_foundation.md`

## Verification

- `npm run build` (from `frontend/`) — **passed** with Vite 6.4.6; 52 modules transformed.
- `git diff --check` — **passed**.
- Inspected Login/Register and Company routes/forms/list/detail flows, User Management, Profile, and role-specific navigation/actions. The presentation changes preserve existing API calls and route/role checks.
- Reviewed the responsive CSS rules at desktop and mobile breakpoints. Browser rendering could not be checked: no browser binary or Playwright/Puppeteer installation is available in the environment.

## Limitations

- Live screenshots, browser interactions, and real viewport measurements were not available. Responsive behavior is based on source inspection and a successful production build.
- Contact and Lead pages were not added; Module 3 was not started.
