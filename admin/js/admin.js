var T = null, ME = null, HAL = 'dashboard';
var MENU = [
  ['', 'dashboard', 'Dashboard', 'dashboard'],
  ['Lisensi', 'produk', 'Master Produk', 'produkList'], ['Lisensi', 'pembeli', 'Master Pembeli', 'pembeliList'], ['Lisensi', 'generate', 'Generate Kode Aktivasi', 'generate'], ['Lisensi', 'lisensi', 'Manajemen Lisensi', 'lisensiList'], ['Lisensi', 'riwayat', 'Riwayat Aktivasi', 'riwayat'],
  ['Penjualan', 'kasir', 'Kasir', 'orderBuat'], ['Penjualan', 'pesanan', 'Pesanan', 'orderList'], ['Penjualan', 'bayar', 'Pembayaran', 'bayarList'], ['Penjualan', 'kirim', 'Pengiriman', 'kirimList'],
  ['Toko Online', 'toko', 'Pengaturan Toko', 'tokoPengaturanSimpan'], ['Toko Online', 'katalog', 'Toko dan Paket Harga', 'katalogAdmin'], ['Toko Online', 'file', 'File dan Versi', 'fileList'],
  ['Pengadaan', 'vendor', 'Vendor', 'vendorList'], ['Pengadaan', 'pr', 'Purchase Request', 'prList'], ['Pengadaan', 'po', 'Purchase Order', 'poList'], ['Pengadaan', 'pengeluaran', 'Pengeluaran', 'keluarList'],
  ['', 'laporan', 'Laporan', 'laporan'],
  ['Sistem', 'pengaturan', 'Pengaturan', 'pengaturan'], ['Sistem', 'audit', 'Audit Log', 'audit'], ['Sistem', 'admin', 'Administrator', 'adminList']];
