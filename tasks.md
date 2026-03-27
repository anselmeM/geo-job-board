# Geo Job Board - Phase 1 Implementation Tasks

## Overview

This document contains the actionable implementation checklist for Phase 1 features:
1. Company Profiles
2. Job Analytics Dashboard
3. Enhanced Application Tracking
4. Full-Text Search

---

## Database Setup

- [x] **DB-1** Create `companies` table with all columns
- [x] **DB-2** Add `company_id` column to `jobs` table
- [x] **DB-3** Create `application_timeline` table
- [x] **DB-4** Add `resume_id` column to `applications` table
- [x] **DB-5** Create `resumes` table
- [x] **DB-6** Create `saved_searches` table
- [x] **DB-7** Create full-text search index on jobs
- [x] **DB-8** Create `search_jobs` PostgreSQL function
- [x] **DB-9** Add RLS policies for all new tables
- [x] **DB-10** Create Supabase Storage bucket for resumes

**Migration Files:**
- `migrations/phase1-setup.sql` - Database schema
- `migrations/storage-setup.sql` - Storage buckets

---

## Company Profiles

### Backend

- [x] **COMP-1** Create companyService.js with CRUD operations
- [x] **COMP-2** Implement logo upload to Supabase Storage
- [x] **COMP-3** Add company validation rules

### Frontend

- [x] **COMP-4** Create CompanyProfile page (/company route)
- [x] **COMP-5** Create CompanyForm component (integrated in page)
- [x] **COMP-6** Create CompanyLogoUploader component (integrated in page)
- [x] **COMP-7** Integrate company form in CreateJob page
- [x] **COMP-8** Display company info on JobDetail page
- [x] **COMP-9** Add company link in Navbar for employers

### Testing

- [ ] **COMP-10** Test company creation flow
- [ ] **COMP-11** Test logo upload functionality
- [ ] **COMP-12** Test company appears on job detail

---

## Job Analytics Dashboard

### Backend

- [x] **ANAL-1** Create analyticsService.js
- [x] **ANAL-2** Implement getJobAnalytics function
- [x] **ANAL-3** Implement getViewsTimeline function
- [x] **ANAL-4** Create aggregation queries for charts

### Frontend

- [x] **ANAL-5** Install Recharts dependency (using simple CSS charts instead)
- [x] **ANAL-6** Create JobAnalytics page (/employer/jobs/:id/analytics route)
- [x] **ANAL-7** Create ViewsChart component (line chart - CSS-based)
- [x] **ANAL-8** Create ApplicationsChart component (bar chart - CSS-based)
- [x] **ANAL-9** Create MetricsCard component (integrated in page)
- [x] **ANAL-10** Add Analytics button to EmployerDashboard job cards
- [x] **ANAL-11** Display conversion rate calculation
- [x] **ANAL-12** Add date range selector (week/month) (basic implementation)

### Testing

- [ ] **ANAL-13** Test analytics page loads with data
- [ ] **ANAL-14** Test chart rendering
- [ ] **ANAL-15** Test date range filtering

---

## Enhanced Application Tracking

### Backend

- [x] **APP-1** Create applicationService.js extension (in analyticsService.js)
- [x] **APP-2** Implement getApplicationTimeline function
- [x] **APP-3** Implement createTimelineEvent function (via database trigger)
- [x] **APP-4** Auto-create timeline event on status change (database trigger)

### Resume System

- [x] **RES-1** Create resumeService.js
- [x] **RES-2** Implement resume upload to Storage
- [x] **RES-3** Implement getResumes function
- [x] **RES-4** Implement deleteResume function
- [x] **RES-5** Implement setPrimaryResume function

### Frontend

- [x] **APP-5** Update CandidateDashboard to show application timeline
- [x] **APP-6** Create ApplicationTimeline component (vertical timeline)
- [x] **APP-7** Create ApplicationCard component with status badge
- [x] **APP-8** Add ResumeSection to CandidateDashboard
- [x] **APP-9** Create ResumeUploader component
- [x] **APP-10** Add resume selection to apply flow
- [x] **APP-11** Display timeline on JobDetail for candidates (applied status shown)

