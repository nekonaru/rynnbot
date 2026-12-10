// Audit kategori v27. Memeriksa bahwa perintah berada di kategori baku yang sesuai prefiks.

import { daftarCommandV2 } from "../lib/command-registry.js";

const ATURAN = [
	[/^(ringanaktif|ringanmati|ringanstatus)$/, "BOT"],
	[/^(sistemmetadata|sistemawal)$/, "OWNER"],
	[/^(statistikperintah34|statistikukuran|statistikmemori)$/, "STATISTIK"],
	[/^(datakatatambah|datakatacari|datakatavalidasi|datakatastatistik|datakatacontoh|datakataduplikat|datakataekspor|datakatasumber|datakreatiftambah|datakreatifcari|datakreatifacak|datakreatifvalidasi|datakreatifstatistik|datakreatifduplikat|datakreatifekspor|datakreatifsumber|datageocari|datageodetail|datageobanding|datageovalidasi|datageostatistik|datageoduplikat|datageoekspor|datageosumber|databudayatambah|databudayacari|databudayadetail|databudayaacak|databudayavalidasi|databudayastatistik|databudayaduplikat|databudayaekspor|datasejarahtambah|datasejarahcari|datasejarahtahun33|datasejarahtanggal33|datasejarahvalidasi|datasejarahstatistik|datasejarahduplikat|datasejarahekspor|dataaudit|dataduplikat33|datakosong|datasumber33|datakelas33|datastatistik33|databanding|dataekspor33)$/, "STATISTIK"],
	[/^(arcadedaftar|ulartanggamulai|ulartanggalempar|memorymulai|memorypilih|tebakkatamulai33|tebakkatajawab33|arcadeskor|tekitebakan|tekijawab|tekiperibahasa|tekitokoh|tekigunung|tekikuliner|tekipapan|tekihadiah)$/, "GAME"],
	[/^(edukuismulai|edukuisjawab|edukuisbahasa|edukuissejarah|edukuisgeografi|edukuisbudaya|edukuisskor|edukuispapan|kartudeck|kartubelajar33|kartujawab33|kartuulang33|kartustatistik33|mikromulai|mikrolanjut|mikroselesai)$/, "PENCARIAN"],
	[/^(progreslihat|progresrincian|progrestarget|progreshadiah|progresklaim|progrespapan|progresriwayat|progresstatistik|belajarjalur32|belajarmateri32|belajarkuis32|belajarnilai32|belajarsertifikat32|kartustatistik32|kartulanju|bahasaharian32|laporharian32|lapormingguan32|laporbulanan32|laporekspor32|carisemua|cariperintah32|caridata32|cariaksi)$/, "STATISTIK"],
	[/^(skorgabungan|skorsumber|skorpapantepadu|skormusim32|ligaklasemen|ligajadwal|ligatransfer|ligajuara)$/, "TURNAMEN"],
	[/^(ekonomiringkas|ekonomiarus|ekonomiproyek|ekonomiutang|ekonomiasuransi|ekonomipajak|ekonomikoperasi|ekonomirekap)$/, "EKONOMI"],
	[/^(komunitaspapan|komunitasanggota|komunitasreputasi|komunitasproyek|komunitassurvei|komunitasapresiasi|komunitasaturan|komunitasstatistik32)$/, "KOMUNITAS"],
	[/^(mediapapan|mediaalbum|mediastiker32|mediafavorit32|mediakartu32|mediaanimasi32|mediakonversi|mediastatistik32)$/, "MEDIA"],
	[/^(sistemgambaran|sistemkesehatan|sistemmodul|sistemstate|sistemantrean|sistemotomasi|sistembackup|sistemlaporan)$/, "OWNER"],
	[/^(asistenringkas|asistensaran|asistenrencana|asistencatat|asistenpengingat|asistenpersona|asistenkuota|asistenriwayat)$/, "AI"],
	[/^(pengingatbuat|pengingatlihat|pengingatubah|pengingathapus|pengingatdaftar|pengingataktif|pengingatmati|pengingatriwayat|pengingatuji|favorittambah|favorithapus|favoritlihat|favoritkategori|favoritcari|favoritpapan|favoritstatistik|favoritekspor|identitasbuat|identitaslihat|identitasubah|identitasbagikan|identitaspapan|gelardaftar|gelarberi|gelarpapan)$/, "UMUM"],
	[/^(acakangka|acakkata31|acakwarna|acaknama|acaksandi|acaktoken|acakkode|acakpola|acakdaftar|acakstatistik|tebakangkamulai|tebakangkjawab|tebakwarnamulai|tebakwarnajawab|tebakhurufmulai|puzzleangkabuat|puzzlekatabuat|sudokuspec|spec2048|wordlespec)$/, "GAME"],
	[/^(asuransidaftar|asuransiikut|asuransiklaim31|asuransipolis|pajakhitung|pajakbayar|pajakriwayat|pajaksimulasi31|lelangbuat|lelangtawar|lelangtutup|lelanghasil|lelangpapan|iurandaftar|iuranbayar|koperasidividen31)$/, "EKONOMI"],
	[/^(polipasang|poliuji|kunciaplikasipasang|kunciaplikasilepas|daftarkunci|percobaanlihat|kuncisementara|pemulihanuji)$/, "KEAMANAN"],
	[/^(antreantambah|antreanlihat|antreanjalan|antreanjeda|antreanlanjut|antreanhapus|antreanstatistik|antreanuji|prosescek|prosestambah|proseslepas|prosesstatistik|prosesuji|jalurcek|jalurbbersih|jalurdftar)$/, "BOT"],
	[/^(cacheinfov30|cacheukuran|cachekunci|cachehapus|logringkasv30|logcariv30|logeksporv30|logstatistik|waktulokal|waktuserver30|waktuzona|jadwalinternal|jadwaltambah|jadwalhapus|jadwalstatus|jadwaluji|statedaftar|stateukuran|statebersihv30|stateuji|statebatas|stateriwayat|statepapan|stateaudit)$/, "OWNER"],
	[/^(questlihat|questtandai|questklaim|questharian|questminggu|questpapan|questhadiah|queststatistik)$/, "KOMUNITAS"],
	[/^(saldoringkas|saldodetail|saldopindah|saldoriwayat|saldorekap|saldorekonsiliasi|saldolimit|saldopoin)$/, "EKONOMI"],
	[/^(datasumberv30|datacari|datadetail|dataacak|datastatistik|datavalidasiv30|dataduplikat|dataeksporv30)$/, "STATISTIK"],
	[/^(gunungcari|gunungdetail|gunungbanding|gunungacak|danaucari|danaudetail|pulaucari|pulaudetail|sungaicari|sungaidetail|provinsicari|provinsidetail|kotacari|budayacari|budayadetail|bahasadaerahcari|bahasadaerahdetail|lagudaerahcari|kulinercari|kulinerdetail)$/, "PENCARIAN"],
	[/^(negaracari|negaradetail|ibukotacari|matauangcari|matauangkonversi|sejarahcari|sejarahtahun|tokohcari|tokohdetail|haribersejarahtanggal|haribersejarahhariini|olahragacari|olahragadetail)$/, "UMUM"],
	[/^(peribahasacari|peribahasamakna|peribahasaacak|pantunbaru|puisibaru|surattemplat|suratbuat|namabayicariv29|namabayirekomendasi|sinonimcariv29|antonimcariv29|singkatancariv29|kataacak|katastatistik|terjemahcepat)$/, "AI"],
	[/^(backupbuat|backupverifikasiv29|backupdaftar|restoreuji|relaystatusv29|deploystatusv29|modedaftar|modepakai|modesekarang|cachebersihv29|logringkasv29|logcari|diagnosapenuhv29|waktuserver|papanowner)$/, "OWNER"],
	[/^(aksesdaftar|aksescek|aksesatur|blacklistdaftar|blacklisttambah|blacklistlepas|whitelistdaftar|filterdaftar|filtertambah|filterlepas|aturangrup|spamstatistik)$/, "KEAMANAN"],
	[/^(ytinfo|ytdaftarformat|uploadinfo|uploadriwayat|konversidaftar|konversiinfo|gambarinfo|stikerpaketv29|stikertambah|wallpaperteksv29|kartuposbuat|mediastatistik)$/, "MEDIA"],
	[/^hitungteks$/, "AI"],
	[/^(level|levelboard)$/, "KOMUNITAS"],
	[/^(hitungstatistik|hitungvarians|hitungmedian|hitungmodus|hitungpeluang|matriksdeterminan|matriksinvers)/, "STATISTIK"],
	[/^(hitung|matriks|vektor|geometri|basis|deret)/, "EDUKASI"],
	[/^sains/, "PENCARIAN"],
	[/^(werewolf|tictactoe|tebakjawabanv28|mbti)/, "GAME"],
	[/^(prestasi|level)/, "STATISTIK"],
	[/^kartutaruhan$/, "GAME"],
	[/^pet(?!a|arumus)/, "GAME"],
	[/^kebun/, "EKONOMI"],
	[/^karir/, "EKONOMI"],
	[/^(dompet|anggaran|utang|koperasi|toko)/, "EKONOMI"],
	[/^skor(?!belajar|keamanan)/, "TURNAMEN"],
	[/^(turnamen|laga|liga)/, "TURNAMEN"],
	[/^game/, "GAME"],
	[/^cari/, "PENCARIAN"],
	[/^(dataindeks|datasumber|datavalidasi|datakelas|dataekspor|datacontoh|datacarilintas|datarekomendasi|dataset|datasetpenuh)/, "EDUKASI"],
	[/^(belajar|kartu|kuis|peribahasa|sinonim|antonim|singkatan|katakaharian|sejarah)/, "EDUKASI"],
	[/^(laporan|statistik)/, "STATISTIK"],
	[/^moderasi/, "KEAMANAN"],
	[/^(akses|keamanan|kunci)/, "KEAMANAN"],
	[/^(pinpasang|pinlepas|pinuji)$/, "KEAMANAN"],
	[/^bot/, "BOT"],
	[/^(media|studio)/, "MEDIA"],
	[/^profil/, "UMUM"],
	[/^(inbox|pengumuman)/, "UMUM"],
	[/^grup/, "GRUP"],
	[/^(event|workflow|otomasi|orkestrasi)/, "OWNER"],
	[/^(aturanbaru|aturanketika|aturanmaka|aturanuji|aturanaktif|aturanlist|aturandetail|aturanhapus|templatlist|templatpakai|templatsimpan|templatlihat|templathapus)/, "OWNER"],
	[/^(kesehatan|backup|pengawas)/, "OWNER"],
];

