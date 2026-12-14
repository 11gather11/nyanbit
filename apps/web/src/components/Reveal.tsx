import { useEffect, useRef, type ReactNode } from 'react'

// Feedback that appears below the button just pressed can land off screen on a phone.
export function Reveal({
  className,
  role,
  active = true,
  children,
}: {
  readonly className: string
  readonly active?: boolean
  readonly role?: 'status'
  readonly children: ReactNode
}) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (active) ref.current?.scrollIntoView({ block: 'nearest' })
  }, [active])
  return (
    <div ref={ref} className={className} role={role}>
      {children}
    </div>
  )
}
