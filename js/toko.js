var DATA = null, HAL = 'beranda', CT = null, URUT = 0;
var LABEL_TAHAP = { PESANAN_DIBUAT: 'Pesanan dibuat', BUKTI_DIUNGGAH: 'Bukti pembayaran diunggah', MENUNGGU_VERIFIKASI: 'Menunggu verifikasi', MENUNGGU_PEMBAYARAN: 'Menunggu pembayaran', DIBAYAR: 'Pembayaran diterima', DITOLAK: 'Pembayaran ditolak', PEMBAYARAN_DITOLAK: 'Pembayaran ditolak', LISENSI_TERBIT: 'Lisensi diterbitkan', DIKIRIM: 'Produk dikirim', SELESAI: 'Selesai', KADALUARSA: 'Kedaluwarsa', DIBATALKAN: 'Dibatalkan', REFUND: 'Dana dikembalikan', REFUND_SEBAGIAN: 'Sebagian dana dikembalikan' };
function api(aksi, data) {
  sibuk(1);
  return UPMS.panggil('toko', aksi, data).then(function (d) { sibuk(-1); return d; }, function (x) { sibuk(-1); throw x; });
}
function setSesi(token) { CT = token; UPMS.simpan('pelanggan', token); }
var LOGO = { mark: 'assets/logo-mark.webp', kata: 'assets/logo-kata.webp', bulat: 'assets/logo-bulat.webp' };
function gagal(x) { if (x.message === 'SESI_BERAKHIR') { setSesi(null); ke('portal'); return pesan('Sesi berakhir. Masuk lagi.', true); } pesan(x.message, true); }
function isiHalaman(html) { $('#isi').innerHTML = html; $$('.gbr img,.kecil img').forEach(function (g) { g.onerror = function () { g.remove(); }; }); }
var KERANGKA = '<div class="bungkus"><section class="kerangka" aria-label="Memuat"><i></i><i></i><i></i></section></div>';
function baris(teks) { return String(teks || '').split('\n').map(function (s) { return s.trim(); }).filter(String); }
function daftar(teks) { var b = baris(teks); return b.length ? '<ul class="centang">' + b.map(function (x) { return '<li>' + e(x) + '</li>'; }).join('') + '</ul>' : ''; }
function faq(teks) { return baris(teks).map(function (x) { var i = x.indexOf('|'); return i < 0 ? '<p>' + e(x) + '</p>' : '<details><summary>' + e(x.slice(0, i).trim()) + '</summary><p>' + e(x.slice(i + 1).trim()) + '</p></details>'; }).join(''); }
function hargaMin(p) { return p.paket.reduce(function (m, k) { return !m || k.HARGA_BERLAKU < m.HARGA_BERLAKU ? k : m; }, null); }
function harga(k) { return rp(k.HARGA_BERLAKU) + (k.HARGA_BERLAKU < k.HARGA ? '<span class="coret">' + rp(k.HARGA) + '</span>' : ''); }
function inisial(n) { return n.split(/\s+/).slice(0, 2).map(function (w) { return w.charAt(0); }).join('').toUpperCase(); }
function gambar(p, tanda) { return '<div class="gbr">' + (p.gambar[0] ? '<img loading="lazy" alt="' + e(p.nama) + '" src="' + e(urlGambar(p.gambar[0])) + '">' : e(inisial(p.nama))) + (tanda || '') + '</div>'; }
function jenisLisensi(p) { return p.lisensi ? 'Lisensi ' + (p.lisensi === 'LIFETIME' ? 'seumur hidup' : p.lisensi) + ', 1 pemasangan per kode' : 'Tanpa kode aktivasi'; }
function kartu(p) {
  var k = hargaMin(p), d = k.HARGA_BERLAKU < k.HARGA ? Math.round((1 - k.HARGA_BERLAKU / k.HARGA) * 100) : 0;
  return '<article class="item">' + gambar(p, d > 0 ? '<span class="diskon">Hemat ' + d + '%</span>' : '') + '<div class="isi"><div class="tanda-baris"><span class="lencana info">' + e(p.kategori) + '</span><span class="lencana ok">Tersedia</span></div><h3>' + e(p.nama) + '</h3><p>' + e(p.singkat) + '</p>' + daftar(baris(p.fitur).slice(0, 3).join('\n')) +
    '<div style="margin-top:auto" class="lisensi-info">' + e(jenisLisensi(p)) + '</div><div class="harga">' + (p.paket.length > 1 ? '<small>Mulai dari</small>' : '') + harga(k) + '</div><div class="aksi"><button type="button" data-detail="' + e(p.kode) + '">Detail Produk</button><button type="button" class="u" data-beli="' + e(p.kode) + '">Beli Sekarang</button></div></div></article>';
}
function produk(kode) { return DATA.produk.filter(function (p) { return p.kode === kode; })[0]; }
function linkWa(teks) { var n = DATA.toko.TOKO_WA; return nomorWa(n) ? tautWa(n, teks) : ''; }
/* Tombol konsultasi hanya ada bila penjual mengisi WhatsApp atau email. */
function konsultasi(kelas, teks) {
  var t = DATA.toko, u = linkWa('Halo ' + t.TOKO_NAMA + ', saya ingin berkonsultasi tentang produk Anda.') || (t.TOKO_EMAIL ? 'mailto:' + t.TOKO_EMAIL : '');
  return u ? '<a class="tombol ' + kelas + '" target="_blank" rel="noopener noreferrer" href="' + e(u) + '">' + e(teks || 'Konsultasi dengan Penjual') + '</a>' : '';
}
/* Ilustrasi dekoratif: bentuk dasbor tanpa angka. */
var HIAS = '<svg class="hias" viewBox="0 0 440 320" aria-hidden="true"><rect width="440" height="320" rx="18" fill="#fff"/><rect width="440" height="40" rx="18" fill="#eaf3fd"/><rect y="22" width="440" height="18" fill="#eaf3fd"/><circle cx="22" cy="20" r="5" fill="#f79412"/><circle cx="40" cy="20" r="5" fill="#19bce5"/><circle cx="58" cy="20" r="5" fill="#0866d8"/><rect x="16" y="56" width="76" height="248" rx="10" fill="#071b49"/><g fill="#33508f"><rect x="28" y="74" width="52" height="8" rx="4"/><rect x="28" y="96" width="40" height="8" rx="4"/><rect x="28" y="118" width="48" height="8" rx="4"/><rect x="28" y="140" width="36" height="8" rx="4"/></g><g fill="#f5f8fc" stroke="#e2eaf3"><rect x="108" y="56" width="98" height="66" rx="10"/><rect x="217" y="56" width="98" height="66" rx="10"/><rect x="326" y="56" width="98" height="66" rx="10"/><rect x="108" y="136" width="207" height="168" rx="10"/><rect x="326" y="136" width="98" height="168" rx="10"/></g><g><rect x="122" y="72" width="28" height="28" rx="8" fill="#0866d8"/><rect x="231" y="72" width="28" height="28" rx="8" fill="#19bce5"/><rect x="340" y="72" width="28" height="28" rx="8" fill="#f79412"/></g><g fill="#c9d8ee"><rect x="122" y="106" width="60" height="6" rx="3"/><rect x="231" y="106" width="48" height="6" rx="3"/><rect x="340" y="106" width="56" height="6" rx="3"/></g><g fill="#0866d8"><rect x="128" y="236" width="18" height="50" rx="4"/><rect x="158" y="206" width="18" height="80" rx="4"/><rect x="188" y="222" width="18" height="64" rx="4" fill="#19bce5"/><rect x="218" y="184" width="18" height="102" rx="4"/><rect x="248" y="200" width="18" height="86" rx="4" fill="#19bce5"/><rect x="278" y="162" width="18" height="124" rx="4" fill="#f79412"/></g><circle cx="375" cy="192" r="32" fill="none" stroke="#e2eaf3" stroke-width="12"/><path d="M375 160a32 32 0 1 1-30 43" fill="none" stroke="#0866d8" stroke-width="12"/><g fill="#c9d8ee"><rect x="340" y="246" width="70" height="7" rx="3"/><rect x="340" y="264" width="54" height="7" rx="3"/><rect x="340" y="282" width="62" height="7" rx="3"/></g></svg>';
var ALUR_BAWAAN = 'Pilih produk dan paket lisensi\nIsi data pembeli\nBayar sesuai instruksi lalu unggah bukti\nSetelah diverifikasi, lisensi dan file tersedia di Portal Pelanggan';

