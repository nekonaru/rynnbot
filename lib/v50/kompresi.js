// Kompresi teks v50 memakai zlib bawaan Node.
import zlib from "zlib";

const AKSI = ["gzip", "gunzip", "info"];
const MAKS_TEKS = 4000;

function ringkas(buffer, asli) {
	return `${buffer.length} byte terkompresi dari ${asli} byte (${asli ? Math.round((buffer.length / asli) * 100) : 0} persen).`;
}

export function daftarKompresi() {
	return AKSI;
}

export function jalankan(command, text) {
	const aksi = String(command || "").toLowerCase().replace(/^kompresi/, "");
	const t = String(text || "");
	if (!aksi) return `*Kompresi*\n\nAksi: ${AKSI.join(", ")}\n\nContoh: .kompresi gzip halo dunia\n.kompresi gunzip <base64>\n.kompresi info halo dunia`;
	if (!AKSI.includes(aksi)) return `Aksi kompresi tidak dikenal. Pilihan: ${AKSI.join(", ")}`;
	if (!t.trim()) return `Masukkan teksnya. Contoh: .kompresi ${aksi} halo dunia`;
	if (t.length > MAKS_TEKS) return `Teks terlalu panjang, maksimal ${MAKS_TEKS}.`;
	if (aksi === "info") {
		const buf = Buffer.from(t, "utf8");
		const gz = zlib.gzipSync(buf);
		return `Asli: ${buf.length} byte\nGzip: ${gz.length} byte\nRasio: ${Math.round((gz.length / buf.length) * 100)} persen\nBase64 gzip: ${gz.toString("base64").slice(0, 120)}...`;
	}
	if (aksi === "gzip") {
		const buf = Buffer.from(t, "utf8");
		const gz = zlib.gzipSync(buf);
		return `Terkompresi (${ringkas(gz, buf.length)})\n${gz.toString("base64")}`;
	}
	try {
		const buf = Buffer.from(t.trim(), "base64");
		const buka = zlib.gunzipSync(buf, { maxOutputLength: 1000000 }).toString("utf8");
		return `Terbuka:\n${buka.slice(0, 3000)}`;
	} catch {
		return "Gagal membuka. Pastikan teks adalah hasil .kompresi gzip dalam base64.";
	}
}
