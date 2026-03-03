import { useState } from 'react'
import { getBreakdown, toBinaryStr, toHex, toOctal, MS_BITS, HOUR_BITS } from '../utils'

interface Props {
  hours: number
  minutes: number
  seconds: number
}

type Slot = 'hours' | 'minutes' | 'seconds'

const SLOT_INFO: Record<Slot, { label: string; color: string; bits: number; max: string }> = {
  hours:   { label: '時 (Hours)',   color: '#00ff88', bits: HOUR_BITS, max: '0-23' },
  minutes: { label: '分 (Minutes)', color: '#58a6ff', bits: MS_BITS,   max: '0-59' },
  seconds: { label: '秒 (Seconds)', color: '#bc8cff', bits: MS_BITS,   max: '0-59' },
}

export default function LearningPanel({ hours, minutes, seconds }: Props) {
  const [selected, setSelected] = useState<Slot>('hours')

  const vals: Record<Slot, number> = { hours, minutes, seconds }
  const info = SLOT_INFO[selected]
  const val = vals[selected]

  const breakdown = getBreakdown(val)
  const binStr = toBinaryStr(val, info.bits)

  return (
    <div style={{
      background: 'rgba(255,255,255,0.03)',
      border: '1px solid rgba(255,255,255,0.1)',
      borderRadius: 16,
      padding: '20px 24px',
      maxWidth: 480,
      width: '100%',
    }}>
      <h2 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16, color: '#8b949e', letterSpacing: '0.05em' }}>
        学習モード — 読み方ガイド
      </h2>

      {/* Slot selector */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
        {(Object.keys(SLOT_INFO) as Slot[]).map(slot => (
          <button
            key={slot}
            onClick={() => setSelected(slot)}
            style={{
              flex: 1,
              padding: '8px 4px',
              borderRadius: 8,
              background: selected === slot ? SLOT_INFO[slot].color + '22' : 'transparent',
              border: `1px solid ${selected === slot ? SLOT_INFO[slot].color : 'rgba(255,255,255,0.1)'}`,
              color: selected === slot ? SLOT_INFO[slot].color : '#8b949e',
              fontSize: 13,
              fontWeight: 700,
            }}
          >
            {SLOT_INFO[slot].label}
          </button>
        ))}
      </div>

      {/* Binary breakdown */}
      <div style={{
        background: 'rgba(0,0,0,0.3)',
        borderRadius: 10,
        padding: '16px',
        marginBottom: 16,
      }}>
        <div style={{ fontSize: 12, color: '#8b949e', marginBottom: 10 }}>
          各ビットの位置と値 (MSB → LSB)
        </div>
        <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap', marginBottom: 12 }}>
          {binStr.split('').map((bit, i) => {
            const posValue = 1 << (info.bits - 1 - i)
            const isOn = bit === '1'
            return (
              <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                <span style={{ fontSize: 11, color: '#8b949e' }}>2^{info.bits - 1 - i}</span>
                <div style={{
                  width: 32, height: 32, borderRadius: '50%',
                  background: isOn ? info.color + '33' : 'transparent',
                  border: `2px solid ${isOn ? info.color : 'rgba(255,255,255,0.15)'}`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 16, fontWeight: 700,
                  color: isOn ? info.color : 'rgba(255,255,255,0.3)',
                }}>
                  {bit}
                </div>
                <span style={{ fontSize: 12, color: isOn ? info.color : 'rgba(255,255,255,0.2)', fontWeight: 700 }}>
                  {posValue}
                </span>
              </div>
            )
          })}
        </div>

        {/* Calculation */}
        <div style={{
          borderTop: '1px solid rgba(255,255,255,0.06)',
          paddingTop: 12,
          fontSize: 14,
          color: '#e6edf3',
          textAlign: 'center',
          lineHeight: 1.8,
        }}>
          <span style={{ color: '#8b949e' }}>{breakdown}</span>
          <span style={{ color: 'rgba(255,255,255,0.4)', margin: '0 8px' }}>=</span>
          <span style={{ color: info.color, fontSize: 20, fontWeight: 700 }}>{val}</span>
          <span style={{ color: '#8b949e', fontSize: 12, marginLeft: 6 }}>({info.max})</span>
        </div>
      </div>

      {/* Other bases */}
      <div style={{ display: 'flex', gap: 8 }}>
        {[
          { label: '2進数', value: binStr, color: info.color },
          { label: '8進数', value: toOctal(val), color: '#ffa657' },
          { label: '16進数', value: '0x' + toHex(val), color: '#ff7b72' },
          { label: '10進数', value: String(val), color: '#e6edf3' },
        ].map(({ label, value, color }) => (
          <div key={label} style={{
            flex: 1,
            background: 'rgba(0,0,0,0.2)',
            borderRadius: 8,
            padding: '8px 6px',
            textAlign: 'center',
          }}>
            <div style={{ fontSize: 10, color: '#8b949e', marginBottom: 4 }}>{label}</div>
            <div style={{ fontSize: 14, fontWeight: 700, color, fontFamily: 'monospace' }}>
              {value}
            </div>
          </div>
        ))}
      </div>

      {/* Tip */}
      <div style={{
        marginTop: 14,
        padding: '10px 14px',
        background: 'rgba(88,166,255,0.07)',
        border: '1px solid rgba(88,166,255,0.2)',
        borderRadius: 8,
        fontSize: 12,
        color: '#8b949e',
        lineHeight: 1.6,
      }}>
        💡 <strong style={{ color: '#58a6ff' }}>読み方のコツ:</strong> 上（MSB）から「32, 16, 8, 4, 2, 1」の位置。
        点灯しているビットの値を足し算すると現在の値になります。
      </div>
    </div>
  )
}
