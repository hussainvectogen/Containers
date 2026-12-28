'use client'

import {
  useRef,
  type CSSProperties,
} from 'react'

import type { LiquidGlassProps } from './config/types'

import { useGlassSettings } from './hooks/useGlassSettings'
import { GlassBase } from './components/glass/GlassBase'
import { buildEdgeOuterShadow } from './components/edge'

export default function LiquidGlassContainer({
  children,
  variant = 'liquid-glass-1',
  settings,
}: LiquidGlassProps) {
  const containerRef = useRef<HTMLDivElement>(null)

  const glassSettings = useGlassSettings({
    variant,
    settings,
  })

  const outerStyle: CSSProperties = {
    position: 'relative',
    width: '100%',
    height: '100%',
    minHeight: '100px',
    borderRadius: "inherit",
  }

  const containerStyle: CSSProperties = {
    position: 'relative',

    width: '100%',
    height: '100%',
    minHeight: '100px',

    borderRadius: "inherit",

    overflow: 'hidden',
    isolation: 'isolate',

    background: `rgba(255,255,255,${1 - glassSettings.glass.transparency})`,

    boxShadow: buildEdgeOuterShadow(glassSettings.edge),

    transform: 'translateZ(0)',
  }

  return (
    <div style={outerStyle} data-liquid-glass-root="true">
      <div
        ref={containerRef}
        style={containerStyle}
        id={"container"}
      >
        <GlassBase
          settings={glassSettings}
          containerRef={containerRef}
        >
          {children}
        </GlassBase>
      </div>
    </div>
  )
}
