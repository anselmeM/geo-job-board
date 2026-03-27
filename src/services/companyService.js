// Company Service - Manages company profiles

import { supabase } from '../lib/supabase'

export const companyService = {
  /**
   * Get company profile for the current employer
   */
  async getCompanyByEmployer(employerId) {
    const { data, error } = await supabase
      .from('companies')
      .select('*')
      .eq('employer_id', employerId)
      .single()

    if (error && error.code !== 'PGRST116') {
      throw error
    }

    return data
  },

  /**
   * Get company by ID
   */
  async getCompanyById(id) {
    const { data, error } = await supabase
      .from('companies')
      .select('*')
      .eq('id', id)
      .single()

    if (error && error.code !== 'PGRST116') {
      throw error
    }

    return data
  },

  /**
   * Create a new company profile
   */
  async createCompany(data) {
    const { data: company, error } = await supabase
      .from('companies')
      .insert({
        employer_id: data.employerId,
        name: data.name,
        description: data.description || null,
        website: data.website || null,
        size: data.size || null,
        industry: data.industry || null,
      })
      .select()
      .single()

    if (error) throw error

    return company
  },

  /**
   * Update company profile
   */
  async updateCompany(id, data) {
    const { data: company, error } = await supabase
      .from('companies')
      .update({
        name: data.name,
        description: data.description || null,
        website: data.website || null,
        size: data.size || null,
        industry: data.industry || null,
        logo_url: data.logo_url || null,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)
      .select()
      .single()

    if (error) throw error

    return company
  },

  /**
   * Delete company profile
   */
  async deleteCompany(id) {
    const { error } = await supabase
      .from('companies')
      .delete()
      .eq('id', id)

    if (error) throw error
  },

  /**
   * Upload company logo to storage
   */
  async uploadLogo(file, employerId) {
    const fileExt = file.name.split('.').pop()
    const fileName = `${employerId}/logo.${fileExt}`
    const filePath = `logos/${fileName}`

    // Upload to storage
    const { error: uploadError } = await supabase.storage
      .from('companies')
      .upload(filePath, file, {
        upsert: true,
        contentType: file.type,
      })

    if (uploadError) throw uploadError

    // Get public URL
    const { data: urlData } = supabase.storage
      .from('companies')
      .getPublicUrl(filePath)

    return urlData.publicUrl
  },

  /**
   * Get company with job count
   */
  async getCompanyWithStats(employerId) {
    const company = await this.getCompanyByEmployer(employerId)
    
    if (!company) return null

    // Get job count
    const { count } = await supabase
      .from('jobs')
      .select('*', { count: 'exact', head: true })
      .eq('employer_id', employerId)
      .eq('company_id', company.id)

    return {
      ...company,
      jobCount: count || 0,
    }
  },
}

export default companyService