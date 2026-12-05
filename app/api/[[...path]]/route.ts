import { API_DOCS_URL } from "@/lib/api-catalog";
import { API_NOT_SERVED_MESSAGE, apiError } from "@/lib/api-error";

/** Everything under /api answers in JSON, never in the HTML 404 page, so a client that probes this host can parse the answer. */
function notServed() {
  return Response.json(apiError("resource_not_found", API_NOT_SERVED_MESSAGE), {
    status: 404,
    headers: {
      "Cache-Control": "no-store",
      Link: `</openapi.json>; rel="service-desc"; type="application/json", <${API_DOCS_URL}>; rel="service-doc"`,
    },
  });
}

export {
  notServed as GET,
  notServed as POST,
  notServed as PUT,
  notServed as PATCH,
  notServed as DELETE,
  notServed as OPTIONS,
  notServed as HEAD,
};
