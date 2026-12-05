// Sidik jari data v41. Hash memakai crypto bawaan Node.
import crypto from "crypto";

const AKSI = ["md5", "sha1", "sha256", "sha512", "hmac", "banding"];
const ALGO = { md5: "md5", sha1: "sha1", sha256: "sha256", sha512: "sha512" };

export function daftarSidik() {
	return AKSI;
}

export function jalankan(command, text) {
	const aksi = aksiDari(command);
	if (!aksi) return `*Sidik*\n\nAksi: ${AKSI.join(", ")}\n\nContoh: .sidik sha256 halo\n.sidik hmac halo kunci\n.sidik banding halo halo`;
	if (!AKSI.includes(aksi)) return `Aksi sidik tidak dikenal. Pilihan: ${AKSI.join(", ")}`;
	const t = String(text || "");
	if (!t.trim()) return `Masukkan teksnya. Contoh: .sidik ${aksi} halo`;
	if (ALGO[aksi]) return `${aksi}: ${crypto.createHash(ALGO[aksi]).update(t).digest("hex")}`;
	if (aksi === "hmac") {
		const [pesan, kunci] = t.split("|").map((x) => x.trim());
		if (!kunci) return "Format: .sidik hmac <pesan> | <kunci>";
		return `hmac-sha256: ${crypto.createHmac("sha256", kunci).update(pesan).digest("hex")}`;
	}
	if (aksi === "banding") {
		const [a, b] = t.split("|").map((x) => x.trim());
		if (a === undefined || b === undefined || b === "") return "Format: .sidik banding <teks1> | <teks2>";
		const ha = crypto.createHash("sha256").update(a).digest("hex");
		const hb = crypto.createHash("sha256").update(b).digest("hex");
		return ha === hb ? "Kedua teks identik (sha256 sama)." : `Berbeda.\n${ha.slice(0, 16)}...\n${hb.slice(0, 16)}...`;
	}
}

function aksiDari(command) {
  return String(command || "").toLowerCase().replace(/^sidik/, "");
}