const BAKU = new Set([
	"UMUM", "BOT", "GRUP", "EKONOMI", "GAME", "TURNAMEN", "EDUKASI", "AI",
	"MEDIA", "PENCARIAN", "KOMUNITAS", "STATISTIK", "KEAMANAN", "OWNER", "MUSIK",
]);

const kategoriYangDiharapkan = (command) => {
	for (const [pola, kategori] of ATURAN) if (pola.test(command)) return kategori;
	return null;
};

const daftar = daftarCommandV2().filter((e) => !e.hidden);
const salah = daftar
	.map((e) => ({ command: e.command, dari: e.kategori, ke: kategoriYangDiharapkan(e.command) }))
	.filter((x) => x.ke && BAKU.has(x.ke) && x.dari !== x.ke);

const asing = daftar.filter((e) => !BAKU.has(e.kategori)).map((e) => e.command);
const berat = Object.entries(
	daftar.reduce((hit, e) => {
		hit[e.kategori] = (hit[e.kategori] || 0) + 1;
		return hit;
	}, {}),
).filter(([, jumlah]) => jumlah > 200);

console.log(JSON.stringify({ total: daftar.length, salahKategori: salah.length, asing: asing.length, berat: berat.map(([k, v]) => `${k}:${v}`), daftar: salah }, null, 2));
if (asing.length || berat.length || salah.length) process.exit(1);
