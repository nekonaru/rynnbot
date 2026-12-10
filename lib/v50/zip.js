// Arsip ZIP v50. Hanya membaca di memori, tidak menulis berkas.

const AKSI = ["info", "daftar", "ekstrak"];
const MAKS_ENTRI = 100;
const MAKS_TEKS = 3000;

function aman(nama) {
	return !/\.\.|^\/|^[a-zA-Z]:/.test(String(nama || ""));
}

export function daftarZip() {
	return AKSI;
}

export async function jalankan(command, text, buffer) {
	const aksi = String(command || "").toLowerCase().replace(/^zip/, "");
	if (!aksi) return { teks: `*ZIP*\n\nAksi: ${AKSI.join(", ")}\n\nReply berkas zip dengan caption .zip info, .zip daftar, atau .zip ekstrak <nama>` };
	if (!AKSI.includes(aksi)) return { teks: `Aksi zip tidak dikenal. Pilihan: ${AKSI.join(", ")}` };
	if (!buffer) return { teks: "Reply berkas zip atau arsip yang ingin dibaca." };
	try {
		const { default: unzipper } = await import("unzipper");
		const arsip = await unzipper.Open.buffer(buffer);
		const entri = (arsip.files || []).slice(0, MAKS_ENTRI);
		if (aksi === "info") {
			return { teks: `Entri: ${arsip.files.length}\nUkuran arsip: ${buffer.length} byte\nUkuran isi: ${arsip.files.reduce((s, f) => s + (f.uncompressedSize || 0), 0)} byte` };
		}
		if (aksi === "daftar") {
			return { teks: entri.map((f) => `${f.type === "Directory" ? "[dir] " : ""}${f.path} (${f.uncompressedSize || 0} byte)`).join("\n") + (arsip.files.length > MAKS_ENTRI ? `\n... ${arsip.files.length - MAKS_ENTRI} lagi` : "") };
		}
		const nama = String(text || "").trim();
		if (!nama) return { teks: "Format: .zip ekstrak <nama berkas>. Lihat nama dengan .zip daftar" };
		if (!aman(nama)) return { teks: "Nama berkas tidak aman." };
		const f = arsip.files.find((x) => x.path === nama);
		if (!f) return { teks: `Berkas ${nama} tidak ada di arsip.` };
		if ((f.uncompressedSize || 0) > 1000000) return { teks: "Berkas terlalu besar untuk diekstrak (maksimal 1 MB)." };
		const isi = await f.buffer();
		const teks = isi.toString("utf8");
		return { teks: `*${nama}* (${isi.length} byte)\n\n${teks.slice(0, MAKS_TEKS)}${isi.length > MAKS_TEKS ? "\n...(dipotong)" : ""}` };
	} catch {
		return { teks: "Gagal membaca arsip. Pastikan berkas zip valid." };
	}
}
