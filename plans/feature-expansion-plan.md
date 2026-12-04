# Geo Job Board - Feature Expansion Plan

## Current State

The Geo Job Board currently supports:

- ✅ User authentication (employer/candidate roles)
- ✅ Job posting with location (geocoded addresses)
- ✅ Job search with filters (type, salary, distance)
- ✅ Interactive map with job markers
- ✅ Favorites system for candidates
- ✅ Basic application tracking

---

## Expansion Roadmap

### Phase 1: Candidate Experience Enhancement

#### 1.1 Resume/Candidate Profile Management

| Feature             | Description                                             | Priority    |
| ------------------- | ------------------------------------------------------- | ----------- |
| Resume Upload       | Upload PDF/DOCX resumes to Supabase Storage             | Should Have |
| Profile Visibility  | Toggle public/private profile for employers to discover | Should Have |
| Skills Verification | Tag skills as verified (self-attested)                  | Could Have  |
| Work History        | Add employment history timeline                         | Could Have  |
| Education Section   | Add education background                                | Could Have  |

**Technical Requirements:**

- Supabase Storage bucket for resumes
- New `resumes` table in database
- File type validation (PDF, DOCX max 5MB)
- PDF text extraction for search indexing

#### 1.2 Job Alerts & Notifications

| Feature            | Description                                   | Priority    |
| ------------------ | --------------------------------------------- | ----------- |
| Email Job Alerts   | Receive daily/weekly emails for matching jobs | Should Have |
| Push Notifications | In-app notifications for new matching jobs    | Could Have  |
| Keyword Alerts     | Save search criteria as alerts                | Should Have |
| Salary Alert       | Notify when jobs above threshold appear       | Could Have  |
| Company Alerts     | Follow companies for new postings             | Could Have  |

**Technical Requirements:**

- New `job_alerts` table
- Background job processing (Supabase Edge Functions)
- Email service integration (SendGrid/Resend)
- Notification preferences in profile

#### 1.3 Application Tracking & Management

| Feature              | Description                            | Priority    |
| -------------------- | -------------------------------------- | ----------- |
| Application Timeline | Visual timeline of application status  | Must Have   |
| Resume attachment    | Attach specific resume per application | Should Have |
| Follow-up Reminders  | Schedule follow-up reminders           | Could Have  |
| Application Notes    | Add personal notes to applications     | Could Have  |
| Rejection Feedback   | See reason for rejection (if provided) | Could Have  |

**Technical Requirements:**

- Enhanced `applications` table with timeline events
- New `application_notes` table
- Status change notifications

#### 1.4 Interview Scheduling

| Feature              | Description                      | Priority   |
| -------------------- | -------------------------------- | ---------- |
| Calendar Integration | Connect Google Calendar/Outlook  | Could Have |
| Interview Slots      | Employers define available slots | Could Have |
| Booker UI            | Candidates book interview time   | Could Have |
| Video Meeting Link   | Auto-generate meet/jitsi link    | Could Have |
| Timezone Handling    | Display times in user's timezone | Must Have  |

**Technical Requirements:**

- New `interview_schedules` table
- OAuth for calendar integration
- Timezone conversion utilities

---

### Phase 2: Employer Features

#### 2.1 Company Profiles

| Feature             | Description                   | Priority    |
| ------------------- | ----------------------------- | ----------- |
| Company Logo        | Upload company logo           | Must Have   |
| Company Description | About page for company        | Should Have |
| Company Website     | Link to company site          | Must Have   |
| Company Size        | Employee count range          | Should Have |
| Industry Tags       | Industry categorization       | Should Have |
| Company Photos      | Gallery of office/team photos | Could Have  |
| Company Video       | Company intro video embed     | Could Have  |

**Technical Requirements:**

- New `companies` table (linked to employer profiles)
- Supabase Storage for logos/photos
- Company verification badge

#### 2.2 Applicant Tracking System (ATS)

| Feature             | Description                         | Priority    |
| ------------------- | ----------------------------------- | ----------- |
| Kanban Board        | Drag-drop applicants through stages | Should Have |
| Bulk Actions        | Move/email multiple candidates      | Could Have  |
| Rating System       | Star rate candidates                | Should Have |
| Notes & Tags        | Add notes and tags to candidates    | Should Have |
| Interview Scoring   | Score candidates on criteria        | Could Have  |
| Rejection Templates | Pre-written rejection messages      | Could Have  |
| Automated Filters   | Auto-reject based on criteria       | Could Have  |

