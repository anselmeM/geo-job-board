export function FormField({
  label,
  id,
  error,
  required = false,
  className = '',
  children,
}) {
  return (
    <div className={className}>
      {label && (
        <label htmlFor={id} className="block text-sm font-medium text-secondary-700 mb-1">
          {label}
          {required && <span className="text-red-500 ml-0.5">*</span>}
        </label>
      )}
      {children}
      {error && (
        <p className="mt-1 text-sm text-red-600">{error}</p>
      )}
    </div>
  )
}

export function Input({
  label,
  id,
  error,
  required = false,
  className = '',
  ...props
}) {
  return (
    <FormField label={label} id={id} error={error} required={required} className={className}>
      <input
        id={id}
        className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 ${
          error ? 'border-red-300' : 'border-secondary-300'
        }`}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-error` : undefined}
        {...props}
      />
    </FormField>
  )
}

export function Select({
  label,
  id,
  error,
  required = false,
  className = '',
  options = [],
  placeholder,
  ...props
}) {
  return (
    <FormField label={label} id={id} error={error} required={required} className={className}>
      <select
        id={id}
        className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 ${
          error ? 'border-red-300' : 'border-secondary-300'
        }`}
        aria-invalid={!!error}
        {...props}
      >
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((opt) => (
          <option key={typeof opt === 'string' ? opt : opt.value} value={typeof opt === 'string' ? opt : opt.value}>
            {typeof opt === 'string' ? opt : opt.label}
          </option>
        ))}
      </select>
    </FormField>
  )
}

export function Textarea({
  label,
  id,
  error,
  required = false,
  className = '',
  ...props
}) {
  return (
    <FormField label={label} id={id} error={error} required={required} className={className}>
      <textarea
        id={id}
        className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 ${
          error ? 'border-red-300' : 'border-secondary-300'
        }`}
        aria-invalid={!!error}
        {...props}
      />
    </FormField>
  )
}

export function FormError({ message }) {
  if (!message) return null
  return (
    <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg" role="alert">
      {message}
    </div>
  )
}