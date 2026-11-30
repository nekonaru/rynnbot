// Kartu hafalan dan belajar mikro v33. Modul murni tanpa efek samping saat import.
// Semua materi berasal dari dataset lokal yang sudah ada.
// State u.flashcardV33 dan u.mikroV33 masing-masing dibatasi dua puluh entri.
// Belajar mikro menghasilkan sertifikat teks, bukan poin atau hadiah.

import { ambilDataset } from "../data-v23/indeks.js";

const BATAS = 20;
const BATAS_TEKS = 160;
const BATAS_KELAS = 40;
const BATAS_KARTU = 10;
const BATAS_LANGKAH = 5;

const ALIAS_KELAS = {
	bahasa: "Sinonim",
	sinonim: "Sinonim",
	antonim: "Antonim",
	peribahasa: "Peribahasa",
	tokoh: "Tokoh",
	sejarah: "Sejarah",
	geografi: "Gunung",
	gunung: "Gunung",
	danau: "Danau",
	sungai: "Sungai",
	pulau: "Pulau",
	budaya: "Budaya",
	kuliner: "Kuliner",
};

const TOPIK = {
	bahasa: "Sinonim",
	sejarah: "Sejarah",
	geografi: "Gunung",
	budaya: "Budaya",
	peribahasa: "Peribahasa",
	kuliner: "Kuliner",
};

function objek(nilai) {
	return nilai !== null && typeof nilai === "object" && !Array.isArray(nilai);
}

function teks(nilai, batas = BATAS_TEKS) {
	return String(nilai ?? "")
		.replace(/[\u0000-\u001f\u007f]/g, " ")
		.trim()
		.slice(0, batas);
}

function angka(nilai, bawaan = 0, minimum = 0, maximum = 1000000) {
	if (nilai === null || nilai === undefined || typeof nilai === "boolean") return bawaan;
	const n = Number(nilai);
	if (!Number.isFinite(n)) return bawaan;
	return Math.min(maximum, Math.max(minimum, Math.round(n)));
}

function normal(nilai) {
	return String(nilai ?? "")
		.toLowerCase()
		.replace(/[^\p{L}\p{N}\s]/gu, "")
		.replace(/\s+/g, " ")
		.trim();
}

function daftarKartu(u, buat) {
	if (!objek(u)) return null;
	if (!Array.isArray(u.flashcardV33)) {
		if (!buat) return null;
		u.flashcardV33 = [];
	}
	const daftar = u.flashcardV33;
	if (daftar.length > BATAS) daftar.splice(0, daftar.length - BATAS);
	return daftar;
}

function daftarMikro(u, buat) {
	if (!objek(u)) return null;
	if (!Array.isArray(u.mikroV33)) {
		if (!buat) return null;
		u.mikroV33 = [];
	}
	const daftar = u.mikroV33;
	if (daftar.length > BATAS) daftar.splice(0, daftar.length - BATAS);
	return daftar;
}

function idBaru(daftar, prefiks) {
	let terbesar = 0;
	for (const entri of daftar) {
		const cocok = new RegExp(`^${prefiks}(\\d+)$`).exec(String(entri?.id ?? ""));
		if (cocok) terbesar = Math.max(terbesar, Number(cocok[1]));
	}
	return `${prefiks}${String(terbesar + 1).padStart(3, "0")}`;
}

function kartuDariEntri(entri, nama) {
	if (Array.isArray(entri)) {
		const a = teks(entri[0], 80);
		const b = teks(entri[1], BATAS_TEKS);
		if (!a || !b) return null;
		const kelas = String(nama || "").toLowerCase();
		let depan = `Sebutkan pasangan dari ${a}.`;
		if (kelas.includes("sinonim")) depan = `Sinonim kata ${a} adalah?`;
		else if (kelas.includes("antonim")) depan = `Antonim kata ${a} adalah?`;
		else if (kelas.includes("peribahasa")) depan = `Apa makna peribahasa ${a}?`;
		else if (kelas.includes("tokoh")) depan = `Apa peran ${a}?`;
		else if (kelas.includes("sejarah")) depan = `Apa peristiwa pada ${a}?`;
		return { depan, belakang: b, benar: 0, salah: 0 };
	}
	const nilai = teks(entri, BATAS_TEKS);
	if (!nilai) return null;
	return { depan: `Sebutkan salah satu contoh ${teks(nama, 40).toLowerCase()}.`, belakang: nilai, benar: 0, salah: 0 };
}

