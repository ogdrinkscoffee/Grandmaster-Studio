import initWasm, {
  WasmEngineSession,
  board_binary_snapshot_from_fen,
  detect_opening_wasm,
  get_adaptive_puzzle_wasm,
  get_bot_profiles_wasm,
  get_filtered_puzzle_wasm,
  get_local_daily_puzzle_wasm,
  get_puzzles_count,
  get_variants_wasm,
  parse_pgn_wasm,
  resolve_adaptive_bot_wasm,
  run_engine_request_wasm,
  validate_fen_wasm
} from '../wasm/app_wasm.js';

let wasmInitPromise: Promise<boolean> | null = null;
let wasmReady = false;

export async function ensureRustWasmReady(): Promise<boolean> {
  if (wasmReady) return true;
  if (!wasmInitPromise) {
    wasmInitPromise = initWasm()
      .then(() => {
        wasmReady = true;
        return true;
      })
      .catch(() => false);
  }
  return wasmInitPromise;
}

export function isRustWasmReady(): boolean {
  return wasmReady;
}

export async function createRustEngineSession(seed?: bigint): Promise<WasmEngineSession | null> {
  const ok = await ensureRustWasmReady();
  if (!ok) return null;
  return new WasmEngineSession(seed ?? BigInt(Date.now()));
}

export async function getBoardBinarySnapshotWasm(fen: string): Promise<Uint8Array | null> {
  const ok = await ensureRustWasmReady();
  if (!ok) return null;
  return board_binary_snapshot_from_fen(fen);
}

export async function runEngineRequestViaWasm<T>(req: unknown): Promise<T | null> {
  const ok = await ensureRustWasmReady();
  if (!ok) return null;
  const raw = run_engine_request_wasm(JSON.stringify(req), BigInt(Date.now()));
  return JSON.parse(raw) as T;
}

export {
  WasmEngineSession,
  board_binary_snapshot_from_fen,
  detect_opening_wasm,
  get_adaptive_puzzle_wasm,
  get_bot_profiles_wasm,
  get_filtered_puzzle_wasm,
  get_local_daily_puzzle_wasm,
  get_puzzles_count,
  get_variants_wasm,
  parse_pgn_wasm,
  resolve_adaptive_bot_wasm,
  run_engine_request_wasm,
  validate_fen_wasm
};
