// Search Service - Full-text search and autocomplete

import { supabase } from '../lib/supabase'

export const searchService = {
  /**
   * Full-text search for jobs
   */
  async searchJobs(query, filters = {}) {
    let supabaseQuery = supabase
      .from('jobs')
      .select(
        `
        *,
        companies (
          id,
          name,
          logo_url,
          description,
          website,
          size,
          industry
        )
      `,
      )
      .eq('is_active', true)

    // If there's a search query, use text search
    if (query && query.trim()) {
      // Use ilike for simple text matching on multiple fields
      supabaseQuery = supabaseQuery.or(
        `title.ilike.%${query}%,description.ilike.%${query}%,company_name.ilike.%${query}%,location_city.ilike.%${query}%,location_country.ilike.%${query}%`,
      )
    }

    // Apply filters
    if (filters.jobType) {
      supabaseQuery = supabaseQuery.eq('job_type', filters.jobType)
    }

    if (filters.salaryMin) {
      supabaseQuery = supabaseQuery.gte('salary_max', filters.salaryMin)
    }

    if (filters.salaryMax) {
      supabaseQuery = supabaseQuery.lte('salary_min', filters.salaryMax)
    }

    if (filters.locationCity) {
      supabaseQuery = supabaseQuery.ilike('location_city', `%${filters.locationCity}%`)
    }

    // Filter out expired jobs
    const now = new Date().toISOString()
    supabaseQuery = supabaseQuery.or(`application_deadline.is.null,application_deadline.gte.${now}`)

    // Order by creation date (newest first)
    supabaseQuery = supabaseQuery.order('created_at', { ascending: false })

    const { data, error } = await supabaseQuery

    if (error) throw error

    // Calculate relevance score if there's a query
    if (query && query.trim()) {
      const queryLower = query.toLowerCase()
      return (data || [])
        .map((job) => {
          let score = 0
          if (job.title?.toLowerCase().includes(queryLower)) score += 3
          if (job.company_name?.toLowerCase().includes(queryLower)) score += 2
          if (job.description?.toLowerCase().includes(queryLower)) score += 1
          if (job.location_city?.toLowerCase().includes(queryLower)) score += 1

          return { ...job, searchScore: score }
        })
        .sort((a, b) => b.searchScore - a.searchScore)
    }

    return data || []
  },

  /**
   * Get search suggestions (autocomplete)
   */
  async getSuggestions(partial) {
    if (!partial || partial.length < 2) {
      return []
    }

    // Get matching job titles
    const { data: titleMatches } = await supabase
      .from('jobs')
      .select('title')
      .eq('is_active', true)
      .ilike('title', `${partial}%`)
      .limit(5)

    // Get matching company names
    const { data: companyMatches } = await supabase
      .from('jobs')
      .select('company_name')
      .eq('is_active', true)
      .ilike('company_name', `${partial}%`)
      .limit(5)

    // Get matching cities
    const { data: cityMatches } = await supabase
      .from('jobs')
      .select('location_city')
      .eq('is_active', true)
      .ilike('location_city', `${partial}%`)
      .limit(5)

    // Combine and deduplicate
    const suggestions = new Set()

    titleMatches?.forEach((m) => suggestions.add(m.title))
    companyMatches?.forEach((m) => suggestions.add(m.company_name))
    cityMatches?.forEach((m) => suggestions.add(m.location_city))

    return Array.from(suggestions).slice(0, 10)
  },

  /**
   * Get saved searches for a candidate
   */
  async getSavedSearches(candidateId) {
    const { data, error } = await supabase
      .from('saved_searches')
      .select('*')
      .eq('candidate_id', candidateId)
      .order('created_at', { ascending: false })

    if (error) throw error

    return data || []
  },

  /**
   * Save a search
   */
  async saveSearch(candidateId, name, searchQuery) {
    const { data, error } = await supabase
      .from('saved_searches')
      .insert({
        candidate_id: candidateId,
        name,
        search_query: searchQuery,
      })
      .select()
      .single()

    if (error) throw error

    return data
  },

  /**
   * Delete a saved search
   */
  async deleteSavedSearch(id) {
    const { error } = await supabase.from('saved_searches').delete().eq('id', id)

    if (error) throw error
  },

  /**
   * Run a saved search
   */
  async runSavedSearch(savedSearch) {
    const searchQuery = savedSearch.search_query
    return this.searchJobs(searchQuery.query || '', {
      jobType: searchQuery.jobType,
      salaryMin: searchQuery.salaryMin,
      salaryMax: searchQuery.salaryMax,
      locationCity: searchQuery.locationCity,
    })
  },

  /**
   * Advanced search with PostgreSQL full-text search
   * This uses the database function if available
   * Normalizes results to always include `searchScore` for consistent sorting
   */
  async advancedSearch(query, filters = {}) {
    try {
      // Try using the RPC function first
      const { data, error } = await supabase.rpc('search_jobs', {
        search_query: query || '',
        filters: filters || {},
      })

      if (error) {
        // Fall back to regular search if RPC fails
        console.warn('Advanced search not available, falling back to basic search')
        return this.searchJobs(query, filters)
      }

      // RPC returns ranked results; expose rank as searchScore for UI consistency
      return (data || []).map((job) => ({
        ...job,
        searchScore: job.rank != null ? Number(job.rank) : 0,
      }))
    } catch {
      // Fall back to regular search
      console.warn('Advanced search failed, falling back to basic search')
      return this.searchJobs(query, filters)
    }
  },
}

export default searchService
