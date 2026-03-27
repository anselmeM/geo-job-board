// Analytics Service - Job and employer analytics

import { supabase } from '../lib/supabase'

export const analyticsService = {
  /**
   * Get analytics for a specific job
   */
  async getJobAnalytics(jobId) {
    // Get job details
    const { data: job, error: jobError } = await supabase
      .from('jobs')
      .select('*, companies(*)')
      .eq('id', jobId)
      .single()

    if (jobError) throw jobError

    // Get application count
    const { count: applicationCount } = await supabase
      .from('applications')
      .select('*', { count: 'exact', head: true })
      .eq('job_id', jobId)

    // Calculate conversion rate
    const conversionRate = job.view_count > 0 
      ? ((applicationCount || 0) / job.view_count * 100).toFixed(1)
      : 0

    // Get application breakdown by status
    const { data: applications } = await supabase
      .from('applications')
      .select('status')
      .eq('job_id', jobId)

    const statusBreakdown = {
      pending: 0,
      viewed: 0,
      accepted: 0,
      rejected: 0,
    }

    applications?.forEach(app => {
      if (app.status in statusBreakdown) {
        statusBreakdown[app.status]++
      }
    })

    return {
      job,
      totalViews: job.view_count || 0,
      applicationCount: applicationCount || 0,
      conversionRate: parseFloat(conversionRate),
      statusBreakdown,
    }
  },

  /**
   * Get analytics for all jobs of an employer
   */
  async getEmployerAnalytics(employerId) {
    // Get all jobs with stats
    const { data: jobs, error } = await supabase
      .from('jobs')
      .select('*, companies(*)')
      .eq('employer_id', employerId)
      .order('created_at', { ascending: false })

    if (error) throw error

    // Calculate totals
    const totalViews = jobs.reduce((sum, job) => sum + (job.view_count || 0), 0)
    const activeJobs = jobs.filter(job => job.is_active).length
    
    // Get application counts per job
    const jobIds = jobs.map(j => j.id)
    const { data: applications } = await supabase
      .from('applications')
      .select('job_id, status')
      .in('job_id', jobIds)

    const applicationCounts = {}
    applications?.forEach(app => {
      if (!applicationCounts[app.job_id]) {
        applicationCounts[app.job_id] = 0
      }
      applicationCounts[app.job_id]++
    })

    const totalApplications = Object.values(applicationCounts).reduce((a, b) => a + b, 0)

    return {
      jobs: jobs.map(job => ({
        ...job,
        applicationCount: applicationCounts[job.id] || 0,
      })),
      totalViews,
      totalJobs: jobs.length,
      activeJobs,
      totalApplications,
      avgViewsPerJob: jobs.length > 0 ? Math.round(totalViews / jobs.length) : 0,
      avgApplicationsPerJob: jobs.length > 0 ? Math.round(totalApplications / jobs.length) : 0,
    }
  },

  /**
   * Get views over time for a job (last 30 days)
   */
  async getViewsTimeline(jobId, days = 30) {
    // Note: This is a simplified version. For actual time-series tracking,
    // you'd need a separate job_views table with timestamps
    const job = await supabase
      .from('jobs')
      .select('view_count, created_at')
      .eq('id', jobId)
      .single()

    if (!job) return []

    // Generate mock timeline data based on view count
    // In production, you'd track views in a separate table with timestamps
    const views = job.view_count || 0
    const data = []
    const now = new Date()
    
    for (let i = days - 1; i >= 0; i--) {
      const date = new Date(now)
      date.setDate(date.getDate() - i)
      
      // Distribute views somewhat randomly across days
      const dayViews = Math.floor(views / days * (0.5 + Math.random()))
      
      data.push({
        date: date.toISOString().split('T')[0],
        views: dayViews,
      })
    }

    return data
  },

  /**
   * Get candidate location distribution for a job
   * Note: This would require candidate location data to be stored
   * For now, return empty array - can be enhanced later with location tracking
   */
  async getCandidateLocations() {
    return []
  },

  /**
   * Get application timeline for a candidate's application
   */
  async getApplicationTimeline(applicationId) {
    const { data: timeline, error } = await supabase
      .from('application_timeline')
      .select('*')
      .eq('application_id', applicationId)
      .order('created_at', { ascending: true })

    if (error) throw error

    return timeline || []
  },

  /**
   * Get all applications for a candidate with timeline
   */
  async getCandidateApplications(candidateId) {
    const { data: applications, error } = await supabase
      .from('applications')
      .select(`
        *,
        job:jobs (
          id,
          title,
          company_name,
          location_city,
          job_type,
          salary_min,
          salary_max,
          view_count
        )
      `)
      .eq('candidate_id', candidateId)
      .order('applied_at', { ascending: false })

    if (error) throw error

    // Get timeline for each application
    const applicationIds = applications.map(a => a.id)
    const { data: timelines } = await supabase
      .from('application_timeline')
      .select('*')
      .in('application_id', applicationIds)
      .order('created_at', { ascending: true })

    // Group timelines by application
    const timelineMap = {}
    timelines?.forEach(event => {
      if (!timelineMap[event.application_id]) {
        timelineMap[event.application_id] = []
      }
      timelineMap[event.application_id].push(event)
    })

    return applications.map(app => ({
      ...app,
      timeline: timelineMap[app.id] || [],
    }))
  },
}

export default analyticsService