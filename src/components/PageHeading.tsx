import { useEffect } from 'react'

type PageHeadingProps = {
  title: string
}

export default function PageHeading({ title }: PageHeadingProps) {
  useEffect(() => {
    document.title = `${title} | Prasadam Pre-order`
  }, [title])

  return (
    <h1 tabIndex={-1} className="text-2xl font-semibold text-primary">
      {title}
    </h1>
  )
}
