import { useRef, useEffect, useCallback, useState } from 'react'
import axios from 'axios'

const API_URL = 'http://localhost:8000'
const DETECT_INTERVAL_MS = 500 // 2 fps to backend

export interface EmotionScore {
  value: number
  label: string
  emoji: string
  color: string
}

export interface EmotionResult {
  dominant: string
  label: string
  emoji: string
  color: string
  confidence: number
  scores: Record<string, EmotionScore>
  face_detected: boolean
}

export type BackendStatus = 'connecting' | 'online' | 'offline'

interface UseEmotionDetectorReturn {
  videoRef: React.RefObject<HTMLVideoElement>
  canvasRef: React.RefObject<HTMLCanvasElement>
  isRunning: boolean
  result: EmotionResult | null
  backendStatus: BackendStatus
  fps: number
  totalFrames: number
  history: EmotionResult[]
  start: () => void
  stop: () => void
}

export function useEmotionDetector(): UseEmotionDetectorReturn {
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const fpsCounterRef = useRef({ count: 0, last: Date.now() })

  const [isRunning, setIsRunning] = useState(false)
  const [result, setResult] = useState<EmotionResult | null>(null)
  const [backendStatus, setBackendStatus] = useState<BackendStatus>('connecting')
  const [fps, setFps] = useState(0)
  const [totalFrames, setTotalFrames] = useState(0)
  const [history, setHistory] = useState<EmotionResult[]>([])

  // Check backend health on mount
  useEffect(() => {
    const checkHealth = async () => {
      try {
        await axios.get(`${API_URL}/health`, { timeout: 3000 })
        setBackendStatus('online')
      } catch {
        setBackendStatus('offline')
      }
    }
    checkHealth()
    const t = setInterval(checkHealth, 5000)
    return () => clearInterval(t)
  }, [])

  const captureFrame = useCallback((): string | null => {
    const video = videoRef.current
    const canvas = canvasRef.current
    if (!video || !canvas || video.readyState < 2) return null

    const ctx = canvas.getContext('2d')
    if (!ctx) return null

    canvas.width = 320
    canvas.height = 240
    ctx.drawImage(video, 0, 0, 320, 240)
    return canvas.toDataURL('image/jpeg', 0.7)
  }, [])

  const detect = useCallback(async () => {
    const frame = captureFrame()
    if (!frame) return

    try {
      const { data } = await axios.post<EmotionResult>(
        `${API_URL}/detect`,
        { image: frame },
        { timeout: 3000 }
      )
      setResult(data)
      setTotalFrames(prev => prev + 1)

      // Update FPS counter
      const now = Date.now()
      fpsCounterRef.current.count++
      if (now - fpsCounterRef.current.last >= 1000) {
        setFps(fpsCounterRef.current.count)
        fpsCounterRef.current = { count: 0, last: now }
      }

      // Update history (max 10 recent)
      if (data.face_detected) {
        setHistory(prev => [data, ...prev].slice(0, 10))
      }

      setBackendStatus('online')
    } catch {
      setBackendStatus('offline')
    }
  }, [captureFrame])

  const start = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480, facingMode: 'user' },
        audio: false,
      })
      streamRef.current = stream
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        await videoRef.current.play()
      }
      setIsRunning(true)
      intervalRef.current = setInterval(detect, DETECT_INTERVAL_MS)
    } catch (err) {
      console.error('Camera error:', err)
    }
  }, [detect])

  const stop = useCallback(() => {
    if (intervalRef.current) clearInterval(intervalRef.current)
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop())
      streamRef.current = null
    }
    if (videoRef.current) videoRef.current.srcObject = null
    setIsRunning(false)
  }, [])

  // Cleanup on unmount
  useEffect(() => {
    return () => stop()
  }, [stop])

  return {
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
  }
}