**Technical Requirements:**

- New `applicant_stages` table
- Enhanced `applications` with stage reference
- Real-time updates (Supabase subscriptions)

#### 2.3 Job Analytics Dashboard

| Feature             | Description                            | Priority    |
| ------------------- | -------------------------------------- | ----------- |
| View Analytics      | Views over time, unique vs repeat      | Must Have   |
| Application Stats   | Applications per job, source breakdown | Must Have   |
| Apply Rate          | Views to applications conversion       | Should Have |
| Geographic Insights | Where applicants are located           | Should Have |
| Salary Benchmark    | Compare to similar jobs                | Could Have  |
| Competitor Jobs     | Similar jobs from other companies      | Could Have  |

**Technical Requirements:**

- Enhanced job view tracking
- Analytics aggregation functions
- Charts library (Recharts/Chart.js)

#### 2.4 Employer Branding Tools

| Feature           | Description                       | Priority    |
| ----------------- | --------------------------------- | ----------- |
| Branded Job Pages | Custom colors per company         | Could Have  |
| Talent Pool       | Save candidates for future jobs   | Should Have |
| Company Reviews   | Past employees can review company | Could Have  |
| Quick Apply Links | Share jobs externally             | Must Have   |

---

### Phase 3: Platform Features

#### 3.1 Messaging System

| Feature              | Description                         | Priority    |
| -------------------- | ----------------------------------- | ----------- |
| Direct Messaging     | Chat between employer and candidate | Should Have |
| Message Templates    | Quick reply templates               | Could Have  |
| File Attachments     | Share documents in chat             | Could Have  |
| Read Receipts        | See if message was read             | Could Have  |
| Interview Scheduling | Schedule via chat                   | Could Have  |

**Technical Requirements:**

- New `conversations` and `messages` tables
- Real-time with Supabase subscriptions
- File upload in messages
- Notification on new message

#### 3.2 Payment System (Freemium Model)

| Feature               | Description                | Priority   |
| --------------------- | -------------------------- | ---------- |
| Job Posting Credits   | Buy credits to post jobs   | Could Have |
| Premium Job Slots     | Featured/urgent job badges | Could Have |
| Employer Subscription | Monthly subscription plans | Could Have |
| Candidate Premium     | Premium candidate features | Could Have |
| Invoice System        | Billing and invoicing      | Could Have |

**Technical Requirements:**

- Stripe integration
- New `subscriptions` and `payments` tables
- Webhook handling for payment events

#### 3.3 Admin Dashboard

| Feature            | Description                  | Priority    |
| ------------------ | ---------------------------- | ----------- |
| User Management    | View/manage all users        | Should Have |
| Job Moderation     | Approve/reject job postings  | Should Have |
| Content Flags      | Handle reported content      | Should Have |
| Analytics Platform | Platform-wide usage metrics  | Should Have |
| Pricing Management | Configure subscription plans | Could Have  |
| Email Templates    | Platform email customization | Could Have  |

**Technical Requirements:**

- Admin role in RLS policies
- New `admin_logs` table
- Dashboard UI with charts

#### 3.4 Search Enhancement

| Feature          | Description                 | Priority    |
| ---------------- | --------------------------- | ----------- |
| Full-Text Search | PostgreSQL full-text search | Should Have |
| Autocomplete     | Search suggestions          | Should Have |
| Search History   | Recent searches saved       | Could Have  |
| Boolean Search   | AND/OR/NOT operators        | Could Have  |
| Saved Searches   | Re-run searches easily      | Should Have |

#### 3.5 API & Integrations

| Feature            | Description                       | Priority   |
| ------------------ | --------------------------------- | ---------- |
| REST API           | Public API for integrations       | Could Have |
| Webhooks           | Event notifications for 3rd party | Could Have |
| LinkedIn Import    | Import LinkedIn profile           | Could Have |
| Indeed Integration | Cross-post to Indeed              | Could Have |
| Greenhouse Sync    | Sync with ATS                     | Could Have |

---

### Phase 4: Advanced Features

#### 4.1 AI-Powered Features

| Feature           | Description                    | Priority   |
| ----------------- | ------------------------------ | ---------- |
| Job Matching      | AI matching score for jobs     | Could Have |
| Resume Parsing    | Auto-extract info from resumes | Could Have |
| Salary Prediction | Suggested salary based on data | Could Have |
| Smart Alerts      | AI-curated job recommendations | Could Have |
| Chatbot           | AI assistant for candidates    | Could Have |

