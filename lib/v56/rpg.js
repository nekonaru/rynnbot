// RPG-lite v56. Dungeon harian, boss, arena PvE, dan latih di atas state per pengguna.
// Semua pertarungan deterministik dari seed, menumpang level dan emas pengguna.

function hash(teks) {
	let h = 2166136261;
	for (let i = 0; i < teks.length; i++) {
		h ^= teks.charCodeAt(i);
		h = Math.imul(h, 16777619);
	}
	return h >>> 0;
}

function rngDari(seed) {
	let a = seed >>> 0;
	return () => {
		a = (Math.imul(a, 1664525) + 1013904223) >>> 0;
		return a / 4294967296;
	};
}

export function entri(db, sender, now = Date.now()) {
	if (!db.rpgV56) db.rpgV56 = {};
	if (!db.rpgV56[sender]) {
		db.rpgV56[sender] = { level: 1, exp: 0, emas: 100, nyawa: 100, nyawaMax: 100, serangan: 10, terakhirLatih: 0, bossTerakhir: 0, dungeonTerakhir: 0, arenaTerakhir: 0, menang: 0, kalah: 0 };
	}
	return db.rpgV56[sender];
}

function tambahExp(e, jumlah) {
	e.exp += jumlah;
	let naik = false;
	while (e.exp >= e.level * 100) {
		e.exp -= e.level * 100;
		e.level++;
		e.serangan += 2;
		e.nyawaMax += 10;
		e.nyawa = e.nyawaMax;
		naik = true;
	}
	return naik;
}

const MONSTER = ["Goblin", "Skeleton", "Slime Raksasa", "Troll Kecil", "Penyihir Hutan", "Golem Batu"];

function bertarung(e, lawan, rng) {
	let hpLawan = lawan.hp;
	let hpKita = e.nyawa;
	const log = [];
	for (let babak = 1; babak <= 20; babak++) {
		const kita = Math.max(1, e.serangan + Math.floor(rng() * 6));
		hpLawan -= kita;
		log.push(`Babak ${babak}: kamu menyerang ${kita} HP. Sisa lawan ${Math.max(0, hpLawan)} HP.`);
		if (hpLawan <= 0) return { menang: true, log, sisaKita: hpKita };
		const dia = Math.max(1, lawan.serangan + Math.floor(rng() * 5));
		hpKita -= dia;
		log.push(`   Lawan membalas ${dia} HP. Nyawamu ${Math.max(0, hpKita)} HP.`);
		if (hpKita <= 0) return { menang: false, log, sisaKita: 0 };
	}
	return { menang: hpLawan <= 0, log, sisaKita: Math.max(0, hpKita) };
}

export function dungeon(db, sender, now = Date.now()) {
	const e = entri(db, sender, now);
	if (now - (e.dungeonTerakhir || 0) < 30000) return "Dungeon baru saja kamu masuki. Tunggu sebentar sebelum masuk lagi.";
	if (e.nyawa <= 0) return "Nyawa habis. Sembuhkan dulu: .rpg sembuh";
	e.dungeonTerakhir = now;
	const rng = rngDari(hash(sender + now + e.level));
	const monster = MONSTER[Math.floor(rng() * MONSTER.length)];
	const lawan = { hp: 30 + e.level * 12, serangan: 4 + e.level * 2 };
	const hasil = bertarung(e, lawan, rng);
	e.nyawa = hasil.sisaKita;
	if (hasil.menang) {
		e.menang++;
		const expGain = 40 + e.level * 10;
		const emasGain = 25 + Math.floor(rng() * 40);
		e.emas += emasGain;
		const naik = tambahExp(e, expGain);
		return `*Dungeon: ${monster}*\n\n${hasil.log.join("\n")}\n\nMenang! Dapat ${expGain} EXP dan ${emasGain} emas.${naik ? `\nNaik level ke ${e.level}!` : ""}`;
	}
	e.kalah++;
	return `*Dungeon: ${monster}*\n\n${hasil.log.join("\n")}\n\nKalah. Nyawa habis, sembuhkan dulu: .rpg sembuh`;
}

export function boss(db, sender, now = Date.now()) {
	const e = entri(db, sender, now);
	if (now - (e.bossTerakhir || 0) < 24 * 3600000) return "Boss sudah kamu lawan hari ini. Coba lagi besok.";
	if (e.nyawa <= 0) return "Nyawa habis. Sembuhkan dulu: .rpg sembuh";
	e.bossTerakhir = now;
	const rng = rngDari(hash(sender + "boss" + new Date(now).toISOString().slice(0, 10)));
	const lawan = { hp: 150 + e.level * 60, serangan: 10 + e.level * 3 };
	const hasil = bertarung(e, lawan, rng);
	e.nyawa = hasil.sisaKita;
	if (hasil.menang) {
		e.menang++;
		const expGain = 120 + e.level * 30;
		const emasGain = 150 + Math.floor(rng() * 150);
		e.emas += emasGain;
		const naik = tambahExp(e, expGain);
		return `*Boss: Naga Purba*\n\n${hasil.log.join("\n")}\n\nBoss tumbang! Dapat ${expGain} EXP dan ${emasGain} emas.${naik ? `\nNaik level ke ${e.level}!` : ""}`;
	}
	e.kalah++;
	return `*Boss: Naga Purba*\n\n${hasil.log.join("\n")}\n\nBoss terlalu kuat. Latih dulu lalu kembali besok.`;
}

