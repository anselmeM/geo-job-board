import { supabase } from '../lib/supabase'

// Haversine formula to calculate distance between two points in miles
function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 3959 // Earth's radius in miles
  const dLat = toRad(lat2 - lat1)
  const dLon = toRad(lon2 - lon1)
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return R * c
}

function toRad(deg) {
  return deg * (Math.PI / 180)
}

export const jobService = {
  // Get all active jobs with optional filters
  async getJobs(filters = {}) {
    let query = supabase
      .from('jobs')
      .select('*')
      .eq('is_active', true)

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

    const { data, error } = await query
    if (error) throw error

    // Filter by distance if location provided
    if (filters.locationLat && filters.locationLng && filters.distance) {
      const radiusMiles = filters.distance
      return data.filter(job => {
        if (job.latitude == null || job.longitude == null) return false
        const distance = calculateDistance(
          filters.locationLat,
          filters.locationLng,
          Number(job.latitude),
          Number(job.longitude)
        )
        return distance <= radiusMiles
      })
    }

    return data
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

  // Delete a job
  async deleteJob(id) {
    const { error } = await supabase
      .from('jobs')
      .delete()
      .eq('id', id)

    if (error) throw error
  },

  // Increment view count
  async incrementViewCount(id) {
    const { error } = await supabase.rpc('increment_job_view_count', { job_id: id })
    if (error) console.error('Error incrementing view count:', error)
  },
}

// Geocoding service using OpenStreetMap Nominatim
export const geocodingService = {
  async geocodeAddress(address) {
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(address)}&limit=1`
      )
      const data = await response.json()
      
      if (data && data.length > 0) {
        return {
          lat: parseFloat(data[0].lat),
          lng: parseFloat(data[0].lon),
          displayName: data[0].display_name,
        }
      }
      return null
    } catch (error) {
      console.error('Geocoding error:', error)
      return null
    }
  },
}
