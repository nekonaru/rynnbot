// Pengingat ulang tahun v56. Simpan tanggal per pengguna, cek daftar hari ini.

const HARI_MAKS = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

export function parseTanggal(teks) {
	const t = String(teks || "").trim();
	const cocokPanjang = t.match(/^(\d{4})-(\d{2})-(\d{2})$/);
	if (cocokPanjang) {
		const [, y, m, d] = cocokPanjang;
		const bulan = Number(m);
		const hari = Number(d);
		const tahun = Number(y);
		if (tahun < 1900 || tahun > 2100 || bulan < 1 || bulan > 12 || hari < 1 || hari > HARI_MAKS[bulan - 1]) return null;
		return { md: `${m}-${d}`, tahun };
	}
	const cocokDmy = t.match(/^(\d{2})-(\d{2})-(\d{4})$/);
	if (cocokDmy) {
		const [, d, m, y] = cocokDmy;
		const bulan = Number(m);
		const hari = Number(d);
		const tahun = Number(y);
		if (tahun < 1900 || tahun > 2100 || bulan < 1 || bulan > 12 || hari < 1 || hari > HARI_MAKS[bulan - 1]) return null;
		return { md: `${m}-${d}`, tahun };
	}
	const cocokSingkat = t.match(/^(\d{2})-(\d{2})$/);
	if (cocokSingkat) {
		const [, d, m] = cocokSingkat;
		const bulan = Number(m);
		const hari = Number(d);
		if (bulan < 1 || bulan > 12 || hari < 1 || hari > HARI_MAKS[bulan - 1]) return null;
		return { md: `${m}-${d}`, tahun: null };
	}
	return null;
}

function tampilUltah(t) {
	const ddMm = `${t.md.slice(3)}-${t.md.slice(0, 2)}`;
	return t.tahun ? `${ddMm}-${t.tahun}` : ddMm;
}

function entri(db, sender) {
	const u = db.users && db.users[sender];
	if (!u) return null;
	if (!u.ultahV56) u.ultahV56 = null;
	return u;
}

export function simpan(db, sender, teks) {
	const u = entri(db, sender);
	if (!u) return "Data pengguna tidak ditemukan.";
	const t = parseTanggal(teks);
	if (!t) return "Format tanggal: YYYY-MM-DD, DD-MM-YYYY, atau DD-MM.\nContoh: .ultah simpan 2000-05-17 atau .ultah simpan 17-05-2000";
	u.ultahV56 = t;
	return `Ulang tahun disimpan: ${tampilUltah(t)}. Ketik .ultah cek untuk melihat daftar hari ini.`;
}

export function hapus(db, sender) {
	const u = entri(db, sender);
	if (!u || !u.ultahV56) return "Kamu belum menyimpan tanggal ulang tahun.";
	u.ultahV56 = null;
	return "Tanggal ulang tahun dihapus.";
}

export function info(db, sender) {
	const u = entri(db, sender);
	if (!u || !u.ultahV56) return "Kamu belum menyimpan tanggal ulang tahun. Format: .ultah simpan 17-05";
	const t = u.ultahV56;
	return `Ulang tahunmu: ${tampilUltah(t)}`;
}

export function daftarHariIni(db, now = new Date()) {
	const md = `${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
	const hasil = [];
	for (const [jid, u] of Object.entries(db.users || {})) {
		if (u && u.ultahV56 && u.ultahV56.md === md) hasil.push({ jid, nama: u.name || u.pushName || jid.split("@")[0] });
	}
	return hasil;
}

export function jalankan(command, text, ctx) {
	const { db, sender } = ctx || {};
	const bagian = String(text || "").trim().split(/\s+/).filter(Boolean);
	const aksi = (String(command || "").toLowerCase().replace(/^ultah/, "") || bagian.shift() || "").toLowerCase();
	if (aksi === "simpan" || aksi === "set") return simpan(db, sender, bagian.join(" "));
	if (aksi === "hapus" || aksi === "del") return hapus(db, sender);
	if (aksi === "cek" || aksi === "list") {
		const hariIni = daftarHariIni(db);
		if (!hariIni.length) return "Tidak ada ulang tahun hari ini dari yang sudah disimpan.";
		return { text: `*Ulang Tahun Hari Ini*\n\n${hariIni.map((x) => `- ${x.nama} (@${String(x.jid).split("@")[0]})`).join("\n")}`, mentions: hariIni.map((x) => x.jid) };
	}
	if (aksi === "info") return info(db, sender);
	return info(db, sender) + "\n\nPerintah:\n- simpan <YYYY-MM-DD|DD-MM>\n- hapus\n- cek (daftar hari ini)";
}