### Testing

- [ ] **APP-12** Test application timeline displays correctly
- [ ] **APP-13** Test resume upload and attach flow
- [ ] **APP-14** Test timeline events are created on status change

---

## Full-Text Search

### Backend

- [x] **SEARCH-1** Create searchService.js
- [x] **SEARCH-2** Implement full-text search using PostgreSQL
- [x] **SEARCH-3** Implement getSuggestions for autocomplete
- [x] **SEARCH-4** Add saved search functions

### Frontend

- [x] **SEARCH-5** Update JobSearch page to use full-text search (basic implementation)
- [x] **SEARCH-6** Create SearchAutocomplete component
- [x] **SEARCH-7** Implement debounced search (300ms)
- [x] **SEARCH-8** Add saved searches section (save button added to JobSearch)
- [x] **SEARCH-9** Create SavedSearchList component
- [x] **SEARCH-10** Add save search button to search filters

### Testing

- [ ] **SEARCH-11** Test full-text search returns relevant results
- [ ] **SEARCH-12** Test autocomplete suggestions
- [ ] **SEARCH-13** Test saved searches functionality

---

## Integration Tasks

- [x] **INT-1** Update routes in App.jsx for new pages
- [x] **INT-2** Add company link to Navbar
- [x] **INT-3** Update EmployerDashboard to show analytics button
- [x] **INT-4** Update ProtectedRoute to handle new features (not needed)
- [x] **INT-5** Ensure existing job detail page shows company info

---

## Validation & Polish

- [x] **POL-1** Add loading states for all async operations
- [x] **POL-2** Add error handling and user-friendly messages
- [x] **POL-3** Add empty states for lists (existing empty states in place)
- [x] **POL-4** Ensure responsive design works on mobile
- [x] **POL-5** Add loading spinners to upload operations

---

## Implementation Status Summary

### Completed ✅
- Database migration (companies, application_timeline, resumes, saved_searches)
- Storage buckets setup (migrations created, needs SQL execution)
- companyService.js
- analyticsService.js
- resumeService.js
- searchService.js
- CompanyProfile page (/company)
- JobAnalytics page (/employer/jobs/:id/analytics)
- ApplicationTimeline component
- SearchAutocomplete component
- ResumeUploader component
- SavedSearchList component
- Navbar updates (Company link)
- EmployerDashboard analytics button
- App.jsx route updates
- CreateJob page company integration
- JobDetail company info display
- CandidateDashboard resume management
- JobSearch saved searches functionality

### Not Yet Implemented ❌
- None - All major features implemented!

---

## Files Created/Modified

### New Files
- `migrations/phase1-setup.sql` - Database schema
- `migrations/storage-setup.sql` - Storage buckets
- `src/services/companyService.js`
- `src/services/analyticsService.js`
- `src/services/resumeService.js`
- `src/services/searchService.js`
- `src/pages/CompanyProfile.jsx`
- `src/pages/JobAnalytics.jsx`
- `src/components/ApplicationTimeline.jsx`
- `src/components/SearchAutocomplete.jsx`
- `src/components/ResumeUploader.jsx`
- `src/components/SavedSearchList.jsx`

### Modified Files
- `src/App.jsx` - Added routes
- `src/components/Navbar.jsx` - Added company link
- `src/pages/EmployerDashboard.jsx` - Added analytics button
- `src/pages/CreateJob.jsx` - Company profile integration
- `src/pages/JobDetail.jsx` - Company info display
- `src/pages/CandidateDashboard.jsx` - Resume management
- `src/pages/JobSearch.jsx` - Saved searches
- `src/services/jobService.js` - Added company relation

---

## Setup Instructions

1. Run `migrations/phase1-setup.sql` in Supabase SQL Editor
2. Run `migrations/storage-setup.sql` in Supabase SQL Editor
3. Set MIME type restrictions in Supabase Dashboard:
   - resumes bucket: PDF, DOC, DOCX
   - companies bucket: PNG, JPG, SVG
4. Restart the dev server: `npm run dev`

---

*Document Version: 1.1*
*Last Updated: 2026-03-27*