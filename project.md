PROJECT DOCUMENTATION
MarketPulse – AI-Powered B2B Sales & Marketing Intelligence Platform
Project Category: Full-Stack Web Development
Technology Stack: MERN (MongoDB, Express.js, React.js, Node.js)
Project Type: B2B SaaS Application
Project Level: Beginner to Intermediate / Advanced
Inspired By: Demandbase – Account-Based Marketing and Go-to-Market Platform

1. Project Introduction
1.1 About the Project
MarketPulse is a B2B (Business-to-Business) sales and marketing intelligence platform designed to help businesses identify potential customers, understand their interests, track their engagement, and prioritize sales opportunities.
In traditional sales processes, businesses often approach a large number of potential customers without knowing which companies are genuinely interested in their products or services.
This results in wasted time, inefficient marketing campaigns, and missed business opportunities.
MarketPulse aims to solve this problem by providing a centralized platform where businesses can:
Maintain information about potential customer companies.
Manage contacts and sales leads.
Track customer activities and interactions.
Identify companies showing interest in their products.
Calculate buying intent scores.
Prioritize high-potential companies.
Manage marketing campaigns.
Monitor sales performance through analytics dashboards.
The platform will provide sales and marketing teams with the information they need to make better business decisions.
1.2 Real-World Inspiration
This project is inspired by Demandbase, a B2B account-based marketing (ABM) and go-to-market (GTM) platform.
Demandbase helps organizations identify target accounts, understand buying signals, and coordinate sales and marketing activities.
Students are expected to develop an educational implementation of the core concepts behind such platforms, rather than replicate the complete commercial product.

2. Problem Statement
Consider a company that provides ERP software to jewellery businesses.
The company wants to sell its software to jewellery manufacturers, wholesalers, and retailers.
However, it faces several challenges:
1.It does not have a centralized database of potential customer companies.
2.It cannot easily track which companies are interested in its products.
3.It does not know which companies are more likely to purchase.
4.Sales representatives struggle to prioritize their leads.
5.Marketing teams cannot efficiently identify the right audience for their campaigns.
6.Managers lack a centralized dashboard to monitor sales and marketing performance.
Your task is to develop MarketPulse, a web-based platform that solves these problems.
The application should help the business identify potential customers, understand their behaviour, calculate their interest levels, and convert potential customers into actual customers.

3. Project Objectives
The primary objectives are:
1.Develop a centralized company and account management system.
2.Implement secure user authentication and role-based authorization.
3.Build a contact and lead management system.
4.Develop a mechanism to record website visitor activities.
5.Implement a buying intent scoring engine.
6.Build a marketing campaign management module.
7.Develop analytics dashboards for business insights.
8.Implement task management and notifications.
9.Build a responsive and user-friendly interface.
10.Integrate AI-powered capabilities as an advanced extension.

4. Technology Requirements
Students must use the MERN stack for application development.
4.1 Frontend
React.js
JavaScript
HTML5
CSS3
Tailwind CSS or Bootstrap
React Router
Axios or Fetch API
Recharts or Chart.js
4.2 Backend
Node.js
Express.js
REST API architecture
JWT authentication
bcrypt for password hashing
Mongoose
4.3 Database
MongoDB
MongoDB Atlas or local MongoDB installation
4.4 Additional Technologies
Git and GitHub for version control
Postman for API testing
Socket.IO for real-time notifications
Multer for file uploads (where applicable)
Students may use additional libraries when required, but the primary application architecture must remain MERN.

5. User Roles and Permissions
The application must support multiple user roles.
5.1 Admin
The Admin has complete access to the application.
Responsibilities:
Manage users.
Create, update, and delete user accounts.
Assign user roles.
View all companies.
View all leads and campaigns.
Access application-wide analytics.
Manage system settings.
5.2 Sales Manager
Responsibilities:
View company accounts.
Manage sales representatives.
Assign companies and leads to representatives.
Monitor lead conversion.
Track sales performance.
View sales analytics.
5.3 Sales Representative
Responsibilities:
View assigned companies.
View company activities.
Manage assigned leads.
Update lead status.
Add follow-up tasks.
Record notes and interactions.
5.4 Marketing Manager
Responsibilities:
Create marketing campaigns.
Define target audiences.
Select target companies.
Monitor campaign performance.
View marketing analytics.
The application must restrict users from accessing functionality that their roles do not permit.

