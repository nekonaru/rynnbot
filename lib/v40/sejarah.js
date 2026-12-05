// Sejarah v40. Hanya memakai dataset HARI_BERSEJARAH yang sudah ada.
import { siapkanData } from "../data-state.js";
import * as data from "../data-state.js";

export async function jalankan(command, text) {
	await siapkanData();
	const daftar = Array.isArray(data.HARI_BERSEJARAH) ? data.HARI_BERSEJARAH : [];
	if (!daftar.length) return "Data sejarah belum tersedia.";
	const aksi = String(command || "").toLowerCase();
	if (aksi === "sejarahacak") {
		const x = daftar[Math.floor(Math.random() * daftar.length)];
		return `*${x.tanggal}*\n\n${x.info}`;
	}
	if (aksi === "sejarahbulan") {
		const bulan = String(text || "").trim().toLowerCase();
		if (!bulan) return "Format: .sejarah bulan <nama bulan>\nContoh: .sejarah bulan januari";
		const hasil = daftar.filter((x) => String(x.tanggal).toLowerCase().includes(bulan));
		if (!hasil.length) return `Tidak ada peristiwa pada bulan ${bulan}.`;
		return `*Peristiwa ${bulan}* (${hasil.length})\n\n${hasil.slice(0, 10).map((x) => `- ${x.tanggal}: ${x.info}`).join("\n")}`;
	}
	return "Aksi sejarah tidak dikenal. Pilihan: acak, bulan";
}