var IKON = { lonceng: 'M6 9a6 6 0 0 1 12 0c0 6 2 7 2 7H4s2-1 2-7M10 20h4', ciut: 'M4 5h16v14H4zM10 5v14', garis: 'M4 7h16M4 12h16M4 17h16', kotak: 'M4 8l8-4 8 4v8l-8 4-8-4zM4 8l8 4 8-4M12 12v8',  laporan: 'M4 20V4M4 20h16M8 16v-5M12 16V8M16 16v-3', panah: 'M9 6l6 6-6 6', 'Toko Online': 'M4 9l2-5h12l2 5M5 9v11h14V9M9 20v-6h6v6', dashboard: 'M4 13h6V4H4zM14 20h6V4h-6zM4 20h6v-3H4z', Penjualan: 'M6 6h15l-2 9H8zM6 6 5 3H2M9 20h.01M18 20h.01', Produk: 'M12 3 3 8v8l9 5 9-5V8zM3 8l9 5 9-5M12 13v8', Lisensi: 'M15 7a4 4 0 1 1-3.5 6L5 20H3v-3l7-6.500A4 4 0 0 1 15 7z', Pengadaan: 'M3 6h11v10H3zM14 9h4l3 4v3h-7M7 19h.01M17 19h.01', Sistem: 'M4 6h16M4 12h16M4 18h16', sandi: 'M6 11h12v9H6zM8 11V8a4 4 0 0 1 8 0v3', keluar: 'M9 4H4v16h5M16 8l4 4-4 4M20 12H9' };
function ikon(n) { return '<svg class="ikon" viewBox="0 0 24 24" aria-hidden="true"><path d="' + IKON[n] + '"/></svg>'; }
function boleh(aksi) { return ME && ME.izin.indexOf(aksi) >= 0; }
function api(aksi, data) {
  sibuk(1);
  return UPMS.panggil('admin', aksi, data, T).then(function (d) { sibuk(-1); return d; }, function (x) {
    sibuk(-1);
    if (x.kode === 'SESI_BERAKHIR') { lupakanSesi(); tutup(); layarMasuk(); pesan('Sesi berakhir. Masuk lagi.', true); x.message = 'SESI_BERAKHIR'; }
    if (x.kode === 'WAJIB_GANTI_PASSWORD' && ME) { ME.wajibGanti = true; layarSandi(); x.message = 'Ganti password Anda terlebih dahulu.'; }
    throw x;
  });
}
function simpanSesi() { UPMS.simpan('admin', { T: T, ME: ME }); }
function lupakanSesi() { T = null; ME = null; UPMS.simpan('admin', null); }
var LOGO = { mark: 'assets/logo-mark.webp', kata: 'assets/logo-kata.webp', bulat: 'assets/logo-bulat.webp' };
var URL_TOKO = /^https?:\/\//.test((window.UPMS_CONFIG || {}).TOKO_URL || '') ? window.UPMS_CONFIG.TOKO_URL : 'index.html';
/* Halaman aktif disimpan di alamat (#/pesanan) agar muat ulang dan tombol kembali bekerja. */
function halamanDariAlamat() { var h = location.hash.replace(/^#\//, ''); return MENU.some(function (m) { return m[1] === h; }) ? h : ''; }
window.addEventListener('popstate', function () { var h = halamanDariAlamat(); if (ME && h && h !== HAL && $('#isi')) { tutup(); buka(h); } });
function gagal(x) {
  if (x.message === 'SESI_BERAKHIR' || x.message === 'HALAMAN_BASI') return;
  pesan(x.message, true);
  if (SEDANG_MUAT && $('#isi .kerangka')) {
    SEDANG_MUAT = false;
    $('#isi .kerangka').outerHTML = '<div class="kartu kosong">Data tidak dapat dimuat: ' + e(x.message) + '<p><button type="button" class="u" id="ulang">Coba lagi</button></p></div>';
    $('#ulang').onclick = function () { buka(HAL); };
  }
}
var UANG = /^(HARGA_SATUAN|HARGA_PROMO|TOTAL|SUBTOTAL|DISKON|JUMLAH|NOMINAL|ESTIMASI|SALDO|DIBAYAR|HARGA|TOTAL_ORDER|omzet|hpp|laba|sisa|total|dibayar|saldo|jumlah|nominal|diterima|nilai)$/;
function sel(k, v) {
  if (UANG.test(k) && v !== '' && !isNaN(v)) return '<td class="angka-r">' + rp(v) + '</td>';
  if (/STATUS|^status$/.test(k)) return '<td>' + lencana(v) + '</td>';
  if (/TANGGAL|_AT$|TIMESTAMP|^tanggal$/.test(k)) return '<td>' + e(tg(v, true)) + '</td>';
  return '<td>' + e(v) + '</td>';
}
function tabel(kolom, baris, aksi) {
  if (!baris.length) return '<div class="kosong">' + ikon('kotak') + 'Belum ada data.</div>';
  return '<div class="tabelku"><div class="gulir"><table><thead><tr>' + kolom.map(function (k) { return '<th' + (UANG.test(k[0]) ? ' class="angka-r"' : '') + '>' + e(k[1]) + '</th>'; }).join('') + (aksi ? '<th></th>' : '') + '</tr></thead><tbody>' +
    baris.map(function (b, i) { return '<tr>' + kolom.map(function (k) { return sel(k[0], b[k[0]]); }).join('') + (aksi ? '<td>' + aksi(b, i) + '</td>' : '') + '</tr>'; }).join('') + '</tbody></table></div></div>';
}
var PER_HALAMAN = 15;
function pasangTabel() {
  $$('.tabelku').forEach(function (w) {
    if (w.dataset.siap) return; w.dataset.siap = '1';
    var rows = Array.prototype.slice.call(w.querySelectorAll('tbody tr')), judul = Array.prototype.map.call(w.querySelectorAll('thead th'), function (t) { return t.textContent; }), hal = 0, cari = null, saring = null, kol = -1;
    rows.forEach(function (r) { Array.prototype.forEach.call(r.cells, function (c, i) { c.setAttribute('data-label', judul[i] || ''); }); });
    if (rows.length > 5) {
      var alat = document.createElement('div'); alat.className = 'saring tanpa-cetak';
      alat.innerHTML = '<input type="search" placeholder="Cari di tabel" aria-label="Cari di tabel">';
      w.insertBefore(alat, w.firstChild); cari = alat.firstChild;
      rows[0] && Array.prototype.some.call(rows[0].cells, function (c, i) { if (c.querySelector('.lencana')) { kol = i; return true; } return false; });
      if (kol >= 0) {
        var nilai = []; rows.forEach(function (r) { var v = r.cells[kol].textContent; if (nilai.indexOf(v) < 0) nilai.push(v); });
        if (nilai.length > 1) { saring = document.createElement('select'); saring.setAttribute('aria-label', 'Saring ' + judul[kol]); saring.innerHTML = '<option value="">' + e(judul[kol]) + ': semua</option>' + nilai.map(function (v) { return '<option>' + e(v) + '</option>'; }).join(''); alat.appendChild(saring); }
      }
    }
    var nav = document.createElement('div'); nav.className = 'halaman tanpa-cetak'; w.appendChild(nav);
    var gambar = function () {
      var q = cari ? cari.value.toLowerCase() : '', v = saring ? saring.value : '';
      var cocok = rows.filter(function (r) { return r.textContent.toLowerCase().indexOf(q) >= 0 && (!v || r.cells[kol].textContent === v); });
      var n = Math.max(1, Math.ceil(cocok.length / PER_HALAMAN)); hal = Math.min(hal, n - 1);
      rows.forEach(function (r) { r.hidden = true; });
      cocok.slice(hal * PER_HALAMAN, (hal + 1) * PER_HALAMAN).forEach(function (r) { r.hidden = false; });
      nav.innerHTML = !cocok.length ? '<span>Tidak ada baris yang cocok.</span>' : n > 1 ? '<span>' + (hal + 1) + ' / ' + n + ' (' + cocok.length + ' baris)</span><button type="button" class="k">Sebelumnya</button><button type="button" class="k">Berikutnya</button>' : '';
      var b = nav.querySelectorAll('button');
      if (b.length) { b[0].disabled = !hal; b[1].disabled = hal >= n - 1; b[0].onclick = function () { hal--; gambar(); }; b[1].onclick = function () { hal++; gambar(); }; }
    };
    if (cari) cari.oninput = function () { hal = 0; gambar(); };
    if (saring) saring.onchange = function () { hal = 0; gambar(); };
    gambar();
  });
}
new MutationObserver(pasangTabel).observe(document.documentElement, { childList: true, subtree: true });
function kirim(form, aksi, tambahan, lanjut) {
  form.onsubmit = function (ev) {
    ev.preventDefault(); var b = form.querySelector('button[type=submit]'); b.disabled = true;
    var d = isian(form); Object.keys(tambahan || {}).forEach(function (k) { d[k] = tambahan[k]; });
    api(aksi, d).then(lanjut, gagal).then(function () { b.disabled = false; });
  };
}
function layarMasuk(pulihkan) {
  api('state').then(function (s) {
    if (pulihkan) s.perluSetup = true;
    if (!s.siap) { $('#app').innerHTML = bingkaiMasuk('<div class="kartu">Server belum disiapkan. Jalankan <b>setupServer</b> dari editor Apps Script.</div>'); return; }
    $('#app').innerHTML = bingkaiMasuk('<form class="kartu" id="fm">' + logoBulat() + '<h1>' + (s.perluSetup ? 'Buat super admin' : 'Panel Lisensi') + '</h1><p class="sub-judul">DEVVAPPS Publisher Management</p>' +
      (s.perluSetup ? f('setupToken', 'Token setup (dari Execution log)', '', 'required autocomplete="off"') : '') +
      f('username', 'Username', '', 'required autocomplete="username"') + f('password', s.perluSetup ? 'Password (minimal 10 karakter)' : 'Password', '', 'type="password" required autocomplete="current-password"') +
      '<button class="u" type="submit">' + (s.perluSetup ? 'Buat akun' : 'Masuk') + '</button>' + (s.pulih && !s.perluSetup ? ' <button type="button" id="pulih">Pulihkan super admin</button>' : '') + '</form>');
    if ($('#pulih')) $('#pulih').onclick = function () { layarMasuk(true); };
    kirim($('#fm'), s.perluSetup ? 'setupAdmin' : 'login', null, function (r) {
      if (s.perluSetup) { pesan('Akun dibuat. Silakan masuk.'); return layarMasuk(); }
      T = r.token; ME = r; simpanSesi(); if (r.wajibGanti) layarSandi(); else rangka();
    });
  }, function (x) {
    $('#app').innerHTML = bingkaiMasuk('<div class="kartu">' + logoBulat() + '<h1>Server tidak dapat dihubungi</h1><p>' + e(x.message) + '</p><button type="button" class="u" id="ulang">Coba lagi</button></div>');
    $('#ulang').onclick = function () { layarMasuk(pulihkan); };
  });
}
function bingkaiMasuk(isi) { return '<div class="layar-masuk"><div class="masuk">' + isi + '</div></div>'; }
function logoBulat() { return '<img class="logo-bulat" alt="Logo DEVVAPPS" src="' + LOGO.bulat + '">'; }
function layarSandi() {
  $('#app').innerHTML = bingkaiMasuk('<form class="kartu" id="fm">' + logoBulat() + '<h1>Ganti password</h1><p class="sub-judul">' + e(ME.username) + '</p>' + f('lama', 'Password sekarang', '', 'type="password" required') + f('baru', 'Password baru (minimal 10)', '', 'type="password" required') + '<button class="u" type="submit">Simpan</button>' + (ME.wajibGanti ? '' : ' <button type="button" id="batal">Kembali</button>') + '</form>');
  if ($('#batal')) $('#batal').onclick = rangka;
  kirim($('#fm'), 'gantiSandi', null, function (r) { T = r.token; ME.wajibGanti = false; simpanSesi(); pesan('Password diganti.'); rangka(); });
}
var NAMA_PERAN = { SUPERADMIN: 'Super Admin', ADMIN: 'Admin', VIEWER: 'Viewer', STAFF_PENJUALAN: 'Staf Penjualan', STAFF_KEUANGAN: 'Staf Keuangan', STAFF_GUDANG_DIGITAL: 'Staf Gudang Digital' };
function keluar() { api('logout').catch(function () {}).then(function () { lupakanSesi(); tutup(); layarMasuk(); }); }
function ciut(v) { try { if (v === undefined) return localStorage.getItem('upms_ciut') === '1'; localStorage.setItem('upms_ciut', v ? '1' : '0'); } catch (e) {} return false; }
function laci(buka) { var n = $('nav'); if (!n) return; n.classList.toggle('terbuka', buka); $('#buka-menu').setAttribute('aria-expanded', String(!!buka)); }
function turun(id) { ['#menu-lonceng', '#menu-akun'].forEach(function (m) { var el = $(m); if (el) el.hidden = m !== id || !el.hidden; }); }
/* Notifikasi = antrean nyata dari ringkasan. Hanya untuk peran yang boleh melihat ringkasan. */
function isiLonceng(r) {
  if (!$('#menu-lonceng')) return;
  var daftar = [['Pembayaran menunggu verifikasi', r.antre.verifikasi, 'bayar'], ['Lisensi menunggu diterbitkan', r.antre.lisensi, 'pesanan'], ['Pesanan siap dikirim', r.antre.kirim, 'kirim'], ['Pesanan menunggu pembayaran', r.menungguBayar, 'pesanan']].filter(function (x) { return x[1] > 0 && MENU.some(function (m) { return m[1] === x[2] && boleh(m[3]); }); });
  var n = r.antre.verifikasi + r.antre.lisensi + r.antre.kirim;
  $('#angka-lonceng').textContent = n; $('#angka-lonceng').hidden = !n;
  $('#menu-lonceng').innerHTML = daftar.length ? daftar.map(function (x) { return '<button type="button" data-ke="' + x[2] + '">' + e(x[0]) + '<b>' + x[1] + '</b></button>'; }).join('') : '<p>Tidak ada antrean.</p>';
  $$('#menu-lonceng [data-ke]').forEach(function (b) { b.onclick = function () { turun(); buka(b.dataset.ke); }; });
}
function rangka() {
  var daftar = MENU.filter(function (m) { return boleh(m[3]); }), grup = [];
  daftar.forEach(function (m) {
    var g = m[0] && grup.filter(function (x) { return x.nama === m[0]; })[0];
    if (g) g.isi.push(m); else grup.push({ nama: m[0], isi: [m] });
  });
  var tombol = function (m, ik) { return '<button type="button" data-h="' + m[1] + '" title="' + e(m[2]) + '">' + (ik ? ikon(ik) : '') + '<span>' + e(m[2]) + '</span></button>'; };
  $('#app').innerHTML = '<div class="tata' + (ciut() ? ' ciut' : '') + '"><nav aria-label="Menu"><div class="merek"><img class="m" alt="" src="' + LOGO.mark + '"><img class="k" alt="DEVVAPPS" src="' + LOGO.kata + '"></div><div class="daftar">' + grup.map(function (g) {
    if (!g.nama) return tombol(g.isi[0], g.isi[0][1]);
    return '<button type="button" class="induk" data-g="' + e(g.nama) + '" title="' + e(g.nama) + '" aria-expanded="false">' + ikon(g.nama) + '<span>' + e(g.nama) + '</span>' + ikon('panah').replace('class="ikon"', 'class="ikon panah"') + '</button><div class="sub" hidden>' + g.isi.map(function (m) { return tombol(m); }).join('') + '</div>';
  }).join('') + '</div></nav><div id="tirai"></div><div class="kanan"><header class="atas">' +
    '<button type="button" class="ikonbtn" id="buka-menu" aria-label="Buka menu" aria-expanded="false">' + ikon('garis') + '</button><button type="button" class="ikonbtn" id="ciut" aria-label="Perkecil atau perluas menu">' + ikon('ciut') + '</button><div class="remah" id="remah" aria-label="Lokasi"></div>' +
    (boleh('ringkasan') ? '<div class="turun"><button type="button" class="ikonbtn" id="lonceng" aria-label="Notifikasi">' + ikon('lonceng') + '<i class="lonceng-angka" id="angka-lonceng" style="font-style:normal" hidden></i></button><div id="menu-lonceng" hidden><p>Memuat…</p></div></div>' : '') +
    '<div class="turun"><button type="button" id="akun" aria-label="Akun"><i class="avatar" style="font-style:normal">' + e(ME.username.charAt(0).toUpperCase()) + '</i><span class="nama">' + e(ME.username) + '<small>' + e(NAMA_PERAN[ME.peran] || ME.peran) + '</small></span></button><div id="menu-akun" hidden><p>Masuk sebagai <b>' + e(ME.username) + '</b></p><button type="button" data-h="sandi">' + ikon('sandi') + 'Ganti password</button><button type="button" data-h="keluar">' + ikon('keluar') + 'Keluar</button></div></div>' +
    '</header><main id="isi"></main></div></div>';
  $$('[data-g]').forEach(function (b) { b.onclick = function () {
    var t = $('.tata');
    if (t.classList.contains('ciut') && window.innerWidth > 900) { t.classList.remove('ciut'); ciut(false); return bukaGrup(b); }
    bukaGrup(b.getAttribute('aria-expanded') === 'true' ? null : b);
  }; });
  $('#buka-menu').onclick = function () { laci(!$('nav').classList.contains('terbuka')); };
  $('#tirai').onclick = function () { laci(false); };
  $('#ciut').onclick = function () { ciut($('.tata').classList.toggle('ciut')); };
  $('#akun').onclick = function () { turun('#menu-akun'); };
  if ($('#lonceng')) { $('#lonceng').onclick = function () { turun('#menu-lonceng'); if (!$('#menu-lonceng').hidden) api('ringkasan').then(isiLonceng, gagal); }; api('ringkasan').then(isiLonceng, function () {}); }
  $$('[data-h]').forEach(function (b) { b.onclick = function () {
    var h = b.dataset.h;
    if (h === 'keluar') return keluar();
    if (h === 'sandi') return layarSandi();
    buka(h);
  }; });
  buka(daftar.some(function (m) { return m[1] === HAL; }) ? HAL : daftar[0][1]);
}
/* Hanya satu grup menu yang terbuka. */
function bukaGrup(induk) {
  $$('[data-g]').forEach(function (b) { b.setAttribute('aria-expanded', String(b === induk)); b.nextElementSibling.hidden = b !== induk; });
}
var DESKRIPSI = {
  dashboard: 'Ringkasan lisensi, penjualan, dan antrean kerja dari data terkini.', produk: 'Data teknis produk yang dipakai lisensi, kasir, dan toko online.', pembeli: 'Pelanggan dan lisensi yang mereka miliki.', generate: 'Terbitkan kode manual di luar pesanan penjualan.', lisensi: 'Cari, blokir, dan kelola pemindahan lisensi.', riwayat: 'Catatan setiap percobaan aktivasi.',
  kasir: 'Pilih produk, isi pembeli, lalu simpan transaksi.', pesanan: 'Semua pesanan dari toko, kasir, WhatsApp, dan reseller.', bayar: 'Periksa bukti lalu verifikasi atau tolak pembayaran.', kirim: 'Kirim lisensi dan file untuk pesanan yang sudah lunas.',
  toko: 'Identitas toko, rekening, dan template WhatsApp.', katalog: 'Halaman produk, paket harga, dan kategori yang tampil di toko.', file: 'Installer dan panduan yang diterima pembeli.',
  vendor: 'Daftar pemasok dan penyedia jasa.', pr: 'Permintaan pembelian yang menunggu persetujuan.', po: 'Purchase order dan pembayaran vendor.', pengeluaran: 'Biaya operasional tanpa purchase order.', laporan: 'Rekap transaksi per periode, bisa diekspor.',
  pengaturan: 'Kunci penandatanganan dan identitas penerbit.', audit: 'Jejak tindakan administrator.', admin: 'Akun dan peran pengguna panel.' };
/* Tombol utama di kepala halaman: menuju formulir tambah yang memang ada di halaman itu. */
var AKSI_UTAMA = { produk: 'Tambah produk', pembeli: 'Tambah pembeli', file: 'Tambah file', vendor: 'Tambah vendor', pr: 'Ajukan permintaan', po: 'Buat PO', pengeluaran: 'Catat pengeluaran', admin: 'Tambah admin' };
var URUT_HAL = 0, SEDANG_MUAT = false;
window.addEventListener('unhandledrejection', function (ev) { if (ev.reason && ev.reason.message === 'HALAMAN_BASI') ev.preventDefault(); });
function buka(h, keForm) {
  HAL = h;
  if (location.hash !== '#/' + h) history[halamanDariAlamat() ? 'pushState' : 'replaceState'](null, '', '#/' + h);
  var aktif = $('nav [data-h="' + h + '"]'), nomor = ++URUT_HAL;
  if (aktif) { bukaGrup(aktif.parentNode.className === 'sub' ? aktif.parentNode.previousElementSibling : null); laci(false); }
  $$('nav [data-h]').forEach(function (b) { b.className = b.dataset.h === h ? 'aktif' : ''; });
  var m = MENU.filter(function (x) { return x[1] === h; })[0], judul = m[2];
  $('#remah').innerHTML = 'Panel<i>/</i>' + (m[0] ? e(m[0]) + '<i>/</i>' : '') + '<b>' + e(judul) + '</b>';
  var kepala = '<div class="kepala-hal"><div><h1>' + e(judul) + '</h1><p>' + e(DESKRIPSI[h] || '') + '</p></div><div id="aksi-hal"></div></div>';
  $('#isi').innerHTML = kepala + '<div class="kerangka" aria-label="Memuat"><i></i><i></i><i></i><i></i></div>';
  SEDANG_MUAT = true; window.scrollTo(0, 0);
  Halaman[h](function (html) {
    if (HAL !== h || nomor !== URUT_HAL && !$('#isi')) throw new Error('HALAMAN_BASI');
    SEDANG_MUAT = false; $('#isi').innerHTML = kepala + html;
    setTimeout(function () { aksiUtama(h, keForm); keForm = false; }, 0);
  });
}
function aksiUtama(h, keForm) {
  var tempat = $('#aksi-hal'); if (!tempat || HAL !== h) return;
  if (AKSI_UTAMA[h] && $('#fm')) {
    tempat.innerHTML = '<button type="button" class="u">' + e(AKSI_UTAMA[h]) + '</button>';
    tempat.firstChild.onclick = function () { buka(h, true); };
    if (keForm) { $('#fm').scrollIntoView({ block: 'center' }); var el = $('#fm').querySelector('input:not([type=hidden]):not([readonly]),select,textarea'); if (el) el.focus(); }
  } else if (h === 'pesanan' && boleh('orderBuat')) { tempat.innerHTML = '<button type="button" class="u">Transaksi baru</button>'; tempat.firstChild.onclick = function () { buka('kasir'); }; }
  else if (h === 'toko') tempat.innerHTML = '<a class="tombol u" href="' + e(URL_TOKO) + '" target="_blank" rel="noopener">Buka toko online</a>';
}
document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') { tutup(); laci(false); turun(); } });
document.addEventListener('click', function (ev) { if (!ev.target.closest('.turun')) turun(); });
var Halaman = {
  produk: function (tampil) {
    Promise.all([api('produkList'), boleh('katalogAdmin') ? api('katalogAdmin') : Promise.resolve(null)]).then(function (h) {
      var d = h[0];
      if (h[1]) d.produk.forEach(function (p) {
        var k = h[1].produk.filter(function (x) { return x.PRODUCT_CODE === p.PRODUCT_CODE; })[0];
        p.diToko = !k ? '-' : p.STATUS !== 'AKTIF' ? 'Nonaktif' : !k.paket.some(function (x) { return x.STATUS === 'AKTIF'; }) ? 'Belum ada paket harga' : !k.toko || k.toko.PUBLIKASI !== 'YA' ? 'Belum dipublikasikan' : 'Tampil';
      });
      tampil('<div class="kartu">' + tabel([['PRODUCT_CODE', 'Kode'], ['PRODUCT_NAME', 'Nama'], ['PRODUCT_TYPE', 'Tipe'], ['CURRENT_VERSION', 'Versi'], ['SIGNING_KEY_ID', 'Key ID'], ['STATUS', 'Penjualan'], ['diToko', 'Di toko online'], ['jumlahLisensi', 'Lisensi']], d.produk, function (p, i) { return (boleh('produkSimpan') ? '<button class="k" data-e="' + i + '">Ubah</button> <button class="k" data-p="' + i + '">Paket integrasi</button>' : '') + (boleh('produkHapus') && !p.jumlahLisensi ? ' <button class="m" data-x="' + i + '">Hapus</button>' : ''); }) + '</div><div id="paket"></div>' +
        (boleh('produkSimpan') ? '<form class="kartu" id="fm"></form>' : ''));
      if (!boleh('produkSimpan')) return;
      var isiForm = function (p) {
        $('#fm').innerHTML = '<h2>' + (p.PRODUCT_ID ? 'Ubah ' + e(p.PRODUCT_CODE) : 'Tambah produk') + '</h2><input type="hidden" name="PRODUCT_ID" value="' + e(p.PRODUCT_ID) + '"><div class="kisi">' +
          f('PRODUCT_CODE', 'PRODUCT_CODE', p.PRODUCT_CODE, p.PRODUCT_ID ? 'readonly' : 'required') + f('PRODUCT_NAME', 'Nama produk', p.PRODUCT_NAME, 'required') +
          pilih('PRODUCT_TYPE', 'Tipe aplikasi', Object.keys(d.adapter), p.PRODUCT_TYPE) + f('IDENTITY_FIELDS', 'Identitas instalasi (kosong = bawaan tipe)', p.IDENTITY_FIELDS) +
          f('CURRENT_VERSION', 'Versi', p.CURRENT_VERSION, 'required') + f('CODE_PREFIX', 'Awalan kode (2-5 huruf)', p.CODE_PREFIX, 'required') + f('SIGNING_KEY_ID', 'Key ID', p.SIGNING_KEY_ID || 'K1', 'required') +
          pilih('STATUS', 'Penjualan baru', ['AKTIF', 'NONAKTIF'], p.STATUS) + f('DESCRIPTION', 'Deskripsi', p.DESCRIPTION) + '</div><p>Aturan lisensi: SINGLE_INSTALLATION, LIFETIME.</p><button class="u" type="submit">Simpan produk</button>';
      };
      isiForm({});
      $$('[data-e]').forEach(function (b) { b.onclick = function () { isiForm(d.produk[b.dataset.e]); $('#fm').scrollIntoView(); }; });
      $$('[data-x]').forEach(function (b) { b.onclick = function () {
        var p = d.produk[b.dataset.x];
        if (confirm('Hapus produk ' + p.PRODUCT_CODE + '?')) api('produkHapus', { PRODUCT_ID: p.PRODUCT_ID }).then(function () { pesan('Produk dihapus.'); buka('produk'); }, gagal);
      }; });
      $$('[data-p]').forEach(function (b) { b.onclick = function () {
        api('paketIntegrasi', { PRODUCT_ID: d.produk[b.dataset.p].PRODUCT_ID }).then(function (r) {
          $('#paket').innerHTML = '<div class="kartu"><h2>' + e(r.nama) + '</h2><p><button class="u" id="unduhzip">Unduh ZIP</button></p><p>Atau salin satu per satu ke editor aplikasi. Ikuti PETUNJUK.txt.</p>' +
            r.berkas.map(function (f) { return '<label>' + e(f.nama) + '<textarea rows="6" readonly>' + e(f.isi) + '</textarea></label>'; }).join('') + '</div>';
          $('#unduhzip').onclick = function () {
            var bin = atob(r.zip), u = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
            var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([u], { type: 'application/zip' })); a.download = r.nama; document.body.appendChild(a); a.click(); a.remove();
          };
          $('#paket').scrollIntoView();
        }, gagal);
      }; });
      kirim($('#fm'), 'produkSimpan', null, function () { pesan('Produk disimpan.'); buka('produk'); });
    }, gagal);
  },
  pembeli: function (tampil, q) {
    api('pembeliList', { q: q || '' }).then(function (d) {
      tampil('<form class="alat" id="cari"><input name="q" placeholder="Cari nama, usaha, telepon" value="' + e(q) + '"><button type="submit">Cari</button></form><div class="kartu">' +
        tabel([['CUSTOMER_NAME', 'Nama'], ['BUSINESS_NAME', 'Usaha'], ['PHONE', 'WhatsApp'], ['EMAIL', 'Email'], ['TOTAL_PURCHASE', 'Pembelian'], ['STATUS', 'Status']], d, function (c, i) { return '<button data-d="' + i + '">Lisensi</button>' + (boleh('pembeliSimpan') ? ' <button data-e="' + i + '">Ubah</button>' : ''); }) + '</div><div id="rinci"></div>' + (boleh('pembeliSimpan') ? '<form class="kartu" id="fm"></form>' : ''));
      $('#cari').onsubmit = function (ev) { ev.preventDefault(); Halaman.pembeli(tampil, isian(this).q); };
      $$('[data-d]').forEach(function (b) { b.onclick = function () { api('pembeliDetail', { CUSTOMER_ID: d[b.dataset.d].CUSTOMER_ID }).then(function (r) {
        $('#rinci').innerHTML = '<div class="kartu"><h2>Pembelian ' + e(r.pembeli.CUSTOMER_NAME) + '</h2>' + tabel([['PRODUCT_CODE', 'Produk'], ['ORDER_ID', 'Pesanan'], ['STATUS', 'Status'], ['CREATED_AT', 'Dibuat'], ['ACTIVATED_AT', 'Aktif sejak']], r.lisensi) + '</div>'; }, gagal); }; });
      if (!boleh('pembeliSimpan')) return;
      var isiForm = function (c) {
        $('#fm').innerHTML = '<h2>' + (c.CUSTOMER_ID ? 'Ubah pembeli' : 'Tambah pembeli') + '</h2><input type="hidden" name="CUSTOMER_ID" value="' + e(c.CUSTOMER_ID) + '"><div class="kisi">' + f('CUSTOMER_NAME', 'Nama pembeli', c.CUSTOMER_NAME, 'required') + f('BUSINESS_NAME', 'Nama usaha', c.BUSINESS_NAME) + f('PHONE', 'WhatsApp', c.PHONE) + f('EMAIL', 'Email', c.EMAIL) + f('ADDRESS', 'Alamat', c.ADDRESS) + pilih('STATUS', 'Status', ['AKTIF', 'NONAKTIF'], c.STATUS) + '</div><button class="u" type="submit">Simpan pembeli</button>';
      };
      isiForm({});
      $$('[data-e]').forEach(function (b) { b.onclick = function () { isiForm(d[b.dataset.e]); $('#fm').scrollIntoView(); }; });
      kirim($('#fm'), 'pembeliSimpan', null, function () { pesan('Pembeli disimpan.'); buka('pembeli'); });
    }, gagal);
  },
  generate: function (tampil) {
    Promise.all([api('produkList'), api('pembeliList')]).then(function (h) {
      var produk = h[0].produk.filter(function (p) { return p.STATUS === 'AKTIF'; }), cus = h[1];
      tampil('<form class="kartu" id="fm"><div class="kisi">' + pilih('PRODUCT_CODE', 'Produk', produk.map(function (p) { return { v: p.PRODUCT_CODE, t: p.PRODUCT_NAME + ' (' + p.PRODUCT_CODE + ')' }; })) +
        pilih('CUSTOMER_ID', 'Pembeli terdaftar', [{ v: '', t: '— pembeli baru —' }].concat(cus.map(function (c) { return { v: c.CUSTOMER_ID, t: c.CUSTOMER_NAME + ' ' + c.PHONE }; }))) +
        f('CUSTOMER_NAME', 'Nama pembeli', '') + f('BUSINESS_NAME', 'Nama usaha', '') + f('ORDER_ID', 'Nomor pesanan', '', 'required') + f('PHONE', 'Nomor WhatsApp', '') + f('EMAIL', 'Email', '') +
        f('PURCHASED_VERSION', 'Versi produk (kosong = terbaru)', '') + pilih('LICENSE_TYPE', 'Jenis lisensi', ['LIFETIME']) + f('ADMIN_NOTES', 'Alasan penerbitan manual (min. 10 karakter)', '', 'required minlength="10"') + '</div><p>Untuk pesanan toko atau kasir, terbitkan dari menu Pesanan.</p><button class="u" type="submit">Generate kode</button></form>');
      var rid = acak();
      $('#fm').onsubmit = function (ev) {
        ev.preventDefault(); var form = this, b = form.querySelector('button'), d = isian(form);
        var jalan = function () {
          b.disabled = true; d.requestId = rid; d.entropi = acak();
          api('generate', d).then(function (r) { hasilKode(tampil, r); }, function (x) {
            b.disabled = false;
            if (x.message === 'PESANAN_SUDAH_ADA') { if (confirm('Nomor pesanan ini sudah punya kode. Buat kode tambahan?')) { d.izinkanPesananSama = true; jalan(); } return; }
            gagal(x);
          });
        };
        jalan();
      };
    }, gagal);
  },
  lisensi: function (tampil, filter) {
    filter = filter || {};
    api('lisensiList', filter).then(function (d) {
      tampil('<form class="alat" id="cari"><input name="q" placeholder="Cari pembeli, pesanan, ID" value="' + e(filter.q) + '">' + pilih('status', 'Status', [{ v: '', t: 'Semua' }, 'UNUSED', 'ACTIVE', 'TRANSFER_APPROVED', 'BLOCKED'], filter.status) + '<button type="submit">Tampilkan</button></form><div class="kartu">' +
        tabel([['PRODUCT_CODE', 'Produk'], ['CUSTOMER_NAME', 'Pembeli'], ['ORDER_ID', 'Pesanan'], ['STATUS', 'Status'], ['ACTIVATED_AT', 'Aktif sejak'], ['LICENSE_ID', 'ID']], d, function (l, i) { return '<button data-d="' + i + '">Rincian</button>'; }) + '</div><div id="rinci"></div>');
      $('#cari').onsubmit = function (ev) { ev.preventDefault(); Halaman.lisensi(tampil, isian(this)); };
      $$('[data-d]').forEach(function (b) { b.onclick = function () {
        var l = d[b.dataset.d], muat = function () { Halaman.lisensi(tampil, filter); };
        $('#rinci').innerHTML = '<div class="kartu"><h2>' + e(l.LICENSE_ID) + '</h2><div class="gulir"><table>' + Object.keys(l).map(function (k) { return '<tr><th>' + e(k) + '</th><td>' + e(l[k]) + '</td></tr>'; }).join('') + '</table></div>' +
          (boleh('lisensiCatatan') ? '<form id="cat">' + f('ADMIN_NOTES', 'Catatan admin', l.ADMIN_NOTES) + '<button type="submit">Simpan catatan</button></form>' : '') +
          (boleh('lisensiBlokir') && (l.STATUS === 'UNUSED' || l.STATUS === 'BLOCKED') ? '<form id="blk">' + f('alasan', 'Alasan', '', 'required') + '<button class="m" type="submit">' + (l.STATUS === 'UNUSED' ? 'Blokir kode' : 'Buka blokir') + '</button></form>' : '') +
          (boleh('lisensiPindah') && (l.STATUS === 'ACTIVE' || l.STATUS === 'TRANSFER_APPROVED') ? '<form id="pdh"><h2>Prosedur pemindahan instalasi</h2><p>Membuka izin 72 jam agar kode yang sama dipakai pada satu pemasangan baru. Lisensi pada pemasangan lama tetap berjalan (verifikasi offline).</p>' + f('alasan', 'Alasan (minimal 10 karakter)', '', 'required') + f('password', 'Password Anda', '', 'type="password" required') + '<button class="m" type="submit">Izinkan pemindahan</button></form>' : '') + '</div>';
        if ($('#cat')) kirim($('#cat'), 'lisensiCatatan', { LICENSE_ID: l.LICENSE_ID }, function () { pesan('Disimpan.'); muat(); });
        if ($('#blk')) kirim($('#blk'), l.STATUS === 'UNUSED' ? 'lisensiBlokir' : 'lisensiBukaBlokir', { LICENSE_ID: l.LICENSE_ID }, function () { pesan('Status diubah.'); muat(); });
        if ($('#pdh')) kirim($('#pdh'), 'lisensiPindah', { LICENSE_ID: l.LICENSE_ID }, function (r) { pesan('Izin berlaku sampai ' + r.sampai); muat(); });
      }; });
    }, gagal);
  },
  riwayat: function (tampil) { api('riwayat').then(function (d) { tampil('<div class="kartu">' + tabel([['ACTIVATION_TIMESTAMP', 'Waktu'], ['PRODUCT_CODE', 'Produk'], ['ACTIVATION_STATUS', 'Hasil'], ['DESCRIPTION', 'Ket.'], ['LICENSE_ID', 'Lisensi'], ['INSTALLATION_ID', 'Instalasi'], ['SPREADSHEET_ID', 'Spreadsheet ID'], ['SCRIPT_ID', 'Script ID']], d) + '</div>'); }, gagal); },
  audit: function (tampil) { api('audit').then(function (d) { tampil('<div class="kartu">' + tabel([['TIMESTAMP', 'Waktu'], ['ADMIN_ID', 'Admin'], ['ACTION', 'Aksi'], ['TARGET_TYPE', 'Jenis'], ['TARGET_ID', 'Target'], ['STATUS', 'Status'], ['DESCRIPTION', 'Ket.']], d) + '</div>'); }, gagal); },
  pengaturan: function (tampil) {
    api('pengaturan').then(function (d) {
      tampil('<div class="kartu"><h2>Kunci penandatanganan</h2>' + tabel([['keyId', 'Key ID'], ['sidik', 'Sidik kunci publik'], ['privatAda', 'Kunci privat ada']], d.kunci, function (k) { return boleh('kunciUji') ? '<button data-u="' + e(k.keyId) + '">Uji</button>' : ''; }) + '</div>' +
        (boleh('pengaturanSimpan') ? '<form class="kartu" id="kk"><h2>Daftarkan kunci publik</h2><p>Isi lebih dulu PRIVATE_KEY_&lt;KeyID&gt; di Script Properties. Kunci privat tidak pernah dimasukkan lewat panel.</p>' + f('keyId', 'Key ID', 'K1', 'required') + '<label>Kunci publik (heksadesimal)<textarea name="publicKey" rows="4" required></textarea></label><button class="u" type="submit">Daftarkan</button></form>' +
          '<form class="kartu" id="pg"><h2>Penerbit</h2>' + f('SERVER_URL', 'URL server (Web App .../exec), untuk paket integrasi', d.nilai.SERVER_URL) + f('ISSUER_NAME', 'Nama penerbit', d.nilai.ISSUER_NAME) + f('SUPPORT_CONTACT', 'Kontak dukungan', d.nilai.SUPPORT_CONTACT) + '<button type="submit">Simpan</button></form>' : ''));
      $$('[data-u]').forEach(function (b) { b.onclick = function () { api('kunciUji', { keyId: b.dataset.u }).then(function () { pesan('LULUS: kunci berpasangan.'); }, gagal); }; });
      if ($('#kk')) kirim($('#kk'), 'kunciDaftar', null, function () { pesan('Kunci terdaftar.'); buka('pengaturan'); });
      if ($('#pg')) kirim($('#pg'), 'pengaturanSimpan', null, function () { pesan('Disimpan.'); });
    }, gagal);
  },
  admin: function (tampil) {
    api('adminList').then(function (d) {
      tampil('<div class="kartu">' + tabel([['username', 'Username'], ['peran', 'Peran'], ['status', 'Status']], d, function (x, i) { return x.username === ME.username ? '' : '<button data-e="' + i + '">Ubah</button>'; }) + '</div><form class="kartu" id="fm"></form>');
      var isiForm = function (x) {
        $('#fm').innerHTML = '<h2>' + (x.username ? 'Ubah admin' : 'Tambah admin') + '</h2><input type="hidden" name="baru" value="' + (x.username ? '' : '1') + '"><div class="kisi">' + f('username', 'Username', x.username, x.username ? 'readonly' : 'required') + pilih('peran', 'Peran', ['VIEWER', 'STAFF_PENJUALAN', 'STAFF_KEUANGAN', 'STAFF_GUDANG_DIGITAL', 'ADMIN', 'SUPERADMIN'], x.peran) + pilih('status', 'Status', ['AKTIF', 'NONAKTIF'], x.status) + f('password', x.username ? 'Reset password (opsional)' : 'Password sementara', '', 'type="password" autocomplete="new-password"') + '</div><button class="u" type="submit">Simpan admin</button>';
      };
      isiForm({});
      $$('[data-e]').forEach(function (b) { b.onclick = function () { isiForm(d[b.dataset.e]); }; });
      kirim($('#fm'), 'adminSimpan', null, function () { pesan('Admin disimpan.'); buka('admin'); });
    }, gagal);
  }
};
function pesanWa(r) {
  return 'Halo ' + r.CUSTOMER_NAME + ',\n\nTerima kasih sudah membeli *' + r.PRODUCT_NAME + '* (pesanan ' + r.ORDER_ID + ').\n\nBerikut kode aktivasi Anda:\n*' + r.kode + '*\n\n' +
    'Cara aktivasi:\n1. Selesaikan instalasi, lalu buka URL Web App aplikasi Anda.\n2. Masukkan kode aktivasi di atas.\n3. Catat username dan password awal (hanya tampil satu kali), lalu login dan ganti password.\n\n' +
    'Kode ini hanya untuk satu pemasangan. Mohon jangan dibagikan ke orang lain.';
}
function hasilKode(tampil, r) {
  var baris = [['Produk', r.PRODUCT_NAME + ' (' + r.PRODUCT_CODE + ')'], ['Pembeli', r.CUSTOMER_NAME], ['Nomor pesanan', r.ORDER_ID], ['Versi', r.PURCHASED_VERSION], ['Jenis', r.LICENSE_TYPE], ['ID lisensi', r.LICENSE_ID], ['Dibuat', r.CREATED_AT + ' oleh ' + r.CREATED_BY]];
  var rinci = 'Kode aktivasi: ' + r.kode + '\n' + baris.map(function (b) { return b[0] + ': ' + b[1]; }).join('\n');
  tampil('<div class="kartu"><h2>Kode aktivasi (ditampilkan satu kali)</h2><p class="kode" id="kode">' + e(r.kode) + '</p><table>' + baris.map(function (b) { return '<tr><th>' + b[0] + '</th><td>' + e(b[1]) + '</td></tr>'; }).join('') +
    '</table><div class="tanpa-cetak"><h2 style="margin-top:16px">Kirim ke pembeli via WhatsApp</h2>' +
    '<label>Nomor WhatsApp (kosong = pilih kontak di WhatsApp)<input id="wano" inputmode="tel" value="' + e(r.PHONE) + '"></label>' +
    '<label>Pesan (boleh diubah)<textarea id="watxt" rows="12">' + e(pesanWa(r)) + '</textarea></label>' +
    '<p><a id="wa" class="tombol u" target="_blank" rel="noopener noreferrer">Kirim via WhatsApp</a></p></div>' +
    '<p class="tanpa-cetak"><button class="u" id="salin">Salin kode</button> <button id="unduh">Simpan detail</button> <button id="cetak">Cetak</button> <button id="lagi">Buat kode lain</button></p></div>');
  var wa = function () {
    var t = $('#watxt').value;
    $('#wa').href = 'https://wa.me/' + nomorWa($('#wano').value) + '?text=' + encodeURIComponent(t);
  };
  $('#wano').oninput = wa; $('#watxt').oninput = wa; wa();
  $('#wa').onclick = function (ev) {
    var v = $('#wano').value.trim();
    if (v && !nomorWa(v)) { ev.preventDefault(); return pesan('Nomor WhatsApp tidak valid. Perbaiki atau kosongkan.', true); }
    if ($('#watxt').value.indexOf(r.kode) < 0) { ev.preventDefault(); pesan('Pesan tidak lagi memuat kode aktivasi.', true); }
  };
  $('#salin').onclick = function () { Promise.resolve().then(function () { return navigator.clipboard.writeText(r.kode); }).then(function () { pesan('Disalin.'); }, function () { pesan('Salin manual.', true); }); };
  $('#unduh').onclick = function () { var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([rinci], { type: 'text/plain' })); a.download = r.LICENSE_ID + '.txt'; document.body.appendChild(a); a.click(); a.remove(); };
  $('#cetak').onclick = function () { window.print(); };
  $('#lagi').onclick = function () { buka('generate'); };
}
/* ===== Halaman modul UPMS ===== */
function tutup() { var m = $('#modal'); if (m) { m.hidden = true; m.innerHTML = ''; } }
function modal(judul, html) {
  var m = $('#modal'); m.hidden = false;
  m.innerHTML = '<div role="dialog" aria-modal="true" aria-label="' + e(judul) + '"><div class="kepala"><h2>' + e(judul) + '</h2><button type="button" id="tutup" class="k">Tutup</button></div>' + html + '</div>';
  $('#tutup').onclick = tutup;
}
function form(id, aksi, tambahan, lanjut) { if ($('#' + id)) kirim($('#' + id), aksi, tambahan, lanjut); }
function beres(teks, lagi) { return function (r) { pesan(teks); lagi(r); }; }
function klik(sel, fn) { $$(sel).forEach(function (b) { b.onclick = function () { fn(b.dataset, b); }; }); }
var STATUS_BAYAR = ['MENUNGGU_PEMBAYARAN', 'MENUNGGU_VERIFIKASI', 'DIBAYAR', 'DITOLAK', 'KADALUARSA', 'REFUND', 'DIBATALKAN'];
var METODE = ['TRANSFER', 'QRIS', 'TUNAI', 'LAINNYA'];
function hariIni() { return new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 10); }
function angka(label, nilai) { return '<div class="kartu">' + e(label) + '<strong>' + e(nilai) + '</strong></div>'; }

