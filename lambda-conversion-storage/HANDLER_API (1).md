# Handler API Documentation

## Summary

The handler is an AWS Lambda function that converts OGG audio files to MP3 format and uploads them to Cloudflare R2 storage. It accepts audio either as base64-encoded data or via URL download, performs transcoding using FFmpeg, and stores the result in R2 with an optional public URL.

**Endpoint**: `https://idrpe0n53m.execute-api.us-east-1.amazonaws.com`

**Process Flow**:
1. Accepts OGG audio (base64 or URL)
2. Writes to `/tmp/input.ogg`
3. Transcodes to MP3 using FFmpeg (libmp3lame codec)
4. Uploads to Cloudflare R2 bucket
5. Returns bucket key and public URL
6. Cleans up temporary files

---


## EXAMPLE RUN AND RESPONSE

# REQUEST
curl -s -w "\nHTTP Status: %{http_code}\n" -X POST "https://idrpe0n53m.execute-api.us-east-1.amazonaws.com/" -H "Content-Type: application/json" -d '{"inputUrl": "https://file-examples.com/storage/fee06c5969692f59692eed0/2017/11/file_example_OOG_1MG.ogg"}' && echo "" 

# RESPONSE
{"message":"Transcoding complete","bucket":"whatsapp-files","key":"whatsapp-converted-audio/zbva9580-mip4ltv4.mp3","url":"https://*****.r2.dev/whatsapp-converted-audio/zbva9580-mip4ltv4.mp3"}   
HTTP Status: 200


## cURL Examples

### 1. Convert OGG from Base64

```bash
curl -X POST https://idrpe0n53m.execute-api.us-east-1.amazonaws.com \
  -H "Content-Type: application/json" \
  -d '{
    "oggBase64": "T2dnUwACAAAAAAAAAABqBgAAAAAAAM+mVSEBHgF2b3JiaXMAAAAAAUSsAAAAAAAAAHcBAAAAAAC4AU9nZ1MAAAAAAAAAAAAAZ..."
  }'
```

### 2. Convert OGG from Base64 with Custom Output Key

```bash
curl -X POST https://idrpe0n53m.execute-api.us-east-1.amazonaws.com \
  -H "Content-Type: application/json" \
  -d '{
    "oggBase64": "T2dnUwACAAAAAAAAAABqBgAAAAAAAM+mVSEBHgF2b3JiaXMAAAAAAUSsAAAAAAAAAHcBAAAAAAC4AU9nZ1MAAAAAAAAAAAAAZ...",
    "outputKey": "my-custom-audio.mp3"
  }'
```

### 3. Convert OGG from Data URL (with prefix)

```bash
curl -X POST https://idrpe0n53m.execute-api.us-east-1.amazonaws.com \
  -H "Content-Type: application/json" \
  -d '{
    "oggBase64": "data:audio/ogg;base64,T2dnUwACAAAAAAAAAABqBgAAAAAAAM+mVSEBHgF2b3JiaXMAAAAAAUSsAAAAAAAAAHcBAAAAAAC4AU9nZ1MAAAAAAAAAAAAAZ..."
  }'
```

### 4. Convert OGG from URL

```bash
curl -X POST https://idrpe0n53m.execute-api.us-east-1.amazonaws.com \
  -H "Content-Type: application/json" \
  -d '{
    "inputUrl": "https://example.com/audio/recording.ogg"
  }'
```

### 5. Convert OGG from URL with Custom Output Key

```bash
curl -X POST https://idrpe0n53m.execute-api.us-east-1.amazonaws.com \
  -H "Content-Type: application/json" \
  -d '{
    "inputUrl": "https://example.com/audio/recording.ogg",
    "outputKey": "converted-recordings/2024-12-02.mp3"
  }'
```

### 6. Convert OGG from S3 Pre-signed URL

```bash
curl -X POST https://idrpe0n53m.execute-api.us-east-1.amazonaws.com \
  -H "Content-Type: application/json" \
  -d '{
    "inputUrl": "https://my-bucket.s3.amazonaws.com/audio.ogg?X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=..."
  }'
```

