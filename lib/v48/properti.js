// Properti v48. Simulasi aset per pengguna dengan sewa berbasis jam.

const AKSI = ["beli", "sewa", "jual", "nilai", "laporan", "upgrade"];
const MAKS = 5;
const KATALOG = {
	kios: { harga: 5000, sewaJam: 50 },
	rumah: { harga: 20000, sewaJam: 200 },
	apartemen: { harga: 50000, sewaJam: 500 },
	gudang: { harga: 10000, sewaJam: 100 },
	toko: { harga: 30000, sewaJam: 300 },
};

function angka(n) {
	return Math.round(Number(n) || 0).toLocaleString("id-ID");
}

function ruang(u) {
	if (!u) return null;
	u.propertiV48 ||= {};
	const kunci = Object.keys(u.propertiV48);
	if (kunci.length > MAKS) for (const k of kunci.slice(0, kunci.length - MAKS)) delete u.propertiV48[k];
	return u.propertiV48;
}

function nilaiSatu(nama, v) {
	return Math.round((KATALOG[nama]?.harga || 0) * (0.7 + 0.3 * (v?.level || 1)));
}

export function nilaiAset(p) {
	let total = 0;
	for (const [nama, v] of Object.entries(p)) total += nilaiSatu(nama, v);
	return total;
}

export function daftarProperti() {
	return AKSI;
}

export function jalankan(command, text, { db, sender } = {}) {
	const aksi = String(command || "").toLowerCase().replace(/^properti/, "");
	if (!aksi) return `*Properti*\n\nAksi: ${AKSI.join(", ")}\nAset: ${Object.keys(KATALOG).join(", ")}\n\nContoh: .properti beli kios\n.properti sewa`;
	if (!AKSI.includes(aksi)) return `Aksi properti tidak dikenal. Pilihan: ${AKSI.join(", ")}`;
	const u = db?.users?.[sender];
	const p = ruang(u);
	if (!p) return "Data pengguna belum ada.";
	const nama = String(text || "").trim().split(/\s+/)[0]?.toLowerCase();
	if (aksi === "sewa") {
		let total = 0;
		const sekarang = Date.now();
		for (const [n, v] of Object.entries(p)) {
			const jam = Math.min(24, Math.floor((sekarang - (v.terakhir || sekarang)) / 3600000));
			if (jam <= 0) continue;
			const dapat = Math.floor((KATALOG[n]?.sewaJam || 0) * (v.level || 1) * jam);
			total += dapat;
			v.terakhir = sekarang;
		}
		if (!total) return "Belum ada sewa yang jatuh tempo. Sewa dihitung per jam, maksimal 24 jam.";
		u.money = (u.money || 0) + total;
		return `Sewa dikumpulkan: ${angka(total)}\nUang: ${angka(u.money)}`;
	}
	if (aksi === "beli") {
		if (!KATALOG[nama]) return `Pilih aset: ${Object.keys(KATALOG).join(", ")}`;
		if (p[nama]) return `${nama} sudah dimiliki.`;
		if (Object.keys(p).length >= MAKS) return `Maksimal ${MAKS} properti.`;
		if ((u.money || 0) < KATALOG[nama].harga) return `Uang tidak cukup. Harga ${angka(KATALOG[nama].harga)}, ada ${angka(u.money)}.`;
		u.money -= KATALOG[nama].harga;
		p[nama] = { level: 1, terakhir: Date.now() };
		return `${nama} dibeli. Uang: ${angka(u.money)}`;
	}
	if (aksi === "jual") {
		if (!p[nama]) return `${nama || "-"} tidak dimiliki.`;
		const kembali = nilaiSatu(nama, p[nama]);
		u.money = (u.money || 0) + kembali;
		delete p[nama];
		return `${nama} dijual seharga ${angka(kembali)}. Uang: ${angka(u.money)}`;
	}
	if (aksi === "upgrade") {
		if (!p[nama]) return `${nama || "-"} tidak dimiliki.`;
		const biaya = Math.round(KATALOG[nama].harga * 0.5 * (p[nama].level || 1));
		if ((u.money || 0) < biaya) return `Butuh ${angka(biaya)} untuk upgrade.`;
		u.money -= biaya;
		p[nama].level = (p[nama].level || 1) + 1;
		return `${nama} naik ke level ${p[nama].level}.`;
	}
	if (aksi === "nilai") return `Nilai aset properti: ${angka(nilaiAset(p))}\nJumlah aset: ${Object.keys(p).length}`;
	if (aksi === "laporan") {
		const isi = Object.entries(p);
		if (!isi.length) return "Belum punya properti. Beli dengan .properti beli kios";
		return `*Laporan Properti*\n\n${isi.map(([n, v]) => `- ${n} level ${v.level}: sewa ${angka(KATALOG[n].sewaJam * v.level)} per jam`).join("\n")}\n\nNilai aset: ${angka(nilaiAset(p))}`;
	}
	return `Aksi properti tidak dikenal. Pilihan: ${AKSI.join(", ")}`;
}
