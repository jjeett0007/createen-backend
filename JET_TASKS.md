# Createen MVP — JET Tasks (Backend & DevOps)

> **Source:** `Createen_MVP_Project_Tracker` (Google Spreadsheet, ID: `1cfWzd9Y9dGm_BW0kvV_M9k5fLNw_LXz_D_CX2ePsS2w`)
> **Snapshot Date:** `2026-11-27` (Tracker last modified `2026-11-23`)
> **Project Timeline:** `16 Nov 2026` → `14 Feb 2027` (Dev Complete) → `14 Mar 2027` (Stabilization & Handover)

---

## Project & Team Context

Createen MVP is a **Digital Learning Platform MVP** planned across **17 weeks** and **5 phases** (`99` total tasks / `1,180` est. hours):

| Owner | Role | Categories | Tasks | Not Started | In Review | Done | Overdue | Est. Hours |
| :--- | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **JET** | **Backend & DevOps Engineer** | **Backend, DevOps** | **40** | **38** | **2** | **0** | **2** | **500** |
| Meschach | Frontend Engineer | Frontend | 29 | 29 | 0 | 0 | 1 | 382 |
| Joseph | Product Designer | Design | 30 | 30 | 0 | 0 | 2 | 298 |
| **Total** | — | — | **99** | **97** | **2** | **0** | **5** | **1,180** |

### JET Breakdown by Category

| Category | Tasks | Not Started | In Review | Done | Overdue | Est. Hours |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **Backend** | 27 | 27 | 0 | 0 | 0 | 362 |
| **DevOps** | 13 | 11 | 2 | 0 | 2 | 138 |
| **Total (JET)** | **40** | **38** | **2** | **0** | **2** | **500** |

### Payment Milestones

| Milestone | Description | Fee (₦) | Share | Target Week | Target Date | Status |
| :---: | :--- | :---: | :---: | :---: | :---: | :---: |
| **M1** | Commencement — on execution & project start | ₦750,000 | 30% | Week 1 | 22 Nov 2026 | Paid |
| **M2** | Core MVP functionality — completed & demonstrated | ₦750,000 | 30% | Week 9 | 17 Jan 2027 | Pending |
| **M3** | Feature-complete MVP — ready for UAT | ₦625,000 | 25% | Week 13 | 14 Feb 2027 | Pending |
| **M4** | Stabilization complete & final handover | ₦375,000 | 15% | Week 17 | 14 Mar 2027 | Pending |

---

## JET Tasks by Phase & Week

### Phase 1: P1 Discovery & Design (Weeks 1–3 for JET)

#### Week 1 (16 Nov – 22 Nov 2026) — Milestone M1 *(Checkpoint: Kickoff — M1 payment due)*
| ID | Task | Category | Priority | Status | Est. Hours | Due (Fri) | Details |
| :--- | :--- | :--- | :--- | :--- | :---: | :--- | :--- |
| **T-001** | Kickoff, stack & hosting decisions | DevOps | High | In Review *(Overdue)* | 6 | 20 Nov 2026 | Agree tech stack, hosting provider and environments with team |
| **T-002** | Third-party account ownership plan | DevOps | High | In Review *(Overdue)* | 6 | 20 Nov 2026 | Domain, cloud, code repo, payment, video, email accounts under Createen control (§29–30) |

#### Week 2 (23 Nov – 29 Nov 2026) — Milestone M2 *(Focus: Architecture, design system, dev env + CI/CD)*
| ID | Task | Category | Priority | Status | Est. Hours | Due (Fri) | Details |
| :--- | :--- | :--- | :--- | :--- | :---: | :--- | :--- |
| **T-006** | Architecture & API design | Backend | High | Not Started | 12 | 27 Nov 2026 | Stack choice, ERD draft, API style, service boundaries; share major decisions with Createen (§19) |
| **T-007** | Dev & staging environments + CI/CD | DevOps | High | Not Started | 16 | 27 Nov 2026 | Pipelines for build, lint, test, deploy; environment configs |

#### Week 3 (30 Nov – 06 Dec 2026) — Milestone M2 *(DevOps portion)*
| ID | Task | Category | Priority | Status | Est. Hours | Due (Fri) | Details |
| :--- | :--- | :--- | :--- | :--- | :---: | :--- | :--- |
| **T-012** | Staging infrastructure provisioning | DevOps | High | Not Started | 14 | 04 Dec 2026 | Cloud hosting, managed DB, storage, secrets, domain/DNS for staging |

