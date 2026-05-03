const BASE_URL = import.meta.env.VITE_API_URL || "/api";

/**
 * Triggers a PDF download from the backend export endpoint.
 * Uses fetch with credentials so the session cookie is sent.
 *
 * @param {Function} onStart   - Called when download begins
 * @param {Function} onSuccess - Called when download completes
 * @param {Function} onError   - Called with error message on failure
 */
export async function downloadPDF({ onStart, onSuccess, onError } = {}) {
  try {
    onStart?.();

    const response = await fetch(`${BASE_URL}/export/pdf`, {
      method: "GET",
      credentials: "include",
    });

    if (!response.ok) {
      const err = await response.json().catch(() => ({ error: "Export failed." }));
      throw new Error(err.error || `HTTP ${response.status}`);
    }

    // Extract filename from Content-Disposition header
    const disposition = response.headers.get("Content-Disposition") || "";
    const match = disposition.match(/filename="?([^";\n]+)"?/);
    const filename = match?.[1] || "my-product.pdf";

    // Convert response to blob and trigger browser download
    const blob = await response.blob();
    const url  = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href     = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    onSuccess?.(filename);
  } catch (err) {
    onError?.(err.message || "Download failed. Please try again.");
  }
}

/**
 * Opens the HTML preview in a new tab (development only).
 */
export function openHTMLPreview() {
  const url = `${BASE_URL}/export/preview`;
  window.open(url, "_blank");
}
