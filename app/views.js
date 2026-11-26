// Views for Nusantara in Numbers. Each view renders into #app and is reached by a nav link.
import { META, POPULATION_TREND, GDP_TREND_USD, AGE_STRUCTURE, GDP_SECTORS, INFLATION_TREND, UNEMPLOYMENT_TREND, PROVINCES, ISLAND_TOTALS, SOURCES } from './data.js';
import { lineChart, barChart } from './charts.js';

const fmt = (n, d = 1) => n.toLocaleString('id-ID', { minimumFractionDigits: d, maximumFractionDigits: d });

function kpi(label, value, note, source) {
  return `<div class="kpi"><div class="kpi-label">${label}</div><div class="kpi-value">${value}</div><div class="kpi-note">${note}</div><div class="kpi-source">${source}</div></div>`;
}

function sourceLine(text) {
  return `<p class="source">${text}</p>`;
}

function chartCard(title, intro, chartNode) {
  const div = document.createElement('div');
  div.className = 'card';
  div.innerHTML = `<h2>${title}</h2><p class="muted">${intro}</p>`;
  div.appendChild(chartNode);
  return div;
}

export function viewOverview() {
  const root = document.createElement('div');
  root.innerHTML = `
    <h1>Indonesia dalam Angka</h1>
    <p class="lede">Situs statistik nasional Indonesia: populasi, perekonomian, dan wilayah — angka nyata dari BPS, Bank Indonesia, dan World Bank, lengkap dengan sumber dan tahunnya.</p>
    <div class="kpi-grid">
      ${kpi('Populasi', '281,6 juta', 'Estimasi pertengahan 2024', 'Sumber: BPS, 2024')}
      ${kpi('PDB', 'Rp22.138 triliun', '≈ US$1,4 triliun', 'Sumber: BPS & World Bank, 2024')}
      ${kpi('PDB per kapita', 'US$4.925', 'Naik dari US$4.784 pada 2022', 'Sumber: World Bank, 2024')}
      ${kpi('Inflasi', '1,57%', 'yoy, Desember 2024', 'Sumber: BPS, 2024')}
      ${kpi('Pengangguran', '4,91%', 'Tingkat pengangguran terbuka, Agustus 2024', 'Sumber: BPS, 2024')}
      ${kpi('Kemiskinan', '8,57%', 'September 2024', 'Sumber: BPS, 2024')}
    </div>
    <div class="callout"><p><strong>Pertumbuhan ekonomi 2024: 5,03%</strong> (BPS) — didorong konsumsi rumah tangga dan investasi, di tengah inflasi yang rendah.</p></div>`;
  root.appendChild(chartCard(
    'Pertumbuhan populasi 2010–2024',
    'Populasi Indonesia bertambah sekitar 44 juta jiwa dalam 14 tahun.',
    lineChart(POPULATION_TREND.map((p) => ({ label: String(p.year), value: p.value })), { valueLabel: (v) => fmt(v, 0), unit: ' jt' }),
  ));
  const popCard = root.querySelector('.card');
  popCard.insertAdjacentHTML('beforeend', sourceLine('Sumber: BPS — Sensus Penduduk 2010 & 2020, SUPAS 2015, proyeksi 2024.'));
  root.appendChild(chartCard(
    'PDB dalam dolar AS 2015–2024',
    'Ekonomi Indonesia menembus US$1,4 triliun pada 2024.',
    lineChart(GDP_TREND_USD.map((p) => ({ label: String(p.year), value: p.value })), { color: '#0e7c6b', valueLabel: (v) => 'US$' + fmt(v, 2), unit: ' T' }),
  ));
  root.querySelectorAll('.card')[1].insertAdjacentHTML('beforeend', sourceLine('Sumber: World Bank, World Development Indicators, 2024.'));
  const links = document.createElement('div');
  links.className = 'card';
  links.innerHTML = `<h2>Jelajahi datanya</h2>
    <p><a href="#/populasi">Populasi</a> — struktur umur dan 38 provinsi yang bisa dicari. &nbsp;·&nbsp;
    <a href="#/ekonomi">Ekonomi</a> — PDB per sektor, inflasi, dan pengangguran. &nbsp;·&nbsp;
    <a href="#/wilayah">Wilayah</a> — sebaran penduduk per pulau. &nbsp;·&nbsp;
    <a href="#/sumber">Sumber &amp; Metode</a> — dari mana tiap angka berasal.</p>`;
  root.appendChild(links);
  return root;
}

