import { useState, useEffect, useRef, useCallback } from 'react'
import { toBits, getBitValues, MS_BITS, HOUR_BITS } from '../utils'

interface ChallengeQuestion {
  value: number
  numBits: number
  label: string
  color: string
}

function generateQuestion(): ChallengeQuestion {
  const types = [
    { max: 23, numBits: HOUR_BITS, label: '時 (hours)', color: '#00ff88' },
    { max: 59, numBits: MS_BITS,   label: '分 (minutes)', color: '#58a6ff' },
    { max: 59, numBits: MS_BITS,   label: '秒 (seconds)', color: '#bc8cff' },
  ]
  const t = types[Math.floor(Math.random() * types.length)]
  const value = Math.floor(Math.random() * (t.max + 1))
  return { value, numBits: t.numBits, label: t.label, color: t.color }
}

interface Props {
  onBack: () => void
}

export default function ChallengeMode({ onBack }: Props) {
  const [question, setQuestion] = useState<ChallengeQuestion>(generateQuestion)
  const [input, setInput] = useState('')
  const [score, setScore] = useState(0)
  const [streak, setStreak] = useState(0)
  const [bestStreak, setBestStreak] = useState(0)
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null)
  const [totalAnswered, setTotalAnswered] = useState(0)
  const [timeLeft, setTimeLeft] = useState(30)
  const [gameOver, setGameOver] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (gameOver) return
    const timer = setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) {
          clearInterval(timer)
          setGameOver(true)
          return 0
        }
        return t - 1
      })
    }, 1000)
    return () => clearInterval(timer)
  }, [gameOver])

  useEffect(() => {
    if (!gameOver) inputRef.current?.focus()
  }, [question, gameOver])

  const next = useCallback(() => {
    setQuestion(generateQuestion())
    setInput('')
    setFeedback(null)
    setTimeout(() => inputRef.current?.focus(), 50)
  }, [])

  const handleSubmit = useCallback(() => {
    if (gameOver || feedback !== null) return
    const answer = parseInt(input, 10)
    if (isNaN(answer)) return

    setTotalAnswered(t => t + 1)

    if (answer === question.value) {
      setFeedback('correct')
      const newStreak = streak + 1
      setStreak(newStreak)
      setBestStreak(b => Math.max(b, newStreak))
      const bonus = newStreak >= 5 ? 20 : newStreak >= 3 ? 15 : 10
      setScore(s => s + bonus)
      setTimeLeft(t => Math.min(t + 3, 30))
      setTimeout(next, 600)
    } else {
      setFeedback('wrong')
      setStreak(0)
      setTimeout(() => {
        setFeedback(null)
        setInput('')
        inputRef.current?.focus()
      }, 1200)
    }
  }, [gameOver, feedback, input, question.value, streak, next])

  const restart = () => {
    setQuestion(generateQuestion())
    setInput('')
    setScore(0)
    setStreak(0)
    setTotalAnswered(0)
    setFeedback(null)
    setTimeLeft(30)
    setGameOver(false)
  }

  const bits = toBits(question.value, question.numBits)
  const bitValues = getBitValues(question.numBits)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 24, width: '100%' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', maxWidth: 480 }}>
        <button
          onClick={onBack}
          style={{
            background: 'rgba(255,255,255,0.06)',
            border: '1px solid rgba(255,255,255,0.12)',
            color: '#8b949e',
            borderRadius: 8,
            padding: '6px 14px',
            fontSize: 13,
          }}
        >
          ← 戻る
        </button>
        <h2 style={{ fontSize: 16, fontWeight: 700, color: '#e6edf3' }}>チャレンジモード</h2>
        <div style={{ width: 64 }} />
      </div>

      {/* Stats bar */}
      <div style={{
        display: 'flex', gap: 16, width: '100%', maxWidth: 480,
        background: 'rgba(255,255,255,0.03)',
        border: '1px solid rgba(255,255,255,0.08)',
        borderRadius: 12, padding: '12px 16px',
      }}>
        {[
          { label: 'スコア', value: score, color: '#00ff88' },
          { label: '連続正解', value: streak, color: '#ffa657' },
          { label: '最高連続', value: bestStreak, color: '#bc8cff' },
          { label: '残り時間', value: timeLeft + 's', color: timeLeft <= 10 ? '#ff7b72' : '#58a6ff' },
        ].map(({ label, value, color }) => (
          <div key={label} style={{ flex: 1, textAlign: 'center' }}>
            <div style={{ fontSize: 10, color: '#8b949e', marginBottom: 2 }}>{label}</div>
            <div style={{ fontSize: 18, fontWeight: 700, color }}>{value}</div>
          </div>
        ))}
      </div>

      {/* Timer bar */}
      <div style={{ width: '100%', maxWidth: 480, height: 4, background: 'rgba(255,255,255,0.08)', borderRadius: 2, overflow: 'hidden' }}>
        <div style={{
          height: '100%',
          width: `${(timeLeft / 30) * 100}%`,
          background: timeLeft <= 10 ? '#ff7b72' : '#58a6ff',
          borderRadius: 2,
          transition: 'width 1s linear, background 0.3s',
        }} />
      </div>

      {gameOver ? (
        /* Game Over Screen */
        <div style={{
          background: 'rgba(255,255,255,0.03)',
          border: '1px solid rgba(255,255,255,0.1)',
          borderRadius: 16,
          padding: '32px 24px',
          textAlign: 'center',
          width: '100%',
          maxWidth: 480,
        }}>
          <div style={{ fontSize: 32, marginBottom: 8 }}>🏁</div>
          <h3 style={{ fontSize: 20, marginBottom: 20, color: '#e6edf3' }}>タイムアップ！</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 24 }}>
            {[
              { label: '最終スコア', value: score, color: '#00ff88', size: 28 },
              { label: '最高連続正解', value: bestStreak, color: '#ffa657', size: 28 },
              { label: '総回答数', value: totalAnswered, color: '#58a6ff', size: 22 },
            ].map(({ label, value, color, size }) => (
              <div key={label} style={{
                background: 'rgba(0,0,0,0.2)',
                borderRadius: 10,
                padding: '12px 8px',
              }}>
                <div style={{ fontSize: 11, color: '#8b949e', marginBottom: 4 }}>{label}</div>
                <div style={{ fontSize: size, fontWeight: 700, color }}>{value}</div>
              </div>
            ))}
          </div>
          <button
            onClick={restart}
            style={{
              background: 'rgba(0,255,136,0.15)',
              border: '1px solid #00ff88',
              color: '#00ff88',
              borderRadius: 10,
              padding: '12px 32px',
              fontSize: 15,
              fontWeight: 700,
            }}
          >
            もう一度
          </button>
        </div>
      ) : (
        /* Question */
        <div style={{
          background: 'rgba(255,255,255,0.03)',
          border: `1px solid ${feedback === 'correct' ? '#00ff88' : feedback === 'wrong' ? '#ff7b72' : 'rgba(255,255,255,0.1)'}`,
          borderRadius: 16,
          padding: '24px',
          width: '100%',
          maxWidth: 480,
          transition: 'border-color 0.2s',
        }}>
          <div style={{ fontSize: 13, color: '#8b949e', marginBottom: 16, textAlign: 'center' }}>
            この2進数を10進数に直してください
            <span style={{ marginLeft: 8, color: question.color }}>{question.label}</span>
          </div>

          {/* Binary display */}
          <div style={{ display: 'flex', justifyContent: 'center', gap: 12, marginBottom: 24, flexWrap: 'wrap' }}>
            {bits.map((on, i) => (
              <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
                <div style={{
                  width: 44, height: 44, borderRadius: '50%',
                  background: on ? question.color + '22' : 'transparent',
                  border: `2px solid ${on ? question.color : 'rgba(255,255,255,0.15)'}`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 20, fontWeight: 700,
                  color: on ? question.color : 'rgba(255,255,255,0.25)',
                  boxShadow: on ? `0 0 12px ${question.color}55` : 'none',
                  transition: 'all 0.15s',
                }}>
                  {on ? '1' : '0'}
                </div>
                <span style={{ fontSize: 11, color: on ? question.color : 'rgba(255,255,255,0.2)' }}>
                  {bitValues[i]}
                </span>
              </div>
            ))}
          </div>

          {/* Input */}
          <div style={{ display: 'flex', gap: 8, maxWidth: 280, margin: '0 auto' }}>
            <input
              ref={inputRef}
              type="number"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSubmit()}
              placeholder="10進数を入力..."
              min={0}
              max={63}
              disabled={feedback !== null}
              style={{
                flex: 1,
                background: 'rgba(0,0,0,0.3)',
                border: `1px solid ${feedback === 'correct' ? '#00ff88' : feedback === 'wrong' ? '#ff7b72' : 'rgba(255,255,255,0.15)'}`,
                borderRadius: 8,
                color: '#e6edf3',
                fontSize: 18,
                fontFamily: 'monospace',
                padding: '10px 14px',
                outline: 'none',
                width: '100%',
              }}
            />
            <button
              onClick={handleSubmit}
              disabled={feedback !== null || !input}
              style={{
                background: feedback === null ? 'rgba(0,255,136,0.15)' : 'rgba(255,255,255,0.05)',
                border: `1px solid ${feedback === null ? '#00ff88' : 'rgba(255,255,255,0.1)'}`,
                color: feedback === null ? '#00ff88' : '#8b949e',
                borderRadius: 8,
                padding: '10px 18px',
                fontSize: 15,
                fontWeight: 700,
              }}
            >
              判定
            </button>
          </div>

          {/* Feedback */}
          {feedback !== null && (
            <div style={{
              marginTop: 16,
              textAlign: 'center',
              fontSize: 16,
              fontWeight: 700,
              color: feedback === 'correct' ? '#00ff88' : '#ff7b72',
              animation: 'fadeIn 0.2s ease',
            }}>
              {feedback === 'correct' ? (
                streak >= 5 ? '🔥 神ってる！ +20pt' : streak >= 3 ? '✨ 完璧！ +15pt' : '✓ 正解！ +10pt'
              ) : (
                `✗ 不正解... 正解は ${question.value} でした`
              )}
            </div>
          )}
        </div>
      )}

      {/* Scoring guide */}
      <div style={{
        fontSize: 12, color: '#8b949e', textAlign: 'center', lineHeight: 1.8,
      }}>
        正解: +10pt｜3連続: +15pt｜5連続: +20pt｜正解で +3秒ボーナス
      </div>
    </div>
  )
}
