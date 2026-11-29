// Pengingat v31. State u.pengingatV31 dibatasi 20 entri.
// Riwayat juga dibatasi 20 entri. Fungsi uji hanya menyimulasikan,
// tidak mengubah state dan tidak membuat timer nyata.

const BATAS = 20;
const PANJANG_ISI = 200;
const PANJANG_RIWAYAT = 240;

function baca(u, kunci) {
	if (!u || typeof u !== "object" || Array.isArray(u)) return null;
	return Array.isArray(u[kunci]) ? u[kunci] : null;
}

function ruang(u, kunci) {
	if (!u || typeof u !== "object" || Array.isArray(u)) return null;
	if (!Array.isArray(u[kunci])) u[kunci] = [];
	return u[kunci];
}

function salin(entri) {
	if (!entri || typeof entri !== "object" || Array.isArray(entri)) return null;
	const hasil = {};
	for (const [kunci, nilai] of Object.entries(entri)) {
		if (typeof nilai === "string") hasil[kunci] = nilai.slice(0, PANJANG_RIWAYAT);
		else if (typeof nilai === "number") hasil[kunci] = Number.isFinite(nilai) ? nilai : 0;
		else if (typeof nilai === "boolean" || nilai === null) hasil[kunci] = nilai;
	}
	return hasil;
}

function batasi(list) {
	return list.slice(-BATAS).map(salin).filter(Boolean);
}

function idBaru(list) {
	let terbesar = 0;
	for (const entri of list) {
		const cocok = /^P(\d+)$/.exec(String(entri?.id ?? ""));
		if (cocok) terbesar = Math.max(terbesar, Number(cocok[1]));
	}
	return `P${String(terbesar + 1).padStart(3, "0")}`;
}

function isiBersih(isi) {
	return String(isi ?? "").trim().slice(0, PANJANG_ISI);
}

function waktuSah(waktu) {
	if (typeof waktu === "string") {
		const hasil = Date.parse(waktu);
		return Number.isFinite(hasil) && hasil > 0 ? hasil : null;
	}
	const angka = Number(waktu);
	return Number.isFinite(angka) && angka > 0 ? Math.floor(angka) : null;
}

function cari(list, id) {
	const kunci = String(id ?? "").trim().toUpperCase();
	if (!kunci) return null;
	return list.find((entri) => String(entri?.id ?? "").toUpperCase() === kunci) || null;
}

function catat(u, aksi, entri) {
	const ruangRiwayat = ruang(u, "pengingatV31Riwayat");
	if (!ruangRiwayat || !entri) return;
	ruangRiwayat.push({
		aksi,
		id: entri.id,
		isi: entri.isi,
		waktu: entri.waktu,
		at: Date.now(),
	});
	if (ruangRiwayat.length > BATAS) ruangRiwayat.splice(0, ruangRiwayat.length - BATAS);
}

export function pengingatBuat(u, isi, waktu) {
	const list = ruang(u, "pengingatV31");
	if (!list) return null;
	const teks = isiBersih(isi);
	const at = waktuSah(waktu);
	if (!teks || at === null) return null;
	const sekarang = Date.now();
	const entri = {
		id: idBaru(list),
		isi: teks,
		waktu: at,
		aktif: true,
		dibuatAt: sekarang,
		diubahAt: sekarang,
	};
	list.push(entri);
	if (list.length > BATAS) list.splice(0, list.length - BATAS);
	catat(u, "buat", entri);
	return salin(entri);
}

export function pengingatLihat(u, id) {
	const list = baca(u, "pengingatV31");
	if (!list) return null;
	return salin(cari(list, id));
}

export function pengingatUbah(u, id, isi) {
	const list = ruang(u, "pengingatV31");
	if (!list) return null;
	const entri = cari(list, id);
	const teks = isiBersih(isi);
	if (!entri || !teks) return null;
	entri.isi = teks;
	entri.diubahAt = Date.now();
	catat(u, "ubah", entri);
	return salin(entri);
}

export function pengingatHapus(u, id) {
	const list = ruang(u, "pengingatV31");
	if (!list) return false;
	const entri = cari(list, id);
	if (!entri) return false;
	u.pengingatV31 = list.filter((item) => item !== entri).slice(-BATAS);
	catat(u, "hapus", entri);
	return true;
}

export function pengingatDaftar(u) {
	const list = baca(u, "pengingatV31");
	if (!list) return [];
	return batasi(list).sort((a, b) => a.waktu - b.waktu);
}

export function pengingatAktif(u, id, aktif) {
	const list = ruang(u, "pengingatV31");
	if (!list) return null;
	const entri = cari(list, id);
	if (!entri) return null;
	entri.aktif = Boolean(aktif);
	entri.diubahAt = Date.now();
	catat(u, entri.aktif ? "aktif" : "nonaktif", entri);
	return salin(entri);
}

export function pengingatRiwayat(u) {
	const list = baca(u, "pengingatV31Riwayat");
	if (!list) return [];
	return batasi(list).reverse();
}

export function pengingatUji(u, id) {
	const list = baca(u, "pengingatV31");
	const entri = list ? cari(list, id) : null;
	const sekarang = Date.now();
	const sisa = entri ? entri.waktu - sekarang : 0;
	return {
		status: "uji",
		id: entri ? entri.id : String(id ?? "").trim().toUpperCase(),
		ditemukan: Boolean(entri),
		entri: salin(entri),
		aktif: entri ? Boolean(entri.aktif) : false,
		terlewat: entri ? sisa <= 0 : false,
		sisaMenit: entri && sisa > 0 ? Math.floor(sisa / 60000) : 0,
		jumlah: list ? Math.min(list.length, BATAS) : 0,
		batas: BATAS,
		keterangan: "Simulasi tidak mengubah state dan tidak membuat timer.",
	};
}
