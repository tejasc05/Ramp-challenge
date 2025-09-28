import { useEffect, useRef, useState } from "react";

export default function App() {
  const URL =
    "https://wgg522pwivhvi5gqsn675gth3q0otdja.lambda-url.us-east-1.on.aws/747261";

  const [loading, setLoading] = useState<boolean>(true);
  const [flag, setFlag] = useState<string>("");
  const [shownCount, setShownCount] = useState<number>(0);
  const [error, setError] = useState<string | null>(null);

  // guard so the animation runs only once (even in StrictMode)
  const animatedRef = useRef<boolean>(false);
  const timeoutRef = useRef<number | null>(null);

  // ---- Fetch without AbortController to avoid "signal is aborted..." noise
  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const res = await fetch(URL);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const text = await res.text();
        if (!cancelled) setFlag(text.trim());
      } catch (e: unknown) {
        // Ignore AbortError (in case environment still aborts); otherwise show message
        const isAbort =
          typeof e === "object" &&
          e !== null &&
          // @ts-ignore
          (e.name === "AbortError" || e.message?.includes("aborted"));
        if (!cancelled && !isAbort) {
          const msg = e instanceof Error ? e.message : String(e);
          setError(msg);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true; // soft cancel (no AbortController)
    };
  }, []);

  // ---- Typewriter (500ms/char), start from nothing, run once
  useEffect(() => {
    if (loading || !flag || animatedRef.current) return;

    animatedRef.current = true; // run once
    setShownCount(0); // start hidden

    let i = 0;
    const tick = () => {
      i += 1;
      setShownCount(i);
      if (i < flag.length) {
        timeoutRef.current = window.setTimeout(tick, 500);
      } else {
        timeoutRef.current = null; // finished
      }
    };

    timeoutRef.current = window.setTimeout(tick, 500);

    return () => {
      if (timeoutRef.current !== null) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
    };
  }, [loading, flag]);

  if (loading) return <p>Loading...</p>;
  if (error) return <p>Error: {error}</p>;

  const chars = flag.slice(0, shownCount).split("");

  return (
    <div>
      <h1>Flag</h1>
      <ul>
        {chars.map((ch, idx) => (
          <li key={idx}>{ch}</li>
        ))}
      </ul>
    </div>
  );
}