---

### Phase 2: P2 Core Development (Weeks 3–9)

#### Week 3 (30 Nov – 06 Dec 2026) — Milestone M2 *(Backend portion)*
| ID | Task | Category | Priority | Status | Est. Hours | Due (Fri) | Details |
| :--- | :--- | :--- | :--- | :--- | :---: | :--- | :--- |
| **T-013** | Database schema & migrations | Backend | High | Not Started | 16 | 04 Dec 2026 | Users, programs, modules, lessons, enrollments, progress, purchases, certificates |

#### Week 4 (07 Dec – 13 Dec 2026) — Milestone M2 *(Checkpoint: Wireframes approved by Createen)*
| ID | Task | Category | Priority | Status | Est. Hours | Due (Fri) | Details |
| :--- | :--- | :--- | :--- | :--- | :---: | :--- | :--- |
| **T-020** | Authentication system | Backend | High | Not Started | 20 | 11 Dec 2026 | Sign up, login, logout, password hashing, email verification, password reset |
| **T-021** | Roles & access control | Backend | High | Not Started | 8 | 11 Dec 2026 | User vs admin roles, protected routes, admin restrictions |
| **T-022** | API documentation (OpenAPI) | Backend | Medium | Not Started | 6 | 11 Dec 2026 | Publish API contract for Frontend (with Meschach) |

#### Week 5 (14 Dec – 20 Dec 2026) — Milestone M2
| ID | Task | Category | Priority | Status | Est. Hours | Due (Fri) | Details |
| :--- | :--- | :--- | :--- | :--- | :---: | :--- | :--- |
| **T-028** | Programs, modules & lessons API | Backend | High | Not Started | 16 | 18 Dec 2026 | CRUD for admin; read endpoints for learners and public site |
| **T-029** | Transactional email service | Backend | Medium | Not Started | 12 | 18 Dec 2026 | Provider setup, templating, queue/retry plumbing |
| **T-030** | Secrets & access management | DevOps | Medium | Not Started | 6 | 18 Dec 2026 | Secure credential storage; team access per §29 and §35 |

#### Week 6 (21 Dec – 27 Dec 2026) — Milestone M2
| ID | Task | Category | Priority | Status | Est. Hours | Due (Fri) | Details |
| :--- | :--- | :--- | :--- | :--- | :---: | :--- | :--- |
| **T-034** | Video & content delivery | Backend | High | Not Started | 22 | 25 Dec 2026 | Third-party video provider, upload flow, expiring URLs, basic anti-download controls (§10) |
| **T-035** | Enrollment & content-access API | Backend | High | Not Started | 12 | 25 Dec 2026 | Gate lessons and resources by purchase/enrollment |

#### Week 7 (28 Dec 2026 – 03 Jan 2027) — Milestone M2
| ID | Task | Category | Priority | Status | Est. Hours | Due (Fri) | Details |
| :--- | :--- | :--- | :--- | :--- | :---: | :--- | :--- |
| **T-040** | Payment provider integration | Backend | High | Not Started | 20 | 01 Jan 2027 | Agree provider with Createen; payment initiation & verification |
| **T-041** | Payment webhooks & purchase records | Backend | High | Not Started | 14 | 01 Jan 2027 | Signature checks, idempotency, record purchase, grant access, receipts |

#### Week 8 (04 Jan – 10 Jan 2027) — Milestone M2 *(Checkpoint: Design handoff complete)*
| ID | Task | Category | Priority | Status | Est. Hours | Due (Fri) | Details |
| :--- | :--- | :--- | :--- | :--- | :---: | :--- | :--- |
| **T-048** | Progress tracking API | Backend | High | Not Started | 14 | 08 Jan 2027 | Lesson completion, resume position, program progress |
| **T-049** | Admin API | Backend | High | Not Started | 18 | 08 Jan 2027 | Users, programs, modules, lessons, resources, content access, purchases |
| **T-050** | Payment edge cases | Backend | Medium | Not Started | 10 | 08 Jan 2027 | Failed payments, refunds, chargebacks (§11) |

