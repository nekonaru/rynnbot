// Audit kategori v27. Memeriksa bahwa perintah berada di kategori baku yang sesuai prefiks.

import { daftarCommandV2 } from "../lib/command-registry.js";

const ATURAN = [
	[/^hitungteks$/, "AI"],
	[/^(level|levelboard)$/, "KOMUNITAS"],
	[/^(hitungstatistik|hitungvarians|hitungmedian|hitungmodus|hitungpeluang|matriksdeterminan|matriksinvers)/, "STATISTIK"],
	[/^(hitung|matriks|vektor|geometri|basis|deret)/, "EDUKASI"],
	[/^sains/, "PENCARIAN"],
	[/^(werewolf|tictactoe|tebakjawabanv28|mbti)/, "GAME"],
	[/^(prestasi|level)/, "STATISTIK"],
	[/^kartutaruhan$/, "GAME"],
	[/^pet(?!a|arumus)/, "GAME"],
	[/^kebun/, "EKONOMI"],
	[/^karir/, "EKONOMI"],
	[/^(dompet|anggaran|utang|koperasi|toko)/, "EKONOMI"],
	[/^skor(?!belajar|keamanan)/, "TURNAMEN"],
	[/^(turnamen|laga|liga)/, "TURNAMEN"],
	[/^game/, "GAME"],
	[/^cari/, "PENCARIAN"],
	[/^(dataindeks|datasumber|datavalidasi|datakelas|dataekspor|datacontoh|datacarilintas|datarekomendasi|dataset|datasetpenuh)/, "EDUKASI"],
	[/^(belajar|kartu|kuis|peribahasa|sinonim|antonim|singkatan|katakaharian|sejarah)/, "EDUKASI"],
	[/^(laporan|statistik)/, "STATISTIK"],
	[/^moderasi/, "KEAMANAN"],
	[/^(akses|keamanan|kunci)/, "KEAMANAN"],
	[/^(pinpasang|pinlepas|pinuji)$/, "KEAMANAN"],
	[/^bot/, "BOT"],
	[/^(media|studio)/, "MEDIA"],
	[/^profil/, "UMUM"],
	[/^(inbox|pengumuman)/, "UMUM"],
	[/^grup/, "GRUP"],
	[/^(event|workflow|otomasi|orkestrasi)/, "OWNER"],
	[/^(aturanbaru|aturanketika|aturanmaka|aturanuji|aturanaktif|aturanlist|aturandetail|aturanhapus|templatlist|templatpakai|templatsimpan|templatlihat|templathapus)/, "OWNER"],
	[/^(kesehatan|backup|pengawas)/, "OWNER"],
];

const BAKU = new Set([
	"UMUM", "BOT", "GRUP", "EKONOMI", "GAME", "TURNAMEN", "EDUKASI", "AI",
	"MEDIA", "PENCARIAN", "KOMUNITAS", "STATISTIK", "KEAMANAN", "OWNER",
]);

const kategoriYangDiharapkan = (command) => {
	for (const [pola, kategori] of ATURAN) if (pola.test(command)) return kategori;
	return null;
};

const daftar = daftarCommandV2().filter((e) => !e.hidden);
const salah = daftar
	.map((e) => ({ command: e.command, dari: e.kategori, ke: kategoriYangDiharapkan(e.command) }))
	.filter((x) => x.ke && BAKU.has(x.ke) && x.dari !== x.ke);

const asing = daftar.filter((e) => !BAKU.has(e.kategori)).map((e) => e.command);
const berat = Object.entries(
	daftar.reduce((hit, e) => {
		hit[e.kategori] = (hit[e.kategori] || 0) + 1;
		return hit;
	}, {}),
).filter(([, jumlah]) => jumlah > 200);

console.log(JSON.stringify({ total: daftar.length, salahKategori: salah.length, asing: asing.length, berat: berat.map(([k, v]) => `${k}:${v}`), daftar: salah }, null, 2));
if (asing.length || berat.length || salah.length) process.exit(1);
