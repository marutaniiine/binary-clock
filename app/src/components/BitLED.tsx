import type { CSSProperties } from 'react'

interface Props {
  on: boolean
  bitValue: number
  color?: string
  size?: number
  showValue?: boolean
  onClick?: () => void
  highlighted?: boolean
  label?: string
}

export default function BitLED({
  on,
  bitValue,
  color = '#00ff88',
  size = 28,
  showValue = false,
  onClick,
  highlighted = false,
  label,
}: Props) {
  const style: CSSProperties = {
    width: size,
    height: size,
    borderRadius: '50%',
    border: `2px solid ${on ? color : 'rgba(255,255,255,0.12)'}`,
    background: on
      ? `radial-gradient(circle at 35% 35%, ${color}cc, ${color}66)`
      : 'rgba(255,255,255,0.03)',
    boxShadow: on
      ? `0 0 ${size * 0.5}px ${color}88, 0 0 ${size * 1.2}px ${color}44`
      : 'none',
    cursor: onClick ? 'pointer' : 'default',
    transition: 'all 0.15s ease',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    outline: highlighted ? `2px solid #ffa657` : 'none',
    outlineOffset: 2,
    flexShrink: 0,
  }

  const innerDot: CSSProperties = on ? {
    width: size * 0.3,
    height: size * 0.3,
    borderRadius: '50%',
    background: 'white',
    opacity: 0.6,
  } : {}

  return (
    <div
      style={style}
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      aria-label={label ?? `bit ${bitValue}: ${on ? '1' : '0'}`}
      aria-pressed={onClick ? on : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={onClick ? (e) => e.key === 'Enter' && onClick() : undefined}
    >
      {on && <div style={innerDot} />}
      {showValue && (
        <span style={{
          position: 'absolute',
          bottom: -18,
          fontSize: 10,
          color: on ? color : 'rgba(255,255,255,0.3)',
          whiteSpace: 'nowrap',
          fontWeight: 700,
        }}>
          {bitValue}
        </span>
      )}
    </div>
  )
}