#### Week 9 (11 Jan – 17 Jan 2027) — Milestone M2 *(Checkpoint: M2 target — Core MVP demo)*
| ID | Task | Category | Priority | Status | Est. Hours | Due (Fri) | Details |
| :--- | :--- | :--- | :--- | :--- | :---: | :--- | :--- |
| **T-055** | Monitoring & logging | DevOps | High | Not Started | 12 | 15 Jan 2027 | Uptime checks, error tracking, centralized logs, alerting |
| **T-056** | Backup & recovery | DevOps | High | Not Started | 10 | 15 Jan 2027 | Automated DB backups, restore test, basic recovery runbook |
| **T-057** | Core MVP integration test & staging deploy | Backend | High | Not Started | 12 | 15 Jan 2027 | End-to-end signup → purchase → learn; prep Milestone 2 demo for Createen |

---

### Phase 3: P3 MVP Completion (Weeks 10–13)

#### Week 10 (18 Jan – 24 Jan 2027) — Milestone M3
| ID | Task | Category | Priority | Status | Est. Hours | Due (Fri) | Details |
| :--- | :--- | :--- | :--- | :--- | :---: | :--- | :--- |
| **T-061** | Certificates | Backend | High | Not Started | 18 | 22 Jan 2027 | Completion criteria, PDF generation, storage, download API, notification trigger |
| **T-062** | Analytics — events, aggregates & admin endpoints | Backend | Medium | Not Started | 18 | 22 Jan 2027 | Registrations, enrollments, purchases, revenue, completions, content views (§14) |

#### Week 11 (25 Jan – 31 Jan 2027) — Milestone M3
| ID | Task | Category | Priority | Status | Est. Hours | Due (Fri) | Details |
| :--- | :--- | :--- | :--- | :--- | :---: | :--- | :--- |
| **T-066** | Transactional email flows | Backend | High | Not Started | 14 | 29 Jan 2027 | Registration, verification, reset, purchase, welcome, completion, certificate (§15) |
| **T-067** | Production infrastructure | DevOps | High | Not Started | 16 | 29 Jan 2027 | Prod environment, CDN/caching, scaling basics, hardened network & security groups |

#### Week 12 (01 Feb – 07 Feb 2027) — Milestone M3
| ID | Task | Category | Priority | Status | Est. Hours | Due (Fri) | Details |
| :--- | :--- | :--- | :--- | :--- | :---: | :--- | :--- |
| **T-071** | Security hardening | Backend | High | Not Started | 12 | 05 Feb 2027 | Rate limiting, input validation, CORS, admin lockdown, dependency audit |
| **T-072** | Performance tuning & load sanity test | Backend | Medium | Not Started | 12 | 05 Feb 2027 | Reliable under expected initial usage (§20) |
| **T-073** | Account-sharing discouragement | Backend | Low | Not Started | 8 | 05 Feb 2027 | Reasonable technical measures, e.g. concurrent-session limits (§17) |
| **T-074** | Production deployment dry run | DevOps | High | Not Started | 10 | 05 Feb 2027 | SSL, domain/DNS, release rehearsal and rollback check |

#### Week 13 (08 Feb – 14 Feb 2027) — Milestone M3 *(Checkpoint: M3 target — Feature-complete, enter UAT)*
| ID | Task | Category | Priority | Status | Est. Hours | Due (Fri) | Details |
| :--- | :--- | :--- | :--- | :--- | :---: | :--- | :--- |
| **T-078** | Backend internal QA of major flows | Backend | High | Not Started | 14 | 12 Feb 2027 | Registration, payments, content access, certificates, admin (§24) |
| **T-079** | Production deploy & launch preparation | DevOps | High | Not Started | 12 | 12 Feb 2027 | Go-live readiness — MVP ready to enter UAT (Milestone 3) |
| **T-080** | Technical documentation | Backend | Medium | Not Started | 10 | 12 Feb 2027 | Architecture, API, deployment & infrastructure docs draft (§37) |

---

### Phase 4: P4 User Acceptance Testing (Weeks 14–15)

