// Kartu foto v48. Membuat bingkai dan rasio foto dengan Jimp.
import { Jimp, JimpMime } from "jimp";

const AKSI = ["profil", "pasfoto", "polaroid", "banner"];

export function daftarFoto() {
	return AKSI;
}

export async function jalankan(command, text, buffer) {
	const aksi = String(command || "").toLowerCase().replace(/^foto/, "");
	if (!aksi) return { teks: `*Foto*\n\nAksi: ${AKSI.join(", ")}\n\nKirim gambar dengan caption .foto <aksi>\nContoh: .foto profil` };
	if (!AKSI.includes(aksi)) return { teks: `Aksi foto tidak dikenal. Pilihan: ${AKSI.join(", ")}` };
	if (!buffer) return { teks: "Kirim atau reply gambar." };
	try {
		const img = await Jimp.read(buffer);
		if (aksi === "profil") {
			img.cover({ w: 300, h: 300 });
			img.circle();
			return { buffer: await img.getBuffer(JimpMime.png), teks: "Foto profil bulat 300x300." };
		}
		if (aksi === "pasfoto") {
			img.cover({ w: 300, h: 400 });
			return { buffer: await img.getBuffer(JimpMime.png), teks: "Pas foto 3x4." };
		}
		if (aksi === "banner") {
			img.cover({ w: 1200, h: 300 });
			return { buffer: await img.getBuffer(JimpMime.png), teks: "Banner 1200x300." };
		}
		// Polaroid: kanvas putih dengan gambar di tengah dan ruang bawah.
		img.contain({ w: 320, h: 320 });
		const kanvas = new Jimp({ width: 360, height: 420, color: 0xffffffff });
		kanvas.composite(img, 20, 20);
		return { buffer: await kanvas.getBuffer(JimpMime.png), teks: "Bingkai polaroid." };
	} catch {
		return { teks: "Gagal memproses gambar." };
	}
}
