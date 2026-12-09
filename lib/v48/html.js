// Alat HTML v48. Semua transformasi teks lokal.

const AKSI = ["escape", "strip", "tabel"];

export function daftarHtml() {
	return AKSI;
}

export function jalankan(command, text) {
	const aksi = String(command || "").toLowerCase().replace(/^html/, "");
	if (!aksi) return `*HTML*\n\nAksi: ${AKSI.join(", ")}\n\nContoh: .html escape <b>halo</b>\n.html strip <p>halo</p>\n.html tabel nama,usia ; Budi,20`;
	if (!AKSI.includes(aksi)) return `Aksi html tidak dikenal. Pilihan: ${AKSI.join(", ")}`;
	const t = String(text || "").trim();
	if (!t) return `Masukkan teksnya. Contoh: .html ${aksi} <b>halo</b>`;
	if (aksi === "escape") {
		return t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
	}
	if (aksi === "strip") {
		return t
			.replace(/<script[\s\S]*?<\/script>/gi, "")
			.replace(/<style[\s\S]*?<\/style>/gi, "")
			.replace(/<[^>]+>/g, "")
			.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'")
			.replace(/\s+/g, " ")
			.trim();
	}
	const baris = t.split(";").map((x) => x.split(",").map((y) => y.trim()));
	const kolom = Math.max(...baris.map((x) => x.length));
	const isi = baris.map((x) => `<tr>${Array.from({ length: kolom }, (_, i) => `<td>${x[i] || ""}</td>`).join("")}</tr>`).join("\n");
	return `<table>\n${isi}\n</table>`;
}
