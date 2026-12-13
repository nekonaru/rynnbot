// Giveaway grup v56. Satu giveaway aktif per chat, peserta unik, undian oleh pembuat atau admin.

function state(db) {
	if (!db.giveawayV56) db.giveawayV56 = {};
	return db.giveawayV56;
}

function sisaMenit(g, now) {
	return Math.max(0, Math.ceil((g.selesai - now) / 60000));
}

export function buat(db, chat, sender, judul, menit = 60, now = Date.now()) {
	const s = state(db);
	if (s[chat] && now > s[chat].selesai) delete s[chat];
	if (s[chat]) return { galat: "Sudah ada giveaway aktif. Tutup atau undi dulu." };
	const m = Math.min(10080, Math.max(1, Math.floor(Number(menit) || 60)));
	s[chat] = { judul: String(judul || "Hadiah").slice(0, 120), pembuat: sender, peserta: [], mulai: now, selesai: now + m * 60000 };
	return { teks: `*Giveaway dibuka*\n\nHadiah: ${s[chat].judul}\nBerakhir dalam ${m} menit.\nKetik ikut di perintah ini untuk ikut: .giveaway ikut` };
}

export function ikut(db, chat, sender, now = Date.now()) {
	const g = state(db)[chat];
	if (!g) return "Belum ada giveaway aktif.";
	if (now > g.selesai) return "Giveaway ini sudah berakhir. Pembuat bisa mengundinya sekarang.";
	if (g.peserta.includes(sender)) return "Kamu sudah ikut. Semoga beruntung.";
	g.peserta.push(sender);
	return `Kamu ikut giveaway *${g.judul}*. Peserta sekarang ${g.peserta.length} orang.`;
}

export function info(db, chat, now = Date.now()) {
	const g = state(db)[chat];
	if (!g) return "Belum ada giveaway aktif.";
	const sisa = sisaMenit(g, now);
	const status = now > g.selesai ? "Berakhir (siap diundi)" : `${sisa} menit`;
	return `*Giveaway*\n\nHadiah: ${g.judul}\nPeserta: ${g.peserta.length} orang\nSisa waktu: ${status}\nPembuat: @${String(g.pembuat).split("@")[0]}`;
}

export function pilihPemenang(peserta, rng = Math.random) {
	if (!peserta || !peserta.length) return null;
	return peserta[Math.min(peserta.length - 1, Math.floor(rng() * peserta.length))];
}

export function undi(db, chat, sender, { isAdmin = false, isCreator = false } = {}, now = Date.now(), rng = Math.random) {
	const s = state(db);
	const g = s[chat];
	if (!g) return { teks: "Belum ada giveaway aktif.", pemenang: null };
	if (g.pembuat !== sender && !isAdmin && !isCreator) return { teks: "Hanya pembuat atau admin yang bisa mengundi.", pemenang: null };
	if (!g.peserta.length) return { teks: "Belum ada peserta, giveaway tidak diundi.", pemenang: null };
	const pemenang = pilihPemenang(g.peserta, rng);
	const judul = g.judul;
	const jumlah = g.peserta.length;
	delete s[chat];
	return { teks: `*Giveaway selesai*\n\nHadiah: ${judul}\nPemenang: @${String(pemenang).split("@")[0]}\nDari ${jumlah} peserta. Selamat!`, pemenang };
}

export function batal(db, chat, sender, { isAdmin = false, isCreator = false } = {}) {
	const s = state(db);
	const g = s[chat];
	if (!g) return "Belum ada giveaway aktif.";
	if (g.pembuat !== sender && !isAdmin && !isCreator) return "Hanya pembuat atau admin yang bisa membatalkan.";
	delete s[chat];
	return "Giveaway dibatalkan.";
}

export function jalankan(command, text, ctx) {
	const { db, chat, sender, isAdmin = false, isCreator = false } = ctx || {};
	const bagian = String(text || "").trim().split(/\s+/).filter(Boolean);
	const aksi = (String(command || "").toLowerCase().replace(/^giveaway/, "") || bagian.shift() || "").toLowerCase();
	if (aksi === "buat") {
		const menit = /^\d+$/.test(bagian[0] || "") ? Number(bagian.shift()) : 60;
		const judul = bagian.join(" ");
		if (!judul) return "Format: .giveaway buat <menit> <hadiah>\nContoh: .giveaway buat 60 Pulsa 50rb";
		const h = buat(db, chat, sender, judul, menit);
		return h.galat || h.teks;
	}
	if (aksi === "ikut") return ikut(db, chat, sender);
	if (aksi === "undi" || aksi === "draw") {
		const h = undi(db, chat, sender, { isAdmin, isCreator });
		return h.pemenang ? { text: h.teks, mentions: [h.pemenang] } : h.teks;
	}
	if (aksi === "batal" || aksi === "tutup") return batal(db, chat, sender, { isAdmin, isCreator });
	if (aksi === "info") {
		const g = db.giveawayV56 && db.giveawayV56[chat];
		const teks = info(db, chat);
		return g ? { text: teks, mentions: [g.pembuat] } : teks;
	}
	return "*Giveaway*\n\n- buat <menit> <hadiah>\n- ikut\n- info\n- undi (pembuat/admin)\n- batal (pembuat/admin)\n\nContoh: .giveaway buat 60 Pulsa 50rb";
}