6. Functional Requirements – Application Modules
Students must implement the following modules.
MODULE 1: Authentication and User Management
Objective
Implement a secure authentication system that allows users to access the application based on their assigned roles.
Required Features
1.User registration.
2.User login.
3.User logout.
4.Password hashing.
5.JWT-based authentication.
6.Protected frontend routes.
7.Protected backend APIs.
8.Role-based authorization.
9.User profile management.
10.Password change functionality.
Expected Behaviour
Users must log in before accessing protected application pages.
Invalid login credentials must display appropriate error messages.
Passwords must never be stored in plain text.
Users must only access resources permitted by their roles.
Authentication must be validated on the backend, not only on the frontend.

MODULE 2: Company and Account Management
Objective
Create a centralized database of potential customer companies.
In MarketPulse, a company represents a potential business customer.
Required Features
1.Add a new company.
2.View all companies.
3.View individual company details.
4.Update company information.
5.Delete or archive companies.
6.Search companies.
7.Filter companies.
8.Sort company records.
9.Implement pagination.
Company Information
Each company should contain:
Field	Description
Company Name	Name of the business
Website	Company website
Industry	Business industry
Location	City or country
Employee Count	Approximate employee strength
Annual Revenue	Estimated annual revenue
Company Size	Small, Medium, Large
Status	Prospect, Customer, Inactive
Intent Score	Calculated buying intent score
Created At	Record creation date
Search and Filtering Requirements
Users should be able to:
Search companies by name.
Filter by industry.
Filter by location.
Filter by company size.
Filter by account status.
Sort by intent score.
Sort by revenue.
Expected Behaviour
When a user adds a company, its information should be stored in MongoDB and immediately become available in the company listing.
All search, filter, sort, and pagination operations should work correctly with backend data.

MODULE 3: Contact and Lead Management
Objective
Manage individuals associated with target companies and track potential sales opportunities.
A company may have multiple contacts.
For example:
Company: ABC Jewellery
Rahul Sharma – CEO
Amit Verma – Marketing Manager
Priya Patel – IT Manager
Contact Features
1.Add contacts.
2.Edit contact details.
3.Delete contacts.
4.View contacts associated with a company.
5.Search contacts.
6.Store designation and contact information.
Contact Information
Field	Description
First Name	Contact's first name
Last Name	Contact's last name
Email	Email address
Phone	Contact number
Designation	Job title
Company ID	Associated company
Created At	Creation timestamp
Lead Management Features
1.Create a lead.
2.Associate a lead with a company.
3.Associate a lead with a contact.
4.Assign leads to sales representatives.
5.Update lead status.
6.Add notes to leads.
7.Schedule follow-ups.
8.Track lead conversion.
Lead Status
Students must implement the following lead stages:
New
Contacted
Qualified
Proposal
Negotiation
Converted
Lost
Expected Behaviour
A sales representative should be able to view assigned leads and update their progress.
Sales managers should be able to view leads across their teams.

MODULE 4: Website Activity and Visitor Tracking
Objective
Develop a mechanism to record and monitor the activities of potential customers.
The system should capture activities performed by visitors on a demonstration business website.
Demonstration Website
Students must create a simple demonstration website for a fictional company selling ERP software.
The website should contain:
Homepage.
Product page.
Pricing page.
About page.
Contact page.
Brochure download option.
A tracking mechanism should record relevant user activities and send the information to the MarketPulse backend.
Activities to Track
Activity	Description
Homepage Visit	Visitor opens the homepage
Product Page Visit	Visitor views product details
Pricing Page Visit	Visitor views pricing
Brochure Download	Visitor downloads a brochure
Contact Form Submission	Visitor submits an enquiry
Repeated Visit	Visitor returns to the website
Activity Information
Each activity record should contain:
Company ID or associated visitor ID.
Event type.
Visited page.
Timestamp.
Session identifier.
Additional event metadata where required.
Expected Behaviour
1.When a visitor opens a tracked page, an event should be recorded.
2.When a visitor downloads a brochure, the backend should receive the corresponding event.
3.When a visitor submits an enquiry, the system should record the activity and optionally create a lead.
4.Activities should be visible in the corresponding company's activity timeline.
Important Implementation Note
For this educational project, students can use simulated company identities or associate visitors with companies through a demonstration form.
Students are not expected to build commercial-grade anonymous visitor identification or IP-based company enrichment.