#### Week 14 (15 Feb – 21 Feb 2027) — Milestone M4 *(Checkpoint: UAT begins — Createen testing)*
| ID | Task | Category | Priority | Status | Est. Hours | Due (Fri) | Details |
| :--- | :--- | :--- | :--- | :--- | :---: | :--- | :--- |
| **T-085** | UAT support — triage backend/infra bugs | Backend | Medium | Not Started | 8 | 19 Feb 2027 | Reproduce and classify bugs from Createen testing |

#### Week 15 (22 Feb – 28 Feb 2027) — Milestone M4 *(Checkpoint: UAT ends — consolidated feedback)*
| ID | Task | Category | Priority | Status | Est. Hours | Due (Fri) | Details |
| :--- | :--- | :--- | :--- | :--- | :---: | :--- | :--- |
| **T-088** | UAT support — hotfix critical backend/infra issues | Backend | High | Not Started | 10 | 26 Feb 2027 | Fix blocking issues found during UAT |

---

### Phase 5: P5 Stabilization & Handover (Weeks 16–17)

#### Week 16 (01 Mar – 07 Mar 2027) — Milestone M4
| ID | Task | Category | Priority | Status | Est. Hours | Due (Fri) | Details |
| :--- | :--- | :--- | :--- | :--- | :---: | :--- | :--- |
| **T-091** | Fix major & important backend issues from UAT | Backend | High | Not Started | 18 | 05 Mar 2027 | Qualifying bugs and agreed corrections (§25–26) |
| **T-092** | Infrastructure review — monitoring, backups, security | DevOps | Medium | Not Started | 8 | 05 Mar 2027 | Final check of alerts, backup restore and access lists |

#### Week 17 (08 Mar – 14 Mar 2027) — Milestone M4 *(Checkpoint: M4 target — Stabilization done & handover)*
| ID | Task | Category | Priority | Status | Est. Hours | Due (Fri) | Details |
| :--- | :--- | :--- | :--- | :--- | :---: | :--- | :--- |
| **T-095** | Minor fixes & final regression | Backend | Medium | Not Started | 8 | 12 Mar 2027 | Last backend refinements and full regression test |
| **T-096** | Final deployment adjustments & launch readiness | DevOps | High | Not Started | 8 | 12 Mar 2027 | Last production tweaks, smoke tests |
| **T-097** | Handover — repo, accounts, credentials & infra docs | DevOps | High | Not Started | 14 | 12 Mar 2027 | Source code & repo access, account transfer, deployment/infra/DB docs, maintenance instructions (§37, §40) |

---

## Core Backend Domain Roadmap (Derived from JET Tasks)

Mapping JET's backend tasks onto this Clean Architecture codebase gives the build sequence:

1. **Foundation & Schema (`T-006`, `T-007`, `T-013`)**
   - Core domain entities & Prisma models: `User`, `Program`, `Module`, `Lesson`, `Resource`, `Enrollment`, `LessonProgress`, `Purchase`, `Certificate`.
   - Validation middleware alignment, OpenAPI specification (`T-022`), CI/CD (`build`, `lint`, `test`, `deploy`).
2. **Auth & RBAC (`T-020`, `T-021`)**
   - Real JWT auth, registration, login, logout, email verification, password reset, `user` vs `admin` roles & protected routes.
3. **Catalog & Transactional Email (`T-028`, `T-029`, `T-066`)**
   - Programs, modules, lessons CRUD (admin) + public/learner read endpoints; real `IEmailService` provider with templates & retry plumbing.
4. **Media & Access Gating (`T-034`, `T-035`)**
   - Third-party video integration, upload flow, expiring signed URLs, anti-download controls, purchase/enrollment gating.
5. **Payments & Webhooks (`T-040`, `T-041`, `T-050`)**
   - Payment initiation & verification, webhook signature verification, idempotent purchase recording, auto-enrollment, receipts, refunds/chargebacks.
6. **Learning Progress & Admin API (`T-048`, `T-049`)**
   - Lesson completion, video resume position, program progress calculation, full admin management endpoints.
7. **Certificates & Analytics (`T-061`, `T-062`)**
   - Completion criteria checks, PDF certificate generation/storage/download, event tracking & admin analytics aggregates.
8. **Hardening, QA & Handover (`T-071`–`T-073`, `T-078`, `T-080`, `T-085`–`T-097`)**
   - Rate limiting, strict input validation, CORS, concurrent-session limits, load sanity testing, UAT bug triage/hotfixes, and final handover.