/* ---------- Dashboard: semua angka dari ringkasan, dashboard, dan orderList ---------- */
function grafikBatang(data, kunci, format, warna) {
  if (!data.length) return '<div class="kosong">' + ikon('kotak') + 'Belum ada penjualan pada periode ini.</div>';
  var d = data.slice(-14), maks = Math.max.apply(null, [1].concat(d.map(function (x) { return x[kunci]; }))), L = 560, T2 = 190, lebar = L / Math.max(d.length, 7);
  return '<svg class="grafik" viewBox="0 0 ' + L + ' ' + T2 + '" role="img" aria-label="Grafik ' + kunci + ' harian"><line x1="0" y1="160" x2="' + L + '" y2="160" stroke="#e2eaf3"/><text x="0" y="12">Tertinggi ' + e(format(maks)) + '</text>' + d.map(function (x, i) {
    var t = Math.max(3, Math.round(x[kunci] / maks * 130)), lx = i * lebar + lebar * .2;
    return '<rect x="' + lx + '" y="' + (160 - t) + '" width="' + lebar * .6 + '" height="' + t + '" rx="4" fill="' + warna + '"><title>' + e(tg(x.tanggal) + ': ' + format(x[kunci])) + '</title></rect><text x="' + (lx + lebar * .3) + '" y="178" text-anchor="middle">' + e(x.tanggal.slice(8)) + '</text>';
  }).join('') + '</svg>';
}
function grafikDonat(bagian) {
  var total = bagian.reduce(function (t, b) { return t + b[1]; }, 0), awal = 0;
  if (!total) return '<div class="kosong">' + ikon('kotak') + 'Belum ada lisensi.</div>';
  return '<div class="donat"><svg viewBox="0 0 42 42" role="img" aria-label="Status lisensi"><circle cx="21" cy="21" r="15.9" fill="none" stroke="#edf1f7" stroke-width="6"/>' + bagian.map(function (b) {
    var p = b[1] / total * 100, c = '<circle cx="21" cy="21" r="15.9" fill="none" stroke="' + b[2] + '" stroke-width="6" stroke-dasharray="' + p + ' ' + (100 - p) + '" stroke-dashoffset="' + (25 - awal) + '"/>'; awal += p; return b[1] ? c : '';
  }).join('') + '<text x="21" y="23.5" text-anchor="middle" style="font-size:7px;font-weight:700;fill:#071b49">' + total + '</text></svg><ul>' + bagian.map(function (b) { return '<li><span class="titik" style="background:' + b[2] + '"></span>' + e(b[0]) + '<b>' + b[1] + '</b></li>'; }).join('') + '</ul></div>';
}
function kartuAngka(daftar) { return '<div class="angka">' + daftar.map(function (k) { return angka(k[0], k[1]); }).join('') + '</div>'; }
Halaman.dashboard = function (tampil) {
  Promise.all([boleh('ringkasan') ? api('ringkasan') : Promise.resolve(null), boleh('dashboard') || boleh('lisensiList') ? api('dashboard') : Promise.resolve(null), boleh('orderList') ? api('orderList') : Promise.resolve(null)]).then(function (h) {
    var r = h[0], l = h[1], o = h[2], html = '';
    if (l) {
      html += '<h2>Lisensi</h2>' + kartuAngka([['Total produk', l.produk], ['Total pembeli', l.pembeli], ['Total lisensi', l.lisensi], ['Lisensi aktif', l.aktif], ['Belum digunakan', l.belum], ['Diblokir', l.blokir]]);
      var kunci = Object.keys(l.grafik), maks = Math.max.apply(null, [1].concat(kunci.map(function (k) { return l.grafik[k]; })));
      html += '<div class="duo"><div class="kartu"><h2>Status lisensi</h2>' + grafikDonat([['Aktif', l.aktif, '#0866d8'], ['Belum digunakan', l.belum, '#19bce5'], ['Diblokir', l.blokir, '#f79412']]) + '</div><div class="kartu"><h2>Aktivasi per produk</h2>' + (kunci.length ? kunci.map(function (k) { return '<div class="bar"><span title="' + e(k) + '">' + e(k) + '</span><i style="width:' + Math.round(l.grafik[k] / maks * 55) + '%"></i><b>' + l.grafik[k] + '</b></div>'; }).join('') : '<div class="kosong">' + ikon('kotak') + 'Belum ada aktivasi.</div>') + '</div></div>';
    }
    if (r) {
      var x = r.ringkasan;
      isiLonceng(r);
      html += '<h2>Penjualan</h2><p style="color:var(--redup);margin-top:-6px">Periode ' + e(tg(r.dari)) + ' sampai ' + e(tg(r.sampai)) + '. Total pesanan, piutang, dan utang adalah posisi saat ini.</p>' +
        kartuAngka([['Total pesanan', r.totalPesanan], ['Menunggu pembayaran', r.menungguBayar], ['Omzet penjualan', rp(x.omzet)], ['Uang diterima', rp(x.uangDiterima)], ['Piutang pelanggan', rp(x.piutang)], ['Pengeluaran operasional', rp(x.pengeluaran)], ['Utang vendor', rp(x.utangVendor)], ['Pembayaran vendor', rp(x.pembayaranVendor)], ['Laba kotor', rp(x.labaKotor)], ['Laba operasional', rp(x.labaOperasional)]]) +
        kartuAngka([['Menunggu verifikasi bayar', r.antre.verifikasi], ['Antre terbit lisensi', r.antre.lisensi], ['Antre kirim', r.antre.kirim]]) +
        '<div class="duo"><div class="kartu"><h2>Omzet harian</h2>' + grafikBatang(r.harian, 'omzet', rp, '#0866d8') + '</div><div class="kartu"><h2>Penjualan harian (jumlah pesanan)</h2>' + grafikBatang(r.harian, 'pesanan', String, '#19bce5') + '</div></div>';
    }
    if (o) html += '<div class="kartu"><h2>Pesanan terbaru</h2>' + tabel([['ORDER_ID', 'Nomor'], ['TANGGAL', 'Tanggal'], ['NAMA_PEMBELI', 'Pelanggan'], ['TOTAL', 'Total'], ['STATUS_BAYAR', 'Pembayaran']], o.slice(0, 5)) + '</div>';
    if (l) html += '<div class="kartu"><h2>Aktivasi terbaru</h2>' + tabel([['ACTIVATION_TIMESTAMP', 'Waktu'], ['PRODUCT_CODE', 'Produk'], ['LICENSE_ID', 'Lisensi'], ['INSTALLATION_ID', 'Instalasi']], l.terbaru) + '</div>';
    tampil(html || '<div class="kartu">Pilih menu di samping untuk mulai bekerja.</div>');
  }, gagal);
};


