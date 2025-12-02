# Audio Converter Service

A Cloudflare Workers + Containers service that converts WAV audio files to MP3 format and uploads them to Cloudflare R2 storage.

## 🌐 Base URL

```
https://audio-converter-storage-v5.adv-dep-test.workers.dev
```

## 📋 Summary

This service provides an API for converting audio files (WAV) to MP3 format using FFmpeg inside a Cloudflare Container. The converted files are automatically uploaded to Cloudflare R2 storage and a public URL is returned.

### Key Features

- **WAV to MP3 Conversion**: Uses FFmpeg with optimized settings (mono, 8kHz, 32kbps)
- **Cloudflare R2 Storage**: Automatically uploads converted files to R2 bucket
- **Auto-scaling Containers**: Container sleeps after 5 minutes of inactivity
- **CORS Enabled**: Full CORS support for browser-based applications

## 🔧 Technology Stack

- **Runtime**: Cloudflare Workers + Cloudflare Containers
- **Conversion**: FFmpeg (fluent-ffmpeg)
- **Storage**: Cloudflare R2
- **Backend**: Express.js (inside container)

---

## 📡 API Endpoints

### 1. Health Check

Check if the service is running and healthy.

```bash
curl -X GET "https://audio-converter-storage-v5.adv-dep-test.workers.dev/health"
```

**Response:**
```json
{
  "status": "healthy",
  "timestamp": "2025-12-03T12:00:00.000Z",
  "port": 8080
}
```

---

### 2. Service Information

Get information about the service and available endpoints.

```bash
curl -X GET "https://audio-converter-storage-v5.adv-dep-test.workers.dev/"
```

**Response:**
```json
{
  "service": "Audio Converter Container",
  "version": "1.0.0",
  "endpoints": {
    "/": "Service information",
    "/health": "Health check",
    "/convert": "Convert WAV to MP3 and upload (POST)"
  }
}
```

---

### 3. Container Status

Check the current state of the container without starting it.

```bash
curl -X GET "https://audio-converter-storage-v5.adv-dep-test.workers.dev/status"
```

**Response:**
```json
{
  "success": true,
  "containerState": "running"
}
```

Possible container states: `running`, `starting`, `sleeping`, `stopped`

---

### 4. Convert Audio (Main Endpoint)

Convert a WAV audio file to MP3 and upload to R2 storage.

```bash
curl -X POST "https://audio-converter-storage-v5.adv-dep-test.workers.dev/convert" \
  -H "Content-Type: application/json" \
  -d '{
    "audioUrl": "https://example.com/path/to/audio.wav",
    "mimeType": "audio/wav"
  }'
```

**Request Body:**
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `audioUrl` | string | Yes | Public URL of the WAV audio file to convert |
| `mimeType` | string | No | MIME type of the audio file |

**Success Response (200):**
```json
{
  "success": true,
  "url": "https://*****.r2.dev/audio/uuid-here.mp3",
  "key": "audio/uuid-here.mp3",
  "message": "Audio converted and uploaded to R2 successfully",
  "metadata": {
    "originalSize": 123456,
    "convertedSize": 12345,
    "processingTime": 2500
  }
}
```

**Error Response (400 - Bad Request):**
```json
{
  "success": false,
  "error": "Missing required field: audioUrl"
}
```

**Error Response (500 - Server Error):**
```json
{
  "success": false,
  "error": "Error message details"
}
```

**Error Response (503 - Container Starting):**
```json
{
  "success": false,
  "error": "Container is starting up. Please retry in a few seconds.",
  "retryable": true
}
```

---

## 📝 Quick Reference - All cURL Commands

```bash
# Health Check
curl -X GET "https://audio-converter-storage-v5.adv-dep-test.workers.dev/health"

# Service Info
curl -X GET "https://audio-converter-storage-v5.adv-dep-test.workers.dev/"

# Container Status
curl -X GET "https://audio-converter-storage-v5.adv-dep-test.workers.dev/status"

# Convert Audio
curl -X POST "https://audio-converter-storage-v5.adv-dep-test.workers.dev/convert" \
  -H "Content-Type: application/json" \
  -d '{"audioUrl": "YOUR_WAV_URL_HERE"}'
```

---

## ⚙️ Configuration

### Audio Conversion Settings

| Setting | Value |
|---------|-------|
| Output Format | MP3 |
| Audio Codec | libmp3lame |
| Channels | Mono (1) |
| Sample Rate | 8000 Hz |
| Bitrate | 32 kbps |

### Container Settings

| Setting | Value |
|---------|-------|
| Port | 8080 |
| Sleep Timeout | 5 minutes |
| Internet Access | Enabled |

---

## 🚀 Development

### Install Dependencies

```bash
pnpm install
```

### Local Development

```bash
pnpm run dev
```

### Deploy

```bash
pnpm run deploy
```

---

## 📁 Project Structure

```
cloudflare-conversion-storage/
├── src/
│   └── index.ts          # Cloudflare Worker (request routing)
├── container_src/
│   ├── server.js         # Express server (runs in container)
│   └── package.json      # Container dependencies
├── Dockerfile            # Container build configuration
├── wrangler.jsonc        # Cloudflare Worker config
├── package.json          # Worker dependencies
└── README.md
```

---

## 📄 License

Private
