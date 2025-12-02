// worker.js
import { Container, getContainer } from "@cloudflare/containers";

// Define the container class that extends Container
export class AudioConverterContainerStorage extends Container {
  // CRITICAL: Set the default port that matches what your server.js listens on
  defaultPort = 8080;

  // Required ports for health checks - container is considered ready when this port is listening
  requiredPorts = [8080];

  // Set container sleep timeout (5 minutes of inactivity)
  sleepAfter = "5m";

  // Enable internet access for downloading audio files
  enableInternet = true;

  // Set environment variables
  envVars = {
    NODE_ENV: "production",
    PORT: "8080",
  };

  // Lifecycle hook: called when container starts successfully
  override onStart(): void {
    console.log("Container started successfully");
  }

  // Lifecycle hook: called when container stops
  override onStop(): void {
    console.log("Container stopped");
  }

  // Lifecycle hook: called on container errors
  override onError(error: unknown): void {
    console.error("Container error:", error);
    // Don't throw - just log and let the caller handle retries
  }
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    // Handle CORS preflight
    if (request.method === "OPTIONS") {
      return new Response(null, {
        headers: {
          "Access-Control-Allow-Origin": "*",
          "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
          "Access-Control-Allow-Headers": "Content-Type",
        },
      });
    }

    // Special endpoint to check container status without starting it
    if (url.pathname === "/status") {
      try {
        const container = getContainer(env.AUDIO_CONVERTER_CONTAINER, "converter-instance");
        const state = await container.getState();
        return new Response(
          JSON.stringify({
            success: true,
            containerState: state,
          }),
          {
            headers: {
              "Content-Type": "application/json",
              "Access-Control-Allow-Origin": "*",
            },
          }
        );
      } catch (error) {
        return new Response(
          JSON.stringify({
            success: false,
            error: `Failed to get status: ${error}`,
          }),
          {
            status: 500,
            headers: {
              "Content-Type": "application/json",
              "Access-Control-Allow-Origin": "*",
            },
          }
        );
      }
    }

    try {
      // Get or create a container instance using the helper function
      const container = getContainer(env.AUDIO_CONVERTER_CONTAINER, "converter-instance");

      // Forward the request to the container
      // The Container class handles waiting for the container to be ready
      const response = await container.fetch(request);

      // Clone response to add CORS headers
      const newResponse = new Response(response.body, response);
      newResponse.headers.set("Access-Control-Allow-Origin", "*");
      newResponse.headers.set(
        "Access-Control-Allow-Methods",
        "GET, POST, OPTIONS"
      );
      newResponse.headers.set("Access-Control-Allow-Headers", "Content-Type");

      return newResponse;
    } catch (error) {
      console.error("Worker error:", error);
      
      // Provide more specific error messages
      const errorMessage = error instanceof Error ? error.message : String(error);
      const isStartupTimeout = errorMessage.includes("blockConcurrencyWhile") || 
                               errorMessage.includes("waited for too long");
      
      return new Response(
        JSON.stringify({
          success: false,
          error: isStartupTimeout 
            ? "Container is starting up. Please retry in a few seconds."
            : `Worker error: ${errorMessage}`,
          retryable: isStartupTimeout,
        }),
        {
          status: isStartupTimeout ? 503 : 500,
          headers: {
            "Content-Type": "application/json",
            "Access-Control-Allow-Origin": "*",
            ...(isStartupTimeout && { "Retry-After": "5" }),
          },
        }
      );
    }
  },
} satisfies ExportedHandler<Env>;
