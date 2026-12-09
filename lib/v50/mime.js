// Tipe MIME umum v50.

const AKSI = ["cari", "daftar", "ekstensi"];

const PETA = {
	txt: "text/plain", md: "text/markdown", csv: "text/csv", html: "text/html", htm: "text/html",
	css: "text/css", js: "text/javascript", mjs: "text/javascript", json: "application/json",
	xml: "application/xml", pdf: "application/pdf", zip: "application/zip", gz: "application/gzip",
	tar: "application/x-tar", doc: "application/msword", docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
	xls: "application/vnd.ms-excel", xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
	ppt: "application/vnd.ms-powerpoint", pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
	png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", gif: "image/gif", webp: "image/webp",
	svg: "image/svg+xml", ico: "image/x-icon", bmp: "image/bmp", tiff: "image/tiff",
	mp3: "audio/mpeg", wav: "audio/wav", ogg: "audio/ogg", m4a: "audio/mp4", opus: "audio/opus",
	mp4: "video/mp4", webm: "video/webm", mkv: "video/x-matroska", avi: "video/x-msvideo", mov: "video/quicktime",
	woff: "font/woff", woff2: "font/woff2", ttf: "font/ttf", otf: "font/otf",
	wasm: "application/wasm", apk: "application/vnd.android.package-archive", bin: "application/octet-stream",
};

export function daftarMime() {
	return AKSI;
}

export function jalankan(command, text) {
	const aksi = String(command || "").toLowerCase().replace(/^mime/, "");
	const t = String(text || "").trim().toLowerCase().replace(/^\./, "");
	if (!aksi) return `*MIME*\n\nAksi: ${AKSI.join(", ")}\n\nContoh: .mime cari pdf\n.mime ekstensi application/json\n.mime daftar`;
	if (!AKSI.includes(aksi)) return `Aksi mime tidak dikenal. Pilihan: ${AKSI.join(", ")}`;
	if (aksi === "daftar") return Object.entries(PETA).map(([e, m]) => `${e}: ${m}`).join("\n");
	if (!t) return `Masukkan kata kuncinya. Contoh: .mime ${aksi} pdf`;
	if (aksi === "cari") {
		const hasil = Object.entries(PETA).filter(([e, m]) => e === t || m === t || e.includes(t) || m.includes(t));
		if (!hasil.length) return `Tidak ada MIME yang cocok dengan ${t}.`;
		return hasil.slice(0, 20).map(([e, m]) => `${e}: ${m}`).join("\n");
	}
	const hasil = Object.entries(PETA).filter(([, m]) => m === t || m.includes(t)).map(([e]) => e);
	return hasil.length ? `Ekstensi untuk ${t}: ${hasil.join(", ")}` : `MIME ${t} tidak ada di daftar.`;
}
