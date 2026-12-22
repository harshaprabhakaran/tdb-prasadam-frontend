import { focusHeading } from '../utils/focusHeading'

type StatusMessageProps = {
  message: string
  onRetry?: () => void
}

export default function StatusMessage({ message, onRetry }: StatusMessageProps) {
  return (
    <div
      role={onRetry ? 'alert' : 'status'}
      className="rounded-lg border border-line bg-surface px-4 py-10 text-center"
    >
      <p className={`break-words ${onRetry ? 'text-danger' : 'text-muted'}`}>{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={() => {
            focusHeading()
            onRetry()
          }}
          className="mt-4 min-h-11 cursor-pointer rounded-md bg-primary px-5 font-medium text-white hover:bg-primary-dark"
        >
          Try again
        </button>
      )}
    </div>
  )
}