/* ---------- Kasir ---------- */
Halaman.kasir = function (tampil) {
  Promise.all([api('katalogAdmin'), api('pembeliList')]).then(function (h) {
    var paket = [], keranjang = [], kunci = acak().slice(0, 40);
    h[0].produk.filter(function (p) { return p.STATUS === 'AKTIF'; }).forEach(function (p) { p.paket.filter(function (k) { return k.STATUS === 'AKTIF'; }).forEach(function (k) { paket.push({ id: k.PAKET_ID, produk: p.PRODUCT_NAME, paket: k.NAMA_PAKET, nama: p.PRODUCT_NAME + ' / ' + k.NAMA_PAKET, harga: k.HARGA_BERLAKU, normal: Number(k.HARGA) || 0, foto: String(p.toko && p.toko.GAMBAR || '').split('\n')[0] }); }); });
    var cus = h[1];
    tampil(!paket.length ? '<div class="kartu">Belum ada paket harga aktif. Tambahkan di menu Toko dan Paket Harga.</div>' :
      '<div class="kartu"><h2>Pilih produk</h2>' + (paket.length > 6 ? '<input id="cari-pk" type="search" class="cari-tabel" placeholder="Cari produk" aria-label="Cari produk">' : '') + '<div class="petak">' + paket.map(function (p, i) {
        return '<button type="button" class="kotak" data-pk="' + i + '"><span class="foto">' + e(p.produk.split(/\s+/).slice(0, 2).map(function (w) { return w.charAt(0); }).join('').toUpperCase()) + (p.foto ? '<img alt="" src="' + e(urlGambar(p.foto)) + '">' : '') + '<i hidden></i></span><b>' + e(p.produk) + '</b><small>' + e(p.paket) + '</small><strong>' + rp(p.harga) + (p.harga < p.normal ? ' <s>' + rp(p.normal) + '</s>' : '') + '</strong></button>';
      }).join('') + '</div></div><div class="kartu"><h2>Keranjang</h2><div id="krj"></div></div>' +
      '<form class="kartu" id="ks"><h2>Pelanggan dan pembayaran</h2><div class="kisi">' + pilih('sumber', 'Sumber order', [{ v: 'KASIR', t: 'Kasir (bayar sekarang)' }, { v: 'WHATSAPP', t: 'Manual via WhatsApp' }, { v: 'RESELLER', t: 'Reseller' }]) +
      pilih('CUSTOMER_ID', 'Pelanggan terdaftar', [{ v: '', t: '- pelanggan baru -' }].concat(cus.map(function (c) { return { v: c.CUSTOMER_ID, t: c.CUSTOMER_NAME + ' ' + c.PHONE }; }))) +
      f('NAMA', 'Nama pembeli', '', 'required') + f('USAHA', 'Nama usaha', '') + f('PHONE', 'Nomor WhatsApp', '') + f('EMAIL', 'Email (wajib untuk portal)', '', 'type="email"') +
      f('diskon', 'Diskon (Rp)', '0', 'inputmode="numeric"') + pilih('METODE', 'Metode bayar', METODE, 'TUNAI') + f('JUMLAH', 'Jumlah dibayar (Rp)', '', 'inputmode="numeric"') + f('UANG_DITERIMA', 'Uang diterima (tunai)', '', 'inputmode="numeric"') + pilih('kredit', 'Penjualan tempo (piutang)', ['TIDAK', 'YA']) + f('CATATAN', 'Catatan', '') + '</div>' +
      '<p id="hitung" style="font-size:18px;font-weight:600"></p><button class="u" type="submit">Simpan transaksi</button></form>');
    if (!paket.length) return;
    var fm = $('#ks');
    var total = function () { return keranjang.reduce(function (t, k) { return t + k.p.harga * k.qty; }, 0) - (Number(fm.diskon.value) || 0); };
    var gambar = function () {
      $('#krj').innerHTML = keranjang.length ? '<table>' + keranjang.map(function (k, i) { return '<tr><td>' + e(k.p.nama) + '</td><td><button type="button" class="k" data-kurang="' + i + '" aria-label="Kurangi">-</button> ' + k.qty + ' <button type="button" class="k" data-lebih="' + i + '" aria-label="Tambah">+</button> x ' + rp(k.p.harga) + '</td><td class="angka-r">' + rp(k.qty * k.p.harga) + '</td><td><button type="button" class="k m" data-buang="' + i + '">Hapus</button></td></tr>'; }).join('') + '</table>' : '<p>Keranjang kosong. Klik produk di atas untuk menambahkan.</p>';
      klik('[data-kurang]', function (d) { var x = keranjang[d.kurang]; if (--x.qty < 1) keranjang.splice(d.kurang, 1); gambar(); });
      klik('[data-lebih]', function (d) { var x = keranjang[d.lebih]; x.qty = Math.min(100, x.qty + 1); gambar(); });
      $$('[data-pk]').forEach(function (b) { var n = keranjang.filter(function (k) { return k.p === paket[b.dataset.pk]; })[0], tanda = b.querySelector('i'); tanda.hidden = !n; tanda.textContent = n ? n.qty : ''; });
      klik('[data-buang]', function (d) { keranjang.splice(d.buang, 1); gambar(); });
      var t = total(), diterima = Number(fm.UANG_DITERIMA.value) || 0, bayar = Number(fm.JUMLAH.value) || 0;
      $('#hitung').textContent = 'Total ' + rp(t) + (diterima ? '  |  Kembalian ' + rp(diterima - (bayar || t)) : '');
    };
    fm.oninput = gambar;
    fm.CUSTOMER_ID.onchange = function () { var c = cus.filter(function (x) { return x.CUSTOMER_ID === fm.CUSTOMER_ID.value; })[0]; if (c) { fm.NAMA.value = c.CUSTOMER_NAME; fm.USAHA.value = c.BUSINESS_NAME; fm.PHONE.value = c.PHONE; fm.EMAIL.value = c.EMAIL; } };
    klik('[data-pk]', function (d) { var p = paket[d.pk], a = keranjang.filter(function (k) { return k.p === p; })[0]; if (a) a.qty = Math.min(100, a.qty + 1); else keranjang.push({ p: p, qty: 1 }); gambar(); });
    $$('.kotak img').forEach(function (g) { g.onerror = function () { g.remove(); }; });
    if ($('#cari-pk')) $('#cari-pk').oninput = function () { var q = this.value.toLowerCase(); $$('[data-pk]').forEach(function (b) { b.hidden = paket[b.dataset.pk].nama.toLowerCase().indexOf(q) < 0; }); };
    fm.onsubmit = function (ev) {
      ev.preventDefault();
      if (!keranjang.length) return pesan('Keranjang masih kosong.', true);
      var d = isian(fm), b = fm.querySelector('button[type=submit]'); b.disabled = true;
      d.items = keranjang.map(function (k) { return { PAKET_ID: k.p.id, qty: k.qty }; }); d.kunci = kunci;
      var jml = d.METODE === 'TUNAI' && !d.JUMLAH && d.UANG_DITERIMA ? String(Math.min(Number(d.UANG_DITERIMA), total())) : d.JUMLAH;
      if (Number(jml) > 0) d.bayar = { METODE: d.METODE, JUMLAH: jml, UANG_DITERIMA: d.UANG_DITERIMA };
      api('orderBuat', d).then(function (r) { pesan('Transaksi tersimpan.'); buka('pesanan'); bukaOrder(r.order.ORDER_ID); }, function (x) { b.disabled = false; gagal(x); });
    };
    gambar();
  }, gagal);
};