export function viewPopulasi() {
  const root = document.createElement('div');
  root.innerHTML = `
    <h1>Populasi</h1>
    <p class="lede">281,6 juta jiwa pada pertengahan 2024 (BPS). Indonesia adalah negara berpenduduk terbesar keempat di dunia, dengan usia median sekitar 30 tahun.</p>
    <div class="kpi-grid">
      ${kpi('Usia median', '±30 tahun', 'Setengah penduduk di bawah 30 tahun', 'Sumber: World Bank, 2024')}
      ${kpi('Usia kerja (15–64)', '68,2%', 'Bonus demografi masih berjalan', 'Sumber: BPS, 2024')}
      ${kpi('Lansia (65+)', '7,4%', 'Menuju masyarakat menua', 'Sumber: BPS, 2024')}
    </div>`;
  root.appendChild(chartCard(
    'Struktur umur 2024',
    'Pangsa penduduk menurut kelompok umur — BPS, 2024.',
    barChart(AGE_STRUCTURE.map((a) => ({ label: a.group, value: a.share, color: '#0e7c6b' })), { valueLabel: (v) => fmt(v, 1), unit: '%' }),
  ));
  const tableCard = document.createElement('div');
  tableCard.className = 'card';
  tableCard.innerHTML = `
    <h2>38 provinsi</h2>
    <p class="muted">Ketik nama provinsi untuk memfilter tabel. Angka: estimasi pertengahan 2024, juta jiwa — BPS.</p>
    <input class="search-box" type="search" id="prov-search" placeholder="Cari provinsi, mis. Jawa Barat…" aria-label="Cari provinsi">
    <div id="prov-count" class="muted"></div>
    <div style="overflow-x:auto"><table>
      <thead><tr><th>#</th><th>Provinsi</th><th>Pulau</th><th class="num">Populasi (juta)</th><th class="num">Pangsa (%)</th></tr></thead>
      <tbody id="prov-body"></tbody>
    </table></div>`;
  root.appendChild(tableCard);
  const body = tableCard.querySelector('#prov-body');
  const count = tableCard.querySelector('#prov-count');
  const input = tableCard.querySelector('#prov-search');
  function renderRows(query) {
    const q = query.trim().toLowerCase();
    const rows = PROVINCES.filter((p) => !q || p.name.toLowerCase().includes(q) || p.island.toLowerCase().includes(q));
    body.innerHTML = rows.map((p, i) => `<tr><td>${PROVINCES.indexOf(p) + 1}</td><td>${p.name}</td><td>${p.island}</td><td class="num">${fmt(p.population, 2)}</td><td class="num">${fmt((p.population / 281.6) * 100, 1)}</td></tr>`).join('');
    count.textContent = rows.length === PROVINCES.length
      ? `${PROVINCES.length} provinsi — total 281,6 juta jiwa (BPS, 2024).`
      : `${rows.length} dari ${PROVINCES.length} provinsi cocok dengan “${query}”.`;
  }
  input.addEventListener('input', () => renderRows(input.value));
  renderRows('');
  return root;
}

export function viewEkonomi() {
  const root = document.createElement('div');
  root.innerHTML = `
    <h1>Ekonomi</h1>
    <p class="lede">PDB Rp22.138 triliun pada 2024 (BPS), tumbuh 5,03% — dengan inflasi 1,57% dan pengangguran 4,91%.</p>
    <div class="kpi-grid">
      ${kpi('Pertumbuhan PDB', '5,03%', 'yoy 2024', 'Sumber: BPS, 2024')}
      ${kpi('Inflasi', '1,57%', 'yoy, Desember 2024', 'Sumber: BPS, 2024')}
      ${kpi('Pengangguran', '4,91%', 'Agustus 2024', 'Sumber: BPS, 2024')}
      ${kpi('PDB per kapita', 'US$4.925', 'World Bank', 'Sumber: World Bank, 2024')}
    </div>`;
  root.appendChild(chartCard(
    'PDB menurut lapangan usaha 2024',
    'Pangsa terhadap PDB — BPS, 2024. Industri pengolahan tetap penopang terbesar.',
    barChart(GDP_SECTORS.map((s) => ({ label: s.sector, value: s.share, color: '#0b5fa5' })), { valueLabel: (v) => fmt(v, 1), unit: '%' }),
  ));
  root.appendChild(chartCard(
    'Inflasi tahunan 2020–2024',
    'Inflasi Desember (yoy) — BPS. Puncak 5,51% pada 2022, lalu turun ke 1,57% pada 2024.',
    lineChart(INFLATION_TREND.map((p) => ({ label: String(p.year), value: p.value })), { color: '#b7791f', valueLabel: (v) => fmt(v, 2), unit: '%' }),
  ));
  root.appendChild(chartCard(
    'Pengangguran terbuka 2020–2024',
    'Tingkat pengangguran terbuka, Agustus — BPS. Turun tiap tahun sejak puncak pandemi 7,07% pada 2020.',
    lineChart(UNEMPLOYMENT_TREND.map((p) => ({ label: String(p.year), value: p.value })), { color: '#c0392b', valueLabel: (v) => fmt(v, 2), unit: '%' }),
  ));
  const note = document.createElement('div');
  note.className = 'callout';
  note.innerHTML = '<p><strong>Konteks kebijakan:</strong> Bank Indonesia menahan suku bunga acuan BI Rate di 6,00% pada akhir 2024 untuk menjaga stabilitas rupiah di tengah inflasi yang rendah.</p>';
  root.appendChild(note);
  return root;
}

