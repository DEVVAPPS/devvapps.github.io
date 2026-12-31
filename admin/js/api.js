/* Satu-satunya jalan frontend ke backend. Kontrak: docs/API.md.
   POST dengan Content-Type text/plain agar browser tidak mengirim preflight OPTIONS (GAS tidak melayaninya).
   Token dikirim di badan permintaan, tanpa cookie. */
(function () {
  var C = window.UPMS_CONFIG || {};
  var URL_SAH = /^(https:\/\/script\.google\.com\/(a\/macros\/[\w.-]+|macros)\/s\/[\w-]+\/exec|http:\/\/(localhost|127\.0\.0\.1)(:\d+)?\/[\w\/-]*)$/;
  function salah(kode, pesan) { var e = new Error(pesan); e.kode = kode; return e; }
  var BELUM_PASTI = ' Permintaan mungkin sudah diproses; periksa dulu sebelum mengulang.';
  function panggil(app, aksi, data, token) {
    if (!URL_SAH.test(C.API_URL || '')) return Promise.reject(salah('CONFIG', 'Alamat backend belum diisi atau tidak valid (js/config.js).'));
    if (navigator.onLine === false) return Promise.reject(salah('OFFLINE', 'Anda sedang offline. Sambungkan internet lalu coba lagi.'));
    var henti = new AbortController(), batas = C.TIMEOUT_MS || 60000, habis = false;
    var jam = setTimeout(function () { habis = true; henti.abort(); }, batas);
    return fetch(C.API_URL, {
      method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, redirect: 'follow', credentials: 'omit', cache: 'no-store', referrerPolicy: 'no-referrer',
      signal: henti.signal, body: JSON.stringify({ api: 'v1', app: app, aksi: aksi, token: token || '', data: data || {} })
    }).then(function (r) { return r.text(); }).then(function (t) {
      clearTimeout(jam);
      var j; try { j = JSON.parse(t); } catch (e) { throw salah('INVALID_RESPONSE', 'Jawaban server tidak dikenali. Periksa URL /exec dan akses deployment ("Anyone").'); }
      if (j && j.success === true) return j.data;
      if (j && j.success === false && j.error) throw salah(j.error.code, j.error.message);
      throw salah('INVALID_RESPONSE', 'Jawaban server tidak sesuai kontrak API. Periksa versi deployment backend.');
    }, function () {
      clearTimeout(jam);
      if (habis) throw salah('TIMEOUT', 'Server tidak menjawab dalam ' + Math.round(batas / 1000) + ' detik.' + BELUM_PASTI);
      throw salah('NETWORK', 'Tidak dapat menghubungi server. Periksa internet, URL backend, dan akses deployment.' + BELUM_PASTI);
    });
  }
  /* Sesi disimpan per tab (hilang saat tab ditutup). Masa berlaku tetap ditentukan server. */
  function simpan(k, v) { try { v === null ? sessionStorage.removeItem('upms_' + k) : sessionStorage.setItem('upms_' + k, JSON.stringify(v)); } catch (e) {} }
  function baca(k) { try { return JSON.parse(sessionStorage.getItem('upms_' + k)); } catch (e) { return null; } }
  window.UPMS = { panggil: panggil, simpan: simpan, baca: baca };
})();
