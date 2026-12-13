// Generator menu terpusat v5.0.0.
// Semua teks menu dibangun dari registry, bukan ditulis berulang di handler.

import { daftarCommand, daftarKategoriCommand } from "./command-registry.js";
import { cacheTeks } from "./v35/cache.js";

const PETA = {
	umum: "UMUM", bot: "BOT", grup: "GRUP", group: "GRUP", ekonomi: "EKONOMI", uang: "EKONOMI",
	game: "GAME", turnamen: "TURNAMEN", liga: "TURNAMEN", edukasi: "EDUKASI", pendidikan: "EDUKASI",
	belajar: "EDUKASI", ai: "AI", media: "MEDIA", download: "MEDIA", cari: "PENCARIAN", search: "PENCARIAN",
	komunitas: "KOMUNITAS", statistik: "STATISTIK", laporan: "STATISTIK", keamanan: "KEAMANAN", pencarian: "PENCARIAN",
	owner: "OWNER", author: "OWNER", quotes: "GAME", fun: "GAME", random: "GAME",
	stalker: "PENCARIAN", anime: "MEDIA", tools: "BOT", submenu: "UMUM", musik: "MUSIK",
};

export const kategoriDariNama = (nama) => PETA[String(nama || "").trim().toLowerCase()] || null;

// Registry hanya punya 1 perintah MUSIK (.musik), sedangkan aksinya ada 81
// dan hidup di lib/v50/musik.js. Label indeks memakai jumlah aksi agar tidak
// terlihat seperti kategori berisi satu perintah.
const labelJumlah = (k) => (k.kategori === "MUSIK" ? "81 aksi" : `${k.jumlah} perintah`);

// Baris daftar kategori untuk pesan tombol/list. Satu sumber untuk template
// menu dan cabang .menu list agar tidak pernah basi terhadap registry.
export const barisKategoriMenu = (prefix = "") => [
	{ title: "Semua Menu", description: `${daftarKategoriCommand().reduce((a, k) => a + k.jumlah, 0)} perintah`, id: `${prefix}allmenu` },
	...daftarKategoriCommand().map((k) => ({
		title: k.kategori,
		description: k.kategori === "MUSIK" ? "81 aksi" : `${k.jumlah} perintah`,
		id: `${prefix}menu ${k.kategori.toLowerCase()}`,
	})),
];

export const bangunMenu = (kategori, setv = "", prefix = "") => {
	const k = kategoriDariNama(kategori) || String(kategori || "").toUpperCase();
	const entri = daftarCommand().filter((e) => e.kategori === k);
	if (!entri.length) return null;
	const baris = entri.map((e) => `│${setv} ${prefix}${e.command}`);
	return [`╭──❍「 *${k}* 」❍`, ...baris, "╰──────❍"].join("\n");
};

export const bangunIndeksMenu = (setv = "", prefix = "") => cacheTeks(`indeks:${setv}:${prefix}`, () => {
	const baris = [
		`│${setv} ${prefix}allmenu (semua perintah)`,
		...daftarKategoriCommand().map((k) => `│${setv} ${prefix}menu ${k.kategori.toLowerCase()} (${labelJumlah(k)})`),
	];
	return [`╭──❍「 *KATEGORI MENU* 」❍`, ...baris, "╰──────❍"].join("\n");
});

export const bangunAllMenu = (setv = "", prefix = "", blokMusik = null) => cacheTeks(`allmenu:${setv}:${prefix}:${blokMusik ? "musik" : "polos"}`, () => {
	const indeks = [
		`│${setv} ${prefix}allmenu (semua perintah)`,
		...daftarKategoriCommand().map((k) => `│${setv} ${prefix}menu ${k.kategori.toLowerCase()} (${labelJumlah(k)})`),
	].join("\n");
	const awal = [`╭──❍「 *KATEGORI MENU* 」❍`, indeks, "╰──────❍"].join("\n");
	const blok = daftarKategoriCommand().map((k) => (k.kategori === "MUSIK" && blokMusik ? blokMusik : bangunMenu(k.kategori, setv, prefix))).filter(Boolean);
	return [awal, ...blok].join("\n\n");
});

export const ringkasanKategori = () => cacheTeks("ringkasan-kategori", () => daftarKategoriCommand().map((k) => `- *${k.kategori}*: ${labelJumlah(k)}`).join("\n"));