export function viewWilayah() {
  const root = document.createElement('div');
  root.innerHTML = `
    <h1>Wilayah</h1>
    <p class="lede">Lebih dari separuh penduduk Indonesia tinggal di Jawa — 156,4 juta jiwa (55,5%) di atas pulau seluas 6,7% wilayah daratan. Estimasi pertengahan 2024 — BPS.</p>`;
  root.appendChild(chartCard(
    'Penduduk per kelompok pulau 2024',
    'Juta jiwa — BPS, 2024.',
    barChart(ISLAND_TOTALS.map((t) => ({ label: t.island, value: t.population, color: '#0e7c6b' })), { valueLabel: (v) => fmt(v, 1), unit: ' jt' }),
  ));
  const top = document.createElement('div');
  top.className = 'card';
  top.innerHTML = `<h2>Provinsi terpadat</h2>
    <p class="muted">Lima provinsi teratas menampung 152,2 juta jiwa — 54,1% populasi nasional (BPS, 2024).</p>
    <table><thead><tr><th>#</th><th>Provinsi</th><th>Pulau</th><th class="num">Populasi (juta)</th></tr></thead>
    <tbody>${PROVINCES.slice(0, 5).map((p, i) => `<tr><td>${i + 1}</td><td>${p.name}</td><td>${p.island}</td><td class="num">${fmt(p.population, 2)}</td></tr>`).join('')}</tbody></table>
    <p class="source">Lihat tabel lengkap 38 provinsi di halaman <a href="#/populasi">Populasi</a>.</p>`;
  root.appendChild(top);
  const pills = document.createElement('div');
  pills.className = 'card';
  pills.innerHTML = `<h2>Kepadatan ekstrem</h2>
    <p>DKI Jakarta adalah provinsi terpadat: sekitar 14.000 jiwa per km², berbanding rata-rata nasional sekitar 147 jiwa per km² (BPS, 2024). Di ujung lain, Papua Pegunungan dan Papua Selatan termasuk yang paling jarang penduduknya.</p>
    <p><span class="pill">Jawa: 55,5% penduduk</span><span class="pill">Sumatera: 22,0%</span><span class="pill">Sulawesi: 7,4%</span><span class="pill">Kalimantan: 6,3%</span><span class="pill">Nusa Tenggara + Bali: 5,6%</span><span class="pill">Maluku + Papua: 3,2%</span></p>`;
  root.appendChild(pills);
  return root;
}

export function viewSumber() {
  const root = document.createElement('div');
  root.innerHTML = `
    <h1>Sumber &amp; Metode</h1>
    <p class="lede">Setiap angka di situs ini berlabel sumber dan tahun. Angka-angka dibulatkan untuk tampilan; nilai aslinya dapat dicek di publikasi sumber.</p>`;
  const list = document.createElement('div');
  list.innerHTML = SOURCES.map((s) => `<div class="card"><h2>${s.name}</h2><p>${s.detail}</p><p class="source">Situs: ${s.url}</p></div>`).join('');
  root.appendChild(list);
  const method = document.createElement('div');
  method.className = 'card';
  method.innerHTML = `<h2>Metode</h2>
    <ul>
      <li>Populasi: Sensus Penduduk 2010 &amp; 2020, SUPAS 2015, dan proyeksi pertengahan tahun BPS untuk 2024.</li>
      <li>PDB: harga berlaku BPS 2024 (Rp22.138 triliun); nilai dolar AS dan PDB per kapita dari World Development Indicators.</li>
      <li>Inflasi: indeks harga konsumen, year-on-year bulan Desember — BPS.</li>
      <li>Pengangguran: tingkat pengangguran terbuka hasil Sakernas Agustus — BPS.</li>
      <li>Pangsa provinsi dihitung dari populasi provinsi dibagi total nasional 281,6 juta jiwa; pembulatan dapat membuat jumlah pangsa berbeda 0,1 poin dari 100%.</li>
    </ul>
    <p class="source">Situs ini bekerja sepenuhnya offline: tidak ada permintaan jaringan, pelacak, atau iklan. Terakhir diperbarui November 2026.</p>`;
  root.appendChild(method);
  return root;
}

export const VIEWS = {
  '/': viewOverview,
  '/populasi': viewPopulasi,
  '/ekonomi': viewEkonomi,
  '/wilayah': viewWilayah,
  '/sumber': viewSumber,
};
