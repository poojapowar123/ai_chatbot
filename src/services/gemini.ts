
import type { Message } from "../types/chat";

// Convert technical API errors into friendly messages
export const getGeminiErrorMessage = (error: unknown): string => {
  const message =
    error instanceof Error ? error.message : String(error);

  const normalizedMessage = message.toLowerCase();

  if (
    normalizedMessage.includes("503") ||
    normalizedMessage.includes("unavailable")
  ) {
    return "The AI service is currently busy. Please try again in a few moments.";
  }

  if (
    normalizedMessage.includes("429") ||
    normalizedMessage.includes("resource_exhausted")
  ) {
    return "You've reached the request limit. Please wait a little before trying again.";
  }

  if (
    normalizedMessage.includes("403") ||
    normalizedMessage.includes("permission_denied")
  ) {
    return "API access was denied. Please check your API configuration.";
  }

  if (
    normalizedMessage.includes("404") ||
    normalizedMessage.includes("not_found")
  ) {
    return "The requested AI model is unavailable. Please check the model configuration.";
  }

  if (
    normalizedMessage.includes("400") ||
    normalizedMessage.includes("invalid_argument")
  ) {
    return "I couldn't process that request. Please try sending a different message.";
  }

  if (
    normalizedMessage.includes("failed to fetch") ||
    normalizedMessage.includes("networkerror") ||
    normalizedMessage.includes("network error")
  ) {
    return "Unable to connect to the AI service. Please check your internet connection.";
  }

  return "Something went wrong while generating the response. Please try again.";
};

// Check whether an error might be temporary
const isTemporaryError = (error: unknown): boolean => {
  const message =
    error instanceof Error ? error.message : String(error);

  return (
    message.includes("503") ||
    message.includes("UNAVAILABLE") ||
    message.includes("429") ||
    message.includes("RESOURCE_EXHAUSTED") ||
    message.includes("500") ||
    message.includes("502") ||
    message.includes("504")
  );
};

// Wait before retrying
const wait = (ms: number): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms));

// Send messages to our secure serverless API
export const generateAIResponse = async (
  messages: Message[],
  onChunk: (text: string) => void
): Promise<string> => {
  const conversation = messages.map((message) => ({
    role: message.role,
    content: message.content,
  }));

  const maxRetries = 2;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messages: conversation,
        }),
      });

      // Handle errors returned before streaming begins
      if (!response.ok) {
        let errorMessage = `Request failed with status ${response.status}`;

        try {
          const errorData = await response.json();

          if (typeof errorData.error === "string") {
            errorMessage = errorData.error;
          }
        } catch {
          // Keep the default status-based message
        }

        const requestError = new Error(
          `${response.status}: ${errorMessage}`
        );

        if (
          isTemporaryError(requestError) &&
          attempt < maxRetries
        ) {
          const delay = 1000 * Math.pow(2, attempt);

          console.warn(
            `API temporarily unavailable. Retrying in ${delay / 1000} seconds...`
          );

          await wait(delay);
          continue;
        }

        throw requestError;
      }

      if (!response.body) {
        throw new Error("The server returned an empty response stream.");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();

      let fullResponse = "";

      // Read the streamed response chunk by chunk
      while (true) {
        const { done, value } = await reader.read();

        if (done) break;

        const text = decoder.decode(value, {
          stream: true,
        });

        if (text) {
          fullResponse += text;
          onChunk(fullResponse);
        }
      }

      // Flush any remaining decoded characters
      const remainingText = decoder.decode();

      if (remainingText) {
        fullResponse += remainingText;
        onChunk(fullResponse);
      }

      if (!fullResponse.trim()) {
        throw new Error("Gemini returned an empty response.");
      }

      return fullResponse;
    } catch (error) {
      // Do not retry after streaming has started.
      // Retrying could duplicate already displayed text.
      if (
        !isTemporaryError(error) ||
        attempt === maxRetries
      ) {
        throw error;
      }

      const delay = 1000 * Math.pow(2, attempt);

      console.warn(
        `Request failed. Retrying in ${delay / 1000} seconds...`
      );

      await wait(delay);
    }
  }

  throw new Error("Unable to generate AI response.");
};