/* ---------- Pesanan ---------- */
Halaman.pesanan = function (tampil, filter) {
  filter = filter || {};
  api('orderList', filter).then(function (d) {
    tampil('<form class="alat" id="cari"><input name="q" placeholder="Nomor, nama, email" value="' + e(filter.q) + '" aria-label="Cari pesanan">' + pilih('status', '', [{ v: '', t: 'Semua status' }].concat(STATUS_BAYAR), filter.status) + pilih('sumber', '', [{ v: '', t: 'Semua sumber' }, 'ONLINE_STORE', 'KASIR', 'WHATSAPP', 'RESELLER'], filter.sumber) + '<input type="date" name="dari" value="' + e(filter.dari) + '" aria-label="Dari tanggal"><input type="date" name="sampai" value="' + e(filter.sampai) + '" aria-label="Sampai tanggal"><button type="submit">Tampilkan</button></form><div class="kartu">' +
      tabel([['ORDER_ID', 'Nomor'], ['TANGGAL', 'Tanggal'], ['NAMA_PEMBELI', 'Pelanggan'], ['SUMBER', 'Sumber'], ['TOTAL', 'Total'], ['STATUS_BAYAR', 'Pembayaran'], ['STATUS_LISENSI', 'Lisensi'], ['STATUS_KIRIM', 'Kirim']], d, function (o) { return '<button class="k" data-o="' + e(o.ORDER_ID) + '">Rincian</button>'; }) + '</div>');
    $('#cari').onsubmit = function (ev) { ev.preventDefault(); Halaman.pesanan(tampil, isian(this)); };
    klik('[data-o]', function (x) { bukaOrder(x.o); });
  }, gagal);
};
function isiTemplate(t, data) { return String(t || '').replace(/\{(\w+)\}/g, function (s, k) { return data[k] !== undefined ? data[k] : s; }); }
function bukaOrder(id) {
  Promise.all([api('orderDetail', { ORDER_ID: id }), api('waTemplate')]).then(function (h) { tampilOrder(h[0], h[1]); }, gagal);
}
function tampilOrder(r, wa) {
  var o = r.order, id = o.ORDER_ID, lunas = o.STATUS_BAYAR === 'DIBAYAR', belum = /MENUNGGU|DITOLAK/.test(o.STATUS_BAYAR), lagi = function () { bukaOrder(id); };
  var t = wa.toko, data = { nama: o.NAMA_PEMBELI, order: id, total: rp(o.TOTAL), batas: tg(o.BATAS_BAYAR, true), rekening: t.REK_NOMOR ? 'Transfer ke ' + t.REK_BANK + ' ' + t.REK_NOMOR + ' a.n. ' + t.REK_NAMA + '.' : '', kode: '' };
  var tombolWa = [['TPL_WA_KONFIRMASI', 'Konfirmasi order'], ['TPL_WA_TAGIHAN', 'Info pembayaran'], ['TPL_WA_LUNAS', 'Pembayaran diterima'], ['TPL_WA_KIRIM', 'Info pengiriman'], ['TPL_WA_LAYANAN', 'Layanan']];
  modal('Pesanan ' + id,
    '<p>' + lencana(o.STATUS_BAYAR) + ' Lisensi ' + lencana(o.STATUS_LISENSI) + ' Kirim ' + lencana(o.STATUS_KIRIM) + '</p><p><b>' + e(o.NAMA_PEMBELI) + '</b> ' + e(o.NAMA_USAHA) + '<br>' + e(o.EMAIL) + ' ' + e(o.PHONE) + '<br>' + e(tg(o.TANGGAL, true)) + ', ' + e(o.SUMBER) + (o.KREDIT === 'YA' ? ', tempo' : '') + (o.CATATAN ? '<br>Catatan: ' + e(o.CATATAN) : '') + '</p>' +
    tabel([['PRODUCT_NAME', 'Produk'], ['NAMA_PAKET', 'Paket'], ['VERSI', 'Versi'], ['HARGA_SATUAN', 'Harga'], ['QTY', 'Qty'], ['SUBTOTAL', 'Subtotal']], r.detail) +
    '<p style="text-align:right">Diskon ' + rp(o.DISKON) + ' | <b>Total ' + rp(o.TOTAL) + '</b> | Dibayar ' + rp(o.DIBAYAR) + ' | Sisa ' + rp(o.SISA) + '</p>' +
    '<p class="tanpa-cetak"><button class="k" id="inv">Cetak invoice</button> <button class="k" id="struk">Cetak struk</button> ' + tombolWa.map(function (w) { return '<a class="tombol k" target="_blank" rel="noopener noreferrer" href="' + e(tautWa(o.PHONE, isiTemplate(wa.template[w[0]], data))) + '">WA: ' + w[1] + '</a> '; }).join('') + '</p><p style="color:var(--redup);font-size:12px">Tombol WA hanya membuka WhatsApp dengan pesan siap kirim; pengiriman tetap dilakukan Anda.</p>' +
    '<h3>Pembayaran</h3>' + tabel([['TANGGAL', 'Tanggal'], ['METODE', 'Metode'], ['JUMLAH', 'Jumlah'], ['REFERENSI', 'Referensi'], ['STATUS', 'Status']], r.bayar, function (p) {
      return (p.SUMBER === 'PEMBELI' ? '<button class="k" data-bukti="' + e(p.PAYMENT_ID) + '">Bukti</button> ' : '') + (p.STATUS === 'MENUNGGU_VERIFIKASI' && boleh('bayarVerifikasi') ? '<button class="k u" data-ver="' + e(p.PAYMENT_ID) + '" data-j="' + e(p.JUMLAH) + '">Verifikasi</button> <button class="k m" data-tolak="' + e(p.PAYMENT_ID) + '">Tolak</button>' : '');
    }) + '<div id="bukti"></div>' +
    (belum && boleh('bayarCatat') ? '<form id="fb" class="kisi">' + pilih('METODE', 'Metode', METODE) + f('JUMLAH', 'Jumlah (Rp)', o.SISA, 'inputmode="numeric" required') + f('REFERENSI', 'No. referensi', '') + '<div><button class="u" type="submit">Catat pembayaran</button></div></form>' : '') +
    (r.refund.length ? '<h3>Refund</h3>' + tabel([['TANGGAL', 'Tanggal'], ['JUMLAH', 'Jumlah'], ['ALASAN', 'Alasan']], r.refund) : '') +
    '<h3>Lisensi dan pengiriman</h3>' + (r.lisensi.length ? tabel([['PRODUCT_CODE', 'Produk'], ['LICENSE_ID', 'ID lisensi'], ['VERSI', 'Versi'], ['STATUS', 'Status']], r.lisensi) : '<p>Belum ada lisensi.</p>') + '<div id="kodes"></div><p>' +
    (lunas && o.STATUS_LISENSI === 'BELUM' && boleh('terbitkanLisensi') ? '<button class="u" id="terbit">Terbitkan lisensi</button> ' : '') +
    (r.lisensi.length && boleh('kodeOrder') ? '<button id="lihatkode">Tampilkan kode aktivasi</button> ' : '') +
    (lunas && o.STATUS_LISENSI !== 'BELUM' && boleh('kirimProses') ? '<button class="u" id="kirim">' + (o.STATUS_KIRIM === 'BELUM' ? 'Kirim ke pelanggan' : 'Catat kirim ulang') + '</button> ' : '') +
    (o.STATUS_KIRIM === 'DIKIRIM' && boleh('kirimTerima') ? '<button id="terima">Tandai diterima</button>' : '') + '</p>' +
    (belum && o.DIBAYAR === 0 && boleh('orderUbah') ? '<h3>Ubah pesanan belum dibayar</h3><form id="fu" class="kisi">' + f('diskon', 'Diskon (Rp)', o.DISKON) + pilih('kredit', 'Tempo', ['TIDAK', 'YA'], o.KREDIT) + f('CATATAN', 'Catatan', o.CATATAN) + f('alasan', 'Alasan perubahan', '', 'required') + '<div><button type="submit">Simpan perubahan</button></div></form>' : '') +
    (belum && boleh('orderBatal') ? '<form id="fx" class="alat"><input name="alasan" placeholder="Alasan pembatalan" required aria-label="Alasan pembatalan"><button class="m" type="submit">Batalkan pesanan</button></form>' : '') +
    (o.DIBAYAR > o.DIREFUND && boleh('refund') ? '<h3>Refund</h3><form id="fr" class="kisi">' + f('JUMLAH', 'Jumlah refund (Rp)', '', 'required inputmode="numeric"') + pilih('METODE', 'Metode', METODE) + f('alasan', 'Alasan', '', 'required') + '<div><button class="m" type="submit">Proses refund</button></div></form><p style="font-size:12px;color:var(--redup)">Refund penuh memblokir kode yang belum dipakai. Lisensi yang sudah aktif tidak dapat dicabut (verifikasi offline).</p>' : '') +
    '<h3>Riwayat perubahan</h3>' + tabel([['TIMESTAMP', 'Waktu'], ['TAHAP', 'Tahap'], ['KETERANGAN', 'Keterangan'], ['OLEH', 'Oleh']], r.riwayat));
  form('fb', 'bayarCatat', { ORDER_ID: id, kunci: acak().slice(0, 40) }, beres('Pembayaran dicatat.', lagi));
  form('fu', 'orderUbah', { ORDER_ID: id }, beres('Pesanan diubah.', lagi));
  form('fx', 'orderBatal', { ORDER_ID: id }, beres('Pesanan dibatalkan.', lagi));
  form('fr', 'refund', { ORDER_ID: id, kunci: acak().slice(0, 40) }, function (x) { pesan(x.lisensiAktifTidakDicabut ? 'Refund dicatat. ' + x.lisensiAktifTidakDicabut + ' lisensi aktif tidak dicabut.' : 'Refund dicatat.'); lagi(); });
  [['#fr', 'Proses refund? Tindakan ini tidak bisa dibatalkan.'], ['#fx', 'Batalkan pesanan ini?']].forEach(function (k) {
    var fm = $(k[0]); if (!fm) return; var asli = fm.onsubmit;
    fm.onsubmit = function (ev) { if (confirm(k[1])) return asli.call(fm, ev); ev.preventDefault(); };
  });
  klik('[data-bukti]', function (x) { api('bayarBukti', { PAYMENT_ID: x.bukti }).then(function (b) {
    $('#bukti').innerHTML = b.mime === 'application/pdf' ? '<button class="k" id="unduhbukti">Unduh bukti PDF</button>' : '<img alt="Bukti pembayaran" style="max-width:100%;max-height:420px;border:1px solid var(--garis);border-radius:8px" src="data:' + e(b.mime) + ';base64,' + e(b.data) + '">';
    if ($('#unduhbukti')) $('#unduhbukti').onclick = function () { unduh('bukti.pdf', b.data, b.mime); };
  }, gagal); });
  klik('[data-ver]', function (x) { var j = prompt('Jumlah yang benar-benar diterima (cek mutasi rekening):', x.j); if (j !== null) api('bayarVerifikasi', { PAYMENT_ID: x.ver, JUMLAH: j.replace(/\D/g, '') }).then(beres('Pembayaran diverifikasi.', lagi), gagal); });
  klik('[data-tolak]', function (x) { var a = prompt('Alasan penolakan (terlihat oleh pembeli):'); if (a) api('bayarTolak', { PAYMENT_ID: x.tolak, alasan: a }).then(beres('Pembayaran ditolak.', lagi), gagal); });
  var tampilKode = function (list) {
    var teks = list.map(function (l) { return l.PRODUCT_NAME + ': ' + (l.kode || '(diblokir)'); }).join('\n');
    $('#kodes').innerHTML = list.map(function (l) { return '<div>' + e(l.PRODUCT_NAME) + '<div class="kode">' + e(l.kode || 'Diblokir') + '</div></div>'; }).join('') + '<a class="tombol u" target="_blank" rel="noopener noreferrer" href="' + e(tautWa(o.PHONE, isiTemplate(wa.template.TPL_WA_LISENSI, Object.assign({}, data, { kode: teks })))) + '">Kirim kode via WhatsApp</a>';
  };
  if ($('#terbit')) $('#terbit').onclick = function () { this.disabled = true; api('terbitkanLisensi', { ORDER_ID: id, entropi: acak() }).then(function () { pesan('Lisensi diterbitkan.'); lagi(); }, gagal); };
  if ($('#lihatkode')) $('#lihatkode').onclick = function () { api('kodeOrder', { ORDER_ID: id }).then(tampilKode, gagal); };
  var proses = function (tanpaFile) { api('kirimProses', { ORDER_ID: id, tanpaFile: tanpaFile ? 'YA' : '' }).then(beres('Pengiriman dicatat. File tersedia di portal pelanggan.', lagi), function (x) {
    if (x.message.indexOf('FILE_BELUM_ADA:') === 0) { if (confirm('Belum ada file installer untuk: ' + x.message.slice(15) + '. Tetap kirim tanpa file?')) proses(true); return; }
    gagal(x);
  }); };
  if ($('#kirim')) $('#kirim').onclick = function () { proses(false); };
  if ($('#terima')) $('#terima').onclick = function () { api('kirimTerima', { ORDER_ID: id }).then(beres('Pesanan selesai.', lagi), gagal); };
  var kepalaNota = '<img alt="DEVVAPPS" src="' + LOGO.kata + '" style="width:160px"><h2>' + e(t.TOKO_NAMA) + '</h2><p>' + e(t.TOKO_EMAIL) + ' ' + e(t.TOKO_WA) + '</p>';
  $('#inv').onclick = function () {
    cetak(kepalaNota + '<h3>INVOICE ' + e(id) + '</h3><p>' + e(tg(o.TANGGAL)) + '<br>Kepada: ' + e(o.NAMA_PEMBELI) + ' ' + e(o.NAMA_USAHA) + '</p><table><tr><th>Produk</th><th>Paket</th><th>Qty</th><th>Harga</th><th>Subtotal</th></tr>' + r.detail.map(function (d) { return '<tr><td>' + e(d.PRODUCT_NAME) + '</td><td>' + e(d.NAMA_PAKET) + '</td><td>' + e(d.QTY) + '</td><td>' + rp(d.HARGA_SATUAN) + '</td><td>' + rp(d.SUBTOTAL) + '</td></tr>'; }).join('') + '</table><p style="text-align:right">Diskon ' + rp(o.DISKON) + '<br><b>Total ' + rp(o.TOTAL) + '</b><br>Dibayar ' + rp(o.DIBAYAR) + '<br>Sisa ' + rp(o.SISA) + '</p><p>Status: ' + e(o.STATUS_BAYAR.replace(/_/g, ' ')) + '</p>');
  };
  $('#struk').onclick = function () {
    var byr = r.bayar.filter(function (p) { return p.STATUS === 'DIVERIFIKASI'; });
    if (!byr.length) return pesan('Belum ada pembayaran terverifikasi.', true);
    cetak('<div style="max-width:76mm;font-family:monospace">' + kepalaNota + '<p>BUKTI PEMBAYARAN<br>' + e(id) + '<br>' + e(o.NAMA_PEMBELI) + '</p>' + r.detail.map(function (d) { return e(d.PRODUCT_NAME) + '<br>' + e(d.QTY) + ' x ' + rp(d.HARGA_SATUAN) + ' = ' + rp(d.SUBTOTAL) + '<br>'; }).join('') + '<hr>Diskon ' + rp(o.DISKON) + '<br>Total ' + rp(o.TOTAL) + '<br>' + byr.map(function (p) { return e(p.METODE) + ' ' + rp(p.JUMLAH) + (p.UANG_DITERIMA ? '<br>Diterima ' + rp(p.UANG_DITERIMA) + '<br>Kembali ' + rp(p.KEMBALIAN) : '') + '<br>' + e(tg(p.TANGGAL_VERIFIKASI, true)); }).join('<br>') + '<hr>Terima kasih</div>');
  };
}

