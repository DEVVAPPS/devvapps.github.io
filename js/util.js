function $(s) { return document.querySelector(s); }
function $$(s) { return Array.prototype.slice.call(document.querySelectorAll(s)); }
function e(v) { return String(v === undefined || v === null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function rp(n) { var x = Math.round(Number(n) || 0); return (x < 0 ? '-' : '') + 'Rp' + String(Math.abs(x)).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
var BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
function tg(v, jam) { var m = String(v || '').match(/^(\d{4})-(\d\d)-(\d\d)( \d\d:\d\d)?/); return m ? m[3] + ' ' + BULAN[m[2] - 1] + ' ' + m[1] + (jam && m[4] ? m[4] : '') : String(v || ''); }
function lencana(s) {
  var k = /^(DIBAYAR|DIVERIFIKASI|TERBIT|DITERIMA|ACTIVE|AKTIF|SELESAI|DISETUJUI|BERHASIL|YA)$/.test(s) ? 'ok' : /MENUNGGU|BELUM|DIAJUKAN|DRAFT|UNUSED|DIKIRIM|DITERBITKAN|DIPESAN|TRANSFER_APPROVED/.test(s) ? 'tunggu' : /DITOLAK|KADALUARSA|DIBATALKAN|BATAL|REFUND|BLOCKED|GAGAL|NONAKTIF/.test(s) ? 'buruk' : '';
  return '<span class="lencana ' + k + '">' + e(String(s || '-').replace(/_/g, ' ')) + '</span>';
}
function pesan(t, galat) { var p = $('#pesan'); p.textContent = t; p.className = galat ? 'galat' : ''; p.hidden = false; clearTimeout(p.w); p.w = setTimeout(function () { p.hidden = true; }, 6000); }
function acak() { var a = new Uint8Array(32); crypto.getRandomValues(a); return Array.prototype.map.call(a, function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''); }
function isian(form) { var o = {}; Array.prototype.forEach.call(form.elements, function (el) { if (el.name) o[el.name] = el.type === 'checkbox' ? (el.checked ? 'YA' : 'TIDAK') : el.value; }); return o; }
function f(nama, label, nilai, attr) { return '<label>' + e(label) + '<input name="' + nama + '" value="' + e(nilai) + '" ' + (attr || '') + '></label>'; }
function area(nama, label, nilai, baris) { return '<label>' + e(label) + '<textarea name="' + nama + '" rows="' + (baris || 3) + '">' + e(nilai) + '</textarea></label>'; }
function pilih(nama, label, opsi, nilai) { return '<label>' + e(label) + '<select name="' + nama + '">' + opsi.map(function (o) { var v = o.v !== undefined ? o.v : o, t = o.t !== undefined ? o.t : o; return '<option value="' + e(v) + '"' + (String(v) === String(nilai) ? ' selected' : '') + '>' + e(t) + '</option>'; }).join('') + '</select></label>'; }
var SIBUK = 0;
function sibuk(n) { SIBUK = Math.max(0, SIBUK + n); var m = $('#muat'); if (m) m.hidden = !SIBUK; }
/* 0812... / +62 812... / 812... -> 62812...; kosong bila tidak masuk akal */
/* Tautan berbagi Google Drive tidak bisa dipakai langsung di <img>. */
function urlGambar(u) { var m = String(u || '').match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?(?:export=\w+&)?id=)([\w-]{20,})/); return m ? 'https://drive.google.com/thumbnail?id=' + m[1] + '&sz=w800' : String(u || ''); }
function nomorWa(v) {
  var n = String(v || '').replace(/[^0-9]/g, '');
  if (n.charAt(0) === '0') n = '62' + n.slice(1); else if (n.charAt(0) === '8') n = '62' + n;
  return /^[1-9][0-9]{8,14}$/.test(n) ? n : '';
}
function tautWa(nomor, teks) { return 'https://wa.me/' + nomorWa(nomor) + '?text=' + encodeURIComponent(teks); }
function unduh(nama, b64, mime) {
  var bin = atob(b64), u = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
  var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([u], { type: mime })); a.download = nama; document.body.appendChild(a); a.click(); a.remove();
}
function cetak(html) { $('#cetak').innerHTML = html; document.body.classList.add('cetak'); window.print(); }
window.addEventListener('afterprint', function () { document.body.classList.remove('cetak'); });
