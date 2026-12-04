/* tslint:disable */
/* eslint-disable */

export class WasmEngineSession {
    free(): void;
    [Symbol.dispose](): void;
    /**
     * 72-byte compact board snapshot (64 squares + turn, castling, ep, halfmove, game flags + eval).
     */
    board_snapshot_bytes(): Uint8Array;
    /**
     * 4-element Int32Array `[score_cp, win_chance_white, legal_moves_count, is_game_over]`.
     */
    eval_snapshot(): Int32Array;
    get_ai_move_json(elo: number, depth: number, blunder_rate: number, play_style?: string | null): string;
    get_fen(): string;
    get_legal_moves_json(): string;
    in_check(): boolean;
    is_checkmate(): boolean;
    is_game_over(): boolean;
    load_fen(fen: string): void;
    make_move(from: string, to: string, promotion?: string | null): string;
    constructor(seed?: bigint | null);
    reset(): void;
    static_eval_cp(): number;
    turn(): string;
    undo(): boolean;
}

export function board_binary_snapshot_from_fen(fen: string): Uint8Array;

export function detect_opening_wasm(moves_san_json: string): string;

export function get_adaptive_puzzle_wasm(user_rating: number, solved_ids_json: string, seed?: bigint | null): string;

export function get_bot_profiles_wasm(): string;

export function get_filtered_puzzle_wasm(user_rating: number, category: string, difficulty: string, solved_ids_json: string, search_query: string, seed?: bigint | null): string;

export function get_local_daily_puzzle_wasm(date_key: string): string;

export function get_puzzles_count(): number;

export function get_variants_wasm(): string;

export function parse_pgn_wasm(pgn: string): string;

export function resolve_adaptive_bot_wasm(ctx_json: string): string;

export function run_engine_request_wasm(req_json: string, seed?: bigint | null): string;

export function validate_fen_wasm(fen: string): string;

export type InitInput = RequestInfo | URL | Response | BufferSource | WebAssembly.Module;

export interface InitOutput {
    readonly memory: WebAssembly.Memory;
    readonly __wbg_wasmenginesession_free: (a: number, b: number) => void;
    readonly board_binary_snapshot_from_fen: (a: number, b: number) => [number, number, number];
    readonly detect_opening_wasm: (a: number, b: number) => [number, number, number, number];
    readonly get_adaptive_puzzle_wasm: (a: number, b: number, c: number, d: number, e: bigint) => [number, number, number, number];
    readonly get_bot_profiles_wasm: () => [number, number, number, number];
    readonly get_filtered_puzzle_wasm: (a: number, b: number, c: number, d: number, e: number, f: number, g: number, h: number, i: number, j: number, k: bigint) => [number, number, number, number];
    readonly get_local_daily_puzzle_wasm: (a: number, b: number) => [number, number, number, number];
    readonly get_puzzles_count: () => number;
    readonly get_variants_wasm: () => [number, number, number, number];
    readonly parse_pgn_wasm: (a: number, b: number) => [number, number, number, number];
    readonly resolve_adaptive_bot_wasm: (a: number, b: number) => [number, number, number, number];
    readonly run_engine_request_wasm: (a: number, b: number, c: number, d: bigint) => [number, number, number, number];
    readonly validate_fen_wasm: (a: number, b: number) => [number, number, number, number];
    readonly wasmenginesession_board_snapshot_bytes: (a: number) => any;
    readonly wasmenginesession_eval_snapshot: (a: number) => any;
    readonly wasmenginesession_get_ai_move_json: (a: number, b: number, c: number, d: number, e: number, f: number) => [number, number, number, number];
    readonly wasmenginesession_get_fen: (a: number) => [number, number];
    readonly wasmenginesession_get_legal_moves_json: (a: number) => [number, number, number, number];
    readonly wasmenginesession_in_check: (a: number) => number;
    readonly wasmenginesession_is_checkmate: (a: number) => number;
    readonly wasmenginesession_is_game_over: (a: number) => number;
    readonly wasmenginesession_load_fen: (a: number, b: number, c: number) => [number, number];
    readonly wasmenginesession_make_move: (a: number, b: number, c: number, d: number, e: number, f: number, g: number) => [number, number, number, number];
    readonly wasmenginesession_new: (a: number, b: bigint) => number;
    readonly wasmenginesession_reset: (a: number) => void;
    readonly wasmenginesession_static_eval_cp: (a: number) => number;
    readonly wasmenginesession_turn: (a: number) => [number, number];
    readonly wasmenginesession_undo: (a: number) => number;
    readonly __externref_table_alloc: () => number;
    readonly __wbindgen_externrefs: WebAssembly.Table;
    readonly __wbindgen_malloc: (a: number, b: number) => number;
    readonly __wbindgen_realloc: (a: number, b: number, c: number, d: number) => number;
    readonly __wbindgen_free: (a: number, b: number, c: number) => void;
    readonly __externref_table_dealloc: (a: number) => void;
    readonly __wbindgen_start: () => void;
}

export type SyncInitInput = BufferSource | WebAssembly.Module;

/**
 * Instantiates the given `module`, which can either be bytes or
 * a precompiled `WebAssembly.Module`.
 *
 * @param {{ module: SyncInitInput }} module - Passing `SyncInitInput` directly is deprecated.
 *
 * @returns {InitOutput}
 */
export function initSync(module: { module: SyncInitInput } | SyncInitInput): InitOutput;

/**
 * If `module_or_path` is {RequestInfo} or {URL}, makes a request and
 * for everything else, calls `WebAssembly.instantiate` directly.
 *
 * @param {{ module_or_path: InitInput | Promise<InitInput> }} module_or_path - Passing `InitInput` directly is deprecated.
 *
 * @returns {Promise<InitOutput>}
 */
export default function __wbg_init (module_or_path?: { module_or_path: InitInput | Promise<InitInput> } | InitInput | Promise<InitInput>): Promise<InitOutput>;
