// Proses dan jalur kerja Rynn v30. State hidup di db.prosesV30 dan db.jalurV30,
// masing-masing dibatasi dua puluh entri. Modul murni tanpa efek samping saat
// import dan tidak menulis berkas apa pun.

const BATAS_ENTRI = 20;
const BATAS_NAMA = 80;
const BATAS_KETERANGAN = 200;
const BATAS_JALUR = 200;
const BATAS_BAGIAN = 8;
const BATAS_BAGIAN_TEKS = 60;

const KARAKTER_BERBAHAYA = /[\u0000-\u001f\u007f<>:"|?*]/;
const AWAL_DRIVE = /^[a-zA-Z]:/;
const AWAL_GARIS_MIRING = /^\/+/;

function objek(nilai) {
	return nilai !== null && typeof nilai === "object" && !Array.isArray(nilai);
}

function teks(nilai, batas) {
	return String(nilai ?? "")
		.replace(/[\u0000-\u001f\u007f]/g, " ")
		.trim()
		.slice(0, batas);
}

function kunciNama(nama) {
	return teks(nama, BATAS_NAMA).toLowerCase();
}

function baca(db, field) {
	if (!objek(db) || !Array.isArray(db[field])) return [];
	return db[field].slice(-BATAS_ENTRI);
}

function tulis(db, field) {
	if (!objek(db)) return null;
	const daftar = Array.isArray(db[field]) ? db[field].filter(objek) : [];
	db[field] = daftar.slice(-BATAS_ENTRI);
	return db[field];
}

/** Kembalikan jalur relatif aman. Tidak menyentuh berkas maupun state. */
export function jalurBersih(jalur) {
	let s = String(jalur ?? "").replace(/[\u0000-\u001f\u007f]/g, "");
	s = s.replace(/\\/g, "/").replace(AWAL_DRIVE, "").replace(AWAL_GARIS_MIRING, "");
	const bagian = s
		.split("/")
		.map((potong) => teks(potong, BATAS_BAGIAN_TEKS).replace(/[<>:"|?*]/g, ""))
		.filter((potong) => potong && potong !== "." && potong !== "..")
		.slice(0, BATAS_BAGIAN);
	return bagian.join("/").slice(0, BATAS_JALUR);
}

/** Periksa jalur. Mengembalikan objek hasil, bukan boolean. */
export function jalurCek(jalur) {
	const asli = String(jalur ?? "");
	const bersih = jalurBersih(asli);
	let alasan = "";
	if (!asli.trim()) alasan = "jalur kosong";
	else if (KARAKTER_BERBAHAYA.test(asli)) alasan = "karakter berbahaya";
	else if (AWAL_DRIVE.test(asli)) alasan = "awalan drive";
	else if (AWAL_GARIS_MIRING.test(asli)) alasan = "jalur absolut";
	else if (asli.includes("..")) alasan = "segmen titik titik";
	else if (!bersih) alasan = "jalur tidak valid";
	return {
		jalur: asli.slice(0, BATAS_JALUR),
		aman: !alasan,
		alasan,
		bersih,
		status: alasan ? "ditolak" : "diterima",
	};
}

/** Daftar jalur aman di db.jalurV30, dibersihkan dan dibatasi. */
export function jalurDaftar(db) {
	if (!objek(db)) return [];
	const asli = Array.isArray(db.jalurV30) ? db.jalurV30 : [];
	const hasil = [];
	const dilihat = new Set();
	for (const item of asli) {
		const sumber = typeof item === "string" ? item : item?.jalur ?? item?.nama ?? "";
		const bersih = jalurBersih(sumber);
		if (!bersih || dilihat.has(bersih)) continue;
		dilihat.add(bersih);
		hasil.push(bersih);
		if (hasil.length >= BATAS_ENTRI) break;
	}
	db.jalurV30 = hasil;
	return hasil.slice();
}

/** Daftar atau perbarui satu proses. Mengembalikan entri atau null. */
export function prosesTambah(db, nama, keterangan) {
	const daftar = tulis(db, "prosesV30");
	if (!daftar) return null;
	const kunci = kunciNama(nama);
	if (!kunci) return null;
	const entri = {
		nama: kunci,
		keterangan: teks(keterangan, BATAS_KETERANGAN) || "-",
		status: "aktif",
		waktu: Date.now(),
	};
	const indeks = daftar.findIndex((item) => kunciNama(item.nama) === kunci);
	if (indeks >= 0) daftar[indeks] = entri;
	else daftar.push(entri);
	db.prosesV30 = daftar.slice(-BATAS_ENTRI);
	return { ...entri };
}

/** Cari satu proses tanpa mengubah state. */
export function prosesCek(db, nama) {
	const kunci = kunciNama(nama);
	if (!kunci) return null;
	const entri = baca(db, "prosesV30").find((item) => kunciNama(item.nama) === kunci);
	return entri ? { ...entri } : null;
}

/** Lepas satu proses. Mengembalikan true bila entri benar benar dihapus. */
export function prosesLepas(db, nama) {
	if (!objek(db) || !Array.isArray(db.prosesV30)) return false;
	const kunci = kunciNama(nama);
	if (!kunci) return false;
	const sebelum = db.prosesV30.length;
	db.prosesV30 = db.prosesV30
		.filter((item) => !(objek(item) && kunciNama(item.nama) === kunci))
		.slice(-BATAS_ENTRI);
	return db.prosesV30.length < sebelum;
}

/** Ringkasan proses dan jalur dalam batas aman. */
export function prosesStatistik(db) {
	const daftar = baca(db, "prosesV30").filter(objek);
	return {
		total: daftar.length,
		aktif: daftar.filter((item) => item.status === "aktif").length,
		batas: BATAS_ENTRI,
		jalur: baca(db, "jalurV30").length,
	};
}

/** Uji satu proses tanpa mengubah state. */
export function prosesUji(db, nama) {
	const kunci = kunciNama(nama);
	const entri = kunci ? baca(db, "prosesV30").find((item) => kunciNama(item.nama) === kunci) : null;
	return {
		nama: kunci,
		ada: Boolean(entri),
		status: entri ? "terdaftar" : "tidak ada",
		keterangan: entri ? teks(entri.keterangan, BATAS_KETERANGAN) : "",
		waktu: Date.now(),
		diubah: false,
	};
}
