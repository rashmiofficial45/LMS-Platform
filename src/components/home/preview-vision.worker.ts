import { evaluate, parse } from "groq-js";
import type { PreviewDocument } from "./preview-documents";

self.addEventListener("message", async ({ data }: MessageEvent<{ query: string; dataset: PreviewDocument[] }>) => {
  try {
    const result = await evaluate(parse(data.query), { dataset: data.dataset });
    const json = JSON.stringify(await result.get(), null, 2);
    self.postMessage(json.length <= 25_000
      ? { result: json }
      : { error: "The result is too large for the demo. Add a projection or slice to the query." });
  } catch (error) {
    self.postMessage({ error: error instanceof Error ? error.message : "The query could not be evaluated." });
  }
});
