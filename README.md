# MarketPulse — B2B Account & Sales Intelligence Platform

**A MERN-based B2B application for managing companies, contacts, leads, and sales workflows.**

MarketPulse is an educational full-stack project inspired by Account-Based Marketing (ABM) and Go-To-Market (GTM) platforms such as Demandbase.

The application provides backend services and management workflows for organizing company accounts, managing customer relationships, and controlling sales access through role-based authorization.

The project emphasizes REST API design, database modeling, authentication, authorization, input validation, and maintainable backend architecture.

## Key Engineering Highlights

- Implemented authentication and user management with JWT-based authentication, HTTP-only cookies, password hashing, and role-based access control.
- Developed company and account management APIs with search, filtering, sorting, pagination, assignment, archiving, and restoration.
- Built contact and lead management with MongoDB references and company-level ownership validation.
- Enforced backend authorization at both role and record level rather than relying only on frontend route protection.
- Applied data integrity rules to prevent invalid company-contact-lead relationships.
- Designed the application incrementally with separate frontend, backend, and documentation responsibilities.

## Technology Stack

| Area | Technologies |
|---|---|
| Frontend | React.js, JavaScript |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| API Development | REST APIs, JSON |
| Authentication | JWT, HTTP-only cookies, bcrypt |
| Development Tools | Git, GitHub, Postman, VS Code |

## System Architecture

```text
                React Frontend
                      |
                      | HTTP Requests
                      v
              Express REST API
                      |
          Authentication & Authorization
                      |
              Business Logic
                      |
               Mongoose ODM
                      |
                  MongoDB
```

The backend is responsible for authentication, authorization, input validation, business rules, and database operations.

## Implemented Modules

### 1. Authentication & User Management

Implemented secure authentication and account management.

**Key engineering decisions:**

- JWT-based authentication using HTTP-only cookies.
- Password hashing with bcrypt.
- Role-based access control enforced by backend middleware.
- Current user roles loaded from MongoDB for authenticated requests.
- Public registration restricted to the Sales Representative role.
- Admin provisioning through a protected seed command.
- Account activation and deactivation instead of permanent deletion.
- Protection against demoting or deactivating the last active Admin.

**Authentication API**

| Method | Endpoint | Access |
|---|---|---|
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |
| POST | `/api/auth/logout` | Public |
| GET | `/api/auth/me` | Authenticated |
| GET / PUT | `/api/users/me` | Authenticated |
| PATCH | `/api/users/me/password` | Authenticated |
| GET / POST | `/api/users` | Admin |
| PATCH | `/api/users/:id` | Admin |

JWT tokens expire after 30 minutes and are delivered through an HTTP-only, SameSite Strict cookie, with Secure enabled in production.

### 2. Company & Account Management

Implemented company management with ownership, visibility, and lifecycle controls.

**Company data includes:**

- Company name, size, website, and industry.
- Location information.
- Employee count and revenue.
- Prospect, Customer, and Inactive status.
- Sales Representative assignment.
- Creator information and timestamps.
- Archive and restoration state.

**Key functionality:**

- Search, filter, sort, and paginate company records.
- Assign companies to active Sales Representatives.
- Restrict Sales Representatives to their assigned companies.
- Archive and restore company records without permanent deletion.
- Protect backend-managed fields from unauthorized updates.

**Company API**

| Method | Endpoint | Access |
|---|---|---|
| GET | `/api/companies` | Authenticated |
| POST | `/api/companies` | Admin, Sales Manager |
| GET | `/api/companies/:id` | Authenticated |
| PUT | `/api/companies/:id` | Admin, Sales Manager |
| PATCH | `/api/companies/:id/assignment` | Admin, Sales Manager |
| PATCH | `/api/companies/:id/archive` | Admin, Sales Manager |
| PATCH | `/api/companies/:id/restore` | Admin, Sales Manager |
| GET | `/api/users/assignable` | Admin, Sales Manager |

Company listing supports pagination, search, filtering, and configurable sorting.

### 3. Contact & Lead Management

Implemented contact and lead management using MongoDB references.

**Contacts:**
- Linked to existing, non-archived companies.
- Email addresses are trimmed and normalized to lowercase.
- Access is restricted according to user roles and company assignments.

**Leads:**
- Associated with companies and optionally with contacts.
- Contact-company relationships are validated.
- Lead stages include New, Contacted, Qualified, Proposal, Negotiation, Converted, and Lost.
- Lead creation and assignment are restricted to authorized roles.

**Contact & Lead API**

