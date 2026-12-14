// Anonymous chat v56. Pencocokan dua pengguna tanpa menampilkan identitas.
// State disimpan di db.anonV56 dan dibersihkan berdasarkan waktu.

const MAKS_ANTRI_MS = 10 * 60 * 1000;
const MAKS_SESI_MS = 30 * 60 * 1000;

function state(db) {
	if (!db.anonV56) db.anonV56 = { antrian: [], sesi: {} };
	return db.anonV56;
}

export function bersihkan(db, now = Date.now()) {
	const s = state(db);
	s.antrian = s.antrian.filter((x) => now - x.jam < MAKS_ANTRI_MS);
	for (const [pengirim, sesi] of Object.entries(s.sesi)) {
		if (now - sesi.jam > MAKS_SESI_MS) {
			delete s.sesi[sesi.partner];
			delete s.sesi[pengirim];
		}
	}
}

export function mulai(db, sender, chat, now = Date.now()) {
	const s = state(db);
	bersihkan(db, now);
	const aktif = s.sesi[sender];
	if (aktif) return { status: "aktif", partner: aktif.partner, chat: aktif.chat };
	const idx = s.antrian.findIndex((x) => x.sender !== sender);
	if (idx >= 0) {
		const lawan = s.antrian.splice(idx, 1)[0];
		s.sesi[sender] = { partner: lawan.sender, chat: lawan.chat, jam: now };
		s.sesi[lawan.sender] = { partner: sender, chat, jam: now };
		return { status: "pasangan", partner: lawan.sender, chat: lawan.chat };
	}
	if (!s.antrian.some((x) => x.sender === sender)) s.antrian.push({ sender, chat, jam: now });
	return { status: "menunggu" };
}

export function rekan(db, sender, now = Date.now()) {
	const s = state(db);
	bersihkan(db, now);
	return s.sesi[sender] || null;
}

export function berhenti(db, sender, now = Date.now()) {
	const s = state(db);
	bersihkan(db, now);
	const aktif = s.sesi[sender];
	s.antrian = s.antrian.filter((x) => x.sender !== sender);
	if (!aktif) return null;
	delete s.sesi[aktif.partner];
	delete s.sesi[sender];
	return aktif;
}

export function berikutnya(db, sender, chat, now = Date.now()) {
	berhenti(db, sender, now);
	return mulai(db, sender, chat, now);
}

export function posisiAntre(db, sender, now = Date.now()) {
	const s = state(db);
	bersihkan(db, now);
	const idx = s.antrian.findIndex((x) => x.sender === sender);
	return idx >= 0 ? idx + 1 : 0;
}

export function statusAntre(db, sender, now = Date.now()) {
	const s = state(db);
	bersihkan(db, now);
	if (s.sesi[sender]) return "aktif";
	if (s.antrian.some((x) => x.sender === sender)) return "menunggu";
	return "kosong";
}
