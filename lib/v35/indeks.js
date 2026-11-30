// Induk modul v35. Optimalisasi dan integrasi tanpa fitur baru.

export { catatMetrik, ringkasMetrik, bersihkanMetrik } from "./metrik.js";
export { stateBaca, stateTulis, stateHapus, stateKedaluwarsa, stateUkuran } from "./state.js";
export { versiCache, cacheTeks, cacheHapus, cacheUkuran } from "./cache.js";

export function statusV35() {
	return ["metrik", "state", "cache"];
}