function materiDariEntri(entri) {
	if (Array.isArray(entri)) {
		const a = teks(entri[0], 80);
		const b = teks(entri[1], 120);
		if (!a || !b) return "";
		return `${a}: ${b}`.slice(0, BATAS_TEKS);
	}
	return teks(entri, BATAS_TEKS);
}

function dekAktif(daftar) {
	return daftar.slice().reverse().find((entri) => entri?.status === "berjalan") || null;
}

function mikroAktif(daftar) {
	return daftar.slice().reverse().find((entri) => entri?.status === "berjalan" || entri?.status === "siap") || null;
}

/** Buat dek kartu baru dari dataset lokal. */
export function kartuDeck(u, kelas) {
	const daftar = daftarKartu(u, true);
	if (!daftar) return { status: "gagal", pesan: "State pengguna tidak valid." };
	const kunci = teks(kelas, BATAS_KELAS).toLowerCase();
	const nama = Object.hasOwn(ALIAS_KELAS, kunci) ? ALIAS_KELAS[kunci] : kunci;
	const set = nama ? ambilDataset(nama) : null;
	if (!set || !Array.isArray(set.data) || set.data.length === 0) {
		return { status: "gagal", pesan: "Kelas kartu tidak ditemukan." };
	}
	const kartu = set.data
		.slice(0, BATAS_KARTU)
		.map((entri) => kartuDariEntri(entri, set.nama))
		.filter(Boolean)
		.slice(0, BATAS_KARTU);
	if (kartu.length === 0) return { status: "gagal", pesan: "Dataset kelas ini kosong." };
	const entri = {
		id: idBaru(daftar, "K"),
		jenis: "kartu",
		kelas: teks(set.nama, BATAS_KELAS),
		status: "berjalan",
		kartu,
		indek: 0,
		benar: 0,
		salah: 0,
		dibuatAt: Date.now(),
	};
	daftar.push(entri);
	if (daftar.length > BATAS) daftar.splice(0, daftar.length - BATAS);
	return {
		status: "dek",
		id: entri.id,
		kelas: entri.kelas,
		jumlah: kartu.length,
		depan: kartu[0].depan,
		pesan: "Jawab kartu ini tanpa melihat sisi belakang.",
	};
}

/** Tampilkan kartu berikutnya dari dek aktif. */
export function kartuBelajar(u) {
	const daftar = daftarKartu(u, false);
	if (!daftar) return { status: "gagal", pesan: "Belum ada kartu untuk pengguna ini." };
	const entri = dekAktif(daftar);
	if (!entri || !Array.isArray(entri.kartu) || entri.kartu.length === 0) {
		return { status: "gagal", pesan: "Tidak ada dek kartu yang aktif." };
	}
	const posisi = angka(entri.indek);
	entri.indek = posisi;
	if (posisi >= entri.kartu.length) {
		entri.status = "selesai";
		return {
			status: "selesai",
			id: entri.id,
			kelas: entri.kelas,
			jumlah: entri.kartu.length,
			benar: angka(entri.benar),
			salah: angka(entri.salah),
			pesan: "Dek kartu selesai.",
		};
	}
	return {
		status: "kartu",
		id: entri.id,
		kelas: entri.kelas,
		nomor: posisi + 1,
		total: entri.kartu.length,
		depan: entri.kartu[posisi].depan,
		pesan: "Berikan jawaban sebelum melihat sisi belakang.",
	};
}

