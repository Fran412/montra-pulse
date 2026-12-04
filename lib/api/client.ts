const API_BASE_URL = (process.env.MONTRA_API_BASE_URL || "https://api.montramarkets.xyz").replace(/\/$/, "");

export async function montraFetch<T>(path: string): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path.startsWith("/") ? path : `/${path}`}`, {
    next: { revalidate: 30 },
    headers: { accept: "application/json" },
  });
  if (!response.ok) throw new Error(`Montra API request failed: ${response.status}`);
  return response.json() as Promise<T>;
}

export { API_BASE_URL };
