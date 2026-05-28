import React, { useEffect, useRef } from 'react'
import type { EmotionResult } from '../hooks/useEmotionDetector'
import { useFaceMesh } from '../hooks/useFaceMesh'

interface WebcamViewProps {
  videoRef: React.RefObject<HTMLVideoElement>
  canvasRef: React.RefObject<HTMLCanvasElement>
  isRunning: boolean
  result: EmotionResult | null
  onStart: () => void
  onStop: () => void
  fps: number
}

export function WebcamView({
  videoRef,
  canvasRef,
  isRunning,
  result,
  onStart,
  onStop,
  fps,
}: WebcamViewProps) {
  const auraRef = useRef<HTMLDivElement>(null)
  const meshCanvasRef = useFaceMesh(videoRef, result?.color ?? '#ffffff', isRunning)

  // Update aura glow color when emotion changes
  useEffect(() => {
    if (!auraRef.current) return
    const color = result?.color ?? 'rgba(139, 92, 246, 0.5)'

    if (isRunning && result?.face_detected) {
      auraRef.current.style.boxShadow = `inset 0 0 60px ${color}22, 0 0 60px ${color}55`
      auraRef.current.style.borderColor = `${color}88`
    } else {
      auraRef.current.style.boxShadow = 'none'
      auraRef.current.style.borderColor = 'transparent'
    }
  }, [result, isRunning])

  return (
    <section className="webcam-section">
      <div className="webcam-container glass-card">
        {/* Video stream */}
        <video
          ref={videoRef}
          className="webcam-video"
          playsInline
          muted
          style={{ display: isRunning ? 'block' : 'none' }}
        />

        {/* Mesh overlay canvas */}
        <canvas
          ref={meshCanvasRef}
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            zIndex: 10,
            pointerEvents: 'none',
            display: isRunning ? 'block' : 'none',
          }}
        />

        {/* Hidden canvas for frame capture */}
        <canvas ref={canvasRef} style={{ display: 'none' }} />

        {/* Placeholder when stopped */}
        {!isRunning && (
          <div className="webcam-placeholder">
            <div className="placeholder-icon">🎭</div>
            <p className="placeholder-text">
              Activa la cámara para<br />detectar emociones en tiempo real
            </p>
          </div>
        )}

        {/* Aura overlay */}
        <div className="webcam-aura" ref={auraRef} />

        {/* Scan line (only while running) */}
        {isRunning && <div className="scan-line" />}

        {/* Corner decorations */}
        {['tl', 'tr', 'bl', 'br'].map(pos => (
          <div
            key={pos}
            className={`webcam-corner ${pos}`}
            style={{
              borderColor: result?.face_detected && isRunning
                ? `${result.color}cc`
                : 'rgba(255,255,255,0.3)',
            }}
          />
        ))}

        {/* Live badge */}
        {isRunning && (
          <div
            style={{
              position: 'absolute',
              top: 20,
              left: 20,
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              padding: '5px 12px',
              borderRadius: '100px',
              background: 'rgba(0,0,0,0.6)',
              backdropFilter: 'blur(8px)',
              border: '1px solid rgba(255,255,255,0.15)',
              fontSize: 12,
              fontWeight: 600,
              color: '#f0f0ff',
              letterSpacing: '0.05em',
            }}
          >
            <span
              style={{
                width: 7,
                height: 7,
                borderRadius: '50%',
                background: '#f87171',
                boxShadow: '0 0 6px #f87171',
                animation: 'pulse-dot 1.5s ease-in-out infinite',
                display: 'inline-block',
              }}
            />
            LIVE
          </div>
        )}

        {/* Emotion emoji overlay (top-right) */}
        {isRunning && result?.face_detected && (
          <div
            style={{
              position: 'absolute',
              top: 16,
              right: 20,
              fontSize: 36,
              filter: `drop-shadow(0 0 12px ${result.color})`,
              transition: 'all 0.4s ease',
              animation: 'emojiFloat 3s ease-in-out infinite',
            }}
          >
            {result.emoji}
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="webcam-controls">
        {!isRunning ? (
          <button id="btn-start-camera" className="btn-start" onClick={onStart}>
            <span>📷</span>
            Activar cámara
          </button>
        ) : (
          <button id="btn-stop-camera" className="btn-start btn-stop" onClick={onStop}>
            <span>⏹</span>
            Detener
          </button>
        )}

        {isRunning && (
          <div className="fps-badge">
            {fps} peticiones/s · AI activa
          </div>
        )}
      </div>
    </section>
  )
}
