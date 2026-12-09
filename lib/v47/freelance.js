// Freelance v47. Simulasi proyek dengan state per pengguna dan batas harian.

const AKSI = ["proyek", "ambil", "kerjakan", "kirim", "bayar", "riwayat"];
const MAKS_RIWAYAT = 10;
const PROYEK = [
	{ judul: "Tulis 5 caption", bayaran: 3000, butuh: 3 },
	{ judul: "Rapikan daftar data", bayaran: 5000, butuh: 3 },
	{ judul: "Buat ringkasan artikel", bayaran: 4000, butuh: 3 },
	{ judul: "Desain teks poster", bayaran: 6000, butuh: 4 },
	{ judul: "Susun soal latihan", bayaran: 7000, butuh: 4 },
];

function angka(n) {
	return Number(n || 0).toLocaleString("id-ID");
}

function ruang(u) {
	u.freelanceV47 ||= { aktif: null, selesai: 0, reputasi: 0, riwayat: [] };
	u.freelanceV47.riwayat ||= [];
	return u.freelanceV47;
}

export function daftarFreelance() {
	return AKSI;
}

export function jalankan(command, text, { db, sender } = {}) {
	const aksi = String(command || "").toLowerCase().replace(/^freelance/, "");
	if (!aksi) return `*Freelance*\n\nAksi: ${AKSI.join(", ")}\n\nContoh: .freelance proyek\n.freelance ambil 1\n.freelance kerjakan\n.freelance kirim`;
	if (!AKSI.includes(aksi)) return `Aksi freelance tidak dikenal. Pilihan: ${AKSI.join(", ")}`;
	const u = db?.users?.[sender];
	if (!u) return "Data pengguna belum ada.";
	const s = ruang(u);
	const b = String(text || "").trim().split(/\s+/).filter(Boolean);
	if (aksi === "proyek") {
		return `*Proyek Tersedia*\n\n${PROYEK.map((p, i) => `${i + 1}. ${p.judul} (${angka(p.bayaran)}, ${p.butuh} langkah)`).join("\n")}\n\nAmbil: .freelance ambil <nomor>`;
	}
	if (aksi === "ambil") {
		if (s.aktif) return `Masih ada proyek aktif: ${s.aktif.judul} (${s.aktif.progres}/${s.aktif.butuh}). Selesaikan dulu.`;
		const i = Number(b[0]) - 1;
		if (!Number.isInteger(i) || i < 0 || i >= PROYEK.length) return "Format: .freelance ambil <nomor 1-5>. Lihat .freelance proyek";
		s.aktif = { ...PROYEK[i], progres: 0, mulai: Date.now() };
		return `Proyek diambil: *${s.aktif.judul}*.\nKetik .freelance kerjakan sebanyak ${s.aktif.butuh} kali.`;
	}
	if (aksi === "bayar") return `Total proyek selesai: ${s.selesai}\nReputasi: ${s.reputasi}\nUang: ${angka(u.money)}`;
	if (aksi === "riwayat") return `*Riwayat Freelance*\n\n${s.riwayat.length ? s.riwayat.map((x) => `- ${x.judul}: ${angka(x.bayaran)}`).join("\n") : "Belum ada."}`;
	if (!s.aktif) return "Belum ada proyek aktif. Ambil dengan .freelance ambil <nomor>.";
	if (aksi === "kerjakan") {
		s.aktif.progres = Math.min(s.aktif.butuh, s.aktif.progres + 1);
		return `Progres: ${s.aktif.progres}/${s.aktif.butuh}.${s.aktif.progres >= s.aktif.butuh ? "\nSiap dikirim: .freelance kirim" : ""}`;
	}
	if (aksi === "kirim") {
		if (s.aktif.progres < s.aktif.butuh) return `Belum selesai. Progres ${s.aktif.progres}/${s.aktif.butuh}.`;
		const p = s.aktif;
		u.money = (u.money || 0) + p.bayaran;
		s.selesai += 1;
		s.reputasi = Math.min(100, s.reputasi + 2);
		s.riwayat = [...s.riwayat, { judul: p.judul, bayaran: p.bayaran, at: Date.now() }].slice(-MAKS_RIWAYAT);
		s.aktif = null;
		return `Proyek selesai: *${p.judul}*.\nDibayar ${angka(p.bayaran)} uang.\nReputasi: ${s.reputasi}`;
	}
}
