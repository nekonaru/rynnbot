// Konsistensi petunjuk perintah v28. Membaca sumber handler tanpa mengubah berkas.
// Modul murni tanpa efek samping saat import.

const AKHIRAN = [
	"tambah", "buat", "cari", "pasang", "hapus", "uji", "kirim", "beri", "pilih",
	"pakai", "ubah", "atur", "hitung", "konversi", "jawab", "langkah", "suara",
];

const CONTOH = {
	tambah: "<nama>",
	buat: "<nama>",
	cari: "<kata>",
	pasang: "<nilai>",
	hapus: "<nama>",
	uji: "<nilai>",
	kirim: "<pesan>",
	beri: "<target>",
	pilih: "<nama>",
	pakai: "<nama>",
	ubah: "<nilai>",
	atur: "<nilai>",
	hitung: "<nilai>",
	konversi: "<nilai>",
	jawab: "<jawaban>",
	langkah: "<langkah>",
	suara: "<teks>",
};

const BATAS_COMMAND = 60;
const BATAS_DESKRIPSI = 160;
const BATAS_ARGUMEN = 20;

function objek(nilai) {
	return nilai !== null && typeof nilai === "object" && !Array.isArray(nilai);
}

function teks(nilai, batas) {
	return String(nilai ?? "").trim().slice(0, batas);
}

function angka(nilai) {
	const n = Number(nilai);
	return Number.isSafeInteger(n) && n >= 0 ? n : 0;
}

function namaCommand(command) {
	return teks(command, BATAS_COMMAND).toLowerCase().replace(/^\./, "");
}

export function butuhArgumen(command) {
	const c = namaCommand(command);
	if (!/^[a-z0-9_]+$/.test(c)) return false;
	return AKHIRAN.some((akhiran) => c === akhiran || c.endsWith(akhiran));
}

export function petunjukDariDeskripsi(deskripsi, command) {
	const c = namaCommand(command);
	if (!/^[a-z0-9_]+$/.test(c)) return "";
	const d = teks(deskripsi, BATAS_DESKRIPSI);

	const tertanding = d.match(/[\[<(]([^\]>)]{1,40})[\]>)]/g) || [];
	let argumen = tertanding
		.map((potongan) => potongan.replace(/^[\[<(]|[\]>)]$/g, "").trim())
		.filter(Boolean)
		.slice(0, 3)
		.map((bagian) => `<${teks(bagian, BATAS_ARGUMEN)}>`);

	if (!argumen.length) {
		const balasan = d.match(/^reply\s+(\S+)/i);
		if (balasan) argumen = [`<${teks(balasan[1], BATAS_ARGUMEN)}>`];
	}
	if (!argumen.length && d.includes("|")) argumen = ["<teks>"];
	if (!argumen.length) {
		const akhiran = AKHIRAN.find((item) => c === item || c.endsWith(item));
		argumen = [akhiran ? CONTOH[akhiran] : "<argumen>"];
	}

	return `Ketik .${c} ${argumen.join(" ")}`;
}

function barisSumber(sumber) {
	if (typeof sumber === "string") return sumber.split(/\r?\n/);
	if (Array.isArray(sumber)) return sumber.map((baris) => String(baris ?? ""));
	return [];
}

// Setiap label case membuka blok baru. Pola penjaga mt menandai adanya petunjuk.
export function auditPetunjuk(sumberHandler) {
	const daftar = [];
	let aktif = null;
	for (const baris of barisSumber(sumberHandler)) {
		const cocok = baris.match(/^\s*case\s+["']([a-z0-9_]+)["']\s*:/);
		if (cocok) {
			if (aktif) daftar.push(aktif);
			aktif = { command: cocok[1], denganPetunjuk: false };
			continue;
		}
		if (!aktif) continue;
		if (/if\s*\(\s*!\s*mt\.length\s*\)\s*return\s+kirimRespons/.test(baris)) aktif.denganPetunjuk = true;
	}
	if (aktif) daftar.push(aktif);

	const denganPetunjuk = daftar.filter((entri) => entri.denganPetunjuk).length;
	return {
		total: daftar.length,
		denganPetunjuk,
		tanpaPetunjuk: daftar.length - denganPetunjuk,
		daftar,
	};
}

export function ringkasKonsistensi(hasil) {
	const data = objek(hasil) ? hasil : {};
	const total = angka(data.total);
	const denganPetunjuk = Math.min(angka(data.denganPetunjuk), total);
	const tanpaPetunjuk = total - denganPetunjuk;
	const persen = total ? Math.round((denganPetunjuk / total) * 100) : 0;
	return `Total ${total} perintah, ${denganPetunjuk} dengan petunjuk, ${tanpaPetunjuk} tanpa petunjuk (${persen}%)`;
}
