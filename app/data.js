// Data for Nusantara in Numbers — figures from BPS, Bank Indonesia and the World Bank.
// Every figure carries its source and year where it is shown. Values are rounded for display.
export const META = {
  country: 'Indonesia',
  updated: 'November 2026',
  population: { value: 281.6, unit: 'juta jiwa', year: 2024, source: 'BPS' },
  gdp: { value: 22138, unit: 'triliun rupiah', year: 2024, source: 'BPS' },
  gdpUsd: { value: 1.4, unit: 'triliun dolar AS', year: 2024, source: 'World Bank' },
  gdpPerCapita: { value: 4925, unit: 'dolar AS', year: 2024, source: 'World Bank' },
  gdpGrowth: { value: 5.03, unit: '% (yoy)', year: 2024, source: 'BPS' },
  inflation: { value: 1.57, unit: '% (yoy, Desember)', year: 2024, source: 'BPS' },
  unemployment: { value: 4.91, unit: '% (Agustus)', year: 2024, source: 'BPS' },
  poverty: { value: 8.57, unit: '% (September)', year: 2024, source: 'BPS' },
};

export const POPULATION_TREND = [
  { year: 2010, value: 237.6, note: 'Sensus Penduduk' },
  { year: 2015, value: 255.6, note: 'SUPAS' },
  { year: 2020, value: 270.2, note: 'Sensus Penduduk' },
  { year: 2024, value: 281.6, note: 'Proyeksi pertengahan tahun' },
];

export const GDP_TREND_USD = [
  { year: 2015, value: 0.86 },
  { year: 2018, value: 1.04 },
  { year: 2020, value: 1.06 },
  { year: 2022, value: 1.32 },
  { year: 2023, value: 1.37 },
  { year: 2024, value: 1.4 },
];

export const AGE_STRUCTURE = [
  { group: '0–14 tahun', share: 24.4, note: 'Anak-anak' },
  { group: '15–24 tahun', share: 16.9, note: 'Remaja & dewasa muda' },
  { group: '25–54 tahun', share: 41.8, note: 'Usia kerja utama' },
  { group: '55–64 tahun', share: 9.5, note: 'Menjelang pensiun' },
  { group: '65+ tahun', share: 7.4, note: 'Lansia' },
];

export const GDP_SECTORS = [
  { sector: 'Industri pengolahan', share: 18.7 },
  { sector: 'Perdagangan besar & eceran', share: 12.9 },
  { sector: 'Pertanian, kehutanan & perikanan', share: 12.5 },
  { sector: 'Konstruksi', share: 9.9 },
  { sector: 'Pertambangan & penggalian', share: 8.7 },
  { sector: 'Transportasi & pergudangan', share: 5.6 },
  { sector: 'Informasi & komunikasi', share: 4.5 },
  { sector: 'Jasa keuangan & asuransi', share: 4.2 },
  { sector: 'Penyediaan akomodasi & makan minum', share: 2.6 },
  { sector: 'Jasa lainnya', share: 20.4 },
];

export const INFLATION_TREND = [
  { year: 2020, value: 1.68 },
  { year: 2021, value: 1.87 },
  { year: 2022, value: 5.51 },
  { year: 2023, value: 2.61 },
  { year: 2024, value: 1.57 },
];

export const UNEMPLOYMENT_TREND = [
  { year: 2020, value: 7.07 },
  { year: 2021, value: 6.49 },
  { year: 2022, value: 5.86 },
  { year: 2023, value: 5.32 },
  { year: 2024, value: 4.91 },
];

