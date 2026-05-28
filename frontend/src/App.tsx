import { useEmotionDetector } from './hooks/useEmotionDetector'
import { WebcamView } from './components/WebcamView'
import { EmotionDisplay } from './components/EmotionDisplay'
import { EmotionBars } from './components/EmotionBars'

function App() {
  const {
    videoRef,
    canvasRef,
    isRunning,
    result,
    backendStatus,
    fps,
    totalFrames,
    history,
    start,
    stop,
  } = useEmotionDetector()

  const statusLabel =
    backendStatus === 'online'
      ? 'Backend conectado'
      : backendStatus === 'offline'
      ? 'Backend desconectado'
      : 'Conectando…'

  return (
    <>
      {/* Animated mesh background */}
      <div className="bg-mesh" />

      <div className="app-wrapper">
        {/* ── Header ── */}
        <header className="app-header">
          <div className="header-logo">
            <span className="header-logo-icon">🎭</span>
            <div>
              <div className="header-logo-text">Emotion Detector</div>
              <div className="header-logo-sub">Detección de emociones con IA</div>
            </div>
          </div>

          <div className="header-status">
            <span
              className={`status-dot ${
                backendStatus === 'online'
                  ? ''
                  : backendStatus === 'offline'
                  ? 'offline'
                  : 'loading'
              }`}
            />
            {statusLabel}
          </div>
        </header>

        {/* ── Main layout ── */}
        <main className="app-main">
          {/* Left: webcam */}
          <WebcamView
            videoRef={videoRef}
            canvasRef={canvasRef}
            isRunning={isRunning}
            result={result}
            onStart={start}
            onStop={stop}
            fps={fps}
          />

          {/* Right: emotion data */}
          <div className="right-panel">
            <EmotionDisplay
              result={result}
              isRunning={isRunning}
              totalFrames={totalFrames}
              history={history}
            />
            <EmotionBars result={result} />
          </div>
        </main>
      </div>
    </>
  )
}

export default App
