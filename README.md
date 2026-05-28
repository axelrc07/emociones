# 🎭 Emotion Detector

Detección de emociones faciales en tiempo real usando una webcam, TensorFlow + FER (backend) y MediaPipe Face Mesh (frontend).

---

## 📋 Requisitos

| Herramienta | Versión | Descarga |
|-------------|---------|----------|
| Node.js | 18+ | https://nodejs.org |
| Python | 3.10 – 3.12 | https://python.org |
| Navegador | Chrome / Edge / Firefox | Con soporte para cámara web |

Solo necesitás esas dos herramientas instaladas. **No necesitás Docker.**

---

## 🚀 Setup rápido

### 1. Clonar o copiar el proyecto

```bash
git clone <url-del-repo> emociones
cd emociones
```

O simplemente copiá la carpeta `emociones/` si la descargaste comprimida.

### 2. Backend (Python)

```bash
cd backend

# Crear entorno virtual (solo la primera vez)
python -m venv venv

# Activar entorno
# Windows:
venv\Scripts\activate
# macOS / Linux:
source venv/bin/activate

# Instalar dependencias
pip install -r requirements.txt

# Iniciar servidor
uvicorn main:app --reload
```

El backend arranca en **http://localhost:8000**. Dejá esta terminal abierta.

### 3. Frontend (React + Vite)

Abrí una **segunda terminal**:

```bash
cd frontend

# Instalar dependencias (solo la primera vez)
npm install

# Iniciar servidor de desarrollo
npm run dev
```

El frontend arranca en **http://localhost:5173**. Abrí esa URL en el navegador.

> ⚠️ El navegador pedirá permiso para acceder a la cámara. Hay que aceptarlo.

### 4. Usar

1. Asegurate de que el badge del header diga **"Backend conectado"** (verde)
2. Hacé clic en **"Activar cámara"**
3. Parate frente a la cámara y las emociones se detectarán automáticamente

---

## 🧱 Arquitectura del proyecto

```
emociones/
├── backend/                     # API REST en Python
│   ├── main.py                  # Servidor FastAPI + detección FER
│   ├── requirements.txt         # Dependencias Python
│   ├── check_fer.py             # Script de verificación
│   └── venv/                    # Entorno virtual
│
└── frontend/                    # App React + TypeScript
    ├── src/
    │   ├── components/
    │   │   ├── WebcamView.tsx   # Video + canvas malla + controles
    │   │   ├── EmotionDisplay.tsx  # Emoción dominante + stats
    │   │   └── EmotionBars.tsx  # Barras de distribución
    │   ├── hooks/
    │   │   ├── useEmotionDetector.ts  # Webcam → backend
    │   │   └── useFaceMesh.ts        # MediaPipe Face Mesh overlay
    │   ├── App.tsx              # Layout principal
    │   ├── index.css            # Estilos globales (glassmorphism)
    │   └── main.tsx             # Entry point
    ├── index.html
    ├── package.json
    └── vite.config.ts
```

### Flujo de datos

```
Webcam → Canvas oculto (320×240) → POST /detect (base64)
                                       ↓
                                   FastAPI + FER
                                       ↓
                               ← JSON (emoción, %, color)
                                       ↓
                               UI: emoji + barra + stats
                                       
Webcam → MediaPipe Face Mesh (15 fps) → Canvas overlay (malla 3D)
```

### Backend (`backend/main.py`)

- **FastAPI** con CORS habilitado para `localhost:5173`
- `POST /detect` recibe una imagen en base64 y devuelve la emoción dominante
- Usa la librería **FER** (TensorFlow + OpenCV) con detector MTCNN
- 7 emociones: feliz, triste, enojado, sorprendido, temeroso, disgustado, neutral
- `GET /health` para health check cada 5 segundos desde el frontend

### Frontend

| Hook / Componente | Rol |
|-------------------|-----|
| `useEmotionDetector` | Captura frames cada 500ms, los envía al backend, maneja stream de cámara |
| `useFaceMesh` | Carga MediaPipe Face Mesh, dibuja malla 3D sobre el rostro a ~15fps |
| `WebcamView` | Renderiza video, canvas de malla, solapa de color, controles |
| `EmotionDisplay` | Muestra emoji, label, confianza, stats e historial |
| `EmotionBars` | Barras horizontales con distribución de emociones |

---

## 🧠 MediaPipe Face Mesh

El hook `useFaceMesh` carga dinámicamente:

- **`@mediapipe/face_mesh`** — modelo de 468 landmarks faciales
- **`@mediapipe/drawing_utils`** — utilidades para dibujar conectores

Características:
- Corre a ~15 fps (throttle de 66ms con requestAnimationFrame)
- Dibuja: tessellation (15% opacidad), contorno facial, ojos y labios (90% opacidad)
- El color de la malla se sincroniza con la emoción detectada
- Compensa el mirror del video (`transform: scaleX(-1)`) y el `object-fit: cover`

---

## 🐛 Troubleshooting

| Problema | Causa | Solución |
|----------|-------|----------|
| "Backend desconectado" | Backend no iniciado | Corré `uvicorn main:app --reload` |
| "Error de cámara" | Permiso denegado | Aceptá el permiso en el navegador |
| "No se detecta rostro" | Mala iluminación | Buscá luz frontal pareja |
| Malla no aparece | `@mediapipe/face_mesh` descargando | Esperá unos segundos (va a CDN) |
| Malla desalineada | Mirror o aspect ratio mal | Ya está corregido en `useFaceMesh.ts` |

---

## 📦 Comandos disponibles

### Backend

```bash
uvicorn main:app --reload          # Desarrollo con recarga automática
uvicorn main:app --host 0.0.0.0    # Accesible desde otros dispositivos
```

### Frontend

```bash
npm run dev       # Servidor de desarrollo (localhost:5173)
npm run build     # Build producción → frontend/dist/
npm run preview   # Vista previa del build de producción
```

---

## 🛠 Tecnologías

**Backend:** Python 3, FastAPI, FER (TensorFlow + OpenCV), Uvicorn

**Frontend:** React 18, TypeScript, Vite, Axios, MediaPipe Face Mesh, Recharts

**Estilos:** Glassmorphism oscuro, variables CSS, animaciones con keyframes

---

## 📄 Licencia

Uso educativo — Instituto
