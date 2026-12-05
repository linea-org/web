import { API_DOCS_URL } from "@/lib/api-catalog";

/**
 * The error envelope of the public Linea API (`{ error: { code, message } }`, codes owned by @linealabs/protocol), so a
 * client that parses one parses the other. The envelope is strict: nothing else goes in the body, so the way forward is
 * written into `message`.
 */
export type ApiErrorBody = { error: { code: string; message: string } };

export function apiError(code: string, message: string): ApiErrorBody {
  return { error: { code, message } };
}

export const API_NOT_SERVED_MESSAGE =
  "The Linea API is not served from this host. It is in early access and not generally available yet. " +
  "The operations and their errors are described in the OpenAPI document at /openapi.json; the documentation is at " +
  `${API_DOCS_URL}.`;
