# Geo Job Board - Phase 1 Requirements

## Project Overview

**Project Name:** Geo Job Board - Phase 1 Expansion  
**Project Type:** Full-stack web application (React + Supabase)  
**Phase Focus:** Immediate priority features for MVP enhancement

---

## Scope

This phase implements the following features:

1. Company Profiles (employer branding)
2. Enhanced Application Tracking (candidate timeline)
3. Job Analytics Dashboard (employer insights)
4. Full-Text Search (improved job discovery)

---

## User Stories

### Employer User Stories - Company Profiles

| ID    | Story                                                                                                                                | Priority    |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------ | ----------- |
| E-CP1 | As an employer, I want to create a company profile with logo, description, and website so that candidates can learn about my company | Must Have   |
| E-CP2 | As an employer, I want to edit my company profile so I can keep information current                                                  | Must Have   |
| E-CP3 | As an employer, I want to link my company to my job postings so they appear branded                                                  | Must Have   |
| E-CP4 | As an employer, I want to add company size and industry tags so candidates can find my company                                       | Should Have |

### Employer User Stories - Analytics

| ID    | Story                                                                      | Priority    |
| ----- | -------------------------------------------------------------------------- | ----------- |
| E-AN1 | As an employer, I want to see how many views my job postings have received | Must Have   |
| E-AN2 | As an employer, I want to see how many candidates have applied to my jobs  | Must Have   |
| E-AN3 | As an employer, I want to see a timeline of views over time                | Should Have |
| E-AN4 | As an employer, I want to see where candidates are located geographically  | Should Have |
| E-AN5 | As an employer, I want to compare my jobs' performance                     | Could Have  |

### Candidate User Stories - Application Tracking

| ID    | Story                                                                                             | Priority    |
| ----- | ------------------------------------------------------------------------------------------------- | ----------- |
| C-AT1 | As a candidate, I want to see the status of my applications (pending, viewed, accepted, rejected) | Must Have   |
| C-AT2 | As a candidate, I want to see a timeline of my application status changes                         | Should Have |
| C-AT3 | As a candidate, I want to attach a specific resume to my application                              | Should Have |
| C-AT4 | As a candidate, I want to add personal notes to my applications                                   | Could Have  |

### Candidate User Stories - Search

| ID    | Story                                                                                                | Priority    |
| ----- | ---------------------------------------------------------------------------------------------------- | ----------- |
| C-SR1 | As a candidate, I want to search jobs using full-text search on title, description, and company name | Must Have   |
| C-SR2 | As a candidate, I want to see search suggestions as I type                                           | Should Have |
| C-SR3 | As a candidate, I want to save my search criteria for later use                                      | Should Have |

---

## Business Logic

### Company Profiles

1. **Creation:** Employer creates company profile linked to their profile ID
2. **Association:** Jobs can optionally link to a company profile
3. **Display:** Company info shown on job detail page and company directory
4. **Updates:** Employer can update company info; changes reflect on all associated jobs

### Job Analytics

1. **View Tracking:** Increment view_count on job detail page visit (already implemented)
2. **Application Tracking:** Count applications per job (already partially implemented)
3. **Time-series Data:** Aggregate views by day/week for charts
4. **Geographic Data:** Aggregate candidate locations from applications
5. **Metrics:**
   - Total views
   - Unique views (distinct users)
   - Application count
   - Views-to-applications ratio (conversion rate)

### Application Timeline

1. **Status Events:** Create timeline events when status changes
2. **Candidate View:** Show chronological timeline of status changes
3. **Resume Attachment:** Allow candidate to attach resume at application time
4. **Notes:** Allow candidate to add personal notes to applications

### Full-Text Search

1. **Indexing:** Use PostgreSQL full-text search on jobs table
2. **Search Fields:** title, description, company_name, location_city, location_country
3. **Ranking:** Rank results by relevance
4. **Autocomplete:** Debounced search suggestions
5. **Saved Searches:** Store search criteria for candidates

