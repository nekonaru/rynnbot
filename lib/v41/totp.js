// TOTP v41 sesuai RFC 6238 dengan HMAC-SHA1 dan jendela 30 detik.
import crypto from "crypto";

const AKSI = ["buat", "cek", "sisa", "rahasia"];
const PERIODE = 30;
const DIGIT = 6;

function base32Dari(buffer) {
	const alfabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
	let bit = "";
	for (const b of buffer) bit += b.toString(2).padStart(8, "0");
	let hasil = "";
	for (let i = 0; i + 5 <= bit.length; i += 5) hasil += alfabet[parseInt(bit.slice(i, i + 5), 2)];
	return hasil;
}

function dariBase32(teks) {
	const alfabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
	const bersih = String(teks || "").toUpperCase().replace(/[^A-Z2-7]/g, "");
	let bit = "";
	for (const c of bersih) bit += alfabet.indexOf(c).toString(2).padStart(5, "0");
	const hasil = [];
	for (let i = 0; i + 8 <= bit.length; i += 8) hasil.push(parseInt(bit.slice(i, i + 8), 2));
	return Buffer.from(hasil);
}

export function kodeTotp(rahasia, detik = Date.now() / 1000) {
	const kunci = dariBase32(rahasia);
	if (!kunci.length) return null;
	const langkah = Math.floor(detik / PERIODE);
	const buf = Buffer.alloc(8);
	buf.writeUInt32BE(Math.floor(langkah / 2 ** 32), 0);
	buf.writeUInt32BE(langkah >>> 0, 4);
	const h = crypto.createHmac("sha1", kunci).update(buf).digest();
	const offset = h[h.length - 1] & 0x0f;
	const kode = ((h[offset] & 0x7f) << 24) | (h[offset + 1] << 16) | (h[offset + 2] << 8) | h[offset + 3];
	return String(kode % 10 ** DIGIT).padStart(DIGIT, "0");
}

export function daftarTotp() {
	return AKSI;
}

export function jalankan(command, text) {
	const aksi = String(command || "").toLowerCase().replace(/^totp/, "");
	if (!aksi) return `*TOTP*\n\nAksi: ${AKSI.join(", ")}\n\nContoh: .totp buat\n.totp cek JBSWY3DPEHPK3PXP 123456`;
	if (!AKSI.includes(aksi)) return `Aksi totp tidak dikenal. Pilihan: ${AKSI.join(", ")}`;
	const b = String(text || "").trim().split(/\s+/).filter(Boolean);
	if (aksi === "buat") {
		const rahasia = base32Dari(crypto.randomBytes(10));
		return `Rahasia (base32): ${rahasia}\nKode saat ini: ${kodeTotp(rahasia)}\nSisa waktu: ${PERIODE - (Math.floor(Date.now() / 1000) % PERIODE)} detik\nSimpan rahasia ini, jangan dibagikan.`;
	}
	if (aksi === "rahasia") {
		const rahasia = b[0];
		if (!rahasia) return "Format: .totp rahasia <base32>";
		const kode = kodeTotp(rahasia);
		return kode ? `Kode untuk rahasia itu: ${kode}` : "Rahasia base32 tidak valid.";
	}
	if (aksi === "sisa") return `Sisa waktu kode sekarang: ${PERIODE - (Math.floor(Date.now() / 1000) % PERIODE)} detik.`;
	if (aksi === "cek") {
		const [rahasia, kode] = b;
		if (!rahasia || !kode) return "Format: .totp cek <base32> <6 angka>";
		const sekarang = kodeTotp(rahasia);
		if (!sekarang) return "Rahasia base32 tidak valid.";
		const sebelumnya = kodeTotp(rahasia, Date.now() / 1000 - PERIODE);
		const cocok = kode === sekarang || kode === sebelumnya;
		return cocok ? "Kode cocok." : `Kode tidak cocok. Kode sekarang: ${sekarang}`;
	}
}
