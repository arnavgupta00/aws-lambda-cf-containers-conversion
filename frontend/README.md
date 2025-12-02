# Audio Converter Dashboard

A modern, dark-themed frontend for testing and using audio conversion services.

## 🌐 Services

This dashboard interfaces with two backend services:

### 1. AWS Lambda Service (OGG → MP3)
- **Endpoint**: `https://idrpe0n53m.execute-api.us-east-1.amazonaws.com`
- **Function**: Converts OGG audio files to MP3 format
- **Method**: POST with `inputUrl` or `oggBase64`

### 2. Cloudflare Workers Service (WAV → MP3)
- **Endpoint**: `https://audio-converter-storage-v5.adv-dep-test.workers.dev`
- **Function**: Converts WAV audio files to MP3 format
- **Health Check**: GET `/health`
- **Convert**: POST `/convert` with `audioUrl`

## ✨ Features

- **Dark Modern UI**: Beautiful dark theme with gradient accents
- **Service Health Monitoring**: Real-time health status for both services
- **OGG to MP3 Conversion**: Using AWS Lambda
- **WAV to MP3 Conversion**: Using Cloudflare Workers
- **Quick Test Buttons**: One-click testing with sample files
- **Toast Notifications**: Visual feedback for all operations
- **Loading States**: Clear loading indicators during processing
- **Accessibility**: ARIA labels, keyboard navigation, screen reader support
- **Responsive Design**: Works on desktop, tablet, and mobile

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- npm or pnpm

### Installation

```bash
cd frontend
npm install
```

### Running Locally

```bash
npm start
```

Open http://localhost:3000 in your browser.

## 🧪 Running Selenium Tests

### Prerequisites for Testing

- Chrome browser installed
- ChromeDriver (installed via npm)

### Run Tests

```bash
# First, start the server in one terminal
npm start

# In another terminal, run tests
npm test

# Or run in headless mode
npm run test:headless
```

### Test Coverage

The Selenium tests cover:

1. **Page Load & Structure**
   - Page loads successfully
   - Header and logo visible
   - Subtitle displays correctly

2. **Status Cards**
   - Lambda status card present
   - Cloudflare status card present
   - Health check buttons functional
   - Status indicators work correctly

3. **Lambda Converter Form**
   - Form and inputs present
   - OGG URL input accepts text
   - Convert button enabled
   - Result/error containers hidden initially

4. **Cloudflare Converter Form**
   - Form and inputs present
   - WAV URL input accepts text
   - Convert button enabled
   - Result/error containers hidden initially

5. **Quick Test Section**
   - Quick test buttons present
   - Buttons trigger conversions

6. **Loading & Toast Components**
   - Loading overlay exists and hidden
   - Toast container exists

7. **Form Validation**
   - Required fields enforced
   - URL input type validation

8. **Accessibility**
   - Labels associated with inputs
   - ARIA labels on buttons
   - Alert roles on error containers
   - aria-live on toast container

9. **Health Check Functionality**
   - Lambda health check works
   - Cloudflare health check works

10. **Integration Tests**
    - Quick test populates inputs
    - Conversion triggers correctly

## 📁 Project Structure

```
frontend/
├── index.html          # Main HTML file
├── styles.css          # CSS styles (dark theme)
├── app.js              # JavaScript application logic
├── package.json        # Dependencies and scripts
├── README.md           # This file
└── tests/
    └── selenium.test.js  # Selenium component tests
```

## 🎨 UI Components

| Component | Description |
|-----------|-------------|
| Header | Logo, title, and subtitle |
| Status Cards | Service health indicators with check buttons |
| Lambda Converter | OGG URL input, optional output key, convert button |
| Cloudflare Converter | WAV URL input, convert button |
| Quick Test | One-click test buttons with sample files |
| Results | Success display with URL, key, metadata |
| Errors | Error messages with visual indicator |
| Loading Overlay | Full-screen loading spinner |
| Toast Notifications | Success/error/warning notifications |

## 🔧 Configuration

Configuration is in `app.js`:

```javascript
const CONFIG = {
  lambdaEndpoint: 'https://idrpe0n53m.execute-api.us-east-1.amazonaws.com',
  cloudflareEndpoint: 'https://audio-converter-storage-v5.adv-dep-test.workers.dev',
  sampleOggUrl: 'https://file-examples.com/...',
  sampleWavUrl: 'https://file-examples.com/...',
  toastDuration: 5000,
};
```

## 📝 API Usage

### Lambda Service (OGG → MP3)

```bash
curl -X POST "https://idrpe0n53m.execute-api.us-east-1.amazonaws.com" \
  -H "Content-Type: application/json" \
  -d '{"inputUrl": "https://example.com/audio.ogg"}'
```

### Cloudflare Service (WAV → MP3)

```bash
# Health Check
curl "https://audio-converter-storage-v5.adv-dep-test.workers.dev/health"

# Convert
curl -X POST "https://audio-converter-storage-v5.adv-dep-test.workers.dev/convert" \
  -H "Content-Type: application/json" \
  -d '{"audioUrl": "https://example.com/audio.wav"}'
```

## 📄 License

Private
