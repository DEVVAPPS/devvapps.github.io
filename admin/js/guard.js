/* Dimuat paling awal. Menampilkan galat pemuatan dan menolak ditampilkan di dalam frame
   (GitHub Pages tidak bisa mengirim header anti-clickjacking). */
if (window.top !== window.self) { document.documentElement.style.display = 'none'; try { window.top.location = window.location.href; } catch (e) {} }
window.onerror = function (m, u, b) {
  var t = document.createElement('p'); t.style.cssText = 'color:#b3261e;padding:12px';
  t.textContent = 'Halaman gagal dimuat: ' + m + ' (baris ' + b + ')';
  (document.body || document.documentElement).appendChild(t);
};