const KELUARGA = [
	"pengumuman", "pet", "kebun", "karir", "dompet", "anggaran", "utang", "koperasi", "toko",
	"skor", "turnamen", "laga", "cari", "belajar", "kartu", "kuis", "gruppi", "proyek", "survei",
	"reputasi", "prestasi", "level", "hitung", "matriks", "vektor", "geometri", "deret", "gunung",
	"danau", "pulau", "sungai", "provinsi", "kota", "budaya", "bahasadaerah", "lagudaerah",
	"kuliner", "negara", "ibukota", "matauang", "sejarah", "tokoh", "haribersejarah", "olahraga",
	"peribahasa", "pantun", "puisi", "surat", "namabayi", "sinonim", "antonim", "singkatan", "kata",
	"backup", "log", "mode", "jadwal", "state", "cache", "antrean", "proses", "quest", "saldo",
	"data", "waktu", "pengingat", "acak", "tebakangka", "tebakwarna", "favorit", "identitas",
	"gelar", "asuransi", "pajak", "lelang", "iuran", "poli", "kunciaplikasi", "daftarkunci",
	"percobaan", "kuncisementara", "pemulihan",
	"kursus", "laporan", "sistem", "progres", "event", "workflow", "asisten", "edukuis",
	"teki", "studi", "komunitas", "profil", "media", "tebak", "aturan", "sains",
	"statistik", "ekonomi", "inventaris", "avatar", "paket", "rapat", "keputusan",
	"cerita", "siaran", "apresiasi", "agenda", "tugas", "absen", "materi", "flashcard",
	"guild", "badge", "poll", "faq", "bank", "tabung", "investasi", "donasi",
	"kodewarna", "logika", "angkabasis", "distribusi", "algoritma", "carikata", "kuiscepat", "saham", "pasar", "kredit", "palet", "sidik", "totp", "enkripsi", "forum", "tantangan", "kas", "kontak", "prompt", "bagan", "peringkat", "dadu", "bot", "musik", "astronomi", "kalkulus", "ekspresi", "analisis", "dev", "subnet", "http", "mime", "sql", "xml", "fokus", "perjalanan", "kompresi", "zip", "himpunan", "relasi", "teorigraf", "petualangan", "properti", "pdf", "gambar", "foto", "csv", "html", "silsilah", "wishlist", "deteksi", "ensiklopedia", "sandiklasik", "pecahan", "persamaan", "polinom", "ujistat", "akuntansi", "puzzle", "freelance", "galang", "ascii", "mentor", "piket", "kebiasaan", "jurnal", "lokasi", "kerangka", "gaya", "kuisdata", "satuan", "tanggal", "matematika", "fisika", "kimia", "gizi", "keuangan", "warung", "teks",
	"efek", "sandi", "klub", "voting", "catatan", "statistikku",
	"primbon", "anon", "giveaway", "ultah", "rpg", "terabox", "aifoto", "attp",
];

const KELUARGA_URUT = [...KELUARGA].sort((a, b) => b.length - a.length);
const KELUARGA_SET = new Set(KELUARGA_URUT);
const keluargaCache = new Map();
const BATAS_KELUARGA_CACHE = 2000;

// Cache dibatasi agar perintah acak dari pengguna tidak menumbuhkan memori tanpa henti.
function simpanKeluarga(kunci, nilai) {
	if (keluargaCache.size >= BATAS_KELUARGA_CACHE) keluargaCache.clear();
	keluargaCache.set(kunci, nilai);
}

export function keluargaDari(command) {
	const c = String(command || "").toLowerCase();
	if (!c) return null;
	const ada = keluargaCache.get(c);
	if (ada !== undefined) return ada;
	let hasil = null;
	if (KELUARGA_SET.has(c)) hasil = c;
	else {
		for (const p of KELUARGA_URUT) {
			if (c.startsWith(p)) {
				hasil = p;
				break;
			}
		}
	}
	simpanKeluarga(c, hasil);
	return hasil;
}

export function keluargaCacheInvalidate() {
	keluargaCache.clear();
	return 0;
}

export function ukuranKeluargaCache() {
	return keluargaCache.size;
}

export function daftarAksi(nama) {
	const p = keluargaDari(nama) || String(nama || "").toLowerCase();
	return daftarCommand()
		.filter((e) => e.command === p || e.command.startsWith(p))
		.map((e) => ({ command: e.command, aksi: e.command.slice(p.length) || "lihat" }));
}

export function petunjukAksi(nama) {
	const p = keluargaDari(nama) || String(nama || "").toLowerCase();
	let aksi = daftarAksi(p).map((e) => e.aksi).filter(Boolean);
	if (aksi.length > 1) aksi = aksi.filter((a) => a !== "lihat");
	if (!aksi.length) return `Perintah .${p} belum memiliki aksi.`;
	return `*${p}*\n\nAksi: ${aksi.slice(0, 20).join(", ")}\n\nKetik .${p} <aksi> untuk mulai.`;
}

const daftarRingkas = (entri, setv, prefix) => {
	const dipakai = new Set();
	const baris = [];
	for (const e of entri) {
		const keluarga = keluargaDari(e.command) || e.command;
		if (dipakai.has(keluarga)) continue;
		dipakai.add(keluarga);
		baris.push(`│${setv} ${prefix}${keluarga}`);
	}
	return baris;
};

export const bangunMenuRingkas = (kategori, setv = "", prefix = "", blokMusik = null) => {
	const k = kategoriDariNama(kategori) || String(kategori || "").toUpperCase();
	if (k === "MUSIK" && blokMusik) return blokMusik;
	const entri = daftarCommand().filter((e) => e.kategori === k);
	if (!entri.length) return null;
	return [`╭──❍「 *${k}* 」❍`, ...daftarRingkas(entri, setv, prefix), "╰──────❍"].join("\n");
};

export const bangunAllMenuRingkas = (setv = "", prefix = "", blokMusik = null) => cacheTeks(`allmenu-ringkas:${setv}:${prefix}:${blokMusik ? "musik" : "polos"}`, () => {
	const indeks = [
		`│${setv} ${prefix}allmenu (semua perintah)`,
		...daftarKategoriCommand().map((k) => `│${setv} ${prefix}menu ${k.kategori.toLowerCase()} (${labelJumlah(k)})`),
	].join("\n");
	const awal = [`╭──❍「 *KATEGORI MENU* 」❍`, indeks, "╰──────❍"].join("\n");
	const blok = daftarKategoriCommand().map((k) => bangunMenuRingkas(k.kategori, setv, prefix, blokMusik)).filter(Boolean);
	return [awal, ...blok].join("\n\n");
});
