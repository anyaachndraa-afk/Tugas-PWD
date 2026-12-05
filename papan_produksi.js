/* =====================================================================
   DOKUMENTASI JS
   Bagian:
     A. Navbar        -> pindah halaman via data-target
     B. Kanban        -> tombol Maju/Mundur, sisa hari, jumlah kartu
     C. Penyimpanan   -> fungsi simpan() (opsional, sambungkan ke backend)
   File ini dipanggil dari index.html lewat <script src="js/script.js">
   ===================================================================== */

/* ---------- A. NAVBAR: pindah halaman ----------
   Klik tombol -> tampilkan <section> sesuai data-target. */
const tombolMenu = document.querySelectorAll('.menu button');
const semuaHalaman = document.querySelectorAll('.halaman');

function bukaHalaman(idHalaman) {
  semuaHalaman.forEach(h => h.classList.toggle('aktif', h.id === idHalaman));
  tombolMenu.forEach(t => t.classList.toggle('aktif', t.dataset.target === idHalaman));
}
tombolMenu.forEach(t => t.addEventListener('click', () => bukaHalaman(t.dataset.target)));

/* ---------- B. KANBAN: Maju / Mundur ---------- */

/* Urutan tahap = urutan kolom. Tambah nama tahap baru di sini. */
const urutanTahap = ['ide', 'video', 'editing', 'tayang'];

const kolomPer = {};
document.querySelectorAll('.kolom').forEach(k => { kolomPer[k.dataset.tahap] = k; });

/* Hitung teks & warna sisa hari dari data-deadline pada kartu. */
function hitungSisa(kartu, tahap) {
  const label = kartu.querySelector('.sisa');

  if (tahap === 'tayang') {
    label.textContent = 'Tayang';
    label.className = 'sisa tayang';
    return;
  }

  const hariIni = new Date();
  hariIni.setHours(0, 0, 0, 0);
  const tenggat = new Date(kartu.dataset.deadline + 'T00:00:00');
  const selisih = Math.round((tenggat - hariIni) / 86400000);

  if (selisih < 0)        { label.textContent = `Terlambat ${-selisih} hari`; label.className = 'sisa mendesak'; }
  else if (selisih === 0) { label.textContent = 'Hari ini';                   label.className = 'sisa mendesak'; }
  else if (selisih === 1) { label.textContent = 'Besok';                      label.className = 'sisa mendesak'; }
  else if (selisih <= 7)  { label.textContent = `${selisih} hari lagi`;       label.className = 'sisa dekat'; }
  else                    { label.textContent = `${selisih} hari lagi`;       label.className = 'sisa aman'; }
}

/* Pasang tombol aksi. Kolom pertama tanpa Mundur, kolom terakhir tanpa Maju. */
function pasangTombol(kartu, tahap) {
  const lama = kartu.querySelector('.aksi');
  if (lama) lama.remove();

  const i = urutanTahap.indexOf(tahap);
  const aksi = document.createElement('div');
  aksi.className = 'aksi';
  if (i > 0) aksi.innerHTML += '<button class="btn-geser" data-arah="-1">← Mundur</button>';
  if (i < urutanTahap.length - 1) aksi.innerHTML += '<button class="btn-geser" data-arah="1">Maju →</button>';
  kartu.appendChild(aksi);
}

/* Segarkan seluruh papan: tombol, sisa hari, jumlah, pesan kosong. */
function segarkan() {
  urutanTahap.forEach(tahap => {
    const kolom = kolomPer[tahap];
    const isi = kolom.querySelector('.kolom-isi');
    const daftar = isi.querySelectorAll('.kartu');

    daftar.forEach(k => { pasangTombol(k, tahap); hitungSisa(k, tahap); });
    kolom.querySelector('.jumlah').textContent = daftar.length;

    const pesan = isi.querySelector('.kosong');
    if (pesan) pesan.remove();
    if (!daftar.length) isi.insertAdjacentHTML('beforeend', '<p class="kosong">Belum ada konten.</p>');
  });
  simpan();
}

/* Satu listener untuk semua tombol Maju/Mundur (event delegation). */
document.getElementById('papan').addEventListener('click', e => {
  const tombol = e.target.closest('.btn-geser');
  if (!tombol) return;

  const kartu = tombol.closest('.kartu');
  const tahapSekarang = kartu.closest('.kolom').dataset.tahap;
  const tahapBaru = urutanTahap[urutanTahap.indexOf(tahapSekarang) + Number(tombol.dataset.arah)];

  kolomPer[tahapBaru].querySelector('.kolom-isi').appendChild(kartu);
  segarkan();
});

/* ---------- C. PENYIMPANAN (opsional) ----------
   Dipanggil setiap kali kartu dipindah. Ganti isinya dengan
   localStorage atau panggilan API. Contoh:

   const data = [...document.querySelectorAll('.kartu')].map(k => ({
     judul: k.querySelector('.judul').textContent,
     tahap: k.closest('.kolom').dataset.tahap,
     deadline: k.dataset.deadline
   }));
   fetch('/api/konten', { method: 'POST', body: JSON.stringify(data) });
*/
function simpan() {}

segarkan(); // jalankan saat halaman dibuka