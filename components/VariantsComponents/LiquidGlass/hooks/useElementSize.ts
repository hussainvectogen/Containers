
'use client'

import {
  useCallback,
  useEffect,
  useState,
  type RefObject,
} from 'react'

/* ───────────── Types ───────────── */

export interface ElementSize {
  width: number
  height: number
}

interface UseElementSizeOptions {
  /**
   * Observe element size changes.
   */
  enabled?: boolean

  /**
   * Initial dimensions.
   */
  initialSize?: ElementSize
}

/* ───────────── Hook ───────────── */

export function useElementSize<T extends HTMLElement = HTMLDivElement>(
  ref: RefObject<T | null>,
  options: UseElementSizeOptions = {}
): ElementSize {
  const {
    enabled = true,
    initialSize = {
      width: 0,
      height: 0,
    },
  } = options

  const [size, setSize] = useState<ElementSize>(initialSize)

  const updateSize = useCallback(() => {
    const element = ref.current

    if (!element) return

    const rect = element.getBoundingClientRect()

    setSize(previous => {
      const width = Math.round(rect.width * 100) / 100
      const height = Math.round(rect.height * 100) / 100

      if (
        previous.width === width &&
        previous.height === height
      ) {
        return previous
      }

      return {
        width,
        height,
      }
    })
  }, [ref])

  useEffect(() => {
    if (!enabled) return

    const element = ref.current

    if (!element) return

    updateSize()

    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', updateSize)

      return () => {
        window.removeEventListener('resize', updateSize)
      }
    }

    const observer = new ResizeObserver(() => {
      updateSize()
    })

    observer.observe(element)

    return () => {
      observer.disconnect()
    }
  }, [enabled, ref, updateSize])

  return size
}
