import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "fs";

const baca = (f) => fs.readFileSync(f, "utf8");

test("dokumen: .env.example memuat variabel pairing dan pengembangan", () => {
	const env = baca(".env.example");
	for (const kunci of ["MONGODB_URL=", "NAZE_API_KEY=", "NEOSANTARA_API_KEY=", "NUMBER_BOT=", "BOT_NUMBER=", "RYNN_DEV=", "OWNER_NUMBER=", "ADMIN_KEY=", "DASHBOARD_ENABLED=", "ALLOW_REMOTE_EXEC=", "ALLOW_INSECURE_TLS="]) {
		assert.ok(env.includes(kunci), `variabel hilang dari .env.example: ${kunci}`);
	}
});

test("dokumen: README memuat badge rilis dan berkas kunci di struktur", () => {
	const readme = baca("README.md");
	assert.match(readme, /img\.shields\.io\/github\/v\/release\/nekonaru\/rynnbot/);
	for (const berkas of ["catur.js", "db-serializer.js", "kunci-aman.js", "metrik-perintah.js", "command-registry.js", "menu-builder.js", "metadata-case.json"]) {
		assert.ok(readme.includes(berkas), `berkas kunci tidak disebut di struktur README: ${berkas}`);
	}
	assert.match(readme, /npm run audit/);
	assert.match(readme, /npm run bench:store/);
});

test("dokumen: perintah populer memuat perintah v56", () => {
	const readme = baca("README.md");
	for (const baris of ["| `.primbon", "| `.anon`", "| `.rpg", "| `.giveaway", "| `.ultah", "| `.attp", "| `.terabox", "| `.aifoto", "| `.menu <kategori>`"]) {
		assert.ok(readme.includes(baris), `baris perintah populer hilang: ${baris}`);
	}
});

test("dokumen: COMMANDS.md diregenerasi untuk 15 kategori", () => {
	const commands = baca("docs/COMMANDS.md");
	assert.match(commands, /965 perintah dalam 15 kategori/);
	assert.match(commands, /^## MUSIK$/m);
});

test("dokumen: PERFORMANCE.md mencatat bench store dan anggaran", () => {
	const perf = baca("docs/PERFORMANCE.md");
	assert.match(perf, /bench:store/);
	assert.match(perf, /Satu chat berubah/);
	assert.match(perf, /6000 ms/);
});

test("dokumen: SECURITY.md mendukung versi 55.x", () => {
	assert.match(baca("SECURITY.md"), /55\.x/);
	assert.match(baca("SECURITY.md"), /audit:keamanan/);
});
