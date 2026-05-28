import type { EmotionResult } from '../hooks/useEmotionDetector'

interface EmotionBarsProps {
  result: EmotionResult | null
}

const EMOTION_ORDER = ['happy', 'neutral', 'sad', 'angry', 'surprise', 'fear', 'disgust']

export function EmotionBars({ result }: EmotionBarsProps) {
  const scores = result?.scores ?? {}

  // Build display rows; fill with 0 if no data
  const rows = EMOTION_ORDER.map(key => {
    const score = scores[key]
    return {
      key,
      emoji: score?.emoji ?? defaultEmoji(key),
      label: score?.label ?? defaultLabel(key),
      value: score?.value ?? 0,
      color: score?.color ?? '#555580',
      isActive: key === result?.dominant && (result?.face_detected ?? false),
    }
  })

  return (
    <div className="glass-card bars-card">
      <div className="bars-title">📊 Distribución de emociones</div>

      {rows.map(row => (
        <div className="emotion-bar-row" key={row.key}>
          <span className="emotion-bar-emoji">{row.emoji}</span>

          <div className="emotion-bar-info">
            <div className="emotion-bar-header">
              <span
                className="emotion-bar-name"
                style={{
                  color: row.isActive ? row.color : undefined,
                  fontWeight: row.isActive ? 700 : undefined,
                }}
              >
                {row.label}
              </span>
              <span
                className="emotion-bar-pct"
                style={{ color: row.isActive ? row.color : undefined }}
              >
                {row.value.toFixed(1)}%
              </span>
            </div>

            <div className="emotion-bar-track">
              <div
                className="emotion-bar-fill"
                style={{
                  width: `${Math.min(row.value, 100)}%`,
                  background: row.isActive
                    ? `linear-gradient(90deg, ${row.color}88, ${row.color})`
                    : `${row.color}55`,
                  boxShadow: row.isActive ? `0 0 8px ${row.color}88` : 'none',
                }}
              />
            </div>
          </div>
        </div>
      ))}

      {!result && (
        <p
          style={{
            textAlign: 'center',
            color: 'var(--text-muted)',
            fontSize: 13,
            padding: '12px 0 4px',
          }}
        >
          Las barras se actualizarán al detectar un rostro
        </p>
      )}
    </div>
  )
}

function defaultEmoji(key: string): string {
  const map: Record<string, string> = {
    happy: '😊', sad: '😢', angry: '😠',
    surprise: '😲', fear: '😨', disgust: '🤢', neutral: '😐',
  }
  return map[key] ?? '❓'
}

function defaultLabel(key: string): string {
  const map: Record<string, string> = {
    happy: 'Feliz', sad: 'Triste', angry: 'Enojado',
    surprise: 'Sorprendido', fear: 'Temeroso', disgust: 'Disgustado', neutral: 'Neutral',
  }
  return map[key] ?? key
}