Halaman.bayar = function (tampil, filter) {
  filter = filter === undefined ? 'MENUNGGU_VERIFIKASI' : filter;
  api('bayarList', { status: filter }).then(function (d) {
    tampil('<div class="alat">' + pilih('st', 'Status', [{ v: '', t: 'Semua' }, 'MENUNGGU_VERIFIKASI', 'DIVERIFIKASI', 'DITOLAK'], filter) + '</div><div class="kartu">' + tabel([['TANGGAL', 'Tanggal'], ['ORDER_ID', 'Pesanan'], ['NAMA_PEMBELI', 'Pelanggan'], ['METODE', 'Metode'], ['JUMLAH', 'Jumlah'], ['TOTAL_ORDER', 'Total order'], ['BUKTI', 'Bukti'], ['STATUS', 'Status']], d, function (p) { return '<button class="k" data-o="' + e(p.ORDER_ID) + '">Periksa</button>'; }) + '</div>');
    $('[name=st]').onchange = function () { Halaman.bayar(tampil, this.value); };
    klik('[data-o]', function (x) { bukaOrder(x.o); });
  }, gagal);
};
Halaman.kirim = function (tampil) {
  api('kirimList').then(function (d) {
    tampil('<div class="kartu">' + tabel([['ORDER_ID', 'Pesanan'], ['NAMA_PEMBELI', 'Pelanggan'], ['STATUS_LISENSI', 'Lisensi'], ['STATUS_KIRIM', 'Pengiriman'], ['METODE', 'Metode'], ['DIKIRIM_AT', 'Dikirim'], ['DITERIMA_AT', 'Diterima']], d, function (p) { return '<button class="k" data-o="' + e(p.ORDER_ID) + '">Proses</button>'; }) + '</div>');
    klik('[data-o]', function (x) { bukaOrder(x.o); });
  }, gagal);
};

