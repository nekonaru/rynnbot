// Antrean kerja Rynn v30. Daftar tugas hidup di db.antreanV30 dan dibatasi
// dua puluh entri. Modul murni tanpa efek samping saat import.
// Tidak memakai jalankanBerkunci dari ../antrian.js karena antreanJalan hanya
// menandai status selesai dan tidak boleh mengeksekusi tugas yang tersimpan.

const BATAS_ENTRI = 20;
const BATAS_NAMA = 80;
const BATAS_TEKS = 200;
const BATAS_KUNCI = 60;
const BATAS_ANAK = 20;
const BATAS_KEDALAMAN = 4;
const BATAS_WAKTU = 8640000000000000;

const STATUS_MENUNGGU = "menunggu";
const STATUS_JEDA = "jeda";
const STATUS_SELESAI = "selesai";

function objek(nilai) {
	return nilai !== null && typeof nilai === "object" && !Array.isArray(nilai);
}

function teks(nilai, batas) {
	return String(nilai ?? "")
		.replace(/[\u0000-\u001f\u007f]/g, " ")
		.trim()
		.slice(0, batas);
}

function angka(nilai, bawaan = 0) {
	const n = Number(nilai);
	if (!Number.isSafeInteger(n) || n < 0) return bawaan;
	return Math.min(n, BATAS_WAKTU);
}

function salinanAman(nilai, kedalaman = 0) {
	if (nilai === null || typeof nilai !== "object") {
		if (typeof nilai === "string") return teks(nilai, BATAS_TEKS);
		if (typeof nilai === "number") return Number.isFinite(nilai) ? nilai : 0;
		if (typeof nilai === "boolean") return nilai;
		return null;
	}
	if (kedalaman >= BATAS_KEDALAMAN) return "[dibatas]";
	if (Array.isArray(nilai)) {
		return nilai.slice(0, BATAS_ANAK).map((item) => salinanAman(item, kedalaman + 1));
	}
	const hasil = {};
	let jumlah = 0;
	for (const [kunci, isi] of Object.entries(nilai)) {
		if (jumlah >= BATAS_ANAK) break;
		const k = teks(kunci, BATAS_KUNCI);
		if (!k) continue;
		hasil[k] = salinanAman(isi, kedalaman + 1);
		jumlah += 1;
	}
	return hasil;
}

function bacaDaftar(db) {
	if (!objek(db) || !Array.isArray(db.antreanV30)) return [];
	return db.antreanV30.slice(0, BATAS_ENTRI);
}

function tulisDaftar(db) {
	if (!objek(db)) return null;
	const daftar = Array.isArray(db.antreanV30) ? db.antreanV30.filter(objek) : [];
	db.antreanV30 = daftar.slice(-BATAS_ENTRI);
	return db.antreanV30;
}

function idValid(id) {
	const n = Number(id);
	return Number.isSafeInteger(n) && n > 0 ? n : 0;
}

function idBerikut(daftar) {
	let terbesar = 0;
	for (const entri of daftar) {
		const n = idValid(entri.id);
		if (n > terbesar) terbesar = n;
	}
	return terbesar + 1;
}

function cariEntri(daftar, id) {
	const n = idValid(id);
	return n ? daftar.find((entri) => idValid(entri.id) === n) || null : null;
}

function salinanEntri(entri) {
	return { ...entri };
}

/** Tambah tugas. Mengembalikan entri baru atau null untuk masukan cacat. */
export function antreanTambah(db, nama, data) {
	const daftar = tulisDaftar(db);
	if (!daftar) return null;
	const label = teks(nama, BATAS_NAMA);
	if (!label) return null;
	const entri = {
		id: idBerikut(daftar),
		nama: label,
		data: salinanAman(data),
		status: STATUS_MENUNGGU,
		dibuat: Date.now(),
		dimulai: 0,
		selesai: 0,
	};
	daftar.push(entri);
	db.antreanV30 = daftar.slice(-BATAS_ENTRI);
	return salinanEntri(entri);
}

/** Lihat seluruh antrean sebagai array berbatas. */
export function antreanLihat(db) {
	return bacaDaftar(db).filter(objek).map(salinanEntri);
}

/** Tandai satu tugas selesai tanpa mengeksekusi kode apa pun. */
export function antreanJalan(db, id) {
	const daftar = tulisDaftar(db);
	if (!daftar) return null;
	const entri = cariEntri(daftar, id);
	if (!entri) return null;
	const waktu = Date.now();
	entri.status = STATUS_SELESAI;
	entri.dimulai = angka(entri.dimulai) || waktu;
	entri.selesai = waktu;
	return salinanEntri(entri);
}

/** Tandai satu tugas jeda. */
export function antreanJeda(db, id) {
	const daftar = tulisDaftar(db);
	if (!daftar) return null;
	const entri = cariEntri(daftar, id);
	if (!entri) return null;
	entri.status = STATUS_JEDA;
	return salinanEntri(entri);
}

/** Lanjutkan tugas yang jeda kembali ke status menunggu. */
export function antreanLanjut(db, id) {
	const daftar = tulisDaftar(db);
	if (!daftar) return null;
	const entri = cariEntri(daftar, id);
	if (!entri) return null;
	entri.status = STATUS_MENUNGGU;
	return salinanEntri(entri);
}

/** Hapus satu tugas. Satu-satunya fungsi yang mengembalikan boolean. */
export function antreanHapus(db, id) {
	if (!objek(db) || !Array.isArray(db.antreanV30)) return false;
	const n = idValid(id);
	if (!n) return false;
	const sebelum = db.antreanV30.length;
	db.antreanV30 = db.antreanV30
		.filter((entri) => !(objek(entri) && idValid(entri.id) === n))
		.slice(-BATAS_ENTRI);
	return db.antreanV30.length < sebelum;
}

/** Ringkasan jumlah tugas per status. */
export function antreanStatistik(db) {
	const daftar = bacaDaftar(db);
	const hasil = { total: daftar.length, menunggu: 0, jeda: 0, selesai: 0, lain: 0 };
	for (const entri of daftar) {
		if (!objek(entri)) {
			hasil.lain += 1;
			continue;
		}
		const status = teks(entri.status, BATAS_NAMA);
		if (status === STATUS_MENUNGGU) hasil.menunggu += 1;
		else if (status === STATUS_JEDA) hasil.jeda += 1;
		else if (status === STATUS_SELESAI) hasil.selesai += 1;
		else hasil.lain += 1;
	}
	return hasil;
}

/** Periksa satu tugas tanpa mengubah state. */
export function antreanUji(db, id) {
	const entri = cariEntri(bacaDaftar(db), id);
	return entri ? salinanEntri(entri) : null;
}