/** Jawab kartu aktif dan lihat sisi belakangnya. */
export function kartuJawab(u, jawaban) {
	const daftar = daftarKartu(u, false);
	if (!daftar) return { status: "gagal", pesan: "Belum ada kartu untuk pengguna ini." };
	const entri = dekAktif(daftar);
	if (!entri || !Array.isArray(entri.kartu) || entri.kartu.length === 0) {
		return { status: "gagal", pesan: "Tidak ada dek kartu yang aktif." };
	}
	const jawabanBersih = normal(jawaban);
	if (!jawabanBersih) return { status: "gagal", id: entri.id, pesan: "Jawaban tidak boleh kosong." };
	const posisi = angka(entri.indek);
	if (posisi >= entri.kartu.length) {
		entri.status = "selesai";
		return { status: "gagal", id: entri.id, pesan: "Dek kartu sudah selesai." };
	}
	const kartu = entri.kartu[posisi];
	const calon = entri.kartu
		.filter((x) => normal(x.depan) === normal(kartu.depan))
		.map((x) => normal(x.belakang));
	const benar = calon.includes(jawabanBersih);
	entri.indek = posisi + 1;
	if (benar) entri.benar = angka(entri.benar) + 1;
	else entri.salah = angka(entri.salah) + 1;
	const selesai = entri.indek >= entri.kartu.length;
	if (selesai) entri.status = "selesai";
	return {
		status: benar ? "benar" : "salah",
		id: entri.id,
		kelas: entri.kelas,
		nomor: posisi + 1,
		total: entri.kartu.length,
		jawaban: kartu.belakang,
		benar: angka(entri.benar),
		salah: angka(entri.salah),
		sisa: entri.kartu.length - entri.indek,
		selesai,
		pesan: benar ? "Jawaban benar." : "Jawaban belum tepat.",
	};
}

/** Buat dek ulang dari kartu yang pernah salah. */
export function kartuUlang(u) {
	const daftar = daftarKartu(u, false);
	if (!daftar) return { status: "gagal", pesan: "Belum ada kartu untuk pengguna ini." };
	const salah = [];
	for (const entri of daftar) {
		if (!Array.isArray(entri?.kartu)) continue;
		for (const kartu of entri.kartu) {
			if (angka(kartu?.salah) > 0) {
				salah.push({ depan: teks(kartu.depan, BATAS_TEKS), belakang: teks(kartu.belakang, BATAS_TEKS), benar: 0, salah: 0 });
			}
			if (salah.length >= BATAS_KARTU) break;
		}
		if (salah.length >= BATAS_KARTU) break;
	}
	if (salah.length === 0) return { status: "kosong", jumlah: 0, pesan: "Tidak ada kartu yang perlu diulang." };
	const entri = {
		id: idBaru(daftar, "K"),
		jenis: "kartu",
		kelas: "Ulang",
		status: "berjalan",
		kartu: salah,
		indek: 0,
		benar: 0,
		salah: 0,
		dibuatAt: Date.now(),
	};
	daftar.push(entri);
	if (daftar.length > BATAS) daftar.splice(0, daftar.length - BATAS);
	return {
		status: "ulang",
		id: entri.id,
		kelas: entri.kelas,
		jumlah: salah.length,
		depan: salah[0].depan,
		pesan: "Dek ulang siap digunakan.",
	};
}

/** Statistik seluruh kartu milik satu pengguna. */
export function kartuStatistik(u) {
	const daftar = daftarKartu(u, false);
	if (!daftar) return { status: "statistik", dek: 0, kartu: 0, benar: 0, salah: 0, akurasi: 0 };
	let kartu = 0;
	let benar = 0;
	let salah = 0;
	for (const entri of daftar) {
		if (!Array.isArray(entri?.kartu)) continue;
		kartu += entri.kartu.length;
		benar += angka(entri.benar);
		salah += angka(entri.salah);
	}
	const total = benar + salah;
	return {
		status: "statistik",
		dek: daftar.length,
		kartu,
		benar,
		salah,
		akurasi: total ? Math.round((benar / total) * 100) : 0,
	};
}

/** Mulai belajar mikro untuk satu topik. */
export function mikroMulai(u, topik) {
	const daftar = daftarMikro(u, true);
	if (!daftar) return { status: "gagal", pesan: "State pengguna tidak valid." };
	const kunci = teks(topik, BATAS_KELAS).toLowerCase();
	if (!Object.hasOwn(TOPIK, kunci)) {
		return { status: "gagal", pesan: "Topik tidak dikenal. Pilih bahasa, sejarah, geografi, budaya, peribahasa, atau kuliner." };
	}
	const set = ambilDataset(TOPIK[kunci]);
	if (!set || !Array.isArray(set.data)) return { status: "gagal", pesan: "Dataset topik tidak tersedia." };
	const langkah = set.data
		.slice(0, BATAS_LANGKAH)
		.map(materiDariEntri)
		.filter(Boolean)
		.slice(0, BATAS_LANGKAH);
	if (langkah.length === 0) return { status: "gagal", pesan: "Materi topik kosong." };
	const entri = {
		id: idBaru(daftar, "M"),
		jenis: "mikro",
		topik: kunci,
		nama: teks(set.nama, BATAS_KELAS),
		status: "berjalan",
		langkah,
		indek: 0,
		sertifikat: "",
		dibuatAt: Date.now(),
	};
	daftar.push(entri);
	if (daftar.length > BATAS) daftar.splice(0, daftar.length - BATAS);
	return {
		status: "dimulai",
		id: entri.id,
		topik: kunci,
		nomor: 1,
		total: langkah.length,
		materi: langkah[0],
		pesan: "Baca materi lalu lanjut ke langkah berikutnya.",
	};
}

