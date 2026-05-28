import { useRef, useEffect } from 'react'

function hexToRgba(color: string, opacity: number): string {
  const hex = color.replace('#', '')
  const r = parseInt(hex.slice(0, 2), 16)
  const g = parseInt(hex.slice(2, 4), 16)
  const b = parseInt(hex.slice(4, 6), 16)
  return `rgba(${r}, ${g}, ${b}, ${opacity})`
}

export function useFaceMesh(
  videoRef: React.RefObject<HTMLVideoElement>,
  emotionColor: string,
  isRunning: boolean,
) {
  const meshCanvasRef = useRef<HTMLCanvasElement>(null)
  const colorRef = useRef(emotionColor)
  const rafRef = useRef<number>(0)
  const lastCallRef = useRef(0)

  useEffect(() => {
    colorRef.current = emotionColor
  }, [emotionColor])

  useEffect(() => {
    if (!isRunning) {
      cancelAnimationFrame(rafRef.current)
      const canvas = meshCanvasRef.current
      if (canvas) {
        const ctx = canvas.getContext('2d')
        if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height)
      }
      return
    }

    let faceMeshInstance: any = null
    let drawConnectors: any = null
    let FACEMESH_TESSELATION: any = null
    let FACEMESH_FACE_OVAL: any = null
    let FACEMESH_LEFT_EYE: any = null
    let FACEMESH_RIGHT_EYE: any = null
    let FACEMESH_LIPS: any = null
    let cleanup = false

    async function init() {
      const [{ FaceMesh, ...constants }, { drawConnectors: dc }] = await Promise.all([
        import('@mediapipe/face_mesh'),
        import('@mediapipe/drawing_utils'),
      ])

      if (cleanup) return

      drawConnectors = dc
      FACEMESH_TESSELATION = constants.FACEMESH_TESSELATION
      FACEMESH_FACE_OVAL = constants.FACEMESH_FACE_OVAL
      FACEMESH_LEFT_EYE = constants.FACEMESH_LEFT_EYE
      FACEMESH_RIGHT_EYE = constants.FACEMESH_RIGHT_EYE
      FACEMESH_LIPS = constants.FACEMESH_LIPS

      faceMeshInstance = new FaceMesh({
        locateFile: (path: string) =>
          `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh@0.4/${path}`,
      })

      faceMeshInstance.setOptions({
        maxNumFaces: 1,
        refineLandmarks: false,
        minDetectionConfidence: 0.5,
        minTrackingConfidence: 0.5,
      })

      faceMeshInstance.onResults((results: any) => {
        const canvas = meshCanvasRef.current
        if (!canvas || cleanup) return
        const ctx = canvas.getContext('2d')
        if (!ctx) return

        const video = videoRef.current
        if (!video) return

        canvas.width = video.clientWidth
        canvas.height = video.clientHeight

        ctx.clearRect(0, 0, canvas.width, canvas.height)

        if (!results.multiFaceLandmarks?.length) return

        const landmarks = results.multiFaceLandmarks[0]
        const color = colorRef.current

        ctx.save()

        // Object-fit: cover — compute visible region offset & scale
        const vw = video.videoWidth
        const vh = video.videoHeight
        const cw = video.clientWidth
        const ch = video.clientHeight
        const fitScale = Math.max(cw / vw, ch / vh)
        const displayedW = vw * fitScale
        const displayedH = vh * fitScale
        const offsetX = (displayedW - cw) / 2
        const offsetY = (displayedH - ch) / 2

        // Combine mirror (video CSS transform: scaleX(-1)) + object-fit cover
        // x' = -displayedW/cw * (lx*cw) + (cw + offsetX)
        // y' =  displayedH/ch * (ly*ch) + (-offsetY)
        ctx.transform(
          -displayedW / cw, 0,
          0, displayedH / ch,
          cw + offsetX, -offsetY,
        )

        drawConnectors(ctx, landmarks, FACEMESH_TESSELATION, {
          color: hexToRgba(color, 0.15),
          lineWidth: 1,
        })
        drawConnectors(ctx, landmarks, FACEMESH_FACE_OVAL, {
          color: hexToRgba(color, 0.9),
          lineWidth: 2,
        })
        drawConnectors(ctx, landmarks, FACEMESH_LEFT_EYE, {
          color: hexToRgba(color, 0.9),
          lineWidth: 1.5,
        })
        drawConnectors(ctx, landmarks, FACEMESH_RIGHT_EYE, {
          color: hexToRgba(color, 0.9),
          lineWidth: 1.5,
        })
        drawConnectors(ctx, landmarks, FACEMESH_LIPS, {
          color: hexToRgba(color, 0.9),
          lineWidth: 1.5,
        })

        ctx.restore()
      })

      await faceMeshInstance.initialize()

      loop()
    }

    function loop() {
      if (cleanup) return
      const now = performance.now()
      if (now - lastCallRef.current >= 66) {
        lastCallRef.current = now
        const video = videoRef.current
        if (video && video.readyState >= 2 && faceMeshInstance) {
          faceMeshInstance.send({ image: video })
        }
      }
      rafRef.current = requestAnimationFrame(loop)
    }

    init()

    return () => {
      cleanup = true
      cancelAnimationFrame(rafRef.current)
      if (faceMeshInstance) {
        faceMeshInstance.close()
      }
      const canvas = meshCanvasRef.current
      if (canvas) {
        const ctx = canvas.getContext('2d')
        if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height)
      }
    }
  }, [isRunning, videoRef])

  return meshCanvasRef
}
