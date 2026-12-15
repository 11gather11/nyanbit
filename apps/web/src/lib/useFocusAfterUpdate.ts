import { useLayoutEffect, useRef } from 'react'

export function useFocusAfterUpdate() {
  const requested = useRef<(() => void) | undefined>(undefined)
  useLayoutEffect(() => {
    const focus = requested.current
    requested.current = undefined
    focus?.()
  })
  return (focus: () => void) => {
    requested.current = focus
  }
}
