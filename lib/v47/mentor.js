// Mentor komunitas v47. Pendaftaran mentor, sesi, dan ulasan dengan batas.

const AKSI = ["daftar", "cari", "jadwal", "sesi", "selesai", "ulasan"];
const MAKS_MENTOR = 50;
const MAKS_SESI = 100;

function peta(db) {
	if (!db.mentorV47 || typeof db.mentorV47 !== "object") db.mentorV47 = {};
	db.mentorV47.mentor ||= {};
	db.mentorV47.sesi ||= [];
	if (Object.keys(db.mentorV47.mentor).length > MAKS_MENTOR) {
		for (const k of Object.keys(db.mentorV47.mentor).slice(0, Object.keys(db.mentorV47.mentor).length - MAKS_MENTOR)) delete db.mentorV47.mentor[k];
	}
	if (db.mentorV47.sesi.length > MAKS_SESI) db.mentorV47.sesi = db.mentorV47.sesi.slice(-MAKS_SESI);
	return db.mentorV47;
}

function nama(jid) {
	return String(jid || "").split("@")[0];
}

export function daftarMentor() {
	return AKSI;
}

export function jalankan(command, text, { db, sender } = {}) {
	const aksi = String(command || "").toLowerCase().replace(/^mentor/, "");
	if (!aksi) return `*Mentor*\n\nAksi: ${AKSI.join(", ")}\n\nContoh: .mentor daftar matematika\n.mentor cari matematika\n.mentor jadwal 1 besok sore`;
	if (!AKSI.includes(aksi)) return `Aksi mentor tidak dikenal. Pilihan: ${AKSI.join(", ")}`;
	const p = peta(db);
	const b = String(text || "").trim().split(/\s+/).filter(Boolean);
	if (aksi === "daftar") {
		const bidang = String(b[0] || "").toLowerCase();
		if (!bidang) return "Format: .mentor daftar <bidang>";
		p.mentor[sender] = { bidang: bidang.slice(0, 20), at: Date.now() };
		return `Kamu terdaftar sebagai mentor ${bidang}.`;
	}
	if (aksi === "cari") {
		const bidang = String(b[0] || "").toLowerCase();
		const hasil = Object.entries(p.mentor).filter(([, v]) => !bidang || v.bidang === bidang);
		if (!hasil.length) return `Belum ada mentor${bidang ? " untuk " + bidang : ""}.`;
		return `*Mentor${bidang ? " " + bidang : ""}*\n\n${hasil.slice(0, 10).map(([jid, v]) => `- ${nama(jid)} (${v.bidang})`).join("\n")}`;
	}
	if (aksi === "jadwal") {
		const mentor = String(b[0] || "").toLowerCase();
		const waktu = b.slice(1).join(" ").slice(0, 40);
		if (!mentor || !waktu) return "Format: .mentor jadwal <nomor mentor> <waktu>\nLihat nomor dengan .mentor cari";
		const daftar = Object.entries(p.mentor);
		const target = /^\d+$/.test(mentor) ? daftar[Number(mentor) - 1] : daftar.find(([jid]) => nama(jid) === mentor);
		if (!target) return "Mentor tidak ditemukan.";
		p.sesi.push({ id: p.sesi.length + 1, mentor: target[0], murid: sender, bidang: target[1].bidang, waktu, status: "dijadwalkan", ulasan: null, at: Date.now() });
		return `Sesi dijadwalkan dengan ${nama(target[0])} pada ${waktu}.`;
	}
	if (aksi === "sesi") {
		const milik = p.sesi.filter((x) => x.mentor === sender || x.murid === sender).slice(-10);
		if (!milik.length) return "Belum ada sesi.";
		return `*Sesi*\n\n${milik.map((x) => `- #${x.id} ${x.bidang} dengan ${nama(x.mentor === sender ? x.murid : x.mentor)} (${x.status}) ${x.waktu}`).join("\n")}`;
	}
	if (aksi === "selesai") {
		const id = Number(b[0]);
		const s = p.sesi.find((x) => x.id === id);
		if (!s || (s.mentor !== sender && s.murid !== sender)) return "Format: .mentor selesai <id sesi milikmu>";
		s.status = "selesai";
		return `Sesi #${id} ditandai selesai.`;
	}
	if (aksi === "ulasan") {
		const id = Number(b[0]);
		const nilai = Number(b[1]);
		const teks = b.slice(2).join(" ").slice(0, 100);
		const s = p.sesi.find((x) => x.id === id);
		if (!s || s.murid !== sender) return "Format: .mentor ulasan <id> <1-5> <teks>";
		if (!Number.isInteger(nilai) || nilai < 1 || nilai > 5) return "Nilai ulasan 1 sampai 5.";
		s.ulasan = { nilai, teks };
		return `Ulasan sesi #${id} tersimpan: ${nilai}/5.`;
	}
	return `Aksi mentor tidak dikenal. Pilihan: ${AKSI.join(", ")}`;
}
