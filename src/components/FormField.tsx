import type { ReactNode } from 'react'

type FormFieldProps = {
  id: string
  label: string
  error?: string
  children: ReactNode
}

export default function FormField({ id, label, error, children }: FormFieldProps) {
  return (
    <div className="grid gap-1">
      <label htmlFor={id} className="font-medium">
        {label}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className="text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  )
}
