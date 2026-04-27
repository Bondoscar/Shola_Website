# NexaCore Systems — Product Requirements Document

## Original Problem Statement
"Build a Detailed and secured backend website for a software/mobile application development, system support, cloud/security Consultancy, IT Infrastructure and outsourcing startup company and add a career page with its content management."

User preference: **professionally simple and clean navigations**.

## Architecture
- **Backend:** FastAPI + Motor (MongoDB), JWT auth (httpOnly cookie + Bearer fallback), bcrypt password hashing, brute-force lockout keyed by email (5 fails → 15 min lockout)
- **Frontend:** React 19 + React Router 7 + Tailwind + shadcn/ui + sonner
- **Storage:** Resume files stored as base64 in MongoDB applications collection
- **Design:** Swiss / High-Contrast (Outfit + IBM Plex Sans + JetBrains Mono), enterprise-grade trust signals

## User Personas
- **Enterprise decision-maker (CTO/CIO/IT Director):** evaluates services, requests consultation
- **Job applicant:** browses open roles, applies with resume + cover letter
- **NexaCore admin:** manages job postings, reviews applications, replies to enquiries

## Implemented (2026-04-27)
- ✅ Public marketing site: Home, Services, About, Careers (list + filter), Career Detail (with apply form), Contact
- ✅ Admin authentication (JWT, bcrypt, lockout, seeded admin from .env)
- ✅ Admin dashboard with live stats (jobs, applications, contacts)
- ✅ Job CMS — create/edit/delete/toggle with rich fields (responsibilities, requirements, benefits, salary, employment type, experience level)
- ✅ Application management — list, filter by status, view details, download resume, status workflow (new → in_review → shortlisted/rejected/hired)
- ✅ Contact enquiry inbox — list, filter, view, status workflow, mailto reply
- ✅ Public job application with PDF/DOCX upload (≤5MB), validated content types
- ✅ Public contact form with service interest dropdown
- ✅ 5 default jobs seeded across all 5 service lines
- ✅ Responsive layout, sticky header, dark footer, accessible forms with data-testid coverage

## Backlog / P1 Features
- Job categories tagging system + global search
- Multi-admin user management (invite roles)
- Email notifications (SendGrid/Resend) on new applications & contact submissions
- Public Case Studies / Portfolio section
- Blog / Insights CMS
- Object-storage migration for resumes (currently base64 in DB — fine up to ~thousands of small PDFs)

## P2 Features
- Analytics dashboard (application funnel, source tracking)
- Multi-language support
- Custom domain + SSL setup wizard
- ATS integration (Greenhouse, Lever)

## Test Credentials
See `/app/memory/test_credentials.md`.
