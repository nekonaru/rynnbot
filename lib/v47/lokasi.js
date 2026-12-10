// Lokasi pribadi v47. Simpan koordinat dan hitung jarak haversine.
import { kunciAman } from "../kunci-aman.js";

const AKSI = ["simpan", "daftar", "cari", "hapus", "jarak"];
const MAKS = 20;

function peta(u) {
	if (!u) return null;
	if (!u.lokasiV47 || typeof u.lokasiV47 !== "object") u.lokasiV47 = {};
	const kunci = Object.keys(u.lokasiV47);
	if (kunci.length > MAKS) for (const k of kunci.slice(0, kunci.length - MAKS)) delete u.lokasiV47[k];
	return u.lokasiV47;
}

function valid(lat, lon) {
	return Number.isFinite(lat) && Number.isFinite(lon) && Math.abs(lat) <= 90 && Math.abs(lon) <= 180;
}

function haversine(a, b) {
	const R = 6371;
	const rad = (x) => (x * Math.PI) / 180;
	const dLat = rad(b.lat - a.lat);
	const dLon = rad(b.lon - a.lon);
	const x = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLon / 2) ** 2;
	return 2 * R * Math.asin(Math.sqrt(x));
}

export function daftarLokasi() {
	return AKSI;
}

export function jalankan(command, text, { db, sender } = {}) {
	const aksi = String(command || "").toLowerCase().replace(/^lokasi/, "");
	if (!aksi) return `*Lokasi*\n\nAksi: ${AKSI.join(", ")}\n\nContoh: .lokasi simpan rumah -6.2 106.8\n.lokasi jarak rumah kantor\n.lokasi jarak -6.2 106.8 -6.9 107.6`;
	if (!AKSI.includes(aksi)) return `Aksi lokasi tidak dikenal. Pilihan: ${AKSI.join(", ")}`;
	const p = peta(db?.users?.[sender]);
	if (!p) return "Data pengguna belum ada.";
	const b = String(text || "").trim().split(/\s+/).filter(Boolean);
	if (aksi === "simpan") {
		const nama = kunciAman(String(b[0] || "").toLowerCase(), 20);
		const lat = Number(b[1]);
		const lon = Number(b[2]);
		if (!nama || !valid(lat, lon)) return "Format: .lokasi simpan <nama> <lat> <lon>";
		p[nama] = { lat, lon };
		return `Lokasi ${nama} disimpan (${lat}, ${lon}).`;
	}
	if (aksi === "daftar") {
		const isi = Object.entries(p);
		if (!isi.length) return "Belum ada lokasi tersimpan.";
		return `*Lokasi*\n\n${isi.map(([k, v], i) => `${i + 1}. ${k}: ${v.lat}, ${v.lon}`).join("\n")}`;
	}
	if (aksi === "cari") {
		const k = String(b[0] || "").toLowerCase();
		if (!k) return "Format: .lokasi cari <nama>";
		return p[k] ? `${k}: ${p[k].lat}, ${p[k].lon}` : `Lokasi ${k} tidak ditemukan.`;
	}
	if (aksi === "hapus") {
		const k = String(b[0] || "").toLowerCase();
		if (!p[k]) return `Lokasi ${k || "-"} tidak ditemukan.`;
		delete p[k];
		return `Lokasi ${k} dihapus.`;
	}
	if (aksi === "jarak") {
		let a;
		let c;
		if (b.length >= 4) {
			a = { lat: Number(b[0]), lon: Number(b[1]) };
			c = { lat: Number(b[2]), lon: Number(b[3]) };
		} else {
			a = p[String(b[0] || "").toLowerCase()];
			c = p[String(b[1] || "").toLowerCase()];
		}
		if (!a || !c || !valid(a.lat, a.lon) || !valid(c.lat, c.lon)) return "Format: .lokasi jarak <nama1> <nama2> atau .lokasi jarak <lat1> <lon1> <lat2> <lon2>";
		return `Jarak: ${haversine(a, c).toLocaleString("id-ID", { maximumFractionDigits: 2 })} km (garis lurus).`;
	}
	return `Aksi lokasi tidak dikenal. Pilihan: ${AKSI.join(", ")}`;
}
