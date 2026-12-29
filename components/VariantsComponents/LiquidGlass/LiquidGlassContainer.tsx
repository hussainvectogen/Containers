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
  minHeight = '100px',
}: LiquidGlassProps) {
  const containerRef = useRef<HTMLDivElement>(null)

  const glassSettings = useGlassSettings({
    variant,
    settings,
  })

  const outerStyle: CSSProperties = {
    position: 'relative',
    display: 'flex',
    flexDirection: 'column',
    width: '100%',
    height: '100%',
    minHeight,
    borderRadius: "inherit",
  }

  const containerStyle: CSSProperties = {
    position: 'relative',
    display: 'flex',
    flexDirection: 'column',
    flex: '1 1 auto',

    width: '100%',
    height: '100%',
    minHeight,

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
