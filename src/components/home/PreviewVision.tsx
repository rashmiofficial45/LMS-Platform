"use client";

import { Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { sampleQuery, type PreviewDocuments } from "./preview-documents";
import styles from "./preview-admin.module.css";

type QueryResult = { result: string } | { error: string };

export function PreviewVision({ documents }: { documents: PreviewDocuments }) {
  const [query, setQuery] = useState(sampleQuery);
  const [output, setOutput] = useState<QueryResult>();
  const [running, setRunning] = useState(false);
  const cancel = useRef<(() => void) | null>(null);

  useEffect(() => () => cancel.current?.(), []);

  function runQuery() {
    setRunning(true);
    setOutput(undefined);

    let worker: Worker;
    try {
      worker = new Worker(new URL("./preview-vision.worker.ts", import.meta.url));
    } catch {
      setOutput({ error: "The query tool could not start. Try again." });
      setRunning(false);
      return;
    }

    function finish(result: QueryResult) {
      cancel.current?.();
      cancel.current = null;
      setOutput(result);
      setRunning(false);
    }

    const timeout = window.setTimeout(() => finish({ error: "This query timed out. Try a smaller result." }), 8000);
    cancel.current = () => {
      window.clearTimeout(timeout);
      worker.terminate();
    };
    worker.onmessage = (event: MessageEvent<QueryResult>) => finish(event.data);
    worker.onerror = () => finish({ error: "The query tool could not load. Try again." });
    worker.postMessage({ query, dataset: Object.values(documents) });
  }

  return (
    <section className={styles.vision} aria-label="Demo query workspace">
      <div className={styles.toolIntro}>
        <h2>Vision</h2>
        <p>Run a GROQ query to inspect the published course and lesson documents in this demo.</p>
      </div>
      <div className={styles.queryGrid}>
        <form className={styles.queryPane} onSubmit={(event) => { event.preventDefault(); runQuery(); }}>
          <label htmlFor="preview-groq">GROQ query</label>
          <textarea
            id="preview-groq"
            className={styles.codeInput}
            value={query}
            maxLength={1500}
            onChange={(event) => setQuery(event.currentTarget.value)}
            spellCheck={false}
            rows={7}
          />
          <button type="submit" className={styles.primary} disabled={running || !query.trim()}>
            <Play size={15} aria-hidden="true" /> {running ? "Running…" : "Run query"}
          </button>
        </form>
        <section className={styles.resultPane} aria-labelledby="preview-result">
          <h3 id="preview-result">JSON result</h3>
          {output && "result" in output ? (
            <pre tabIndex={0} aria-label="Query result"><code>{output.result}</code></pre>
          ) : (
            <p role="status">{output?.error ?? (running ? "Running query…" : "Run a query to see the result.")}</p>
          )}
        </section>
      </div>
    </section>
  );
}