var HALAMAN = {
  beranda: function () {
    var t = DATA.toko, unggul = DATA.produk.filter(function (p) { return p.unggulan; }), promo = DATA.produk.filter(function (p) { return p.paket.some(function (k) { return k.HARGA_BERLAKU < k.HARGA; }); });
    var kat = {}; DATA.produk.forEach(function (p) { kat[p.kategori] = (kat[p.kategori] || 0) + 1; });
    isiHalaman('<div class="pahlawan"><div class="bungkus"><div>' + (t.TOKO_TAGLINE ? '<span class="atasan">' + e(t.TOKO_TAGLINE) + '</span>' : '') + '<h1>Solusi Software Bisnis Modern untuk Produktivitas dan Otomatisasi.</h1><p>DEVVAPPS menghadirkan solusi aplikasi bisnis berbasis Google Workspace untuk membantu usaha dan organisasi mengelola operasional dengan lebih praktis, efisien, dan terintegrasi.</p><div class="cta"><button type="button" class="oranye" data-ke="katalog">Jelajahi Produk</button>' + konsultasi('kaca') + '</div></div><div>' + HIAS + '<div class="ekosistem"><span>Apps Script</span><span>Google Sheets</span><span>Google Drive</span><span>Google Forms</span><span>Google Calendar</span></div></div></div></div>' +
      '<div class="bungkus">' + (DATA.produk.length ? '<section><div class="kepala-bagian"><h2>Produk unggulan</h2><p><button type="button" data-ke="katalog">Lihat semua produk</button></p></div><div class="produk">' + (unggul.length ? unggul : DATA.produk.slice(0, 3)).map(kartu).join('') + '</div></section>' : '<section><div class="kartu kosong">Katalog sedang disiapkan.</div></section>') +
      (promo.length ? '<section><h2>Sedang promo</h2><div class="produk">' + promo.map(kartu).join('') + '</div></section>' : '') +
      (Object.keys(kat).length ? '<section><h2>Kategori</h2><p>' + Object.keys(kat).map(function (k) { return '<button type="button" data-kat="' + e(k) + '">' + e(k) + ' (' + kat[k] + ')</button> '; }).join('') + '</p></section>' : '') +
      (t.TOKO_KEUNGGULAN ? '<section><h2>Keunggulan</h2><div class="poin">' + baris(t.TOKO_KEUNGGULAN).map(function (x) { return '<div>' + e(x) + '</div>'; }).join('') + '</div></section>' : '') +
      '<section><h2>Cara pembelian</h2><ol class="alur">' + baris(t.TOKO_CARA_BELI || ALUR_BAWAAN).map(function (x) { return '<li>' + e(x) + '</li>'; }).join('') + '</ol></section>' +
      (t.TOKO_FAQ ? '<section><h2>Pertanyaan umum</h2>' + faq(t.TOKO_FAQ) + '</section>' : '') +
      '<div class="ajakan"><h2>Sudah siap memilih aplikasi?</h2><div class="cta"><button type="button" class="oranye" data-ke="katalog">Lihat Produk</button>' + konsultasi('kaca') + '</div></div></div>');
  },
  katalog: function (awal) {
    var kats = {}; DATA.produk.forEach(function (p) { kats[p.kategori] = 1; });
    isiHalaman('<div class="bungkus"><section><h1>Katalog produk</h1><div class="saring-katalog"><input id="q" type="search" placeholder="Cari nama atau fitur" aria-label="Cari produk"><select id="kat" aria-label="Kategori"><option value="">Semua kategori</option>' + Object.keys(kats).map(function (k) { return '<option' + (k === awal ? ' selected' : '') + '>' + e(k) + '</option>'; }).join('') + '</select><select id="urut" aria-label="Urutkan"><option value="">Urutan bawaan</option><option value="murah">Harga terendah</option><option value="mahal">Harga tertinggi</option><option value="baru">Terbaru</option></select><label><input type="checkbox" id="ungg"> Unggulan saja</label></div><div class="produk" id="hasil"></div></section></div>');
    var saring = function () {
      var q = $('#q').value.toLowerCase(), k = $('#kat').value, u = $('#urut').value;
      var d = DATA.produk.filter(function (p) { return (!k || p.kategori === k) && (!$('#ungg').checked || p.unggulan) && (p.nama + ' ' + p.singkat + ' ' + p.fitur).toLowerCase().indexOf(q) >= 0; });
      if (u === 'murah' || u === 'mahal') d.sort(function (a, b) { return (hargaMin(a).HARGA_BERLAKU - hargaMin(b).HARGA_BERLAKU) * (u === 'murah' ? 1 : -1); });
      if (u === 'baru') d.sort(function (a, b) { return String(b.dibuat).localeCompare(String(a.dibuat)); });
      $('#hasil').innerHTML = d.length ? d.map(kartu).join('') : '<div class="kartu kosong">Tidak ada produk yang cocok.</div>';
      $$('#hasil .gbr img').forEach(function (g) { g.onerror = function () { g.remove(); }; });
    };
    ['q', 'kat', 'urut', 'ungg'].forEach(function (i) { $('#' + i).oninput = saring; }); saring();
  },
  detail: function (kode) {
    var p = produk(kode);
    if (!p) return ke('katalog');
    var bag = function (judul, isi) { return isi ? '<section><h2>' + judul + '</h2>' + isi + '</section>' : ''; };
    var pasang = '<ol class="alur"><li>Pilih paket, buat pesanan, lalu bayar.</li><li>Setelah pembayaran diverifikasi dan pesanan dikirim, file dan kode aktivasi tersedia di Portal Pelanggan.</li><li>Pasang aplikasi mengikuti panduan yang disertakan penjual' + (p.lisensi ? ', lalu masukkan kode aktivasi.' : '.') + '</li></ol>' + (p.dokumentasi ? '<p><a href="' + e(p.dokumentasi) + '" target="_blank" rel="noopener noreferrer">Baca dokumentasi</a></p>' : '');
    isiHalaman('<div class="bungkus"><div class="remah"><button type="button" data-ke="katalog">Katalog</button> / ' + e(p.nama) + '</div><div class="dua" style="padding-top:16px"><div><div class="galeri">' + gambar(p) + (p.gambar.length > 1 ? '<div class="kecil">' + p.gambar.map(function (g, i) { return '<button type="button" data-foto="' + i + '" aria-label="Foto ' + (i + 1) + '"><img alt="" src="' + e(urlGambar(g)) + '"></button>'; }).join('') + '</div>' : '') + '</div>' +
      '<section style="padding-top:24px"><div class="tanda-baris"><span class="lencana info">' + e(p.kategori) + '</span><span class="lencana ok">Tersedia</span></div><h1 style="font-size:clamp(24px,3vw,32px);margin:10px 0">' + e(p.nama) + '</h1><p>' + e(p.singkat) + '</p><p style="white-space:pre-line">' + e(p.lengkap) + '</p><p><button type="button" class="u" id="ke-paket">Lihat paket dan harga</button></p></section>' +
      bag('Keunggulan produk', daftar(p.manfaat)) + bag('Daftar fitur', daftar(p.fitur)) + bag('Spesifikasi', daftar(p.spesifikasi)) + bag('Persyaratan penggunaan', daftar(p.syarat)) + bag('Cara instalasi', pasang) + bag('Pertanyaan umum', faq(p.faq)) + '</div>' +
      '<aside class="kartu lengket" id="paket-lisensi"><h2>Paket lisensi</h2><p style="color:var(--redup)">Versi ' + e(p.versi) + '. ' + e(jenisLisensi(p)) + '.</p>' + p.paket.map(function (k) {
        return '<div class="paket"><h3>' + e(k.NAMA_PAKET) + '</h3><div class="harga">' + harga(k) + '</div><ul class="centang">' + (p.lisensi ? '<li>' + k.JUMLAH_LISENSI + ' kode aktivasi, maksimal ' + k.JUMLAH_LISENSI + ' pemasangan</li>' : '') + (k.DESKRIPSI ? '<li>' + e(k.DESKRIPSI) + '</li>' : '') + '</ul><button type="button" class="u" data-paket="' + e(k.PAKET_ID) + '" data-kode="' + e(p.kode) + '">Pesan paket ini</button></div>';
      }).join('') + konsultasi('', 'Tanya penjual dulu') + '</aside></div><div class="ajakan"><h2>Tertarik dengan ' + e(p.nama) + '?</h2><div class="cta"><button type="button" class="oranye" data-beli="' + e(p.kode) + '">Beli Sekarang</button>' + konsultasi('kaca') + '</div></div></div>');
    var keP = function () { $('#paket-lisensi').scrollIntoView({ behavior: 'smooth', block: 'start' }); };
    $('#ke-paket').onclick = keP;
    if (p.paket.length > 1) $('.ajakan [data-beli]').onclick = function (ev) { ev.stopPropagation(); keP(); };
    $$('[data-foto]').forEach(function (b) { b.onclick = function () { var g = $('.galeri .gbr'); g.innerHTML = '<img alt="' + e(p.nama) + '" src="' + e(urlGambar(p.gambar[b.dataset.foto])) + '">'; }; });
  },
  /* Katalog diambil ulang agar harga dan ketersediaan yang ditampilkan adalah yang terbaru. */
  checkout: function (arg) {
    var nomor = URUT;
    isiHalaman(KERANGKA);
    api('beranda').then(function (d) { if (nomor !== URUT) return; DATA = d; formCheckout(arg); }, function (x) { if (nomor === URUT) { gagalMuat(function () { ke('checkout', arg); }); gagal(x); } });
  },
  status: function () {
    isiHalaman('<div class="bungkus sempit"><section><h1>Cek pesanan</h1><p style="color:var(--redup)">Masukkan nomor pesanan dan email yang dipakai saat memesan.</p><form id="cek" class="kartu">' + f('order', 'Nomor pesanan', '', 'required placeholder="ORD-..."') + f('email', 'Email', '', 'type="email" required') + '<button class="u" type="submit">Periksa pesanan</button></form></section></div>');
    $('#cek').onsubmit = function (ev) { ev.preventDefault(); var d = isian(this), b = this.querySelector('button'); b.disabled = true; api('cekPesanan', d).then(function (o) { ke('pesanan', { o: o, email: d.email }); }, function (x) { b.disabled = false; gagal(x); }); };
  },
  pesanan: function (arg) {
    var o = arg.o, t = DATA.toko, bisa = /MENUNGGU_PEMBAYARAN|DITOLAK/.test(o.STATUS_BAYAR), kunci = acak().slice(0, 40);
    var rek = (t.REK_NOMOR ? '<h3>Transfer bank</h3><table class="ringkas"><tr><td>Bank</td><td>' + e(t.REK_BANK) + '</td></tr><tr><td>Nomor rekening</td><td><b style="user-select:all">' + e(t.REK_NOMOR) + '</b></td></tr><tr><td>Nama penerima</td><td>' + e(t.REK_NAMA) + '</td></tr></table>' : '') + (t.QRIS_GAMBAR ? '<h3>QRIS</h3><img alt="Kode QRIS" src="' + e(urlGambar(t.QRIS_GAMBAR)) + '" style="max-width:min(240px,100%)">' : '') + (t.METODE_LAIN ? '<h3>Metode lain</h3><p>' + e(t.METODE_LAIN) + '</p>' : '');
    var wa = linkWa('Halo, saya ingin konfirmasi pesanan ' + o.ORDER_ID + ' sebesar ' + rp(o.TOTAL) + '.');
    var akhir = o.bayar.length ? o.bayar[o.bayar.length - 1].status : '';
    var lanjut = { MENUNGGU_PEMBAYARAN: 'Bayar sisa tagihan sesuai instruksi, lalu unggah bukti pembayaran.', DITOLAK: 'Bukti ditolak. Lihat alasannya pada perjalanan pesanan, lalu unggah bukti yang benar.', MENUNGGU_VERIFIKASI: 'Tunggu pemeriksaan admin. Tidak perlu membayar ulang.', KADALUARSA: 'Batas waktu pembayaran sudah lewat. Buat pesanan baru atau hubungi kami.', DIBATALKAN: 'Pesanan ini dibatalkan.', REFUND: 'Dana pesanan ini sudah dikembalikan.', DIBAYAR: o.STATUS_KIRIM === 'BELUM' ? 'Pembayaran diterima. Menunggu lisensi dan file dikirim.' : 'Buka Portal Pelanggan untuk mengambil file dan kode aktivasi.' }[o.STATUS_BAYAR] || '';
    var kotak = function (l, v) { return '<div><small>' + l + '</small>' + v + '</div>'; };
    isiHalaman('<div class="bungkus sempit"><section><h1>Pesanan ' + e(o.ORDER_ID) + '</h1><p style="color:var(--redup)">Simpan nomor pesanan ini.</p>' +
      '<div class="status-kisi">' + kotak('Tanggal pesanan', '<b>' + e(tg(o.TANGGAL, true)) + '</b>') + kotak('Total pembayaran', '<b>' + rp(o.TOTAL) + '</b>') + kotak('Status pembayaran', lencana(o.STATUS_BAYAR)) + kotak('Verifikasi bukti', akhir ? lencana(akhir) : 'Belum ada bukti') + kotak('Penerbitan lisensi', lencana(o.STATUS_LISENSI)) + kotak('Pengiriman', lencana(o.STATUS_KIRIM)) + '</div>' +
      (lanjut ? '<div class="berikutnya"><b>Langkah berikutnya</b>' + e(lanjut) + (o.STATUS_BAYAR === 'DIBAYAR' && o.STATUS_KIRIM !== 'BELUM' ? ' <button type="button" class="k u" data-ke="portal">Portal Pelanggan</button>' : '') + '</div>' : '') +
      '<div class="kartu"><h2>Rincian produk</h2><table class="ringkas">' + o.item.map(function (i) { return '<tr><td>' + e(i.produk) + '<br><small>' + e(i.paket) + ', versi ' + e(i.versi) + ', ' + i.qty + ' x ' + rp(i.harga) + '</small></td><td class="angka-r">' + rp(i.subtotal) + '</td></tr>'; }).join('') + (o.DISKON ? '<tr><td>Diskon</td><td class="angka-r">' + rp(-o.DISKON) + '</td></tr>' : '') + (o.DIBAYAR ? '<tr><td>Sudah diterima</td><td class="angka-r">' + rp(o.DIBAYAR) + '</td></tr>' : '') + (o.refund.length ? '<tr><td>Dana dikembalikan</td><td class="angka-r">' + rp(o.refund.reduce(function (n, r) { return n + r.jumlah; }, 0)) + '</td></tr>' : '') + '<tr><th>' + (o.DIBAYAR ? 'Sisa tagihan' : 'Total tagihan') + '</th><th class="angka-r">' + rp(o.DIBAYAR ? o.SISA : o.TOTAL) + '</th></tr></table></div>' +
      (bisa ? '<div class="kartu"><h2>Instruksi pembayaran</h2><p>Bayar <b>' + rp(o.SISA) + '</b> sebelum <b>' + e(tg(o.BATAS_BAYAR, true)) + '</b> WIB. Cantumkan nomor pesanan pada berita transfer.</p>' + (rek || '<p>Hubungi kami untuk informasi pembayaran.</p>') + (t.INSTRUKSI_BAYAR ? '<p>' + e(t.INSTRUKSI_BAYAR) + '</p>' : '') + '</div>' +
        '<form id="up" class="kartu"><h2>Unggah bukti pembayaran</h2><p style="color:var(--redup)">Status menjadi lunas setelah diperiksa admin.</p>' + pilih('metode', 'Metode', ['TRANSFER', 'QRIS', 'LAINNYA']) + f('jumlah', 'Nominal yang dibayar (Rp)', o.SISA, 'required inputmode="numeric"') + f('referensi', 'Nomor referensi (opsional)', '') + '<label>Foto bukti (JPG/PNG, atau PDF kecil)<input type="file" id="berkas" accept="image/jpeg,image/png,application/pdf" required></label><button class="u" type="submit">Kirim bukti</button></form>' : '') +
      (o.STATUS_BAYAR === 'MENUNGGU_VERIFIKASI' ? '<div class="kartu">Bukti pembayaran Anda sedang diperiksa.</div>' : '') +
      '<div class="kartu"><h2>Perjalanan pesanan</h2><ol class="tahap">' + o.tahap.map(function (h) { return '<li><b>' + e(LABEL_TAHAP[h.tahap] || h.tahap) + '</b><br><small>' + e(tg(h.waktu, true)) + (h.ket ? '. ' + e(h.ket) : '') + '</small></li>'; }).join('') + '</ol></div><p><button type="button" id="segar">Muat ulang status</button> ' + (wa ? '<a class="tombol" target="_blank" rel="noopener noreferrer" href="' + e(wa) + '">Hubungi via WhatsApp</a>' : '') + '</p></section></div>');
    $('#segar').onclick = function () { api('cekPesanan', { order: o.ORDER_ID, email: arg.email }).then(function (n) { ke('pesanan', { o: n, email: arg.email }); }, gagal); };
    if ($('#up')) $('#up').onsubmit = function (ev) {
      ev.preventDefault(); var fm = this, b = fm.querySelector('button'); b.disabled = true;
      bacaBukti($('#berkas').files[0]).then(function (bk) {
        var d = isian(fm); d.order = o.ORDER_ID; d.email = arg.email; d.kunci = kunci; d.mime = bk.mime; d.data = bk.data;
        return api('unggahBukti', d);
      }).then(function (n) { pesan('Bukti terkirim.'); ke('pesanan', { o: n, email: arg.email }); }, function (x) { b.disabled = false; gagal(x); });
    };
  },
  portal: function () {
    if (CT) { isiHalaman(KERANGKA); return muatPortal(); }
    isiHalaman('<div class="bungkus"><div class="masuk-pelanggan"><img alt="Logo DEVVAPPS" src="' + LOGO.bulat + '"><h1>Portal Pelanggan</h1><p style="text-align:center;color:var(--redup)">Masuk dengan email yang Anda pakai saat membeli. Kami kirim kode 6 angka.</p><form id="m1" class="kartu">' + f('email', 'Email', '', 'type="email" required autocomplete="email"') + '<button class="u" type="submit">Kirim kode</button></form><form id="m2" class="kartu" hidden>' + f('kode', 'Kode dari email', '', 'required inputmode="numeric" maxlength="6" autocomplete="one-time-code"') + '<button class="u" type="submit">Masuk</button></form></div></div>');
    var email;
    $('#m1').onsubmit = function (ev) { ev.preventDefault(); var b = this.querySelector('button'); b.disabled = true; email = isian(this).email;
      api('mintaOtp', { email: email }).then(function (r) { pesan(r.pesan); $('#m2').hidden = false; b.disabled = false; }, function (x) { b.disabled = false; gagal(x); }); };
    $('#m2').onsubmit = function (ev) { ev.preventDefault(); api('masukOtp', { email: email, kode: isian(this).kode }).then(function (r) { setSesi(r.token); isiHalaman(KERANGKA); muatPortal(); }, gagal); };
  }
};
function formCheckout(arg) {
  var p = produk(arg.kode), k = p && p.paket.filter(function (x) { return x.PAKET_ID === arg.paket; })[0];
  if (!k) { pesan('Paket ini sudah tidak tersedia. Pilih paket lain.', true); return ke('katalog'); }
  var kunci = acak().slice(0, 40), t = DATA.toko;
  var metode = [t.REK_NOMOR ? 'Transfer bank ' + t.REK_BANK : '', t.QRIS_GAMBAR ? 'QRIS' : '', t.METODE_LAIN].filter(String);
  isiHalaman('<div class="bungkus"><section><h1>Checkout</h1><ol class="langkah"><li class="kini">1. Data pesanan</li><li>2. Pembayaran</li><li>3. Terima lisensi dan file</li></ol><div class="dua"><form id="co">' +
    '<div class="kartu"><h2>Produk dan paket</h2><p><b>' + e(p.nama) + '</b><br><span style="color:var(--redup)">Versi ' + e(p.versi) + '. ' + e(jenisLisensi(p)) + '.</span></p>' + p.paket.map(function (x) { return '<label class="pilih-paket"><input type="radio" name="pkt" value="' + e(x.PAKET_ID) + '"' + (x.PAKET_ID === k.PAKET_ID ? ' checked' : '') + '><span><b>' + e(x.NAMA_PAKET) + '</b>' + (p.lisensi ? x.JUMLAH_LISENSI + ' kode aktivasi' : '') + '</span><b>' + rp(x.HARGA_BERLAKU) + '</b></label>'; }).join('') + '<label style="max-width:160px;margin-top:10px">Jumlah<input type="number" id="qty" min="1" max="10" value="1"></label></div>' +
    '<div class="kartu"><h2>Data pembeli</h2><div class="kisi">' + f('NAMA', 'Nama lengkap', '', 'required autocomplete="name"') + f('USAHA', 'Nama usaha (opsional)', '', 'autocomplete="organization"') + '</div>' + f('ALAMAT', 'Alamat (bila perlu)', '') + f('CATATAN', 'Catatan pembelian', '') + '</div>' +
    '<div class="kartu"><h2>Informasi kontak</h2><div class="kisi">' + f('EMAIL', 'Email', '', 'type="email" required autocomplete="email"') + f('PHONE', 'Nomor WhatsApp', '', 'type="tel" required autocomplete="tel"') + '</div><p style="color:var(--redup);font-size:13px">Email dipakai untuk cek pesanan dan masuk ke Portal Pelanggan.</p></div>' +
    '<div class="kartu"><h2>Metode pembayaran</h2>' + (metode.length ? daftar(metode.join('\n')) : '<p>Informasi pembayaran diberikan penjual setelah pesanan dibuat.</p>') + '<p style="color:var(--redup);font-size:13px">Nomor tujuan dan batas waktu tampil setelah pesanan dibuat.</p></div>' +
    '<div class="kartu"><label class="setuju"><input type="checkbox" id="setuju" required> Data pesanan saya sudah benar.</label><button class="u" type="submit">Konfirmasi dan buat pesanan</button></div></form>' +
    '<aside class="kartu lengket"><h2>Ringkasan pesanan</h2><table class="ringkas" id="ring"></table><p style="color:var(--redup);font-size:12.5px">Total akhir dihitung oleh sistem saat pesanan dibuat.</p></aside></div></section></div>');
  var qty = function () { return Math.min(10, Math.max(1, parseInt($('#qty').value, 10) || 1)); };
  var ring = function () {
    var id = $('[name=pkt]:checked').value; k = p.paket.filter(function (x) { return x.PAKET_ID === id; })[0];
    var n = qty(); $('#ring').innerHTML = '<tr><td>' + e(p.nama) + '<br><small>' + e(k.NAMA_PAKET) + ' x ' + n + '</small></td><td class="angka-r">' + rp(k.HARGA * n) + '</td></tr><tr><td>Diskon promo</td><td class="angka-r">' + rp((k.HARGA_BERLAKU - k.HARGA) * n) + '</td></tr><tr><th>Total pembayaran</th><th class="angka-r">' + rp(k.HARGA_BERLAKU * n) + '</th></tr>';
  };
  $('#qty').oninput = ring; $$('[name=pkt]').forEach(function (r) { r.onchange = ring; }); ring();
  $('#co').onsubmit = function (ev) {
    ev.preventDefault(); var b = this.querySelector('button[type=submit]'); b.disabled = true;
    var d = isian(this); delete d.pkt; d.kunci = kunci; d.items = [{ PAKET_ID: k.PAKET_ID, qty: qty() }];
    api('checkout', d).then(function (o) { ke('pesanan', { o: o, email: d.EMAIL }); }, function (x) { b.disabled = false; gagal(x); });
  };
}
function muatPortal() { var nomor = URUT; api('portal', { token: CT }).then(function (d) { if (nomor === URUT) tampilPortal(d); }, function (x) { if (nomor === URUT) { gagalMuat(function () { ke('portal'); }); gagal(x); } }); }
function tampilPortal(d) {
  var p = d.profil, wa = linkWa('Halo, saya butuh bantuan. Email: ' + p.email);
  var lisensi = []; d.pesanan.forEach(function (o) { o.lisensi.forEach(function (l) { lisensi.push({ produk: l.PRODUCT_NAME, versi: l.VERSI, status: l.STATUS, order: o.ORDER_ID }); }); });
  d.lisensiLain.forEach(function (l) { lisensi.push({ produk: l.PRODUCT_CODE, versi: l.VERSI, status: l.STATUS, order: l.ORDER_ID }); });
  var tabelnya = function (kepala, isi) { return '<div class="gulir"><table><tr>' + kepala.map(function (k) { return '<th>' + k + '</th>'; }).join('') + '</tr>' + isi + '</table></div>'; };
  isiHalaman('<div class="bungkus"><section><div class="kartu profil"><div class="avatar">' + e(p.nama.charAt(0).toUpperCase()) + '</div><div><h1 style="margin:0">Halo, ' + e(p.nama) + '</h1><span style="color:var(--redup)">' + e([p.usaha, p.email, p.telepon, p.alamat].filter(String).join(' · ')) + '</span></div>' + (wa ? '<a class="tombol" target="_blank" rel="noopener noreferrer" href="' + e(wa) + '">Dukungan pelanggan</a>' : '') + '<button type="button" id="keluar">Keluar</button></div>' +
    (lisensi.length ? '<div class="kartu" id="p-produk"><h2>Produk yang dibeli dan status lisensi</h2>' + tabelnya(['Produk', 'Versi', 'Status lisensi', 'Pesanan'], lisensi.map(function (l) { return '<tr><td>' + e(l.produk) + '</td><td>' + e(l.versi) + '</td><td>' + lencana(l.status) + '</td><td>' + e(l.order) + '</td></tr>'; }).join('')) + '</div>' : '') +
    '<h2 id="p-pesanan">Pesanan dan transaksi Anda</h2>' +
    (d.pesanan.length ? d.pesanan.map(function (o) {
      var trx = o.bayar.map(function (b) { return '<tr><td>' + e(tg(b.tanggal, true)) + '</td><td>Pembayaran ' + e(b.metode) + '</td><td>' + rp(b.jumlah) + '</td><td>' + lencana(b.status) + '</td></tr>'; }).concat((o.refund || []).map(function (b) { return '<tr><td>' + e(tg(b.tanggal, true)) + '</td><td>Pengembalian dana ' + e(b.metode) + '</td><td>' + rp(-b.jumlah) + '</td><td>' + lencana('REFUND') + '</td></tr>'; })).join('');
      return '<div class="kartu"><div class="kepala-bagian"><h2>' + e(o.ORDER_ID) + '</h2><p style="margin:0 0 8px">' + lencana(o.STATUS_BAYAR) + ' ' + lencana(o.STATUS_KIRIM) + '</p></div><p>' + e(tg(o.TANGGAL)) + ', <b>' + rp(o.TOTAL) + '</b><br>' + o.item.map(function (i) { return e(i.produk) + ' (' + e(i.paket) + ', versi ' + e(i.versi) + ') x ' + i.qty; }).join('<br>') + '</p>' +
        (trx ? '<h3>Riwayat pembayaran</h3>' + tabelnya(['Tanggal', 'Transaksi', 'Jumlah', 'Status'], trx) : '') +
        (o.lisensi.length ? '<h3>Kode aktivasi</h3>' + o.lisensi.map(function (l) { return '<div>' + e(l.PRODUCT_NAME) + ' versi ' + e(l.VERSI) + ' ' + lencana(l.STATUS) + '<div class="kode-baris"><div class="kode">' + e(l.kode || 'Tidak tersedia') + '</div>' + (l.kode ? '<button type="button" class="k" data-salin="' + e(l.kode) + '">Salin</button>' : '') + '</div></div>'; }).join('') : '') +
        (o.file.length ? '<h3>File instalasi dan panduan</h3><ul>' + o.file.map(function (x) { return '<li><a href="' + e(x.url) + '" target="_blank" rel="noopener noreferrer">' + e(x.judul) + '</a> (' + e(x.produk) + ' ' + e(x.versi) + ', ' + e(x.jenis.replace(/_/g, ' ').toLowerCase()) + ')</li>'; }).join('') + '</ul>' : '') +
        (o.pengiriman ? '<p>Dikirim ' + e(tg(o.pengiriman.dikirim, true)) + (o.pengiriman.diterima ? ', diterima ' + e(tg(o.pengiriman.diterima, true)) : ' <button type="button" class="k u" data-terima="' + e(o.ORDER_ID) + '">Konfirmasi sudah diterima</button>') + '</p>' : '') + '</div>';
    }).join('') : '<div class="kartu kosong">Belum ada pesanan.</div>') + '</section></div>');
  $('#keluar').onclick = function () { api('portalKeluar', { token: CT }).then(function () { setSesi(null); ke('portal'); }, gagal); };
  $$('[data-salin]').forEach(function (b) { b.onclick = function () { Promise.resolve().then(function () { return navigator.clipboard.writeText(b.dataset.salin); }).then(function () { pesan('Kode disalin.'); }, function () { pesan('Salin manual: pilih kode lalu tekan Ctrl+C.', true); }); }; });
  $$('[data-terima]').forEach(function (b) { b.onclick = function () { b.disabled = true; api('portalTerima', { token: CT, order: b.dataset.terima }).then(function (n) { pesan('Terima kasih.'); tampilPortal(n); }, function (x) { b.disabled = false; gagal(x); }); }; });
}
/* Gambar diperkecil di browser agar muat di database (maks sekitar 130 KB). */
function bacaBukti(file) {
  return new Promise(function (ya, tidak) {
    if (!file) return tidak(new Error('Pilih file bukti.'));
    var r = new FileReader();
    r.onerror = function () { tidak(new Error('File tidak dapat dibaca.')); };
    r.onload = function () {
      if (file.type === 'application/pdf') { var d = String(r.result).split(',')[1]; return d.length <= 180000 ? ya({ mime: file.type, data: d }) : tidak(new Error('PDF terlalu besar. Kirim tangkapan layar saja.')); }
      var img = new Image();
      img.onerror = function () { tidak(new Error('Gambar tidak dapat dibaca.')); };
      img.onload = function () {
        var sisi = 1400, mutu = 0.75, hasil;
        for (var i = 0; i < 8; i++) {
          var s = Math.min(1, sisi / Math.max(img.width, img.height)), c = document.createElement('canvas'); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
          var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height);
          hasil = c.toDataURL('image/jpeg', mutu).split(',')[1];
          if (hasil.length <= 175000) return ya({ mime: 'image/jpeg', data: hasil });
          sisi = Math.round(sisi * 0.8); mutu = Math.max(0.5, mutu - 0.05);
        }
        tidak(new Error('Gambar terlalu besar.'));
      };
      img.src = r.result;
    };
    r.readAsDataURL(file);
  });
}
function navi(buka) { var n = $('header nav'); n.classList.toggle('terbuka', buka); $('#buka-nav').setAttribute('aria-expanded', String(!!buka)); }
/* Halaman aktif disimpan di alamat (#/...) agar muat ulang, tautan, dan tombol kembali bekerja di GitHub Pages. */
function alamat(h, arg) {
  if (h === 'detail') return '#/produk/' + encodeURIComponent(arg);
  if (h === 'checkout') return '#/checkout/' + encodeURIComponent(arg.kode) + '/' + encodeURIComponent(arg.paket);
  if (h === 'katalog' && arg) return '#/katalog/' + encodeURIComponent(arg);
  return h === 'beranda' ? '#/' : '#/' + h;
}
function dariAlamat() {
  var p; try { p = location.hash.replace(/^#\/?/, '').split('/').map(decodeURIComponent); } catch (e) { p = ['']; }
  if (p[0] === 'produk' && p[1]) return ['detail', p[1]];
  if (p[0] === 'checkout' && p[2]) return ['checkout', { kode: p[1], paket: p[2] }];
  if (p[0] === 'katalog') return ['katalog', p[1]];
  if (p[0] === 'status' || p[0] === 'portal' || p[0] === 'pesanan') return [p[0]];
  return ['beranda'];
}
function ke(h, arg, dariRiwayat) {
  /* Halaman pesanan butuh nomor + email: simpan di tab ini, ambil ulang dari server setelah muat ulang. */
  if (h === 'pesanan') {
    if (arg) UPMS.simpan('pesanan', { order: arg.o.ORDER_ID, email: arg.email });
    else {
      var s = UPMS.baca('pesanan');
      if (!s) return ke('status', undefined, dariRiwayat);
      HAL = h; var nomor = ++URUT; isiHalaman(KERANGKA);
      return api('cekPesanan', s).then(function (o) { if (nomor === URUT) ke('pesanan', { o: o, email: s.email }, true); }, function (x) { if (nomor === URUT) { ke('status'); gagal(x); } });
    }
  }
  HAL = h; URUT++;
  if (!dariRiwayat && location.hash !== alamat(h, arg)) history.pushState(null, '', alamat(h, arg));
  else if (dariRiwayat && h === 'pesanan') history.replaceState(null, '', '#/pesanan');
  $$('header nav button').forEach(function (b) { b.className = b.dataset.ke === h ? 'aktif' : ''; });
  navi(false);
  HALAMAN[h](arg); window.scrollTo(0, 0);
}
function ikutiAlamat() { var r = dariAlamat(); ke(r[0], r[1], true); }
window.addEventListener('popstate', function () { if (DATA) ikutiAlamat(); });
function gagalMuat(ulang) { isiHalaman('<div class="bungkus sempit"><section><div class="kartu kosong">Halaman belum dapat dimuat.<p><button type="button" class="u" id="ulang">Coba lagi</button></p></div></section></div>'); $('#ulang').onclick = ulang; }
document.addEventListener('click', function (ev) {
  var b = ev.target.closest('[data-ke],[data-detail],[data-beli],[data-paket],[data-kat]');
  if (!b || !DATA) return;
  if (b.dataset.ke) ke(b.dataset.ke);
  else if (b.dataset.detail) ke('detail', b.dataset.detail);
  else if (b.dataset.kat) ke('katalog', b.dataset.kat);
  else if (b.dataset.paket) ke('checkout', { kode: b.dataset.kode, paket: b.dataset.paket });
  else { var p = produk(b.dataset.beli); p.paket.length === 1 ? ke('checkout', { kode: p.kode, paket: p.paket[0].PAKET_ID }) : ke('detail', p.kode); }
});
document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') navi(false); });
$('#buka-nav').onclick = function () { navi(!$('header nav').classList.contains('terbuka')); };
function kakiToko() {
  var t = DATA.toko, wa = linkWa('Halo ' + t.TOKO_NAMA);
  $('#kaki').innerHTML = '<div class="kolom"><div><img alt="Logo DEVVAPPS" src="' + LOGO.bulat + '"><p>' + e(t.TOKO_TENTANG || 'Solusi otomatisasi dan aplikasi bisnis berbasis Google Workspace.') + '</p></div>' +
    '<div><h3>Navigasi</h3><button type="button" data-ke="beranda">Beranda</button><button type="button" data-ke="katalog">Katalog Produk</button><button type="button" data-ke="status">Cek Pesanan</button><button type="button" data-ke="portal">Portal Pelanggan</button></div>' +
    '<div><h3>Kontak</h3>' + (wa ? '<p><a target="_blank" rel="noopener noreferrer" href="' + e(wa) + '">WhatsApp ' + e(t.TOKO_WA) + '</a></p>' : '') + (t.TOKO_EMAIL ? '<p><a href="mailto:' + e(t.TOKO_EMAIL) + '">' + e(t.TOKO_EMAIL) + '</a></p>' : '') + (!wa && !t.TOKO_EMAIL ? '<p>Kontak belum diisi.</p>' : '') + '</div>' +
    '<div><h3>Layanan</h3><p>Pembayaran diverifikasi manual oleh penjual. Lisensi dan file diambil lewat Portal Pelanggan.</p></div></div><div class="hak">© ' + new Date().getFullYear() + ' ' + e(t.TOKO_NAMA) + '. Hak cipta dilindungi.</div>';
}
function mulaiToko() {
  isiHalaman(KERANGKA);
  api('beranda').then(function (d) {
    DATA = d; var t = d.toko;
    document.title = t.TOKO_NAMA;
    if (t.TOKO_LOGO) $('#merek').innerHTML = '<img class="sendiri" alt="' + e(t.TOKO_NAMA) + '" src="' + e(urlGambar(t.TOKO_LOGO)) + '">';
    kakiToko();
    /* Tautan lama ?produk=KODE tetap dikenali. */
    var kode = new URLSearchParams(location.search).get('produk');
    if (kode && !location.hash) history.replaceState(null, '', location.pathname + alamat('detail', kode));
    ikutiAlamat();
  }, function (x) { gagalMuat(mulaiToko); gagal(x); });
}
$('#merek').innerHTML = '<img class="m" alt="" src="' + LOGO.mark + '"><img class="k" alt="DEVVAPPS" src="' + LOGO.kata + '">';
CT = UPMS.baca('pelanggan');
mulaiToko();
