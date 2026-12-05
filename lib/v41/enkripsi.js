// Enkripsi v41. AES-256-GCM dengan salt dan IV acak, kunci dari scrypt.
import crypto from "crypto";

const AKSI = ["aes", "dekripsi", "kunci", "uji", "info"];

function turunkanKunci(sandi, salt) {
	return crypto.scryptSync(String(sandi), salt, 32, { N: 16384, r: 8, p: 1 });
}

export function enkripsiTeks(pesan, sandi) {
	const salt = crypto.randomBytes(16);
	const iv = crypto.randomBytes(12);
	const kunci = turunkanKunci(sandi, salt);
	const cipher = crypto.createCipheriv("aes-256-gcm", kunci, iv);
	const data = Buffer.concat([cipher.update(String(pesan), "utf8"), cipher.final()]);
	const tag = cipher.getAuthTag();
	return Buffer.concat([salt, iv, tag, data]).toString("base64");
}

export function dekripsiTeks(teks, sandi) {
	try {
		const buf = Buffer.from(String(teks), "base64");
		if (buf.length < 44) return null;
		const salt = buf.subarray(0, 16);
		const iv = buf.subarray(16, 28);
		const tag = buf.subarray(28, 44);
		const data = buf.subarray(44);
		const kunci = turunkanKunci(sandi, salt);
		const decipher = crypto.createDecipheriv("aes-256-gcm", kunci, iv);
		decipher.setAuthTag(tag);
		return Buffer.concat([decipher.update(data), decipher.final()]).toString("utf8");
	} catch {
		return null;
	}
}

export function daftarEnkripsi() {
	return AKSI;
}

export function jalankan(command, text) {
	const action = String(command || "").toLowerCase().replace(/^enkripsi/, "");
	if (!action) return `*Enkripsi*\n\nAksi: ${AKSI.join(", ")}\n\nContoh: .enkripsi aes halo dunia | sandi rahasia\n.enkripsi dekripsi <teks> | sandi`;
	if (!AKSI.includes(action)) return `Aksi enkripsi tidak dikenal. Pilihan: ${AKSI.join(", ")}`;
	const [pesan, sandi] = String(text || "").split("|").map((x) => x.trim());
	if (action === "info") {
		return `*Info Enkripsi*\n\n- Algoritma: AES-256-GCM\n- Kunci: scrypt dari sandi\n- Salt 16 byte, IV 12 byte, tag 16 byte\n- Format keluaran: base64\n\nSandi tidak disimpan. Lupa sandi berarti data tidak bisa dibuka.`;
	}
	if (action === "kunci") {
		return `Kunci acak (base64): ${crypto.randomBytes(32).toString("base64")}`;
	}
	if (action === "uji") {
		const sandiUji = "sandi-uji";
		const hasil = enkripsiTeks("pesan uji", sandiUji);
		const buka = dekripsiTeks(hasil, sandiUji);
		return `Uji enkripsi dan dekripsi: ${buka === "pesan uji" ? "lolos" : "gagal"}`;
	}
	if (!pesan) return `Format: .enkripsi ${action} <teks> | <sandi>`;
	if (!sandi) return "Sandi wajib setelah tanda |.";
	if (action === "aes") return `Terenkripsi:\n${enkripsiTeks(pesan, sandi)}`;
	const hasil = dekripsiTeks(pesan, sandi);
	return hasil === null ? "Gagal membuka. Teks atau sandi salah." : `Terbuka:\n${hasil}`;
}
