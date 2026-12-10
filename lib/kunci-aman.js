// Kunci aman v54. Mencegah nama dari pengguna menimpa prototipe objek.

const TERLARANG = new Set(["__proto__", "constructor", "prototype"]);

export function kunciAman(teks, maks = 40) {
	const k = String(teks ?? "").trim().slice(0, maks);
	if (!k || TERLARANG.has(k)) return null;
	return k;
}

export function pasangAman(objek, kunci, nilai) {
	if (!objek || typeof objek !== "object") return false;
	const k = kunciAman(kunci);
	if (!k) return false;
	objek[k] = nilai;
	return true;
}
