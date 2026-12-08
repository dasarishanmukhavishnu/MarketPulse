# MarketPulse

**AI-Powered B2B Sales & Marketing Intelligence Platform**

MarketPulse is an educational B2B sales and marketing intelligence platform inspired by account-based marketing (ABM) and go-to-market (GTM) platforms such as Demandbase.

The application helps businesses manage potential customer companies, contacts, sales leads, website engagement, buying intent, marketing campaigns, tasks, and business analytics.

The project uses the MERN stack and aims to demonstrate a complete, maintainable full-stack business application.

## 1. Project Objectives

- Centralize potential customer company information.
- Manage contacts and sales leads.
- Record website visitor activities through a demonstration website.
- Calculate and classify company buying intent.
- Prioritize high-potential companies.
- Create and monitor targeted marketing campaigns.
- Provide data-driven sales and marketing analytics.
- Manage follow-up tasks and notifications.
- Implement secure authentication and role-based access control.

## 2. User Roles

| Role | Main responsibilities |
|---|---|
| Admin | User management, roles, system settings, global access and analytics |
| Sales Manager | Manage sales representatives, assign companies and leads, monitor sales performance |
| Sales Representative | Manage assigned companies and leads, record interactions and follow-ups |
| Marketing Manager | Create campaigns, select target companies and monitor campaign performance |

The backend must enforce authorization. Frontend route protection alone is insufficient.

## 3. Core Modules

1. Authentication and User Management
2. Company and Account Management
3. Contact and Lead Management
4. Website Activity and Visitor Tracking
5. Buying Intent Scoring
6. Marketing Campaign Management
7. Analytics Dashboard
8. Task Management and Notifications

A separate demonstration website will simulate the activities of potential customers.

## 4. Technology Stack

**Frontend**
- React.js
- JavaScript
- HTML5 and CSS3
- Tailwind CSS or Bootstrap
- React Router
- Axios or Fetch API
- Recharts or Chart.js

**Backend**
- Node.js
- Express.js
- REST APIs
- JWT authentication
- bcrypt password hashing
- Mongoose

**Database**
- MongoDB Atlas or local MongoDB

**Additional technologies**
- Git and GitHub
- Postman
- Socket.IO for real-time notifications
- Multer where file uploads require it

The primary application architecture must remain MERN.

## 5. Buying Intent Scoring

| Activity | Points |
|---|---:|
| Homepage visit | +5 |
| Product page visit | +10 |
| Pricing page visit | +20 |
| Brochure download | +15 |
| Contact form submission | +30 |
| Repeated website visits | +10 |

Intent classification:

| Score | Classification |
|---|---|
| 0–39 | Low Intent |
| 40–69 | Medium Intent |
| 70–100 | High Intent |

The backend calculates the score, caps it at 100, updates the company record, and prevents accidental duplicate event processing.

The precise repeated-visit and deduplication rules will be documented before implementation.


## Authentication and User Management (Task 01)

Public registration creates active users with the `sales_representative` role. Public requests cannot assign privileged roles. The first admin is created with `npm run seed:admin` after setting `BOOTSTRAP_ADMIN_NAME`, `BOOTSTRAP_ADMIN_EMAIL`, and `BOOTSTRAP_ADMIN_PASSWORD` in `backend/.env`; the seed refuses to create a second active admin. Admins can list, create, and update accounts, and activate/deactivate users. User records are retained; permanent deletion is not supported. The last active Admin cannot be demoted or deactivated.

JWTs expire after 30 minutes and are sent in an HTTP-only, SameSite Strict cookie (Secure in production). The token subject contains only the user ID; current roles are loaded from MongoDB for each authenticated request. There are no refresh tokens. New passwords must contain at least 8 characters and at most 72 UTF-8 bytes, matching bcrypt's input limit. Password changes require the current password and clear the current browser's auth cookie.

### Local setup