MODULE 5: Buying Intent Scoring Engine
Objective
Develop a scoring mechanism that calculates how interested a company is in the products or services offered by the business.
The intent score should be calculated using the activities recorded by the system.
Initial Scoring Rules
Activity	Score
Homepage Visit	+5
Product Page Visit	+10
Pricing Page Visit	+20
Brochure Download	+15
Contact Form Submission	+30
Repeated Website Visits	+10
Score Classification
Score Range	Classification
0–39	Low Intent
40–69	Medium Intent
70–100	High Intent
The final intent score must be normalized to a maximum of 100.
Example
ABC Jewellery performs the following activities:
Homepage Visit: 5 points
Product Page Visit: 10 points
Pricing Page Visit: 20 points
Brochure Download: 15 points
Contact Form Submission: 30 points
Total Score: 80
The company's intent classification should be High Intent.
Required Features
1.Automatically calculate scores when new activities are recorded.
2.Update the company's intent score.
3.Classify companies based on score.
4.Display the score in the company listing.
5.Display the score breakdown in company details.
6.Allow users to sort companies by intent score.
Additional Requirements
Students should ensure that the scoring logic is implemented on the backend.
The score should not be calculated exclusively on the frontend.
The scoring engine should also prevent accidental duplicate event processing.

MODULE 6: Marketing Campaign Management
Objective
Allow marketing managers to create campaigns and target companies based on specific criteria.
Example Scenario
A company wants to promote its Jewellery ERP software.
The marketing manager wants to target:
Industry: Jewellery.
Location: India.
Intent Score: Greater than or equal to 60.
Company Size: Medium or Large.
The system should identify companies matching these conditions.
Required Features
1.Create campaigns.
2.Edit campaigns.
3.Delete or archive campaigns.
4.Define target audience.
5.Select companies for campaigns.
6.View companies associated with campaigns.
7.Track campaign status.
8.View campaign performance.
Campaign Information
Field	Description
Campaign Name	Name of the campaign
Description	Campaign objective
Target Industry	Industry being targeted
Target Location	Geographic audience
Minimum Intent Score	Minimum intent score
Start Date	Campaign start date
End Date	Campaign end date
Status	Draft, Active, Completed
Created By	Marketing manager
Campaign Analytics
The platform should display:
Total targeted companies.
Total contacts targeted.
Number of enquiries.
Number of converted leads.
Campaign conversion rate.
For this educational project, email delivery and advertising integrations are not mandatory. Campaign engagement can be simulated or recorded through the demonstration website.

MODULE 7: Analytics Dashboard
Objective
Develop a centralized dashboard that provides business insights using data stored in the database.
Required Dashboard Metrics
Metric	Description
Total Companies	Total registered companies
Total Contacts	Total contacts
Total Leads	Total sales leads
High Intent Accounts	Companies with high buying intent
Active Campaigns	Currently active campaigns
Converted Leads	Successfully converted leads
Conversion Rate	Percentage of converted leads
Revenue Pipeline	Estimated value of open opportunities
Required Charts
Students must implement at least the following charts:
1.Leads by status.
2.Companies by industry.
3.Monthly lead generation.
4.Campaign performance.
5.High-intent companies.
6.Sales representative performance.
Expected Behaviour
Dashboard data must be fetched from backend APIs.
Charts must reflect actual database records.
Dashboard metrics should update when underlying records change.
Users should only see information they are authorized to access.
Students should use MongoDB aggregation pipelines for relevant analytical queries.

MODULE 8: Task Management and Notifications
Objective
Allow sales representatives to manage follow-ups and receive notifications about important events.
Task Management Features
1.Create tasks.
2.Assign tasks to users.
3.Associate tasks with companies or leads.
4.Set due dates.
5.Update task status.
6.Mark tasks as completed.
7.View pending and overdue tasks.
Task Status
Pending
In Progress
Completed
Overdue
Notification Requirements
The system should generate notifications when:
1.A high-intent company is identified.
2.A new lead is assigned.
3.A follow-up task is approaching its due date.
4.A lead changes status.
5.A campaign reaches its target.
Additional Requirement
Students should implement real-time notifications using Socket.IO.
The application should also maintain notification records in MongoDB so that users can view previous notifications.

7. Application Pages and Navigation
The application should have the following pages.
Page	Purpose
Login	User authentication
Register	New user registration
Dashboard	Business overview
Companies	Company listing
Company Details	Company information and activity timeline
Contacts	Contact management
Leads	Lead management
Campaigns	Marketing campaign management
Campaign Details	Campaign performance
Tasks	Follow-up management
Notifications	User notifications
User Management	Admin user management
Profile	User profile
Students must implement appropriate navigation and ensure that pages are accessible according to user roles.