export function arena(db, sender, now = Date.now()) {
	const e = entri(db, sender, now);
	if (now - (e.arenaTerakhir || 0) < 60000) return "Arena baru saja kamu lakoni. Tunggu sebentar sebelum bertarung lagi.";
	if (e.nyawa <= 0) return "Nyawa habis. Sembuhkan dulu: .rpg sembuh";
	e.arenaTerakhir = now;
	const rng = rngDari(hash(sender + "arena" + now));
	const lawan = { hp: 40 + e.level * 15, serangan: 6 + e.level * 2 };
	const hasil = bertarung(e, lawan, rng);
	e.nyawa = hasil.sisaKita;
	if (hasil.menang) {
		e.menang++;
		const emasGain = 30 + Math.floor(rng() * 50);
		e.emas += emasGain;
		const naik = tambahExp(e, 30 + e.level * 5);
		return `*Arena: Penantang Lubang*\n\n${hasil.log.join("\n")}\n\nMenang! Dapat ${emasGain} emas.${naik ? `\nNaik level ke ${e.level}!` : ""}`;
	}
	e.kalah++;
	return `*Arena: Penantang Lubang*\n\n${hasil.log.join("\n")}\n\nKalah di arena.`;
}

export function latih(db, sender, now = Date.now()) {
	const e = entri(db, sender, now);
	if (e.nyawa <= 5) return "Nyawa terlalu rendah untuk latihan. Sembuhkan dulu: .rpg sembuh";
	if (now - (e.terakhirLatih || 0) < 3600000) return "Latihan baru saja selesai. Istirahat dulu 1 jam.";
	e.terakhirLatih = now;
	e.nyawa = Math.max(1, e.nyawa - 5);
	const naik = tambahExp(e, 25);
	return `Latihan selesai. Dapat 25 EXP.${naik ? `\nNaik level ke ${e.level}! Serangan naik.` : ""}`;
}

export function sembuh(db, sender) {
	const e = entri(db, sender);
	if (e.nyawa >= e.nyawaMax) return "Nyawa sudah penuh.";
	if (e.emas < 50) {
		// Jalan keluar dari jalan buntu: emas habis dan nyawa nol tidak boleh mengunci pemain selamanya.
		const setengah = Math.ceil(e.nyawaMax / 2);
		if (e.nyawa > setengah) return "Emas tidak cukup untuk sembuh penuh (butuh 50). Nyawamu masih di atas setengah, cari emas dulu lewat dungeon.";
		e.nyawa = setengah;
		return "Emas tidak cukup untuk sembuh penuh (butuh 50). Sembuh darurat ke setengah nyawa gratis.";
	}
	e.emas -= 50;
	e.nyawa = e.nyawaMax;
	return "Nyawa pulih penuh. Biaya 50 emas.";
}

function sisaJeda(terakhir, jedaMs, now) {
	const sisa = Math.ceil(((terakhir || 0) + jedaMs - now) / 1000);
	return sisa > 0 ? `tunggu ${sisa} dtk` : "siap";
}

export function status(db, sender, now = Date.now()) {
	const e = entri(db, sender, now);
	return `*RPG*\n\nLevel: ${e.level}\nEXP: ${e.exp}/${e.level * 100}\nEmas: ${e.emas}\nNyawa: ${e.nyawa}/${e.nyawaMax}\nSerangan: ${e.serangan}\nMenang: ${e.menang} | Kalah: ${e.kalah}\n\nJeda:\n- Dungeon: ${sisaJeda(e.dungeonTerakhir, 30000, now)}\n- Arena: ${sisaJeda(e.arenaTerakhir, 60000, now)}\n- Latih: ${sisaJeda(e.terakhirLatih, 3600000, now)}\n- Boss: ${sisaJeda(e.bossTerakhir, 86400000, now)}\n\nAksi: dungeon, boss, arena, latih, sembuh`;
}

export function jalankan(command, text, ctx) {
	const { db, sender } = ctx || {};
	const bagian = String(text || "").trim().split(/\s+/).filter(Boolean);
	const aksi = (String(command || "").toLowerCase().replace(/^rpg/, "") || bagian.shift() || "").toLowerCase();
	if (aksi === "dungeon" || aksi === "petualangan") return dungeon(db, sender);
	if (aksi === "boss") return boss(db, sender);
	if (aksi === "arena") return arena(db, sender);
	if (aksi === "latih") return latih(db, sender);
	if (aksi === "sembuh" || aksi === "heal") return sembuh(db, sender);
	return status(db, sender);
}