/** Lanjut ke materi belajar mikro berikutnya. */
export function mikroLanjut(u) {
	const daftar = daftarMikro(u, false);
	if (!daftar) return { status: "gagal", pesan: "Belum ada belajar mikro untuk pengguna ini." };
	const entri = daftar.slice().reverse().find((x) => x?.status === "berjalan");
	if (!entri || !Array.isArray(entri.langkah) || entri.langkah.length === 0) {
		return { status: "gagal", pesan: "Tidak ada belajar mikro yang aktif." };
	}
	entri.indek = angka(entri.indek) + 1;
	if (entri.indek >= entri.langkah.length) {
		entri.status = "siap";
		return {
			status: "siap",
			id: entri.id,
			topik: entri.topik,
			total: entri.langkah.length,
			pesan: "Materi habis. Ambil sertifikat dengan mikroSelesai.",
		};
	}
	return {
		status: "materi",
		id: entri.id,
		topik: entri.topik,
		nomor: entri.indek + 1,
		total: entri.langkah.length,
		materi: entri.langkah[entri.indek],
		pesan: "Lanjut baca materi berikutnya.",
	};
}

/** Selesaikan belajar mikro dan hasilkan sertifikat teks tanpa poin. */
export function mikroSelesai(u, db) {
	const daftar = daftarMikro(u, false);
	if (!daftar) return { status: "gagal", pesan: "Belum ada belajar mikro untuk pengguna ini." };
	const aktif = mikroAktif(daftar);
	if (aktif && (aktif.status !== "siap" || (Array.isArray(aktif.langkah) && Number(aktif.indek || 0) < aktif.langkah.length))) {
		return { status: "gagal", pesan: "Selesaikan semua langkah sebelum mengambil sertifikat." };
	}
	if (!aktif) {
		const terakhir = daftar.slice().reverse().find((x) => x?.status === "selesai" && x.sertifikat);
		if (terakhir) {
			return {
				status: "sertifikat",
				id: terakhir.id,
				topik: terakhir.topik,
				teks: terakhir.sertifikat,
				poin: 0,
				pesan: "Sertifikat sudah diterbitkan sebelumnya.",
			};
		}
		return { status: "gagal", pesan: "Tidak ada belajar mikro yang siap diselesaikan." };
	}
	if (!Array.isArray(aktif.langkah) || aktif.langkah.length === 0) {
		return { status: "gagal", pesan: "Materi belajar mikro tidak tersedia." };
	}
	aktif.status = "selesai";
	const sekarang = new Date();
	const tanggal = `${sekarang.getFullYear()}-${String(sekarang.getMonth() + 1).padStart(2, "0")}-${String(sekarang.getDate()).padStart(2, "0")}`;
	const penerbit = objek(db) && typeof db.namaBot === "string" ? teks(db.namaBot, 40) || "Rynn" : "Rynn";
	const isi = `*Sertifikat Belajar Mikro*\n\nDengan ini dinyatakan bahwa peserta telah menyelesaikan materi *${teks(aktif.topik, 40)}* sebanyak ${aktif.langkah.length} langkah.\n\nDiterbitkan oleh ${penerbit} pada ${tanggal}.\n\nSertifikat ini tidak memberikan poin atau hadiah.`;
	aktif.sertifikat = teks(isi, 600);
	return {
		status: "sertifikat",
		id: aktif.id,
		topik: aktif.topik,
		teks: aktif.sertifikat,
		poin: 0,
		pesan: "Sertifikat teks berhasil diterbitkan.",
	};
}