### 7. Convert OGG from Public CDN URL

```bash
curl -X POST https://idrpe0n53m.execute-api.us-east-1.amazonaws.com \
  -H "Content-Type: application/json" \
  -d '{
    "inputUrl": "https://cdn.example.com/media/voice-note.ogg"
  }'
```

### 8. Using Both Parameters (oggBase64 takes precedence)

```bash
curl -X POST https://idrpe0n53m.execute-api.us-east-1.amazonaws.com \
  -H "Content-Type: application/json" \
  -d '{
    "oggBase64": "T2dnUwACAAAAAAAAAABqBgAAAAAAAM+mVSEBHgF2b3JiaXMAAAAAAUSsAAAAAAAAAHcBAAAAAAC4AU9nZ1MAAAAAAAAAAAAAZ...",
    "inputUrl": "https://example.com/fallback.ogg",
    "outputKey": "priority-test.mp3"
  }'
```

### 9. Error Case - Missing Required Fields

```bash
curl -X POST https://idrpe0n53m.execute-api.us-east-1.amazonaws.com \
  -H "Content-Type: application/json" \
  -d '{}'
```

**Response**: 
```json
{
  "message": "oggBase64 or inputUrl is required"
}
```

### 10. Using with Authentication (if API Gateway auth is enabled)

```bash
curl -X POST https://idrpe0n53m.execute-api.us-east-1.amazonaws.com \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer your-jwt-token" \
  -d '{
    "inputUrl": "https://example.com/audio/secure.ogg",
    "outputKey": "secure-output.mp3"
  }'
```

### 11. Verbose Output for Debugging

```bash
curl -v -X POST https://idrpe0n53m.execute-api.us-east-1.amazonaws.com \
  -H "Content-Type: application/json" \
  -d '{
    "inputUrl": "https://example.com/test.ogg"
  }'
```

### 12. Save Response to File

```bash
curl -X POST https://idrpe0n53m.execute-api.us-east-1.amazonaws.com \
  -H "Content-Type: application/json" \
  -d '{
    "inputUrl": "https://example.com/audio.ogg",
    "outputKey": "output/converted.mp3"
  }' \
  -o response.json
```

---

## Request Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `oggBase64` | string | No* | Base64-encoded OGG audio (with or without data URL prefix) |
| `inputUrl` | string | No* | URL to download OGG audio from |
| `outputKey` | string | No | Custom S3 key for output file. If not provided, a random key is generated |

\* Either `oggBase64` or `inputUrl` must be provided

---

## Success Response

**Status Code**: `200`

```json
{
  "message": "Transcoding complete",
  "bucket": "your-r2-bucket-name",
  "key": "whatsapp-converted-audio/abc123-xyz789.mp3",
  "url": "https://your-r2-public-url.com/whatsapp-converted-audio/abc123-xyz789.mp3"
}
```

---

## Error Responses

### Missing Required Fields
**Status Code**: `400`

```json
{
  "message": "oggBase64 or inputUrl is required"
}
```

### Processing Error
**Status Code**: `500`

```json
{
  "message": "Error message describing what went wrong"
}
```

---

## Environment Variables Required

- `R2_ENDPOINT` - Cloudflare R2 endpoint URL
- `R2_BUCKET_NAME` - R2 bucket name
- `R2_ACCESS_KEY_ID` - R2 access key
- `R2_SECRET_ACCESS_KEY` - R2 secret key
- `R2_PUBLIC_URL_BASE` - (Optional) Base URL for public access

---

## Notes

- The handler automatically generates a random key in the format `whatsapp-converted-audio/{random}-{timestamp}.mp3` if `outputKey` is not provided
- Data URL prefixes (e.g., `data:audio/ogg;base64,`) are automatically stripped from `oggBase64`
- The function uses FFmpeg with libmp3lame codec for conversion
- Temporary files are cleaned up automatically after processing
- Maximum timeout depends on your Lambda configuration