| Method | Endpoint | Access |
|---|---|---|
| GET / POST | `/api/contacts` | Admin, Sales Manager; assigned Sales Representatives |
| GET / PUT | `/api/contacts/:id` | Admin, Sales Manager; assigned Sales Representatives |
| GET / POST | `/api/leads` | Admin, Sales Manager; Sales Representatives can list assigned leads |
| GET / PUT | `/api/leads/:id` | Admin, Sales Manager; assigned Sales Representative |

Marketing Managers do not have Contact or Lead access. Sales Representatives cannot create or assign Leads.

Detailed permission rules are documented in `docs/role-permissions.md`.

## User Roles & Authorization

| Role | Responsibilities |
|---|---|
| Admin | User management, role administration, company management, and system access |
| Sales Manager | Manage companies, contacts, leads, and sales assignments |
| Sales Representative | Work with assigned companies and leads |
| Marketing Manager | Read-only access to active company information |

Authorization is enforced by the backend, including record-level access restrictions.

## How to Run Locally

### Prerequisites

- Node.js and npm
- MongoDB Atlas account or local MongoDB instance
- Git

### 1. Clone the repository

```bash
git clone https://github.com/dasarishanmukhavishnu/MarketPulse.git
cd MarketPulse
```

### 2. Configure the backend environment

Copy the example environment file:

```bash
cd backend
cp .env.example .env
```

Configure the required values in `backend/.env`:

```env
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_random_secret_at_least_32_characters
```

For initial Admin provisioning, also configure:

```env
BOOTSTRAP_ADMIN_NAME=Your Admin Name
BOOTSTRAP_ADMIN_EMAIL=admin@example.com
BOOTSTRAP_ADMIN_PASSWORD=your_secure_password
```

Use your own credentials. Never commit `.env` files or secrets to GitHub.

### 3. Install backend dependencies

```bash
npm install
```

### 4. Create the first Admin account

```bash
npm run seed:admin
```

After successful provisioning, remove the bootstrap variables from the environment.

### 5. Start the backend

```bash
npm run dev
```

### 6. Start the frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

The frontend development server will display its local URL in the terminal.

## API Response Structure

Successful responses follow:

```json
{
  "success": true,
  "message": "Operation completed successfully",
  "data": {}
}
```

Error responses follow:

```json
{
  "success": false,
  "message": "Request failed",
  "errors": []
}
```

## Security & Data Integrity

The project incorporates the following backend safeguards:

- Passwords are hashed before storage.
- Authentication uses HTTP-only cookies.
- Private APIs require authentication.
- Role-based and record-level authorization are enforced server-side.
- User input and MongoDB identifiers are validated.
- Company, contact, and lead relationships are checked.
- Archived records are handled through explicit lifecycle operations.
- Sensitive configuration is managed through environment variables.
- User records are retained rather than permanently deleted through the API.
- The last active Admin cannot be demoted or deactivated.

## Roadmap

The next development priorities are:

1. **Website Activity & Visitor Tracking:** Build event ingestion APIs to capture and store simulated website engagement.
2. **Buying Intent Scoring:** Implement backend scoring rules to classify company engagement and prioritize potential accounts.
3. **Campaigns & Analytics:** Extend the application with targeted campaign management and business performance analytics.

Advanced AI-powered summaries, sales assistance, and natural-language search are optional future extensions, not currently implemented functionality.

## Current Project Status

<escape>| Module | Status |
|---|---|
| Authentication & User Management | Implemented |
| Company & Account Management | Implemented |
| Contact & Lead Management | Implemented |
| Website Activity & Visitor Tracking | Pending |
| Buying Intent Scoring | Pending |
| Marketing Campaign Management | Pending |
| Analytics Dashboard | Pending |
| Tasks & Notifications | Pending |
</escape>

The current implementation focuses on the foundational backend modules, with additional business functionality planned for subsequent development.

## Project Documentation

The repository includes supporting documentation:

- `project.md` — Project requirements and specification.
- `AGENTS.md` — Development instructions for AI coding agents.
- `docs/` — Architecture, workflows, database design, decisions, and role permissions.

## Author

**Shanmukha Vishnu Dasari**

B.Tech — Artificial Intelligence & Data Science

GitHub: [dasarishanmukhavishnu](https://github.com/dasarishanmukhavishnu)

LinkedIn: [Shanmukha Vishnu Dasari](https://www.linkedin.com/in/dasari-shanmukha-vishnu)

---

**Build. Analyze. Prioritize. Convert.**
