export class AppError extends Error {
  constructor(message, code = 'UNKNOWN', details = null) {
    super(message)
    this.name = 'AppError'
    this.code = code
    this.details = details
  }
}

export class NetworkError extends AppError {
  constructor(message = 'Network error. Please check your connection.', details = null) {
    super(message, 'NETWORK_ERROR', details)
    this.name = 'NetworkError'
  }
}

export class AuthError extends AppError {
  constructor(message = 'Authentication required.', details = null) {
    super(message, 'AUTH_ERROR', details)
    this.name = 'AuthError'
  }
}

export class ValidationError extends AppError {
  constructor(message = 'Validation failed.', details = null) {
    super(message, 'VALIDATION_ERROR', details)
    this.name = 'ValidationError'
  }
}

export function getErrorMessage(error) {
  if (error instanceof AppError) return error.message
  if (error?.message) return error.message
  if (typeof error === 'string') return error
  return 'An unexpected error occurred.'
}

export function handleServiceError(error) {
  console.error('Service error:', error)

  if (error?.message?.includes('JWT')) {
    throw new AuthError('Your session has expired. Please sign in again.')
  }
  if (error?.message?.includes('network') || error?.code === 'NETWORK_ERROR') {
    throw new NetworkError()
  }
  if (error instanceof AppError) throw error

  throw new AppError(error?.message || 'An unexpected error occurred.', 'UNKNOWN', error)
}