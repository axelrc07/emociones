import { useEffect, useRef } from 'react'
import type { EmotionResult } from '../hooks/useEmotionDetector'

interface EmotionDisplayProps {
  result: EmotionResult | null
  isRunning: boolean
  totalFrames: number
  history: EmotionResult[]
}

const IDLE_EMOJI = '🎭'
const IDLE_LABEL = 'Esperando…'

export function EmotionDisplay({ result, isRunning, totalFrames, history }: EmotionDisplayProps) {
  const heroRef = useRef<HTMLDivElement>(null)
  const prevColorRef = useRef<string>('#8b5cf6')

  const dominant = result?.dominant ?? 'neutral'
  const emoji = isRunning && result ? result.emoji : IDLE_EMOJI
  const label = isRunning && result ? result.label : IDLE_LABEL
  const color = result?.color ?? '#8b5cf6'
  const confidence = result?.confidence ?? 0
  const faceDetected = result?.face_detected ?? false

  // Animate background on emotion change
  useEffect(() => {
    if (!heroRef.current || color === prevColorRef.current) return
    prevColorRef.current = color
  }, [color])

  // Unique emotion count from history
  const uniqueEmotions = new Set(history.map(h => h.dominant)).size

  return (
    <>
      {/* ── Emotion Hero Card ── */}
      <div className="glass-card emotion-hero fade-in" ref={heroRef}>
        {/* Background color wash */}
        <div
          className="emotion-hero-bg"
          style={{
            background: `radial-gradient(ellipse at center, ${color} 0%, transparent 70%)`,
          }}
        />

        {/* Emoji */}
        <div className="emotion-emoji-wrap">
          <span
            className="emotion-emoji"
            key={dominant}
            style={{ color }}
          >
            {emoji}
          </span>
          {isRunning && faceDetected && (
            <span
              className="emotion-pulse-ring"
              style={{ color, borderColor: color }}
            />
          )}
        </div>

        {/* Label */}
        <div className="emotion-label" style={{ color }}>
          {label}
        </div>
        <div className="emotion-sublabel">
          {isRunning && result
            ? faceDetected
              ? 'Emoción detectada'
              : 'Sin rostro'
            : 'Inicia la cámara'}
        </div>

        {/* No face badge */}
        {isRunning && result && !faceDetected && (
          <div className="no-face-badge">
            ⚠️ No se detectó ningún rostro
          </div>
        )}

        {/* Confidence meter */}
        {isRunning && faceDetected && (
          <div className="confidence-meter">
            <div className="confidence-label">
              <span>Confianza</span>
              <span style={{ color }}>{(confidence * 100).toFixed(1)}%</span>
            </div>
            <div className="confidence-track">
              <div
                className="confidence-fill"
                style={{
                  width: `${confidence * 100}%`,
                  background: `linear-gradient(90deg, ${color}88, ${color})`,
                }}
              />
            </div>
          </div>
        )}
      </div>

      {/* ── Stats Card ── */}
      <div className="glass-card stats-card fade-in">
        <div className="stat-item">
          <span className="stat-value" style={{ color: '#8b5cf6' }}>
            {totalFrames.toLocaleString()}
          </span>
          <span className="stat-label">Frames analizados</span>
        </div>
        <div className="stat-item">
          <span className="stat-value" style={{ color: '#06b6d4' }}>
            {uniqueEmotions}
          </span>
          <span className="stat-label">Emociones únicas</span>
        </div>
        <div className="stat-item">
          <span className="stat-value" style={{ color: '#4ade80' }}>
            {history.length}
          </span>
          <span className="stat-label">Historial reciente</span>
        </div>
        <div className="stat-item">
          <span className="stat-value" style={{ color: faceDetected ? '#fbbf24' : '#555580' }}>
            {isRunning ? (faceDetected ? '✓' : '—') : '—'}
          </span>
          <span className="stat-label">Rostro activo</span>
        </div>
      </div>

      {/* ── History Bubbles ── */}
      {history.length > 0 && (
        <div className="glass-card history-card fade-in">
          <div className="history-title">Historial de emociones</div>
          <div className="history-bubbles">
            {history.map((h, i) => (
              <div
                key={i}
                className="history-bubble"
                data-tooltip={h.label}
                style={{
                  background: `${h.color}18`,
                  borderColor: `${h.color}66`,
                  opacity: 1 - i * 0.08,
                }}
              >
                {h.emoji}
              </div>
            ))}
          </div>
        </div>
      )}
    </>
  )
}
