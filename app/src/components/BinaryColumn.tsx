import BitLED from './BitLED'
import { toBits, getBitValues } from '../utils'

interface Props {
  value: number
  numBits: number
  label: string
  color: string
  showBitValues?: boolean
  learnMode?: boolean
  highlightedBit?: number | null
  onBitClick?: (bitIndex: number) => void
  size?: number
}

export default function BinaryColumn({
  value,
  numBits,
  label,
  color,
  showBitValues = false,
  learnMode = false,
  highlightedBit = null,
  onBitClick,
  size = 32,
}: Props) {
  const bits = toBits(value, numBits)
  const bitValues = getBitValues(numBits)

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: 12,
    }}>
      {/* Column label */}
      <div style={{
        fontSize: 13,
        fontWeight: 700,
        color: 'rgba(255,255,255,0.5)',
        letterSpacing: '0.1em',
        textTransform: 'uppercase',
        marginBottom: 4,
      }}>
        {label}
      </div>

      {/* Bit rows */}
      {bits.map((on, i) => (
        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          {/* Bit value label on left */}
          {learnMode && (
            <span style={{
              width: 28,
              textAlign: 'right',
              fontSize: 11,
              color: on ? color : 'rgba(255,255,255,0.2)',
              fontWeight: 700,
              transition: 'color 0.15s',
            }}>
              {bitValues[i]}
            </span>
          )}
          <BitLED
            on={on}
            bitValue={bitValues[i]}
            color={color}
            size={size}
            showValue={showBitValues && !learnMode}
            highlighted={highlightedBit === i}
            onClick={onBitClick ? () => onBitClick(i) : undefined}
            label={`${label} bit ${bitValues[i]} (${on ? '1' : '0'})`}
          />
        </div>
      ))}

      {/* Decimal value below */}
      <div style={{
        marginTop: 8,
        fontSize: 22,
        fontWeight: 700,
        color,
        textShadow: `0 0 12px ${color}88`,
        minWidth: 40,
        textAlign: 'center',
      }}>
        {String(value).padStart(2, '0')}
      </div>
    </div>
  )
}
