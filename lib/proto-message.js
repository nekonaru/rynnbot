// Akses proto Baileys malas. Memisahkan modul berat dari function.js agar startup ringan.

let protoCache = null;

export async function ambilProto() {
	if (protoCache) return protoCache;
	const mod = await import("baileys");
	protoCache = mod.proto || mod.default?.proto || null;
	return protoCache;
}