8. Database Design Requirements
Students must design their MongoDB database before implementing the backend.
The application should contain the following collections:
Collection	Responsibility
Users	Application users and roles
Companies	Target business accounts
Contacts	People associated with companies
Leads	Potential sales opportunities
Activities	Website activity records
Campaigns	Marketing campaigns
CampaignAccounts	Companies associated with campaigns
Tasks	Follow-up tasks
Notifications	User notifications
Database Requirements
1.Define appropriate Mongoose schemas.
2.Use references where necessary.
3.Define required fields and validation rules.
4.Use appropriate data types.
5.Implement timestamps.
6.Create indexes for frequently queried fields.
7.Avoid unnecessary duplication of data.
8.Maintain proper relationships between collections.
Students must submit their database schema or ER diagram before proceeding with complete backend development.

9. Backend API Requirements
Students must develop RESTful APIs for the application.
The following endpoints provide an initial reference.
Method	Endpoint	Functionality
POST	/api/auth/register	Register user
POST	/api/auth/login	Login user
GET	/api/users	Get users
GET	/api/companies	Get companies
POST	/api/companies	Create company
GET	/api/companies/:id	Get company details
PUT	/api/companies/:id	Update company
DELETE	/api/companies/:id	Delete company
GET	/api/contacts	Get contacts
POST	/api/contacts	Create contact
GET	/api/leads	Get leads
POST	/api/leads	Create lead
PUT	/api/leads/:id	Update lead
GET	/api/activities	Get activities
POST	/api/activities	Record activity
GET	/api/campaigns	Get campaigns
POST	/api/campaigns	Create campaign
GET	/api/tasks	Get tasks
POST	/api/tasks	Create task
GET	/api/notifications	Get notifications
GET	/api/analytics/dashboard	Get dashboard analytics
Students may introduce additional endpoints as needed.
Backend Architecture Requirements
The backend must follow a structured architecture.
Suggested folder structure:
backend/
config/
models/
controllers/
routes/
middleware/
services/
utils/
app.js
server.js
Business logic should be separated from route definitions.
Students should implement centralized error handling and appropriate HTTP status codes.

10. Frontend Development Requirements
The frontend must be developed using React.js.
Mandatory Requirements
1.Use reusable components.
2.Implement React Router for navigation.
3.Use proper component structure.
4.Implement forms with validation.
5.Integrate frontend with backend APIs.
6.Implement loading states.
7.Implement error handling.
8.Display success and failure messages.
9.Implement responsive layouts.
10.Maintain application state appropriately.
Additional Requirements
Tables should support pagination.
Search should support debouncing where appropriate.
Forms should provide meaningful validation errors.
Protected pages should validate user authentication.
UI components should be reusable across modules.
Students are free to design their own UI, provided all required functionality is implemented.

11. Non-Functional Requirements
Apart from functional requirements, students must consider the following.
Performance
Avoid unnecessary API requests.
Implement server-side pagination for large datasets.
Optimize frequently used MongoDB queries.
Avoid unnecessary React component re-rendering.
Security
Hash user passwords.
Protect private APIs.
Validate user input on the backend.
Implement role-based access control.
Do not expose sensitive information in API responses.
Store secrets in environment variables.
Reliability
Implement proper error handling.
Handle invalid requests.
Validate MongoDB ObjectIds.
Handle missing records.
Prevent unauthorized data modification.
Usability
Maintain consistent UI design.
Provide meaningful error messages.
Ensure responsive layouts.
Provide loading indicators.
Maintain clear navigation.

12. Advanced Features – Optional Extensions
These features are not mandatory for the initial project submission. Students who complete the core application can implement them as additional challenges.
12.1 AI-Powered Account Summary
Allow users to generate a summary of a company's activities using an LLM.
Example:
"ABC Jewellery visited the pricing page four times, downloaded the ERP brochure, and submitted an enquiry. The company appears to have strong purchase intent."
12.2 AI Sales Assistant
Allow sales representatives to ask questions about companies and receive recommendations.
Example:
"Which companies should I contact today?"
The system should analyze account activity and suggest relevant companies.
12.3 Natural Language Search
Allow users to search companies using normal language.
Example:
"Show me jewellery companies in Mumbai with high buying intent."
The system should translate the request into appropriate search filters.
12.4 Advanced Intent Scoring
Improve the basic scoring engine using:
Activity frequency.
Recency of activities.
Company size.
Previous interactions.
Lead conversion history.
12.5 AI Campaign Generator
Allow marketing managers to generate campaign descriptions and marketing content using AI.

