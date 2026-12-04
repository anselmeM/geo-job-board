# Data & Backend Improvements

## #38 — Add soft deletes to jobs

**Priority:** 🟡 Medium  
**File:** `src/services/jobService.js` (line 131)  
**Problem:** `deleteJob()` does a hard delete. No audit trail, no recovery.
**Fix:** Add `deleted_at` timestamp column. Change delete to update:

```js
async deleteJob(id) {
  const { error } = await supabase
    .from('jobs')
    .update({ deleted_at: new Date().toISOString(), is_active: false })
    .eq('id', id)
  if (error) throw error
}
```

Update all queries to filter `.is('deleted_at', null)`.

---

## #39 — Add job expiration filtering

**Priority:** 🔴 High  
**Files:** `src/services/jobService.js`, `src/services/searchService.js`  
**Problem:** Jobs with past `application_deadline` still show as active. No expiration logic.
**Fix:** Add filter to all job queries:

```js
query = query.or(
  `application_deadline.is.null,application_deadline.gte.${new Date().toISOString()}`,
)
```

Or add a Supabase scheduled function to auto-deactivate expired jobs.

---

## #40 — Wire up search_jobs() RPC properly

**Priority:** 🟡 Medium  
**File:** `src/services/searchService.js` (lines 184-208)  
**Problem:** `advancedSearch()` tries the RPC but silently falls back to basic `ilike` search. The RPC function may not exist.
**Fix:**

- Ensure `search_jobs()` SQL function is created (in migrations)
- Add proper error logging for RPC failures
- Make `advancedSearch` the primary method, basic search the fallback

---

## #41 — Add useToggleFavorite mutation hook

**Priority:** 🟡 Medium  
**File:** `src/hooks/useJobs.js`  
**Problem:** `useSavedJobs` reads favorites but there's no mutation hook to toggle. Favorite logic is scattered in components.
**Fix:** Add to `useJobs.js`:

```js
export function useToggleFavorite() {
  const queryClient = useQueryClient()
  const { user } = useAuth()
  return useMutation({
    mutationFn: async ({ jobId, isFavorited }) => {
      if (isFavorited) {
        await supabase.from('favorites').delete().eq('candidate_id', user.id).eq('job_id', jobId)
      } else {
        await supabase.from('favorites').insert({ candidate_id: user.id, job_id: jobId })
      }
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['savedJobs'] }),
  })
}
```

---

## #42 — Add application status mutation

**Priority:** 🟡 Medium  
**Problem:** No way for employers to update application status (pending → viewed → accepted/rejected).
**Fix:** Add to service and hooks:

- `jobService.updateApplicationStatus(applicationId, status)`
- `useUpdateApplicationStatus()` mutation hook
- Employer UI for status management

---

## #43 — Remove denormalized company_name from jobs

**Priority:** 🟡 Medium  
**Files:** `src/services/jobService.js`, `src/services/searchService.js`  
**Problem:** `jobs` table stores `company_name` directly alongside `company_id`. Data can become inconsistent.
**Fix:**

- Always join from `companies` table for display name
- Remove `company_name` column from jobs (migration)
- Update all queries and components that reference `job.company_name`
