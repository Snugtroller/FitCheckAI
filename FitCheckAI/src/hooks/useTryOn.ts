import { useCallback, useRef, useState } from "react";
import { ApiError, deleteTryOn, runTryOn, TryOnJob } from "@/lib/api";

export function useTryOn() {
  const [job, setJob] = useState<TryOnJob | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const runId = useRef(0);

  const start = useCallback(async (imageUri: string, productId: string) => {
    const id = ++runId.current;
    setLoading(true);
    setError(null);
    setJob(null);
    try {
      const done = await runTryOn(imageUri, productId, (j) => {
        if (id === runId.current) setJob(j);
      });
      if (id === runId.current) setJob(done);
    } catch (e) {
      if (id === runId.current) {
        setError(e instanceof ApiError ? e.message : "Something went wrong.");
      }
    } finally {
      if (id === runId.current) setLoading(false);
    }
  }, []);

  /** Deletes the uploaded photo and result from the server. */
  const discard = useCallback(async () => {
    runId.current++;
    const current = job;
    setJob(null);
    setError(null);
    setLoading(false);
    if (current) {
      try {
        await deleteTryOn(current.job_id);
      } catch {}
    }
  }, [job]);

  return { job, loading, error, start, discard };
}
