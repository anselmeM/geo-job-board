# GeoJobs Improvement Roadmap

Master tracker for all planned improvements. Check off items as they're completed.

## Priority Legend

- 🔴 **High** — Security, critical performance, data integrity
- 🟡 **Medium** — Architecture, testing, UX
- 🟢 **Low** — Polish, DX, nice-to-haves

---

## Status Tracker

| #   | Item                                          | Category     | Priority | Status |
| --- | --------------------------------------------- | ------------ | -------- | ------ |
| 1   | Sanitize innerHTML in JobMap popups           | Security     | 🔴       | ✅     |
| 2   | Audit & enforce Supabase RLS in code          | Security     | 🔴       | ✅     |
| 3   | Rate-limit / debounce geocoding calls         | Security     | 🔴       | ✅     |
| 4   | Replace `prompt()` with proper modal          | Security     | 🟡       | ✅     |
| 5   | Add CSP headers / external resource audit     | Security     | 🟢       | ✅     |
| 6   | Split useJobs.js into focused hook files      | Architecture | 🟡       | ✅     |
| 7   | Move direct Supabase calls into service layer | Architecture | 🟡       | ✅     |
| 8   | Add TypeScript (incremental migration)        | Architecture | 🟢       | ⬜     |
| 9   | Extract shared form components                | Architecture | 🟡       | ✅     |
| 10  | Centralize error handling pattern             | Architecture | 🟡       | ✅     |
| 11  | Move geocodingService to own file             | Architecture | 🟢       | ✅     |
| 12  | Move distance filtering to PostGIS/RPC        | Performance  | 🔴       | ✅     |
| 13  | Add pagination to job listings                | Performance  | 🔴       | ✅     |
| 14  | Debounce search autocomplete                  | Performance  | 🟡       | ✅     |
| 15  | Fix fake analytics timeline data              | Performance  | 🟡       | ✅     |
| 16  | Lazy-load Leaflet/JobMap component            | Performance  | 🟢       | ✅     |
| 17  | Memoize/virtualize job list items             | Performance  | 🟢       | ✅     |
| 18  | Add page-level integration tests              | Testing      | 🟡       | ✅     |
| 19  | Add hook tests (renderHook)                   | Testing      | 🟡       | ✅     |
| 20  | Add E2E tests (Playwright)                    | Testing      | 🟡       | ✅     |
| 21  | Add accessibility tests (jest-axe)            | Testing      | 🟢       | ✅     |
| 22  | Add responsive mobile navbar                  | UX           | 🟡       | ✅     |
| 23  | Show map on mobile (collapsible/tabs)         | UX           | 🟡       | ✅     |
| 24  | Add skeleton loaders                          | UX           | 🟡       | ✅     |
| 25  | Add empty state illustrations                 | UX           | 🟢       | ✅     |
| 26  | Add keyboard navigation & focus styles        | UX           | 🟢       | ✅     |
| 27  | Replace prompt() with modal (see #4)          | UX           | 🟡       | ✅     |
| 28  | Add "Back to top" button                      | UX           | 🟢       | ✅     |
| 29  | Add dynamic page titles & meta tags           | SEO          | 🟢       | ✅     |
| 30  | Add JobPosting JSON-LD structured data        | SEO          | 🟢       | ✅     |
| 31  | Consider SSR for job pages                    | SEO          | 🟢       | ⬜     |
| 32  | Create .env.example file                      | DevOps       | 🟡       | ✅     |
| 33  | Set up .husky directory & hooks               | DevOps       | 🟡       | ✅     |
| 34  | Create commitlint.config.js                   | DevOps       | 🟡       | ✅     |
| 35  | Add engines field to package.json             | DevOps       | 🟢       | ✅     |
| 36  | Add Prettier configuration                    | DevOps       | 🟢       | ✅     |
| 37  | Add Storybook for components                  | DevOps       | 🟢       | ⬜     |
| 38  | Add soft deletes to jobs                      | Data         | 🟡       | ✅     |
| 39  | Add job expiration filtering                  | Data         | 🔴       | ✅     |
| 40  | Wire up search_jobs() RPC properly            | Data         | 🟡       | ✅     |
| 41  | Add useToggleFavorite mutation hook           | Data         | 🟡       | ✅     |
| 42  | Add application status mutation               | Data         | 🟡       | ✅     |
| 43  | Remove denormalized company_name from jobs    | Data         | 🟡       | ✅     |
| 44  | Move cluster CSS out of JSX into stylesheet   | UI           | 🟢       | ✅     |
| 45  | Add dark mode support                         | UI           | 🟢       | ✅     |
| 46  | Add print styles for job detail               | UI           | 🟢       | ✅     |
| 47  | Make footer copyright year dynamic            | UI           | 🟢       | ✅     |
| 48  | Configure custom SMTP for Supabase Auth       | DevOps       | 🔴       | ⬜     |
| 49  | Set Auth Site/Redirect URLs for production    | DevOps       | 🔴       | ⬜     |
| 50  | Enable leaked-password protection             | Security     | 🟡       | ⬜     |
| 51  | Deploy to production host with domain + env   | DevOps       | 🔴       | ⬜     |
| 52  | Replace demo seed content with real listings  | Data         | 🔴       | ⬜     |
| 53  | Legal review of Privacy Policy / Terms        | Security     | 🟡       | ⬜     |
| 54  | Mobile apply flow in /mobile job detail       | UX           | 🟡       | ⬜     |
| 55  | Mobile chat backend (messages + RLS + UI)     | Data         | 🟡       | ⬜     |
| 56  | Real mobile resume upload (replace fake flow) | UX           | 🟡       | ⬜     |
| 57  | Email notifications (application + status)    | Data         | 🟡       | ⬜     |
| 58  | In-app password change for signed-in users    | UX           | 🟡       | ⬜     |
| 59  | Self-serve account deletion                   | Data         | 🟡       | ⬜     |
| 60  | Candidate resume preview from dashboard       | UX           | 🟢       | ⬜     |
| 61  | Application timeline view for candidates      | UX           | 🟢       | ⬜     |
| 62  | Quick-save bookmark on job search rows        | UX           | 🟢       | ⬜     |
| 63  | Job alerts from saved searches                | Data         | 🟢       | ⬜     |
| 64  | Error monitoring and product analytics        | DevOps       | 🟡       | ⬜     |
| 65  | Companies directory from live companies data  | UX           | 🟢       | ⬜     |
| 66  | Salary insights from live job salary ranges   | Data         | 🟢       | ⬜     |
| 67  | Community boards feature                      | UX           | 🟢       | ⬜     |

---

## Completed Since Roadmap Creation (Dec 2026)

- Clean white/green design system replaces the editorial theme; Glassdoor-pattern
  landing, two-pane job search (list + map/detail preview), two-pane employer
  My Jobs, and two-pane candidate Saved/Applications dashboard
- Auth gating: app pages require sign-in (landing, login, register, password
  reset, and legal pages stay public), with return-to after login/register
- Privacy Policy and Terms of Service pages, linked from footer and Register
- Employer resume access: RLS/storage/profile policies scoped to actual
  applications, plus an Applications section (resume signed URLs, status
  management) on Job Analytics
- Supabase paused project restored via MCP; schema repairs applied and mirrored
  in repo SQL (PostGIS in extensions schema, storage owner policies,
  search_path hardening, FK indexes, timeline trigger SECURITY DEFINER fix)
- Live end-to-end apply verification (candidate apply, duplicate blocked,
  employer status update writes timeline row)

---

## Execution Order

### Phase 1 — Security & Critical Performance (🔴)

Items: #1, #2, #3, #12, #13, #39

### Phase 2 — Architecture & Data Integrity (🟡)

Items: #6, #7, #9, #10, #38, #40, #41, #42, #43

### Phase 3 — Testing & UX (🟡)

Items: #4, #14, #15, #18, #19, #22, #23, #24, #32, #33, #34

### Phase 4 — Polish & DX (🟢)

Items: #5, #8, #11, #16, #17, #20, #21, #25, #26, #28, #29, #30, #31, #35, #36, #37, #44, #45, #46, #47

### Phase 5 — Launch Blockers & Product Gaps

Launch first: Items #48, #49, #51, #52 (SMTP, redirect URLs, deploy, real content),
then #50 and #53 (leaked-password protection, legal review), then product gaps
#54–#64, then optional features #65–#67. Note #57 and #63 depend on #48 (SMTP).
