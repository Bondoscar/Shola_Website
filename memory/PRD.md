# Atlantech Inc. — Product Requirements Document

## Original Problem Statement
"Build a Detailed and secured backend website for a software/mobile application development, system support, cloud/security Consultancy, IT Infrastructure and outsourcing startup company and add a career page with its content management."

User preferences: **professionally simple and clean navigations**.
Iteration 2: rebrand to **Atlantech Inc.**, switch template, make brand name and images changeable.

## Architecture
- **Backend:** FastAPI + Motor (MongoDB), JWT auth (httpOnly cookie + Bearer fallback), bcrypt password hashing, brute-force lockout keyed by email
- **Frontend:** React 19 + React Router 7 + Tailwind + shadcn/ui + sonner
- **Storage:** Resume files & site images stored as base64 (in `applications` and `settings` collections respectively)
- **Design (v2):** Dark navy hero + emerald accent, Bricolage Grotesque (display) + Manrope (body) + JetBrains Mono, rounded-xl/2xl card UI, pill-shaped nav

## User Personas
- **Enterprise decision-maker (CTO/CIO/IT Director):** evaluates services, requests consultation
- **Job applicant:** browses open roles, applies with resume + cover letter
- **Atlantech admin:** manages job postings, reviews applications, replies to enquiries, **manages site branding & images**

## Implemented (2026-04-27)
- ✅ Public marketing site: Home, Services, About, Careers (list + filter), Career Detail (with apply form), Contact
- ✅ Admin authentication (JWT, bcrypt, email-keyed brute-force lockout that works through k8s ingress)
- ✅ Admin dashboard with live stats
- ✅ Job CMS — full CRUD + active/inactive toggle
- ✅ Application management — status workflow + resume download
- ✅ Contact enquiry inbox with status workflow
- ✅ Public job application with PDF/DOCX upload (≤5MB)
- ✅ 5 default jobs seeded across all service lines
- ✅ Responsive layout, accessible forms with data-testid coverage

### Iteration 2 (2026-04-27)
- ✅ **Rebrand to Atlantech Inc.** (admin email, all UI, page titles, defaults)
- ✅ **New visual template** — emerald + navy palette, Bricolage Grotesque + Manrope fonts, rounded UI, pill-shaped header
- ✅ **Site Settings CMS** at `/admin/settings` — admin can change brand name (full + short), tagline, hero headline/subline, contact email/phone/address, AND upload/replace logo, hero image, about image, careers image (≤4MB PNG/JPEG/WEBP/SVG)
- ✅ Public site consumes settings via `SettingsContext` — changes apply instantly without rebuild
- ✅ Browser tab title is dynamic (uses brand_name + tagline)
- ✅ Brute-force lockout fixed: keyed by email and reads X-Forwarded-For so it works behind ingress
- ✅ 100% backend test pass (32/32), 100% frontend test pass

## Backlog / P1 Features
- Email notifications (SendGrid/Resend) on new applications & contact submissions
- Multi-admin user management with invitations
- Public Case Studies / Portfolio section
- Blog / Insights CMS
- Object-storage migration for resumes/images at scale
- Tighten CORS to explicit origin + migrate to FastAPI lifespan
- Modularize server.py into routers (auth, jobs, applications, contacts, settings)

## P2 Features
- Analytics dashboard (application funnel, source tracking)
- Multi-language support
- ATS integration (Greenhouse, Lever)
- Theme picker (color palette presets)

## Test Credentials
See `/app/memory/test_credentials.md` — admin@atlantech.inc / Admin@2026!