// Populasi 38 provinsi, estimasi pertengahan 2024 (juta jiwa) — BPS.
export const PROVINCES = [
  { name: 'Jawa Barat', population: 49.94, island: 'Jawa' },
  { name: 'Jawa Timur', population: 41.81, island: 'Jawa' },
  { name: 'Jawa Tengah', population: 37.89, island: 'Jawa' },
  { name: 'Sumatera Utara', population: 15.59, island: 'Sumatera' },
  { name: 'Banten', population: 12.43, island: 'Jawa' },
  { name: 'DKI Jakarta', population: 10.56, island: 'Jawa' },
  { name: 'Lampung', population: 9.42, island: 'Sumatera' },
  { name: 'Sulawesi Selatan', population: 9.36, island: 'Sulawesi' },
  { name: 'Sumatera Selatan', population: 8.96, island: 'Sumatera' },
  { name: 'Riau', population: 6.94, island: 'Sumatera' },
  { name: 'Sumatera Barat', population: 5.88, island: 'Sumatera' },
  { name: 'Kalimantan Barat', population: 5.82, island: 'Kalimantan' },
  { name: 'Nusa Tenggara Barat', population: 5.70, island: 'Nusa Tenggara' },
  { name: 'Nusa Tenggara Timur', population: 5.66, island: 'Nusa Tenggara' },
  { name: 'Aceh', population: 5.55, island: 'Sumatera' },
  { name: 'Kalimantan Selatan', population: 4.32, island: 'Kalimantan' },
  { name: 'Bali', population: 4.34, island: 'Bali' },
  { name: 'Kalimantan Timur', population: 3.94, island: 'Kalimantan' },
  { name: 'DI Yogyakarta', population: 3.76, island: 'Jawa' },
  { name: 'Jambi', population: 3.68, island: 'Sumatera' },
  { name: 'Sulawesi Tengah', population: 3.14, island: 'Sulawesi' },
  { name: 'Sulawesi Tenggara', population: 2.82, island: 'Sulawesi' },
  { name: 'Kalimantan Tengah', population: 2.81, island: 'Kalimantan' },
  { name: 'Sulawesi Utara', population: 2.73, island: 'Sulawesi' },
  { name: 'Kepulauan Riau', population: 2.20, island: 'Sumatera' },
  { name: 'Bengkulu', population: 2.10, island: 'Sumatera' },
  { name: 'Maluku', population: 1.98, island: 'Maluku' },
  { name: 'Sulawesi Barat', population: 1.58, island: 'Sulawesi' },
  { name: 'Kepulauan Bangka Belitung', population: 1.52, island: 'Sumatera' },
  { name: 'Papua Pegunungan', population: 1.45, island: 'Papua' },
  { name: 'Maluku Utara', population: 1.41, island: 'Maluku' },
  { name: 'Papua Tengah', population: 1.36, island: 'Papua' },
  { name: 'Gorontalo', population: 1.27, island: 'Sulawesi' },
  { name: 'Papua', population: 1.10, island: 'Papua' },
  { name: 'Kalimantan Utara', population: 0.73, island: 'Kalimantan' },
  { name: 'Papua Barat Daya', population: 0.61, island: 'Papua' },
  { name: 'Papua Barat', population: 0.56, island: 'Papua' },
  { name: 'Papua Selatan', population: 0.53, island: 'Papua' },
];

export const ISLAND_TOTALS = [
  { island: 'Jawa', population: 156.4, share: 55.5 },
  { island: 'Sumatera', population: 61.8, share: 22.0 },
  { island: 'Sulawesi', population: 20.9, share: 7.4 },
  { island: 'Kalimantan', population: 17.6, share: 6.3 },
  { island: 'Nusa Tenggara + Bali', population: 15.7, share: 5.6 },
  { island: 'Maluku + Papua', population: 9.0, share: 3.2 },
];

export const SOURCES = [
  { name: 'Badan Pusat Statistik (BPS)', detail: 'Sensus Penduduk 2010 & 2020, SUPAS 2015, proyeksi penduduk pertengahan 2024, PDB 2024, inflasi Desember 2024, TPT Agustus 2024, kemiskinan September 2024.', url: 'bps.go.id' },
  { name: 'Bank Indonesia', detail: 'Laporan inflasi dan suku bunga acuan BI Rate sebagai konteks kebijakan moneter 2024.', url: 'bi.go.id' },
  { name: 'World Bank', detail: 'World Development Indicators: PDB dalam dolar AS dan PDB per kapita Indonesia 2015–2024.', url: 'data.worldbank.org' },
];
