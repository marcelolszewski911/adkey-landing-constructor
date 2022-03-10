export async function parseResponse(res: Response): Promise<unknown> {
  const ct = res.headers.get("Content-Type") || "";

  if (ct.includes("application/json")) {
    return res.json();
  }

  if (
    ct.includes("application/octet-stream") ||
    ct.includes("application/pdf") ||
    ct.includes("application/zip") ||
    ct.startsWith("image/")
  ) {
    return res.blob();
  }

  if (ct.startsWith("text/")) {
    return res.text();
  }

  return res.arrayBuffer();
}
