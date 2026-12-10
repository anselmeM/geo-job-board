import { supabase } from '../lib/supabase'

export const jobService = {
  // Get all active jobs with optional filters and pagination
  async getJobs(filters = {}, { page = 1, pageSize = 20 } = {}) {
    // If distance filtering is requested, delegate to the PostGIS RPC
    if (filters.locationLat && filters.locationLng && filters.distance) {
      return this.getNearbyJobs(
        filters.locationLat,
        filters.locationLng,
        filters.distance,
        page,
        pageSize,
      )
    }

    let query = supabase.from('jobs').select('*', { count: 'exact' }).eq('is_active', true)

    // Handle sorting
    if (filters.sortBy === 'created_at_old') {
      query = query.order('created_at', { ascending: true })
    } else if (filters.sortBy === 'salary_high') {
      query = query.order('salary_max', { ascending: false })
    } else if (filters.sortBy === 'salary_low') {
      query = query.order('salary_min', { ascending: true })
    } else {
      query = query.order('created_at', { ascending: false })
    }

    if (filters.jobType && filters.jobType !== 'all') {
      query = query.eq('job_type', filters.jobType)
    }

    if (filters.salaryMin) {
      query = query.gte('salary_max', filters.salaryMin)
    }

    if (filters.salaryMax) {
      query = query.lte('salary_min', filters.salaryMax)
    }

    if (filters.search) {
      query = query.or(`title.ilike.%${filters.search}%,description.ilike.%${filters.search}%`)
    }

    // Filter out expired jobs (deadline has passed)
    const now = new Date().toISOString()
    query = query.or(`application_deadline.is.null,application_deadline.gte.${now}`)

    // Pagination
    const from = (page - 1) * pageSize
    const to = from + pageSize - 1
    query = query.range(from, to)

    const { data, error, count } = await query
    if (error) throw error

    return { jobs: data, total: count, page, pageSize }
  },

  // Get nearby jobs using PostGIS RPC (server-side distance filtering)
  async getNearbyJobs(lat, lng, radiusMiles = 25, page = 1, pageSize = 20) {
    const { data, error } = await supabase.rpc('nearby_jobs', {
      p_lat: lat,
      p_lng: lng,
      radius_miles: radiusMiles,
      page_num: page,
      page_size: pageSize,
    })

    if (error) throw error
    return { jobs: data || [], total: null, page, pageSize }
  },

  // Get job by ID with company info
  async getJobById(id) {
    const { data, error } = await supabase
      .from('jobs')
      .select('*, companies(*)')
      .eq('id', id)
      .single()

    if (error) throw error
    return data
  },

  // Get jobs by employer
  async getEmployerJobs(employerId) {
    const { data, error } = await supabase
      .from('jobs')
      .select('*')
      .eq('employer_id', employerId)
      .order('created_at', { ascending: false })

    if (error) throw error
    return data
  },

  // Create a new job
  async createJob(jobData, employerId) {
    const { data, error } = await supabase
      .from('jobs')
      .insert({
        ...jobData,
        employer_id: employerId,
      })
      .select()
      .single()

    if (error) throw error
    return data
  },

  // Update a job
  async updateJob(id, updates) {
    const { data, error } = await supabase
      .from('jobs')
      .update({
        ...updates,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)
      .select()
      .single()

    if (error) throw error
    return data
  },

  // Delete a job (soft delete — deactivate)
  async deleteJob(id) {
    const { error } = await supabase
      .from('jobs')
      .update({ is_active: false, updated_at: new Date().toISOString() })
      .eq('id', id)

    if (error) throw error
  },

  // Increment view count
  async incrementViewCount(id) {
    const { error } = await supabase.rpc('increment_job_view_count', { job_id: id })
    if (error) console.error('Error incrementing view count:', error)
  },

  // Get saved/favorited jobs for a candidate
  async getSavedJobs(candidateId) {
    const { data, error } = await supabase
      .from('favorites')
      .select('job_id, jobs(*)')
      .eq('candidate_id', candidateId)
    if (error) throw error
    return (
      data
        ?.map((f) => f.jobs)
        .flat()
        .filter(Boolean) || []
    )
  },

  // Get applied jobs for a candidate
  async getAppliedJobs(candidateId) {
    const { data, error } = await supabase
      .from('applications')
      .select('*, jobs(*)')
      .eq('candidate_id', candidateId)
    if (error) throw error
    return (
      data?.map((a) => ({
        ...a.jobs,
        application_status: a.status,
        applied_at: a.applied_at,
      })) || []
    )
  },

  // Add a job to favorites
  async addFavorite(candidateId, jobId) {
    const { error } = await supabase
      .from('favorites')
      .insert({ candidate_id: candidateId, job_id: jobId })
    if (error) throw error
  },

  // Remove a job from favorites
  async removeFavorite(candidateId, jobId) {
    const { error } = await supabase
      .from('favorites')
      .delete()
      .eq('candidate_id', candidateId)
      .eq('job_id', jobId)
    if (error) throw error
  },

  // Applications for one of the employer's jobs, with candidate and resume info
  async getJobApplications(jobId) {
    const { data, error } = await supabase
      .from('applications')
      .select(
        '*, profiles:candidate_id(full_name, email), resumes:resume_id(id, filename, storage_path)',
      )
      .eq('job_id', jobId)
      .order('applied_at', { ascending: false })
    if (error) throw error
    return data
  },

  // Update application status (for employers)
  async updateApplicationStatus(applicationId, status) {
    const { data, error } = await supabase
      .from('applications')
      .update({ status, updated_at: new Date().toISOString() })
      .eq('id', applicationId)
      .select()
      .single()
    if (error) throw error
    return data
  },

  // Check if a candidate has applied to a job
  async hasApplied(candidateId, jobId) {
    const { data, error } = await supabase
      .from('applications')
      .select('id')
      .eq('candidate_id', candidateId)
      .eq('job_id', jobId)
      .maybeSingle()
    if (error) throw error
    return !!data
  },

  // Check if a candidate has favorited a job
  async hasFavorited(candidateId, jobId) {
    const { data, error } = await supabase
      .from('favorites')
      .select('id')
      .eq('candidate_id', candidateId)
      .eq('job_id', jobId)
      .maybeSingle()
    if (error) throw error
    return !!data
  },

  // Submit a job application
  async submitApplication(applicationData) {
    const { data, error } = await supabase
      .from('applications')
      .insert(applicationData)
      .select()
      .single()
    if (error) throw error
    return data
  },
}
