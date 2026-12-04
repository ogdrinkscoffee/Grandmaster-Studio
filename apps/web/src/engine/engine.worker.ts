/// <reference lib="webworker" />
import { EngineRequest, runEngineRequest } from './engineOps';
import initWasm, { run_engine_request_wasm } from '../wasm/app_wasm.js';

let wasmReadyPromise: Promise<boolean> | null = null;

function initRustEngine(): Promise<boolean> {
  if (!wasmReadyPromise) {
    wasmReadyPromise = initWasm()
      .then(() => true)
      .catch(() => false);
  }
  return wasmReadyPromise;
}

// Kick off WASM module compilation immediately on worker spawn.
void initRustEngine();

// Runs Rust WASM engine search/analysis off the UI thread so the board stays at 60-120fps.
self.onmessage = async (event: MessageEvent<{ id: number; req: EngineRequest }>) => {
  const { id, req } = event.data;
  try {
    const wasmOk = await initRustEngine();
    if (wasmOk) {
      const seed = BigInt((Date.now() ^ (id * 2654435761)) >>> 0);
      const responseJson = run_engine_request_wasm(JSON.stringify(req), seed);
      const result = JSON.parse(responseJson);
      (self as unknown as Worker).postMessage({ id, result });
      return;
    }
    const result = runEngineRequest(req);
    (self as unknown as Worker).postMessage({ id, result });
  } catch (err) {
    try {
      // Resilience fallback to TS ops if a transient serialization mismatch occurs
      const result = runEngineRequest(req);
      (self as unknown as Worker).postMessage({ id, result });
    } catch {
      (self as unknown as Worker).postMessage({ id, error: err instanceof Error ? err.message : String(err) });
    }
  }
};