/* ---------- Toko dan paket ---------- */
Halaman.katalog = function (tampil) {
  api('katalogAdmin').then(function (d) {
    var lagi = function () { tutup(); buka('katalog'); };
    tampil('<div class="kartu">' + tabel([['PRODUCT_CODE', 'Kode'], ['PRODUCT_NAME', 'Produk'], ['CURRENT_VERSION', 'Versi'], ['publikasi', 'Tampil di toko'], ['paketnya', 'Paket harga']], d.produk.map(function (p) { return Object.assign({ publikasi: p.toko && p.toko.PUBLIKASI === 'YA' ? 'YA' : 'TIDAK', paketnya: p.paket.map(function (k) { return k.NAMA_PAKET + ' ' + rp(k.HARGA_BERLAKU); }).join(', ') || '-' }, p); }), function (p, i) {
      return boleh('tokoProdukSimpan') ? '<button class="k" data-t="' + i + '">Halaman toko</button> <button class="k" data-k="' + i + '">Paket harga</button> <button class="k" data-dup="' + i + '">Duplikasi</button>' : ''; }) + '</div>' +
      (boleh('kategoriSimpan') ? '<form class="kartu" id="fkat"><h2>Kategori produk</h2><p>' + d.kategori.map(function (k) { return lencana(k.NAMA); }).join(' ') + '</p><div class="alat"><input name="NAMA" placeholder="Nama kategori baru" required aria-label="Nama kategori"><button type="submit">Tambah kategori</button></div></form>' : ''));
    form('fkat', 'kategoriSimpan', null, beres('Kategori ditambah.', lagi));
    klik('[data-t]', function (x) {
      var p = d.produk[x.t], s = p.toko || { JUDUL: p.PRODUCT_NAME, BUTUH_LISENSI: 'YA' };
      modal('Halaman toko ' + p.PRODUCT_CODE, '<form id="ft"><div class="kisi">' + f('JUDUL', 'Judul produk', s.JUDUL, 'required') + f('DESKRIPSI_SINGKAT', 'Deskripsi singkat', s.DESKRIPSI_SINGKAT, 'required maxlength="250"') + pilih('KATEGORI_ID', 'Kategori', [{ v: '', t: '- tanpa kategori -' }].concat(d.kategori.map(function (k) { return { v: k.KATEGORI_ID, t: k.NAMA }; })), s.KATEGORI_ID) + pilih('PUBLIKASI', 'Tampilkan di toko', ['TIDAK', 'YA'], s.PUBLIKASI) + pilih('UNGGULAN', 'Produk unggulan', ['TIDAK', 'YA'], s.UNGGULAN) + pilih('BUTUH_LISENSI', 'Butuh lisensi', ['YA', 'TIDAK'], s.BUTUH_LISENSI) + f('LINK_DOKUMENTASI', 'Link dokumentasi (https)', s.LINK_DOKUMENTASI) + f('LINK_DUKUNGAN', 'Link dukungan (https)', s.LINK_DUKUNGAN) + '</div>' +
        area('DESKRIPSI_LENGKAP', 'Deskripsi lengkap', s.DESKRIPSI_LENGKAP, 4) + area('FITUR', 'Fitur utama (satu per baris)', s.FITUR) + area('MANFAAT', 'Manfaat (satu per baris)', s.MANFAAT) + area('SPESIFIKASI', 'Spesifikasi (satu per baris)', s.SPESIFIKASI) + area('KEBUTUHAN_SISTEM', 'Persyaratan penggunaan (satu per baris)', s.KEBUTUHAN_SISTEM) + area('FAQ', 'FAQ (satu per baris: Pertanyaan | Jawaban)', s.FAQ) + area('GAMBAR', 'Link foto produk, satu per baris (https atau tautan Google Drive yang dibagikan)', s.GAMBAR, 2) + '<button class="u" type="submit">Simpan</button></form>');
      form('ft', 'tokoProdukSimpan', { PRODUCT_CODE: p.PRODUCT_CODE }, beres('Halaman toko disimpan.', lagi));
    });
    klik('[data-k]', function (x) {
      var p = d.produk[x.k];
      var isi = function (k) {
        modal('Paket harga ' + p.PRODUCT_CODE, tabel([['NAMA_PAKET', 'Paket'], ['HARGA', 'Harga'], ['HARGA_PROMO', 'Harga promo'], ['JUMLAH_LISENSI', 'Lisensi'], ['STATUS', 'Status']], p.paket, function (q, i) { return '<button class="k" data-ep="' + i + '">Ubah</button>'; }) +
          '<form id="fp"><h3>' + (k.PAKET_ID ? 'Ubah paket' : 'Tambah paket') + '</h3><input type="hidden" name="PAKET_ID" value="' + e(k.PAKET_ID) + '"><div class="kisi">' + f('NAMA_PAKET', 'Nama paket', k.NAMA_PAKET, 'required') + f('HARGA', 'Harga normal (Rp)', k.HARGA, 'required inputmode="numeric"') + f('HARGA_PROMO', 'Harga promo (kosong = tanpa)', k.HARGA_PROMO, 'inputmode="numeric"') + f('PROMO_SAMPAI', 'Promo sampai', k.PROMO_SAMPAI, 'type="date"') + f('JUMLAH_LISENSI', 'Jumlah lisensi per paket', k.JUMLAH_LISENSI || 1, 'type="number" min="1" max="50"') + f('BIAYA_LANGSUNG', 'Biaya langsung per paket (HPP)', k.BIAYA_LANGSUNG || 0, 'inputmode="numeric"') + f('URUTAN', 'Urutan', k.URUTAN || 1, 'type="number"') + pilih('STATUS', 'Status', ['AKTIF', 'NONAKTIF'], k.STATUS) + '</div>' + f('DESKRIPSI', 'Keterangan paket', k.DESKRIPSI) + '<button class="u" type="submit">Simpan paket</button></form>');
        klik('[data-ep]', function (y) { isi(p.paket[y.ep]); });
        form('fp', 'paketSimpan', { PRODUCT_CODE: p.PRODUCT_CODE }, beres('Paket disimpan.', lagi));
      };
      isi({});
    });
    klik('[data-dup]', function (x) {
      var p = d.produk[x.dup];
      modal('Duplikasi ' + p.PRODUCT_CODE, '<form id="fd">' + f('KODE_BARU', 'PRODUCT_CODE baru', '', 'required') + f('NAMA_BARU', 'Nama produk baru', p.PRODUCT_NAME + ' Baru', 'required') + '<p>Salinan tidak otomatis tampil di toko.</p><button class="u" type="submit">Duplikasi</button></form>');
      form('fd', 'produkDuplikat', { PRODUCT_CODE: p.PRODUCT_CODE }, beres('Produk diduplikasi.', lagi));
    });
  }, gagal);
};
Halaman.file = function (tampil) {
  Promise.all([api('produkList'), api('fileList')]).then(function (h) {
    var d = h[1], JENIS = ['INSTALLER', 'DOKUMENTASI', 'PANDUAN_INSTALASI', 'PANDUAN_AKTIVASI', 'DUKUNGAN'];
    tampil('<div class="kartu">' + tabel([['PRODUCT_CODE', 'Produk'], ['VERSI', 'Versi'], ['JENIS', 'Jenis'], ['JUDUL', 'Judul'], ['STATUS', 'Status']], d, function (x, i) { return boleh('fileSimpan') ? '<button class="k" data-e="' + i + '">Ubah</button>' : ''; }) + '</div>' + (boleh('fileSimpan') ? '<form class="kartu" id="fm"></form>' : ''));
    if (!boleh('fileSimpan')) return;
    var isi = function (x) {
      $('#fm').innerHTML = '<h2>' + (x.FILE_ID ? 'Ubah file' : 'Tambah file') + '</h2><p>Unggah hanya paket untuk PEMBELI. Jangan pernah source code penjual, kunci privat, database penerbit, atau generator lisensi.</p><input type="hidden" name="FILE_ID" value="' + e(x.FILE_ID) + '"><div class="kisi">' + pilih('PRODUCT_CODE', 'Produk', h[0].produk.map(function (p) { return p.PRODUCT_CODE; }), x.PRODUCT_CODE) + f('VERSI', 'Versi', x.VERSI, 'required') + pilih('JENIS', 'Jenis', JENIS, x.JENIS) + f('JUDUL', 'Judul', x.JUDUL, 'required') + f('URL', 'Link https', x.URL, 'required') + pilih('STATUS', 'Status', ['AKTIF', 'NONAKTIF'], x.STATUS) + '</div><button class="u" type="submit">Simpan file</button>';
    };
    isi({}); klik('[data-e]', function (y) { isi(d[y.e]); $('#fm').scrollIntoView(); });
    form('fm', 'fileSimpan', null, beres('File disimpan.', function () { buka('file'); }));
  }, gagal);
};

