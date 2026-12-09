// Alat SQL v50. Formatter ringan dan ekstraksi heuristik.

const AKSI = ["format", "minify", "tabel", "kolom"];
const KLAUSA = ["SELECT", "FROM", "WHERE", "GROUP BY", "ORDER BY", "HAVING", "LIMIT", "OFFSET", "VALUES", "SET", "UNION ALL", "UNION", "JOIN", "LEFT JOIN", "RIGHT JOIN", "INNER JOIN", "OUTER JOIN", "ON", "INSERT INTO", "UPDATE", "DELETE FROM", "CREATE TABLE", "ALTER TABLE", "DROP TABLE"];
const SEMUA = [...KLAUSA].sort((a, b) => b.length - a.length);

function besar(teks) {
	let s = String(teks || "");
	for (const k of SEMUA) s = s.replace(new RegExp(`\\b${k.replace(/ /g, "\\s+")}\\b`, "gi"), k);
	return s;
}

export function daftarSql() {
	return AKSI;
}

export function jalankan(command, text) {
	const aksi = String(command || "").toLowerCase().replace(/^sql/, "");
	const t = String(text || "").trim();
	if (!aksi) return `*SQL*\n\nAksi: ${AKSI.join(", ")}\n\nContoh: .sql format select a,b from t where a=1\n.sql tabel select * from users join orders on users.id=orders.user\n.sql kolom select a, b as x from t`;
	if (!AKSI.includes(aksi)) return `Aksi sql tidak dikenal. Pilihan: ${AKSI.join(", ")}`;
	if (!t) return `Masukkan query. Contoh: .sql ${aksi} select * from tabel`;
	if (aksi === "minify") return t.replace(/\s+/g, " ").replace(/\s*([(),])\s*/g, "$1 ").trim();
	if (aksi === "tabel") {
		const hasil = [...t.matchAll(/\b(?:from|join|into|update)\s+([a-zA-Z0-9_.]+)/gi)].map((m) => m[1]);
		return hasil.length ? `Tabel: ${[...new Set(hasil)].join(", ")}` : "Tidak ada nama tabel yang terdeteksi.";
	}
	if (aksi === "kolom") {
		const m = t.match(/select\s+([\s\S]*?)\s+from\b/i);
		if (!m) return "Tidak ada klausa SELECT ... FROM.";
		const kolom = m[1].split(",").map((x) => x.trim().split(/\s+/)[0]).filter((x) => x && x !== "*");
		return kolom.length ? `Kolom: ${kolom.join(", ")}` : "SELECT *.";
	}
	let s = besar(t);
	for (const k of SEMUA) s = s.replace(new RegExp(`\\s+${k.replace(/ /g, "\\s+")}\\b`, "g"), `\n${k}`);
	s = s.replace(/\n(FROM|WHERE|GROUP BY|ORDER BY|HAVING|LIMIT|OFFSET|VALUES|SET|UNION|JOIN|LEFT JOIN|RIGHT JOIN|INNER JOIN|ON)\b/g, "\n$1");
	s = s.replace(/,\s*/g, ",\n  ");
	return s.replace(/\n{2,}/g, "\n").trim();
}
