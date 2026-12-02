// State v30. Semua ruang state dibatasi 20 entri dan dibaca tanpa efek samping.
// stateBersih hanya menyentuh db.stateV30 dan hanya menghapus entri kedaluwarsa
// yang sudah dicatat. Fungsi uji tidak pernah menulis state.

const BATAS = 20;
const USIA = 15 * 60 * 1000;
const KUNCI = ["stateV30", "stateV30Riwayat", "stateV30Papan", "stateV30Audit"];

function baca(db, kunci) {
	if (!db || typeof db !== "object" || !Array.isArray(db[kunci])) return [];
	return db[kunci];
}

function salin(entri) {
	if (!entri || typeof entri !== "object" || Array.isArray(entri)) return null;
	const hasil = {};
	for (const [kunci, nilai] of Object.entries(entri)) {
		if (typeof nilai === "string") hasil[kunci] = nilai.slice(0, 160);
		else if (typeof nilai === "number") hasil[kunci] = Number.isFinite(nilai) ? nilai : 0;
		else if (typeof nilai === "boolean" || nilai === null) hasil[kunci] = nilai;
	}
	return hasil;
}

function daftar(db, kunci) {
	return baca(db, kunci).slice(-BATAS).map(salin).filter(Boolean);
}

function tercatat(entri) {
	return Boolean(entri && typeof entri === "object"
		&& (entri.dicatat === true || entri.tercatat === true || typeof entri.dicatatAt === "number"));
}

function kedaluwarsa(entri, sekarang) {
	const at = Number(entri?.at);
	return Number.isFinite(at) && at < sekarang - USIA;
}

export function stateDaftar(db) {
	const terkumpul = daftar(db, "stateV30");
	if (terkumpul.length || !db || typeof db !== "object") return terkumpul;
	return Object.entries(db)
		.filter(([, nilai]) => nilai && typeof nilai === "object")
		.slice(0, BATAS)
		.map(([kunci, nilai]) => ({ kunci, jumlah: Array.isArray(nilai) ? nilai.length : Object.keys(nilai).length }));
}

export function stateUkuran(db) {
	let jumlah = 0;
	let byte = 0;
	for (const kunci of KUNCI) {
		const ruang = baca(db, kunci);
		jumlah += ruang.length;
		try {
			byte += JSON.stringify(ruang).length;
		} catch {
			byte += 0;
		}
	}
	return { jumlah, byte, batas: BATAS };
}

export function stateBersih(db) {
	if (!db || typeof db !== "object") return { dihapus: 0, tersisa: 0 };
	const sekarang = Date.now();
	let dihapus = 0;
	for (const kunci of KUNCI) {
		if (!Array.isArray(db[kunci])) continue;
		const sisa = db[kunci].filter((entri) => !(tercatat(entri) && kedaluwarsa(entri, sekarang))).slice(-BATAS);
		dihapus += db[kunci].length - sisa.length;
		db[kunci] = sisa;
	}
	return { dihapus, tersisa: Math.min(baca(db, "stateV30").length, BATAS) };
}

export function stateUji(db) {
	const ruang = baca(db, "stateV30");
	const sekarang = Date.now();
	const akanDihapus = ruang.filter((entri) => tercatat(entri) && kedaluwarsa(entri, sekarang)).length;
	return {
		jumlah: Math.min(ruang.length, BATAS),
		akanDihapus,
		batas: BATAS,
		status: "uji",
		keterangan: "Simulasi tidak mengubah state.",
	};
}

export function stateBatas() {
	return {
		entri: BATAS,
		usiaMenit: USIA / 60000,
		kunci: [...KUNCI],
	};
}

export function stateRiwayat(db) {
	return daftar(db, "stateV30Riwayat");
}

export function statePapan(db) {
	return daftar(db, "stateV30Papan");
}

export function stateAudit(db) {
	const tercatat = daftar(db, "stateV30Audit");
	if (tercatat.length || !db || typeof db !== "object") return tercatat;
	return stateDaftar(db).slice(0, BATAS).map((entri) => ({ aksi: "baca", kunci: entri.kunci || "-", jumlah: entri.jumlah || 0 }));
}
