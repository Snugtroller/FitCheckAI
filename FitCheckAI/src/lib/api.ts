import { Platform } from "react-native";
import { File } from "expo-file-system";

// Set in .env.local (not committed), e.g. EXPO_PUBLIC_API_URL=http://192.168.1.20:8000
export const API_URL = (process.env.EXPO_PUBLIC_API_URL ?? "").replace(/\/$/, "");

export type TryOnStatus = "queued" | "processing" | "completed" | "failed";

export type TryOnJob = {
  job_id: string;
  status: TryOnStatus;
  product_id: string | null;
  provider: string;
  mock: boolean; // true = test output, NOT an AI try-on
  result_url: string | null;
  error: string | null;
  disclaimer: string;
};

export class ApiError extends Error {}

function requireApiUrl() {
  if (!API_URL) {
    throw new ApiError(
      "Backend URL is not set. Add EXPO_PUBLIC_API_URL to .env.local and reload the app."
    );
  }
}

async function request<T>(path: string, init?: RequestInit, timeoutMs = 30000): Promise<T> {
  requireApiUrl();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, { ...init, signal: controller.signal });
  } catch (e) {
    const reason =
      e instanceof Error && e.name === "AbortError"
        ? "request timed out"
        : e instanceof Error
          ? e.message
          : String(e);
    // Diagnose: can the app reach the server at all, or did only this request fail?
    let healthOk = false;
    try {
      healthOk = (await fetch(`${API_URL}/health`)).ok;
    } catch {}
    throw new ApiError(
      healthOk
        ? `The server is reachable, but the ${init?.method ?? "GET"} ${path} request failed (${reason}).`
        : `Can't reach the FitCheck server at ${API_URL} (${reason}). ` +
            "Check it is running and your phone is on the same Wi-Fi."
    );
  } finally {
    clearTimeout(timer);
  }
  if (!res.ok) {
    let detail = `Server error (${res.status}).`;
    try {
      const body = await res.json();
      if (typeof body.detail === "string") detail = body.detail;
    } catch {}
    throw new ApiError(detail);
  }
  return (res.status === 204 ? undefined : await res.json()) as T;
}

export async function createTryOn(personImageUri: string, productId: string): Promise<TryOnJob> {
  const form = new FormData();
  if (Platform.OS === "web") {
    const blob = await (await fetch(personImageUri)).blob();
    form.append("person_image", blob, "photo.jpg");
  } else {
    // Expo SDK 58's fetch rejects the old { uri, name, type } objects
    // ("Unsupported FormDataPart implementation"). expo-file-system's File is a Blob.
    form.append("person_image", new File(personImageUri));
  }
  form.append("product_id", productId);
  return request<TryOnJob>("/api/tryon", { method: "POST", body: form }, 60000);
}

export function getTryOn(jobId: string) {
  return request<TryOnJob>(`/api/tryon/${jobId}`);
}

export function deleteTryOn(jobId: string) {
  return request<void>(`/api/tryon/${jobId}`, { method: "DELETE" });
}

export function resultImageUrl(job: TryOnJob) {
  return job.result_url ? `${API_URL}${job.result_url}` : null;
}

/** Submit, then poll until the job finishes (or times out). */
export async function runTryOn(
  personImageUri: string,
  productId: string,
  onUpdate?: (job: TryOnJob) => void,
  { intervalMs = 3000, timeoutMs = 300000 } = {} // AI queue can take a few minutes
): Promise<TryOnJob> {
  let job = await createTryOn(personImageUri, productId);
  onUpdate?.(job);
  const deadline = Date.now() + timeoutMs;
  while (job.status === "queued" || job.status === "processing") {
    if (Date.now() > deadline) throw new ApiError("Try-on is taking too long. Please try again.");
    await new Promise((r) => setTimeout(r, intervalMs));
    job = await getTryOn(job.job_id);
    onUpdate?.(job);
  }
  if (job.status === "failed") {
    throw new ApiError(job.error ?? "Try-on failed. The AI service may be unavailable.");
  }
  return job;
}