---

## Edge Cases

| Scenario                                     | Handling                                               |
| -------------------------------------------- | ------------------------------------------------------ |
| Employer with no company profile creates job | Jobs can still be created without company association  |
| Company profile deleted with associated jobs | Jobs remain, company info shown as "Unknown Company"   |
| No applications on a job                     | Analytics show 0 with encouraging message              |
| Search returns no results                    | Show "No jobs found" with suggestion to broaden search |
| Resume upload fails                          | Show error, allow retry                                |
| Large resume file                            | Reject files > 5MB with clear error message            |

---

## Technical Constraints

- Frontend: React 19 + Vite + Tailwind CSS v4
- Backend: Supabase (PostgreSQL, Auth, Storage)
- Charts: Recharts for analytics visualization
- File uploads: Supabase Storage for resumes
- No new external services in this phase

---

## Security Constraints

- Only employers can create/edit company profiles they own
- Employers can only see analytics for their own jobs
- Candidates can only see their own applications
- Candidates can only see their own application timeline
- Resume files must be validated for type and size
- All RLS policies enforced

---

## Database Schema Additions

### Table: companies

| Column      | Type        | Constraints                       | Description         |
| ----------- | ----------- | --------------------------------- | ------------------- |
| id          | UUID        | PRIMARY KEY                       | Company ID          |
| employer_id | UUID        | NOT NULL, REFERENCES profiles(id) | Owner employer      |
| name        | TEXT        | NOT NULL                          | Company name        |
| logo_url    | TEXT        |                                   | Company logo URL    |
| description | TEXT        |                                   | Company description |
| website     | TEXT        |                                   | Company website     |
| size        | TEXT        |                                   | Company size range  |
| industry    | TEXT[]      |                                   | Industry categories |
| created_at  | TIMESTAMPTZ | DEFAULT now()                     | Creation timestamp  |
| updated_at  | TIMESTAMPTZ | DEFAULT now()                     | Last update         |

### Table: application_timeline

| Column         | Type        | Constraints                           | Description          |
| -------------- | ----------- | ------------------------------------- | -------------------- |
| id             | UUID        | PRIMARY KEY                           | Event ID             |
| application_id | UUID        | NOT NULL, REFERENCES applications(id) | Related application  |
| status         | TEXT        | NOT NULL                              | Status at this point |
| note           | TEXT        |                                       | Optional note        |
| created_at     | TIMESTAMPTZ | DEFAULT now()                         | When event occurred  |

### Table: resumes

| Column       | Type        | Constraints                       | Description           |
| ------------ | ----------- | --------------------------------- | --------------------- |
| id           | UUID        | PRIMARY KEY                       | Resume ID             |
| candidate_id | UUID        | NOT NULL, REFERENCES profiles(id) | Owner candidate       |
| filename     | TEXT        | NOT NULL                          | Original filename     |
| storage_path | TEXT        | NOT NULL                          | Supabase storage path |
| is_primary   | BOOLEAN     | DEFAULT false                     | Default resume        |
| created_at   | TIMESTAMPTZ | DEFAULT now()                     | Upload timestamp      |

### Table: saved_searches

| Column       | Type        | Constraints                       | Description        |
| ------------ | ----------- | --------------------------------- | ------------------ |
| id           | UUID        | PRIMARY KEY                       | Search ID          |
| candidate_id | UUID        | NOT NULL, REFERENCES profiles(id) | Owner              |
| name         | TEXT        | NOT NULL                          | User-defined name  |
| search_query | JSONB       | NOT NULL                          | Search parameters  |
| created_at   | TIMESTAMPTZ | DEFAULT now()                     | Creation timestamp |

---

## Success Criteria

1. Employers can create and manage company profiles
2. Company logos display on job detail pages
3. Employers can view job analytics with charts
4. Candidates can see application status timeline
5. Candidates can upload and attach resumes
6. Full-text search returns relevant results
7. Search suggestions appear while typing
8. All features work without critical errors