/* ---------- Pengadaan ---------- */
Halaman.vendor = function (tampil) {
  api('vendorList').then(function (d) {
    tampil('<div class="kartu">' + tabel([['NAMA', 'Vendor'], ['KATEGORI', 'Kategori'], ['KONTAK', 'Kontak'], ['WHATSAPP', 'WhatsApp'], ['EMAIL', 'Email'], ['STATUS', 'Status']], d.vendor, function (x, i) { return boleh('vendorSimpan') ? '<button class="k" data-e="' + i + '">Ubah</button>' : ''; }) + '</div>' + (boleh('vendorSimpan') ? '<form class="kartu" id="fm"></form>' : ''));
    if (!boleh('vendorSimpan')) return;
    var isi = function (v) { $('#fm').innerHTML = '<h2>' + (v.VENDOR_ID ? 'Ubah vendor' : 'Tambah vendor') + '</h2><input type="hidden" name="VENDOR_ID" value="' + e(v.VENDOR_ID) + '"><div class="kisi">' + f('NAMA', 'Nama vendor', v.NAMA, 'required') + pilih('KATEGORI', 'Kategori', d.kategori, v.KATEGORI) + f('KONTAK', 'Kontak', v.KONTAK) + f('WHATSAPP', 'WhatsApp', v.WHATSAPP) + f('EMAIL', 'Email', v.EMAIL) + f('ALAMAT', 'Alamat', v.ALAMAT) + f('REKENING', 'Informasi rekening', v.REKENING) + f('CATATAN', 'Catatan', v.CATATAN) + pilih('STATUS', 'Status', ['AKTIF', 'NONAKTIF'], v.STATUS) + '</div><button class="u" type="submit">Simpan vendor</button>'; };
    isi({}); klik('[data-e]', function (y) { isi(d.vendor[y.e]); $('#fm').scrollIntoView(); });
    form('fm', 'vendorSimpan', null, beres('Vendor disimpan.', function () { buka('vendor'); }));
  }, gagal);
};
Halaman.pr = function (tampil) {
  Promise.all([api('prList'), boleh('keluarList') ? api('keluarList') : Promise.resolve({ kategori: [] })]).then(function (h) {
    var lagi = function () { buka('pr'); };
    tampil('<div class="kartu">' + tabel([['PR_ID', 'Nomor'], ['TANGGAL', 'Tanggal'], ['PENGAJU', 'Pengaju'], ['KATEGORI', 'Kategori'], ['KEBUTUHAN', 'Kebutuhan'], ['ESTIMASI', 'Estimasi'], ['STATUS', 'Status']], h[0], function (x) { return x.STATUS === 'DIAJUKAN' && boleh('prPutuskan') ? '<button class="k u" data-s="' + e(x.PR_ID) + '">Setujui</button> <button class="k m" data-n="' + e(x.PR_ID) + '">Tolak</button>' : ''; }) + '</div>' +
      (boleh('prSimpan') ? '<form class="kartu" id="fm"><h2>Ajukan permintaan</h2><div class="kisi">' + f('TANGGAL', 'Tanggal', hariIni(), 'type="date"') + pilih('KATEGORI', 'Kategori', h[1].kategori) + f('KEBUTUHAN', 'Nama kebutuhan', '', 'required') + f('ESTIMASI', 'Estimasi biaya (Rp)', '', 'required inputmode="numeric"') + f('ALASAN', 'Alasan', '', 'required') + '</div><button class="u" type="submit">Ajukan</button></form>' : ''));
    form('fm', 'prSimpan', null, beres('Permintaan diajukan.', lagi));
    klik('[data-s]', function (x) { api('prPutuskan', { PR_ID: x.s, setuju: 'YA' }).then(beres('Disetujui.', lagi), gagal); });
    klik('[data-n]', function (x) { if (confirm('Tolak permintaan ini?')) api('prPutuskan', { PR_ID: x.n }).then(beres('Ditolak.', lagi), gagal); });
  }, gagal);
};
Halaman.po = function (tampil) {
  Promise.all([api('poList'), api('vendorList'), api('keluarList'), api('prList')]).then(function (h) {
    var lagi = function () { tutup(); buka('po'); };
    var baris = ''; for (var i = 0; i < 5; i++) baris += '<div class="kisi">' + f('ITEM' + i, 'Kebutuhan ' + (i + 1), '', i ? '' : 'required') + f('HARGA' + i, 'Harga', '', 'inputmode="numeric"') + f('QTY' + i, 'Qty', i ? '' : '1', 'inputmode="numeric"') + '</div>';
    tampil('<div class="kartu">' + tabel([['PO_ID', 'Nomor'], ['TANGGAL', 'Tanggal'], ['VENDOR', 'Vendor'], ['TOTAL', 'Total'], ['DIBAYAR', 'Dibayar'], ['SALDO', 'Saldo utang'], ['STATUS', 'Status']], h[0], function (x) { return '<button class="k" data-p="' + e(x.PO_ID) + '">Rincian</button>'; }) + '</div>' +
      (boleh('poSimpan') ? '<form class="kartu" id="fm"><h2>Buat Purchase Order</h2><div class="kisi">' + pilih('VENDOR_ID', 'Vendor', h[1].vendor.map(function (v) { return { v: v.VENDOR_ID, t: v.NAMA }; })) + pilih('PR_ID', 'Dari permintaan disetujui', [{ v: '', t: '- tanpa PR -' }].concat(h[3].filter(function (p) { return p.STATUS === 'DISETUJUI'; }).map(function (p) { return { v: p.PR_ID, t: p.PR_ID + ' ' + p.KEBUTUHAN }; }))) + pilih('KATEGORI', 'Kategori biaya', h[2].kategori) + f('TANGGAL', 'Tanggal', hariIni(), 'type="date"') + f('TERMIN', 'Termin pembayaran', '') + f('DISKON', 'Diskon', '0') + f('BIAYA_TAMBAHAN', 'Biaya tambahan', '0') + f('CATATAN', 'Catatan', '') + '</div>' + baris + '<button class="u" type="submit">Simpan sebagai draf</button></form>' : ''));
    if ($('#fm')) $('#fm').onsubmit = function (ev) {
      ev.preventDefault(); var d = isian(this), b = this.querySelector('button'); b.disabled = true; d.items = [];
      for (var i = 0; i < 5; i++) if (d['ITEM' + i]) d.items.push({ ITEM: d['ITEM' + i], HARGA: d['HARGA' + i], QTY: d['QTY' + i] || '1' });
      api('poSimpan', d).then(beres('PO dibuat.', lagi), function (x) { b.disabled = false; gagal(x); });
    };
    var rinci = function (id) { api('poDetail', { PO_ID: id }).then(function (r) {
      var p = r.po, ulang = function () { buka('po'); rinci(id); };
      modal('PO ' + id, '<p>' + lencana(p.STATUS) + ' Total <b>' + rp(p.TOTAL) + '</b>. ' + e(p.TERMIN) + '</p>' + tabel([['ITEM', 'Kebutuhan'], ['HARGA', 'Harga'], ['QTY', 'Qty'], ['SUBTOTAL', 'Subtotal']], r.item) + '<h3>Pembayaran</h3>' + tabel([['TANGGAL', 'Tanggal'], ['METODE', 'Metode'], ['JUMLAH', 'Jumlah'], ['BUKTI', 'Bukti']], r.bayar) +
        (boleh('poStatus') && p.STATUS === 'DRAFT' ? '<button class="u" data-st="DITERBITKAN">Terbitkan PO</button> ' : '') + (boleh('poStatus') && p.STATUS === 'DITERBITKAN' ? '<button class="u" data-st="SELESAI">Tandai selesai</button> ' : '') + (boleh('poStatus') && /DRAFT|DITERBITKAN/.test(p.STATUS) ? '<button class="m" data-st="BATAL">Batalkan</button>' : '') +
        (boleh('poBayar') && /DITERBITKAN|SELESAI/.test(p.STATUS) ? '<form id="fb" class="kisi">' + f('JUMLAH', 'Bayar (Rp)', '', 'required inputmode="numeric"') + f('TANGGAL', 'Tanggal', hariIni(), 'type="date"') + pilih('METODE', 'Metode', METODE) + f('BUKTI', 'Link bukti (https)', '') + '<div><button class="u" type="submit">Catat pembayaran</button></div></form>' : ''));
      klik('[data-st]', function (x) { if (x.st === 'BATAL' && !confirm('Batalkan PO ini?')) return; api('poStatus', { PO_ID: id, STATUS: x.st }).then(beres('Status PO diubah.', ulang), gagal); });
      form('fb', 'poBayar', { PO_ID: id, kunci: acak().slice(0, 40) }, beres('Pembayaran vendor dicatat.', ulang));
    }, gagal); };
    klik('[data-p]', function (x) { rinci(x.p); });
  }, gagal);
};
Halaman.pengeluaran = function (tampil) {
  Promise.all([api('keluarList'), api('vendorList')]).then(function (h) {
    var lagi = function () { buka('pengeluaran'); };
    tampil('<div class="kartu">' + tabel([['EXPENSE_ID', 'Nomor'], ['TANGGAL', 'Tanggal'], ['KATEGORI', 'Kategori'], ['VENDOR', 'Vendor'], ['DESKRIPSI', 'Deskripsi'], ['NOMINAL', 'Nominal'], ['METODE', 'Metode'], ['PETUGAS', 'Petugas'], ['STATUS', 'Status']], h[0].data, function (x) { return x.STATUS === 'AKTIF' && boleh('keluarBatal') ? '<button class="k m" data-b="' + e(x.EXPENSE_ID) + '">Batalkan</button>' : ''; }) + '</div>' +
      (boleh('keluarSimpan') ? '<form class="kartu" id="fm"><h2>Catat pengeluaran (tanpa PO)</h2><p>Pembelian ber-PO dibayar dari menu Purchase Order agar tidak terhitung dua kali.</p><div class="kisi">' + f('TANGGAL', 'Tanggal', hariIni(), 'type="date"') + pilih('KATEGORI', 'Kategori', h[0].kategori) + pilih('VENDOR_ID', 'Vendor', [{ v: '', t: '-' }].concat(h[1].vendor.map(function (v) { return { v: v.VENDOR_ID, t: v.NAMA }; }))) + f('DESKRIPSI', 'Deskripsi', '', 'required') + f('NOMINAL', 'Nominal (Rp)', '', 'required inputmode="numeric"') + pilih('METODE', 'Metode', METODE) + f('BUKTI', 'Link bukti (https)', '') + '</div><button class="u" type="submit">Simpan</button></form>' : ''));
    form('fm', 'keluarSimpan', { kunci: acak().slice(0, 40) }, beres('Pengeluaran dicatat.', lagi));
    klik('[data-b]', function (x) { var a = prompt('Alasan pembatalan:'); if (a) api('keluarBatal', { EXPENSE_ID: x.b, alasan: a }).then(beres('Dibatalkan.', lagi), gagal); });
  }, gagal);
};

/* ---------- Laporan ---------- */
Halaman.laporan = function (tampil, filter) {
  filter = filter || { dari: hariIni().slice(0, 8) + '01', sampai: hariIni(), tabel: 'harian' };
  api('laporan', filter).then(function (d) {
    var t = d.tabel[filter.tabel];
    tampil('<form class="alat" id="cari"><input type="date" name="dari" value="' + e(d.dari) + '" aria-label="Dari"><input type="date" name="sampai" value="' + e(d.sampai) + '" aria-label="Sampai">' + pilih('tabel', '', Object.keys(d.tabel).map(function (k) { return { v: k, t: d.tabel[k].judul }; }), filter.tabel) + '<button class="u" type="submit">Tampilkan</button><button type="button" id="xlsx">Ekspor Excel</button><button type="button" id="pdf">Cetak / PDF</button></form>' +
      '<div class="kartu" id="lap"><h2>' + e(t.judul) + '</h2>' + tabel(t.kolom.map(function (k) { return [k, k.charAt(0).toUpperCase() + k.slice(1)]; }), t.baris) + '</div>');
    $('#cari').onsubmit = function (ev) { ev.preventDefault(); Halaman.laporan(tampil, isian(this)); };
    $('[name=tabel]').onchange = function () { Halaman.laporan(tampil, isian($('#cari'))); };
    $('#xlsx').onclick = function () { api('laporanXlsx', filter).then(function (r) { unduh(r.nama, r.data, 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'); }, gagal); };
    $('#pdf').onclick = function () {
      cetak('<h2>' + e(t.judul) + '</h2><p>' + e(tg(d.dari)) + ' sampai ' + e(tg(d.sampai)) + '</p><table><tr>' + t.kolom.map(function (k) { return '<th>' + e(k) + '</th>'; }).join('') + '</tr>' + t.baris.map(function (b) { return '<tr>' + t.kolom.map(function (k) { return sel(k, b[k]); }).join('') + '</tr>'; }).join('') + '</table>');
    };
  }, gagal);
};

/* ---------- Pengaturan toko ---------- */
Halaman.toko = function (tampil) {
  api('tokoPengaturan').then(function (d) {
    var t = d.toko, sa = ME.peran === 'SUPERADMIN', kunciAttr = sa ? '' : 'readonly';
    tampil('<form class="kartu" id="fm"><h2>Identitas</h2><div class="kisi">' + f('TOKO_NAMA', 'Nama toko', t.TOKO_NAMA, 'required') + f('TOKO_TAGLINE', 'Tagline', t.TOKO_TAGLINE) + f('TOKO_LOGO', 'Link logo https', t.TOKO_LOGO) + f('TOKO_WA', 'WhatsApp layanan', t.TOKO_WA) + f('TOKO_EMAIL', 'Email', t.TOKO_EMAIL) + f('BATAS_BAYAR_JAM', 'Batas bayar (jam)', t.BATAS_BAYAR_JAM || 24) + '</div>' + area('TOKO_TENTANG', 'Tentang penerbit', t.TOKO_TENTANG) + area('TOKO_KEUNGGULAN', 'Keunggulan (satu per baris)', t.TOKO_KEUNGGULAN) + area('TOKO_CARA_BELI', 'Cara pembelian (satu langkah per baris)', t.TOKO_CARA_BELI) + area('TOKO_FAQ', 'FAQ (Pertanyaan | Jawaban)', t.TOKO_FAQ) +
      '<h2>Pembayaran' + (sa ? '' : ' (hanya SUPERADMIN)') + '</h2><div class="kisi">' + f('REK_BANK', 'Nama bank', t.REK_BANK, kunciAttr) + f('REK_NOMOR', 'Nomor rekening', t.REK_NOMOR, kunciAttr) + f('REK_NAMA', 'Nama penerima', t.REK_NAMA, kunciAttr) + f('QRIS_GAMBAR', 'Link gambar QRIS https', t.QRIS_GAMBAR, kunciAttr) + f('METODE_LAIN', 'Metode lain', t.METODE_LAIN, kunciAttr) + f('INSTRUKSI_BAYAR', 'Instruksi pembayaran', t.INSTRUKSI_BAYAR, kunciAttr) + '</div><h2>Template WhatsApp</h2><p>Variabel: {nama} {order} {total} {batas} {rekening} {kode}</p>' + Object.keys(d.template).map(function (k) { return area(k, k.replace('TPL_WA_', ''), d.template[k], 2); }).join('') + '<button class="u" type="submit">Simpan pengaturan</button></form>');
    form('fm', 'tokoPengaturanSimpan', null, beres('Pengaturan toko disimpan.', function () { buka('toko'); }));
  }, gagal);
};
/* Awal: lanjutkan sesi tab ini bila ada. Server tetap memeriksa token pada tiap permintaan. */
(function () {
  HAL = halamanDariAlamat() || 'dashboard';
  var s = UPMS.baca('admin');
  if (s && s.T && s.ME && s.ME.izin) { T = s.T; ME = s.ME; if (ME.wajibGanti) layarSandi(); else rangka(); } else layarMasuk();
})();
