// Resume Service - Manages candidate resumes

import { supabase } from '../lib/supabase'

const BUCKET_NAME = 'resumes'

export const resumeService = {
  /**
   * Get all resumes for the current candidate
   * Note: RLS enforces auth.uid() = candidate_id, but we also pass
   * the candidate_id filter here as defense-in-depth.
   */
  async getResumes(candidateId) {
    let query = supabase.from('resumes').select('*').order('created_at', { ascending: false })

    // Defense-in-depth: filter by candidate_id if provided
    // RLS will enforce auth.uid() = candidate_id regardless
    if (candidateId) {
      query = query.eq('candidate_id', candidateId)
    }

    const { data, error } = await query
    if (error) throw error

    return data || []
  },

  /**
   * Get the primary resume for the current candidate
   */
  async getPrimaryResume(candidateId) {
    let query = supabase.from('resumes').select('*').eq('is_primary', true)

    if (candidateId) {
      query = query.eq('candidate_id', candidateId)
    }

    const { data, error } = await query.single()

    if (error && error.code !== 'PGRST116') {
      throw error
    }

    return data
  },

  /**
   * Upload a new resume
   */
  async uploadResume(file, candidateId) {
    // Validate file type
    const allowedTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ]

    if (!allowedTypes.includes(file.type)) {
      throw new Error('Invalid file type. Please upload a PDF or DOCX file.')
    }

    // Validate file size (max 5MB)
    const maxSize = 5 * 1024 * 1024
    if (file.size > maxSize) {
      throw new Error('File too large. Maximum size is 5MB.')
    }

    const fileExt = file.name.split('.').pop()
    const fileName = `${candidateId}/${Date.now()}.${fileExt}`
    const filePath = fileName

    // Upload to storage
    const { error: uploadError } = await supabase.storage.from(BUCKET_NAME).upload(filePath, file, {
      upsert: false,
      contentType: file.type,
    })

    if (uploadError) throw uploadError

    // Store the object path (not a public URL): the bucket is private, so
    // reads go through short-lived signed URLs via getSignedUrl().
    const storagePath = filePath

    // Create resume record
    const { data: resume, error: dbError } = await supabase
      .from('resumes')
      .insert({
        candidate_id: candidateId,
        filename: file.name,
        storage_path: storagePath,
        is_primary: false,
      })
      .select()
      .single()

    if (dbError) throw dbError

    return resume
  },

  /**
   * Resolve a stored storage_path value to an object path within the bucket.
   * Older rows stored a full public URL; newer rows store the bare object path.
   */
  _objectPath(storagePath) {
    if (!storagePath) return null
    if (!/^https?:\/\//i.test(storagePath)) return storagePath
    const parts = storagePath.split('/').filter(Boolean)
    // Drop everything up to and including the bucket name segment.
    const bucketIdx = parts.indexOf(BUCKET_NAME)
    if (bucketIdx >= 0 && bucketIdx < parts.length - 1) {
      return parts.slice(bucketIdx + 1).join('/')
    }
    // Fallback: object paths are always "<uid>/<file>", so take the last two.
    return parts.slice(-2).join('/')
  },

  /**
   * Create a short-lived signed URL for a resume (bucket is private).
   * @param {string} storagePath - stored storage_path value (path or legacy URL)
   * @param {number} expiresIn - seconds, default 1 hour
   */
  async getSignedUrl(storagePath, expiresIn = 3600) {
    const objectPath = this._objectPath(storagePath)
    if (!objectPath) return null

    const { data, error } = await supabase.storage
      .from(BUCKET_NAME)
      .createSignedUrl(objectPath, expiresIn)

    if (error) throw error
    return data.signedUrl
  },

  /**
   * Delete a resume
   */
  async deleteResume(id) {
    // Get resume to find storage path
    const { data: resume, error: fetchError } = await supabase
      .from('resumes')
      .select('*')
      .eq('id', id)
      .single()

    if (fetchError) throw fetchError

    // Delete from storage
    const objectPath = this._objectPath(resume.storage_path)
    if (objectPath) {
      await supabase.storage.from(BUCKET_NAME).remove([objectPath])
    }

    // Delete from database
    const { error: deleteError } = await supabase.from('resumes').delete().eq('id', id)

    if (deleteError) throw deleteError
  },

  /**
   * Set a resume as primary
   */
  async setPrimaryResume(id, candidateId) {
    // First, unset all other resumes as primary
    await supabase.from('resumes').update({ is_primary: false }).eq('candidate_id', candidateId)

    // Set the selected resume as primary
    const { data, error } = await supabase
      .from('resumes')
      .update({ is_primary: true })
      .eq('id', id)
      .select()
      .single()

    if (error) throw error

    return data
  },

  /**
   * Attach a resume to an application
   */
  async attachToApplication(applicationId, resumeId) {
    const { data, error } = await supabase
      .from('applications')
      .update({ resume_id: resumeId })
      .eq('id', applicationId)
      .select()
      .single()

    if (error) throw error

    return data
  },

  /**
   * Get all available resumes for a candidate (for application)
   */
  async getResumesForApplication(candidateId) {
    const resumes = await this.getResumes(candidateId)

    // If no resumes, return empty
    if (resumes.length === 0) {
      return []
    }

    // Return resumes
    return resumes
  },
}

export default resumeService
