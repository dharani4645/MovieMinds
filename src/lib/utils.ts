import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Safely extract an error message from unknown error objects (axios or Error-like)
export const getErrorMessage = (error: unknown, fallback = ''): string => {
  if (!error) return fallback;

  // axios errors often have shape: { response: { data: { message } } }
  try {
    const maybeResponse = (error as { response?: unknown }).response;
    if (maybeResponse && typeof maybeResponse === 'object') {
      // try to extract nested message
      const data = (maybeResponse as { data?: unknown }).data;
      if (data && typeof data === 'object' && 'message' in (data as object)) {
        const msg = (data as { [k: string]: unknown })['message'];
        if (typeof msg === 'string') return msg;
      }
    }
  } catch {
    // fallthrough
  }

  if (error instanceof Error) return error.message;

  return fallback;
};
