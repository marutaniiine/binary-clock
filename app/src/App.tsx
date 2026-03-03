import { useState, useEffect } from 'react'
import './App.css'
import BinaryColumn from './components/BinaryColumn'
import LearningPanel from './components/LearningPanel'
import ChallengeMode from './components/ChallengeMode'
import { HOUR_BITS, MS_BITS } from './utils'

type Mode = 'clock' | 'learn' | 'challenge'

const COLUMN_COLORS = {
  hours:   '#00ff88',
  minutes: '#58a6ff',
  seconds: '#bc8cff',
}

export default function App() {
  const [time, setTime] = useState(new Date())
  const [mode, setMode] = useState<Mode>('clock')
  const [tickKey, setTickKey] = useState(0)

  useEffect(() => {
    const interval = setInterval(() => {
      setTime(new Date())
      setTickKey(k => k + 1)
    }, 1000)
    return () => clearInterval(interval)
  }, [])

  const h = time.getHours()
  const m = time.getMinutes()
  const s = time.getSeconds()

  const learnMode = mode === 'learn'

  const LED_SIZE = learnMode ? 28 : 34

  return (
    <div className="app-root">
      {/* Background grid */}
      <div className="bg-grid" aria-hidden="true" />

      {/* Header */}
      <header className="header">
        <div className="header-inner">
          <div className="logo-area">
            <div className="logo-icon" aria-hidden="true">01</div>
            <div>
              <h1 className="logo-title">Binary Clock</h1>
              <p className="logo-sub">二進数時計</p>
            </div>
          </div>
          {mode !== 'challenge' && (
            <div className="mode-tabs" role="tablist" aria-label="モード切替">
              {(['clock', 'learn'] as Mode[]).map(m => (
                <button
                  key={m}
                  role="tab"
                  aria-selected={mode === m}
                  onClick={() => setMode(m)}
                  className={`mode-tab${mode === m ? ' active' : ''}`}
                >
                  {m === 'clock' ? '時計' : '学習'}
                </button>
              ))}
            </div>
          )}
        </div>
      </header>

      <main className="main">
        {mode === 'challenge' ? (
          <ChallengeMode onBack={() => setMode('clock')} />
        ) : (
          <>
            {/* Clock display */}
            <section className="clock-card" aria-label="二進数時計">
              <div className="columns-wrapper">
                {/* Row bit value labels */}
                {!learnMode && (
                  <div className="bit-row-labels" aria-hidden="true">
                    <div className="row-label-spacer" />
                    {[32, 16, 8, 4, 2, 1].map(v => (
                      <span key={v} className="row-label">{v}</span>
                    ))}
                    <div className="row-label-bottom" />
                  </div>
                )}

                <BinaryColumn
                  value={h}
                  numBits={HOUR_BITS}
                  label="H"
                  color={COLUMN_COLORS.hours}
                  learnMode={learnMode}
                  size={LED_SIZE}
                />
                <div className="colon-sep" aria-hidden="true">
                  <span key={`c1-${tickKey % 2}`} className="colon-dot" />
                  <span key={`c2-${tickKey % 2}`} className="colon-dot" />
                </div>
                <BinaryColumn
                  value={m}
                  numBits={MS_BITS}
                  label="M"
                  color={COLUMN_COLORS.minutes}
                  learnMode={learnMode}
                  size={LED_SIZE}
                />
                <div className="colon-sep" aria-hidden="true">
                  <span key={`c3-${tickKey % 2}`} className="colon-dot" />
                  <span key={`c4-${tickKey % 2}`} className="colon-dot" />
                </div>
                <BinaryColumn
                  value={s}
                  numBits={MS_BITS}
                  label="S"
                  color={COLUMN_COLORS.seconds}
                  learnMode={learnMode}
                  size={LED_SIZE}
                />
              </div>

              {/* Readable time */}
              <div className="readable-time" aria-live="polite" aria-label={`現在時刻: ${String(h).padStart(2,'0')}時${String(m).padStart(2,'0')}分${String(s).padStart(2,'0')}秒`}>
                <span style={{ color: COLUMN_COLORS.hours }}>{String(h).padStart(2, '0')}</span>
                <span className="colon-text">:</span>
                <span style={{ color: COLUMN_COLORS.minutes }}>{String(m).padStart(2, '0')}</span>
                <span className="colon-text">:</span>
                <span style={{ color: COLUMN_COLORS.seconds }}>{String(s).padStart(2, '0')}</span>
              </div>

              {!learnMode && (
                <p className="clock-hint">
                  点灯したLEDの数値を足し算すると現在時刻になります
                </p>
              )}
            </section>

            {/* Learning panel */}
            {learnMode && (
              <LearningPanel hours={h} minutes={m} seconds={s} />
            )}

            {/* Challenge CTA */}
            {mode === 'clock' && (
              <div className="challenge-cta">
                <div>
                  <p className="cta-title">読めるようになったら...</p>
                  <p className="cta-sub">30秒で何問正解できるか？</p>
                </div>
                <button
                  onClick={() => setMode('challenge')}
                  className="btn-challenge"
                >
                  チャレンジ
                </button>
              </div>
            )}

            {mode === 'learn' && (
              <div className="challenge-cta">
                <div>
                  <p className="cta-title">練習できたら実戦へ</p>
                  <p className="cta-sub">チャレンジモードで腕試し！</p>
                </div>
                <button
                  onClick={() => setMode('challenge')}
                  className="btn-challenge"
                >
                  チャレンジ
                </button>
              </div>
            )}
          </>
        )}
      </main>

      <footer className="footer">
        <p>2進数で時刻を表示 — <span style={{ color: '#00ff88' }}>●</span> = 1, <span style={{ opacity: 0.3 }}>○</span> = 0</p>
      </footer>
    </div>
  )
}
