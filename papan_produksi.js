/* =====================================================================
   DOKUMENTASI JS
   Bagian:
     A. Navbar        -> pindah halaman via data-target
     B. Kanban        -> tombol Maju/Mundur, sisa hari, jumlah kartu
     C. Penyimpanan   -> fungsi simpan() (opsional, sambungkan ke backend)
   File ini dipanggil dari index.html lewat <script src="js/script.js">
   ===================================================================== */

/* ---------- A. NAVBAR: pindah halaman ----------
   Klik tautan navbar -> tampilkan <section> sesuai hash tujuan. */
const petaHalaman = {
  '#beranda': 'halaman-beranda',
  '#kelola-konten': 'halaman-kelola',
  '#rekap-dan-data': 'halaman-rekap',
};

function bukaHalaman(idHalaman) {
  document.querySelectorAll('.halaman').forEach(h => {
    h.classList.toggle('aktif', h.id === idHalaman);
  });

  document.querySelectorAll('.navbar__link').forEach(link => {
    const aktif = petaHalaman[link.getAttribute('href')] === idHalaman;
    link.classList.toggle('is-active', aktif);
    if (aktif) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
}

document.addEventListener('click', e => {
  const tautan = e.target.closest('a[href^="#"]');
  if (!tautan) return;

  const idTujuan = petaHalaman[tautan.getAttribute('href')];
  if (!idTujuan) return;

  e.preventDefault();
  bukaHalaman(idTujuan);
});

/* ---------- B. KANBAN: Maju / Mundur ---------- */

/* Urutan tahap = urutan kolom. Tambah nama tahap baru di sini. */
const urutanTahap = ['ide', 'video', 'editing', 'tayang'];
const kolomPer = {};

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

/* ---------- C. PENYIMPANAN (opsional) ----------
   Dipanggil setiap kali kartu dipindah. Ganti isinya dengan
   localStorage atau panggilan API. */
function simpan() {}

/* Inisialisasi papan setelah Papan_Produksi.html dimuat ke index.html */
function initPapan() {
  const papan = document.getElementById('papan');
  if (!papan) return;

  document.querySelectorAll('.kolom').forEach(k => {
    kolomPer[k.dataset.tahap] = k;
  });

  if (!papan.dataset.siap) {
    papan.dataset.siap = 'true';
    papan.addEventListener('click', e => {
      const tombol = e.target.closest('.btn-geser');
      if (!tombol) return;

      const kartu = tombol.closest('.kartu');
      const tahapSekarang = kartu.closest('.kolom').dataset.tahap;
      const tahapBaru = urutanTahap[urutanTahap.indexOf(tahapSekarang) + Number(tombol.dataset.arah)];

      kolomPer[tahapBaru].querySelector('.kolom-isi').appendChild(kartu);
      segarkan();
    });
  }

  segarkan();
}

window.initPapan = initPapan;
initPapan();