#### 4.2 Social Features

| Feature               | Description                  | Priority    |
| --------------------- | ---------------------------- | ----------- |
| Share Jobs            | Share to social media        | Must Have   |
| Employee Referrals    | Refer employees for rewards  | Could Have  |
| Recommendation Engine | "People who viewed this job" | Could Have  |
| Company Follow        | Follow companies             | Should Have |

#### 4.3 Mobile Experience

| Feature            | Description               | Priority   |
| ------------------ | ------------------------- | ---------- |
| Mobile App         | React Native/Expo app     | Could Have |
| PWA Support        | Progressive web app       | Could Have |
| Push Notifications | Mobile push notifications | Could Have |
| Offline Mode       | View saved jobs offline   | Could Have |

---

## Implementation Priority Matrix

### Immediate (Next Sprint)

1. Company Profiles (logos, description, website)
2. Enhanced application tracking (timeline)
3. Job analytics for employers
4. Full-text search

### Short-term (1-3 months)

5. Resume upload to storage
6. Email job alerts
7. Messaging system
8. Kanban ATS
9. Admin dashboard basics

### Medium-term (3-6 months)

10. Payment/subscription system
11. AI matching features
12. Mobile PWA
13. API access

### Long-term (6+ months)

14. Video interview scheduling
15. Mobile native app
16. Advanced AI features
17. Third-party integrations

---

## Database Schema Additions

### New Tables Required

```sql
-- Companies (Phase 2)
CREATE TABLE companies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  employer_id UUID REFERENCES profiles(id),
  name TEXT NOT NULL,
  logo_url TEXT,
  description TEXT,
  website TEXT,
  size TEXT,
  industry TEXT[],
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Job Alerts (Phase 1)
CREATE TABLE job_alerts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  candidate_id UUID REFERENCES profiles(id),
  keywords TEXT[],
  location_lat DECIMAL(10,8),
  location_lng DECIMAL(11,8),
  radius_km INTEGER,
  salary_min INTEGER,
  job_type TEXT,
  frequency TEXT DEFAULT 'daily',
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Conversations (Phase 3)
CREATE TABLE conversations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  job_id UUID REFERENCES jobs(id),
  employer_id UUID REFERENCES profiles(id),
  candidate_id UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Messages (Phase 3)
CREATE TABLE messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID REFERENCES conversations(id),
  sender_id UUID REFERENCES profiles(id),
  content TEXT NOT NULL,
  is_read BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Resumes (Phase 1)
CREATE TABLE resumes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  candidate_id UUID REFERENCES profiles(id),
  filename TEXT NOT NULL,
  storage_path TEXT NOT NULL,
  is_primary BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now()
);
```

---

## Technology Recommendations

| Addition     | Library/Service               | Purpose                |
| ------------ | ----------------------------- | ---------------------- |
| Charts       | Recharts or Chart.js          | Analytics dashboards   |
| PDF Handling | react-pdf                     | Resume preview         |
| Email        | Resend or SendGrid            | Transactional emails   |
| Payments     | Stripe                        | Subscriptions/payments |
| Calendar     | Google Calendar API           | Interview scheduling   |
| Maps         | Mapbox (upgrade from Leaflet) | Enhanced map features  |
| Search       | Algolia or Elasticsearch      | Advanced search        |
| SMS          | Twilio                        | Phone notifications    |

---

## Migration Strategy

1. **Add new tables incrementally** - Don't rewrite everything at once
2. **Feature flags** - Toggle new features on/off
3. **Backward compatibility** - Keep existing features working
4. **Database migrations** - Use Supabase migrations
5. **Phased rollout** - Deploy features to small user groups first

---

## Estimated Complexity

| Phase   | Features    | Complexity  |
| ------- | ----------- | ----------- |
| Phase 1 | 12 features | Medium      |
| Phase 2 | 13 features | Medium-High |
| Phase 3 | 15 features | High        |
| Phase 4 | 8 features  | Very High   |

---

## Next Steps

1. **Approve this plan** - Confirm which phases to prioritize
2. **Create requirements.md** - Detailed specs for first phase
3. **Create design.md** - Technical architecture for first phase
4. **Create tasks.md** - Actionable implementation checklist
5. **Begin implementation** - Switch to code mode

---

_Document Version: 1.0_
_Last Updated: 2026-03-27_
