// Alat sandi v40. Semua dibuat lokal dengan crypto.
import crypto from "crypto";

const AKSI = ["buat", "cek", "frasa", "pola", "acak", "tips"];
const KATA = [
	"angin", "buku", "cahaya", "dunia", "emas", "fajar", "gunung", "hujan", "ilmu", "jalan",
	"kembang", "laut", "mentari", "nada", "ombak", "pelangi", "rumah", "sinar", "tanah", "udara",
	"waktu", "yakin", "zaman", "akar", "batu", "cerah", "daun", "embun", "fajar", "gembira",
];

function acakDari(kumpulan, n) {
	let hasil = "";
	for (let i = 0; i < n; i++) hasil += kumpulan[crypto.randomInt(kumpulan.length)];
	return hasil;
}

const KELAS = {
	kuat: "abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789!@#$%&*?",
	huruf: "abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789",
	angka: "0123456789",
};

function cekKekuatan(sandi) {
	const s = String(sandi || "");
	let skor = 0;
	if (s.length >= 8) skor++;
	if (s.length >= 12) skor++;
	if (s.length >= 16) skor++;
	if (/[a-z]/.test(s) && /[A-Z]/.test(s)) skor++;
	if (/\d/.test(s)) skor++;
	if (/[^a-zA-Z0-9]/.test(s)) skor++;
	if (/^(.)\1+$/.test(s) || /123|abc|qwerty|password|sandi/i.test(s)) skor = Math.max(0, skor - 2);
	const label = skor >= 6 ? "kuat" : skor >= 4 ? "sedang" : skor >= 2 ? "lemah" : "sangat lemah";
	return { skor, label };
}

const CONTOH = {
	buat: "sandi buat 20 kuat",
	cek: "sandi cek Rahasia123!",
	frasa: "sandi frasa 4",
	pola: "sandi pola Rahasia123!",
	acak: "sandi acak",
	tips: "sandi tips",
};

export function daftarSandi() {
	return AKSI;
}

export function jalankan(command, text) {
	const aksi = String(command || "").toLowerCase().replace(/^sandi/, "");
	if (!aksi) return `*Sandi*\n\nAksi: ${AKSI.join(", ")}\n\nKetik .sandi <aksi>\nContoh: .${CONTOH.buat}`;
	if (!AKSI.includes(aksi)) return `Aksi sandi tidak dikenal. Pilihan: ${AKSI.join(", ")}`;
	const b = String(text || "").trim().split(/\s+/).filter(Boolean);
	if (aksi === "buat") {
		const panjang = Math.min(64, Math.max(8, Number(b[0]) || 16));
		const jenis = KELAS[b[1]] ? b[1] : "kuat";
		return `Sandi (${panjang} karakter, ${jenis}):\n${acakDari(KELAS[jenis], panjang)}`;
	}
	if (aksi === "cek") {
		const s = b.join(" ");
		if (!s) return `Format: .${CONTOH.cek}`;
		const { skor, label } = cekKekuatan(s);
		return `Kekuatan: ${label} (${skor}/6)\nPanjang: ${s.length}\nHuruf besar: ${/[A-Z]/.test(s) ? "ada" : "tidak"}\nAngka: ${/\d/.test(s) ? "ada" : "tidak"}\nSimbol: ${/[^a-zA-Z0-9]/.test(s) ? "ada" : "tidak"}`;
	}
	if (aksi === "frasa") {
		const jumlah = Math.min(8, Math.max(3, Number(b[0]) || 4));
		const bagian = [];
		for (let i = 0; i < jumlah; i++) bagian.push(KATA[crypto.randomInt(KATA.length)]);
		return `Frasa sandi (${jumlah} kata):\n${bagian.join("-")}`;
	}
	if (aksi === "pola") {
		const s = b.join(" ");
		if (!s) return `Format: .${CONTOH.pola}`;
		return `Huruf kecil: ${(s.match(/[a-z]/g) || []).length}\nHuruf besar: ${(s.match(/[A-Z]/g) || []).length}\nAngka: ${(s.match(/\d/g) || []).length}\nSimbol: ${(s.match(/[^a-zA-Z0-9]/g) || []).length}\nPanjang: ${s.length}`;
	}
	if (aksi === "acak") return `Token acak:\n${crypto.randomBytes(16).toString("hex")}`;
	if (aksi === "tips") {
		return `*Tips Sandi*\n\n- Pakai minimal 12 karakter.\n- Gabungkan huruf besar, kecil, angka, dan simbol.\n- Jangan pakai tanggal lahir, nama, atau "123456".\n- Satu akun, satu sandi.\n- Pakai frasa sandi untuk yang mudah diingat.\n- Simpan di pengelola sandi, jangan di chat.`;
	}
	return `Aksi sandi tidak dikenal. Pilihan: ${AKSI.join(", ")}`;
}
