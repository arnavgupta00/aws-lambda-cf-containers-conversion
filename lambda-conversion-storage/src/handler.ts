import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import ffmpegInstaller from "@ffmpeg-installer/ffmpeg";
import ffmpeg from "fluent-ffmpeg";
import axios from "axios";
import { basename, extname, dirname } from "node:path";
import { createWriteStream, unlinkSync, mkdirSync, existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import type {
  APIGatewayProxyEventV2,
  APIGatewayProxyResultV2,
} from "aws-lambda";

const {
  R2_ENDPOINT,
  R2_BUCKET_NAME,
  R2_ACCESS_KEY_ID,
  R2_SECRET_ACCESS_KEY,
  R2_PUBLIC_URL_BASE, // Added for public URL base
} = process.env;

// Initialise S3‑compatible client for Cloudflare R2
// JavaScript or **TypeScript** users can keep using @aws-sdk/client‑s3 as usual ([developers.cloudflare.com](https://developers.cloudflare.com/r2/examples/aws/aws-sdk-js-v3/?utm_source=chatgpt.com)).
const s3 = new S3Client({
  region: "auto", // ignored by R2
  endpoint: R2_ENDPOINT,
  credentials: {
    accessKeyId: R2_ACCESS_KEY_ID!,
    secretAccessKey: R2_SECRET_ACCESS_KEY!,
  },
});

ffmpeg.setFfmpegPath("/opt/bin/ffmpeg");

function randomKey(ext = ".mp3") {
  // Simple random string, can be improved as needed
  return `whatsapp-converted-audio/${
    Math.random().toString(36).slice(2, 10) +
    "-" +
    Date.now().toString(36) +
    ext
  }`;
}

export const handler = async (
  event: APIGatewayProxyEventV2
): Promise<APIGatewayProxyResultV2> => {
  // Handle preflight OPTIONS request
  if (event.requestContext.http.method === "OPTIONS") {
    return {
      statusCode: 200,
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Headers": "Content-Type",
        "Access-Control-Allow-Methods": "POST, OPTIONS",
      },
      body: "",
    };
  }

  try {
    const body = event.body ? JSON.parse(event.body) : {};
    const { oggBase64, outputKey, inputUrl } = body as {
      oggBase64?: string;
      outputKey?: string;
      inputUrl?: string;
    };

    if (!oggBase64 && !inputUrl) {
      return {
        statusCode: 400,
        headers: {
          "Access-Control-Allow-Origin": "*",
          "Access-Control-Allow-Headers": "Content-Type",
          "Access-Control-Allow-Methods": "POST, OPTIONS",
        },
        body: JSON.stringify({ message: "oggBase64 or inputUrl is required" }),
      };
    }

    const inputPath = "/tmp/input.ogg";
    const outputFileName = outputKey || randomKey(".mp3");
    const outputPath = `/tmp/${outputFileName}`;

    // Ensure output directory exists
    const outputDir = dirname(outputPath);
    if (!existsSync(outputDir)) {
      mkdirSync(outputDir, { recursive: true });
    }

    // 1️⃣ Write OGG to /tmp/input.ogg (from base64 or URL)
    if (oggBase64) {
      // Handle Data URL prefix if present
      let base64Data = oggBase64;
      if (base64Data.startsWith("data:")) {
        const commaIdx = base64Data.indexOf(",");
        if (commaIdx !== -1) {
          base64Data = base64Data.slice(commaIdx + 1);
        }
      }
      const oggBuffer = Buffer.from(base64Data, "base64");
      await new Promise<void>((resolve, reject) => {
        const writer = createWriteStream(inputPath);
        writer.write(oggBuffer, (err) => {
          if (err) reject(err);
          else resolve();
        });
        writer.end();
      });
    } else if (inputUrl) {
      // Download OGG from URL
      const response = await axios.get(inputUrl, { responseType: "stream" });
      await new Promise<void>((resolve, reject) => {
        const writer = createWriteStream(inputPath);
        response.data.pipe(writer);
        writer.on("finish", resolve);
        writer.on("error", reject);
      });
    }

    // 2️⃣ Transcode to MP3
    await new Promise<void>((resolve, reject) => {
      ffmpeg(inputPath)
        .audioCodec("libmp3lame")
        .on("end", () => resolve())
        .on("error", reject)
        .save(outputPath);
    });

    // 3️⃣ Upload to R2
    const mp3Buffer = await readFile(outputPath);
    await s3.send(
      new PutObjectCommand({
        Bucket: R2_BUCKET_NAME,
        Key: outputFileName,
        Body: mp3Buffer,
        ContentType: "audio/mpeg",
      })
    );

    // 4️⃣ Clean‑up
    try {
      unlinkSync(inputPath);
      unlinkSync(outputPath);
    } catch {}

    return {
      statusCode: 200,
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Headers": "Content-Type",
        "Access-Control-Allow-Methods": "POST, OPTIONS",
      },
      body: JSON.stringify({
        message: "Transcoding complete",
        bucket: R2_BUCKET_NAME,
        key: outputFileName,
        url: R2_PUBLIC_URL_BASE
          ? `${R2_PUBLIC_URL_BASE}/${outputFileName}`
          : undefined,
      }),
    };
  } catch (err) {
    console.error(err);
    return {
      statusCode: 500,
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Headers": "Content-Type",
        "Access-Control-Allow-Methods": "POST, OPTIONS",
      },
      body: JSON.stringify({ message: (err as Error).message }),
    };
  }
};