13. Project Development Milestones
Students should develop the project in stages.
Milestone 1: Requirement Analysis and UI Planning
Expected submissions:
Understanding of the problem statement.
Application workflow.
UI wireframes.
Database design.
ER diagram.
Milestone 2: Frontend Development
Expected submissions:
React application setup.
Navigation and layouts.
Dashboard UI.
Company management pages.
Forms and reusable components.
Milestone 3: Backend Development
Expected submissions:
Express server.
MongoDB connection.
Mongoose schemas.
REST APIs.
CRUD functionality.
Milestone 4: Authentication and Authorization
Expected submissions:
Registration and login.
JWT implementation.
Password hashing.
Protected routes.
Role-based access.
Milestone 5: Core Business Functionality
Expected submissions:
Contact management.
Lead management.
Activity tracking.
Intent scoring.
Campaign management.
Milestone 6: Advanced Functionality
Expected submissions:
Analytics dashboard.
Task management.
Notifications.
Socket.IO integration.
Milestone 7: Testing and Deployment
Expected submissions:
API testing.
Frontend testing.
Bug fixing.
GitHub repository.
Deployed application.
Final project demonstration.

14. Testing Requirements
Students must test their application before final submission.
Testing should cover:
1.Registration with valid and invalid information.
2.Login with correct and incorrect credentials.
3.Unauthorized API access.
4.Role-based permissions.
5.Company creation, modification, and deletion.
6.Contact and lead management.
7.Activity recording.
8.Intent score calculation.
9.Campaign creation and filtering.
10.Dashboard analytics.
11.Task creation and completion.
12.Notification generation.
Students should use Postman to test backend APIs.
They should also verify that the frontend handles failed API requests correctly.

15. Final Project Deliverables
Every student or student team must submit the following.
No.	Deliverable	Description
1	GitHub Repository	Complete source code
2	Project Documentation	Features and architecture
3	Database Design	Collections and relationships
4	API Documentation	API endpoints and request/response details
5	Postman Collection	Backend API testing
6	Environment Configuration	Sample .env.example file
7	Deployed Application	Working application URL
8	Project Presentation	Explanation of implementation
9	Demo Video	Complete application walkthrough
GitHub Repository Requirements
The repository should contain:
Frontend source code.
Backend source code.
README.md.
Installation instructions.
Environment variable examples.
Project screenshots.
API documentation.
Students must not upload passwords, API keys, database credentials, or other secrets to GitHub.

16. Evaluation Criteria
The project will be evaluated based on the following parameters.
Evaluation Area	Weightage
Frontend UI and React Implementation	15%
Backend Architecture and API Development	20%
MongoDB Database Design	15%
Authentication and Authorization	10%
Core Business Logic	15%
Analytics and Advanced Functionality	10%
Testing and Error Handling	5%
Code Quality and GitHub Repository	5%
Project Demonstration and Explanation	5%
Total	100%
Evaluation will focus on the actual implementation and understanding of the project, not just the visual appearance.
Students should be able to explain their database design, API architecture, business logic, and technical decisions.

17. Expected Final Outcome
At the end of this project, students should have developed a working B2B sales and marketing intelligence platform.
The application should demonstrate the following end-to-end workflow:
1.An administrator creates user accounts and adds potential customer companies.
2.Contacts are associated with companies.
3.Sales representatives manage leads and interactions.
4.A demonstration business website records visitor activities.
5.The backend calculates buying intent scores.
6.High-intent companies are identified and prioritized.
7.Marketing managers create campaigns targeting relevant companies.
8.Sales representatives receive notifications and manage follow-ups.
9.Managers monitor performance through analytics dashboards.
The final application should provide a complete demonstration of how a real-world B2B sales intelligence platform operates.

18. Important Instructions for Students
1.Understand the business problem before writing code.
2.Do not start development without planning the database.
3.Build the application module by module.
4.Follow a clean and maintainable folder structure.
5.Use Git and GitHub throughout development.
6.Test APIs independently before integrating them with React.
7.Never hardcode dashboard data when it should come from the database.
8.Implement business logic on the backend wherever appropriate.
9.Do not expose sensitive information.
10.Be prepared to explain every major feature you implement.
Remember: The objective is not simply to build a website. The objective is to develop a complete full-stack business application that demonstrates your understanding of frontend development, backend development, database management, API integration, authentication, business logic, and real-world software architecture.
Project Name: MarketPulse
Build. Analyze. Prioritize. Convert.