1. Copy `backend/.env.example` to `backend/.env` and set `MONGODB_URI` and a random `JWT_SECRET` of at least 32 characters. Startup fails safely if either required value is missing or invalid. The server connects to MongoDB before it begins accepting API requests.
2. In `backend/`, run `npm install`; run `npm run seed:admin` once to provision the first admin, then remove the bootstrap variables from the environment.
3. Run `npm run dev` in `backend/`.
4. In `frontend/`, run `npm install` and `npm run dev` in another terminal.

### Authentication API

All successful responses use `{ success, message, data }`. Errors use `{ success, message, errors }`.

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Create a sales representative account and sign in |
| POST | `/api/auth/login` | Public | Sign in |
| POST | `/api/auth/logout` | Public | Clear the auth cookie |
| GET | `/api/auth/me` | Authenticated | Return the current user |
| GET / PUT | `/api/users/me` | Authenticated | View or update own name/email |
| PATCH | `/api/users/me/password` | Authenticated | Change password after verifying current password |
| GET / POST | `/api/users` | Admin | List users or create a user with an assigned role |
| PATCH | `/api/users/:id` | Admin | Update a user or activate/deactivate an account |
## 6. Project Architecture

The planned system contains:

- A React application for the MarketPulse management interface.
- An Express and Node.js backend providing REST APIs and business logic.
- MongoDB for persistent application data.
- A demonstration website that records visitor activity through the backend.

The detailed architecture, workflows, database relationships, and unresolved design decisions are maintained in the `docs/` directory.

## 7. Repository Structure

The planned repository structure is:

```text
MarketPulse/
├── AGENTS.md
├── README.md
├── project.md
├── docs/
│   ├── architecture.md
│   ├── workflows.md
│   ├── database_design.md
│   ├── decisions.md
│   └── role-permissions.md
├── frontend/
├── backend/
└── demo-website/
```

This is the planned structure. Application source folders will be created during their respective development milestones.

## 8. Development Milestones

| Milestone | Scope |
|---|---|
| 1. Planning | Requirements, workflows, architecture, database design and wireframes |
| 2. Frontend | React setup, navigation, layouts, dashboard and company screens |
| 3. Backend | Express setup, MongoDB connection, schemas and REST APIs |
| 4. Authentication | Registration, login, JWT and role-based authorization |
| 5. Core functionality | Contacts, leads, activity tracking, intent scoring and campaigns |
| 6. Advanced functionality | Analytics, tasks, notifications and Socket.IO |
| 7. Testing and deployment | API and frontend testing, bug fixing, documentation and deployment |

Development will proceed incrementally. Database design must be reviewed before complete backend implementation.

## 9. Quality and Security Expectations

- Validate user input on the backend.
- Hash passwords; never store plaintext passwords.
- Protect private APIs and enforce role-based authorization.
- Keep secrets in environment variables.
- Use appropriate MongoDB references, validation, timestamps and indexes.
- Implement centralized error handling.
- Validate MongoDB ObjectIds and handle missing records.
- Use server-side pagination for large datasets.
- Avoid hardcoded dashboard metrics.
- Provide loading, error and success states in the frontend.
- Test APIs independently before frontend integration.

## 10. Optional Future Extensions

These are not part of the mandatory initial implementation:

- AI-powered company activity summaries.
- AI sales assistant.
- Natural-language company search.
- Advanced buying-intent scoring.
- AI campaign generator.

Core application functionality takes priority.

## 11. Current Project Status

**Current stage: Authentication and User Management implemented; remaining modules are not implemented.**

Existing foundational files:

- `project.md` — Original project requirements and specification.
- `README.md` — Project overview and development status.
- `AGENTS.md` — Instructions for AI coding agents.

Authentication and user management is implemented. Other application modules remain pending.

## 12. Project Deliverables

- Complete GitHub repository.
- Project and architecture documentation.
- Database design and relationships.
- REST API documentation.
- Postman collection.
- Environment configuration example.
- Deployed application.
- Project presentation.
- Demonstration video.

Never commit passwords, API keys, database credentials, or other secrets.

---

**Build. Analyze. Prioritize. Convert.**



