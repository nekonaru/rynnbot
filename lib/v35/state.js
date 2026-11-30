// Facade state terpadu v35. Semua ruang state memakai batas ukuran dan TTL yang sama.
// Fungsi murni: tidak menulis ke global dan tidak membuat timer saat import.

const BATAS = 20;
const TTL = 15 * 60 * 1000;

function ruang(db, kunci) {
	if (!db || typeof db !== "object") return null;
	if (!db[kunci] || typeof db[kunci] !== "object" || Array.isArray(db[kunci])) db[kunci] = {};
	return db[kunci];
}

export function stateBaca(db, kunci, id) {
	const peta = db?.[kunci];
	if (!peta || typeof peta !== "object") return null;
	if (id === undefined) return Object.keys(peta).length;
	const entri = peta[String(id)];
	if (!entri || typeof entri !== "object") return null;
	if (Number.isFinite(entri.at) && entri.at < Date.now() - TTL) return null;
	return entri;
}

export function stateTulis(db, kunci, id, nilai, opsi = {}) {
	const peta = ruang(db, kunci);
	if (!peta) return false;
	const batas = Number.isSafeInteger(opsi.batas) && opsi.batas > 0 ? opsi.batas : BATAS;
	const kunciId = String(id);
	const lama = Object.keys(peta);
	if (!peta[kunciId] && lama.length >= batas) {
		const usang = lama.find((k) => {
			const e = peta[k];
			return !e || !Number.isFinite(e.at) || e.at < Date.now() - TTL;
		});
		delete peta[usang || lama[0]];
	}
	peta[kunciId] = { ...nilai, at: Date.now() };
	return true;
}

export function stateHapus(db, kunci, id) {
	const peta = db?.[kunci];
	if (!peta || typeof peta !== "object") return false;
	return delete peta[String(id)];
}

export function stateKedaluwarsa(db, kunci) {
	const peta = db?.[kunci];
	if (!peta || typeof peta !== "object") return 0;
	const batas = Date.now() - TTL;
	let n = 0;
	for (const [id, entri] of Object.entries(peta)) {
		if (!entri || !Number.isFinite(entri.at) || entri.at < batas) {
			delete peta[id];
			n++;
		}
	}
	return n;
}

export function stateUkuran(db, kunci) {
	const peta = db?.[kunci];
	if (!peta || typeof peta !== "object") return { jumlah: 0, byte: 0, batas: BATAS, ttlMenit: Math.round(TTL / 60000) };
	return {
		jumlah: Object.keys(peta).length,
		byte: JSON.stringify(peta).length,
		batas: BATAS,
		ttlMenit: Math.round(TTL / 60000),
	};
}
