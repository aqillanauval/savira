import type { Modul } from './jenis.ts'

/** Ringkasan modul yang sudah jadi, untuk halaman depan yang tidak perlu memuat seluruh materinya. Dicocokkan dengan modul aslinya di isi.test.ts. */
export type Ringkas = Pick<Modul, 'id' | 'simbol' | 'judul' | 'subjek'> & { bagian: { id: string; judul: string }[]; permainan: Pick<NonNullable<Modul['jelajah']>, 'judul' | 'alamat' | 'gambar' | 'ruang'> }

export const DAFTAR: Ringkas[] = [
  {
    id: 'pembelahan-sel',
    simbol: 'Pm',
    judul: 'Pembelahan sel',
    subjek: 'biologi',
    bagian: [
      { id: 'kromosom', judul: 'Kromosom, kemasan DNA' },
      { id: 'mitosis', judul: 'Mitosis, satu jadi dua' },
      { id: 'meiosis', judul: 'Meiosis, kromatid atau homolog?' },
      { id: 'variasi', judul: 'Pindah silang, asal keberagaman' },
      { id: 'hasil', judul: 'Hasil akhir, dua atau empat sel' },
    ],
    permainan: { judul: 'Jelajah Sel', alamat: '/jelajah-sel.html', gambar: '/brand/jelajah-sel.webp', ruang: 4 },
  },
  {
    id: 'induksi-magnet',
    simbol: 'Im',
    judul: 'Induksi magnet',
    subjek: 'fisika',
    bagian: [
      { id: 'fluks', judul: 'Fluks magnet' },
      { id: 'faraday', judul: 'Hukum Faraday' },
      { id: 'lenz', judul: 'Hukum Lenz' },
      { id: 'generator', judul: 'Generator' },
      { id: 'trafo', judul: 'Transformator' },
    ],
    permainan: { judul: 'Nyalakan Kota', alamat: '/nyalakan-kota.html', gambar: '/brand/nyalakan-kota.webp', ruang: 5 },
  },
  {
    id: 'bentuk-molekul',
    simbol: 'Gm',
    judul: 'Bentuk molekul',
    subjek: 'kimia',
    bagian: [
      { id: 'domain', judul: 'Domain elektron' },
      { id: 'bebas', judul: 'Pasangan bebas' },
      { id: 'bentuk', judul: 'Bentuk molekul' },
      { id: 'sudut', judul: 'Sudut ikatan' },
      { id: 'polar', judul: 'Kepolaran' },
    ],
    permainan: { judul: 'Rakit Molekul', alamat: '/rakit-molekul.html', gambar: '/brand/rakit-molekul.webp', ruang: 5 },
  },
  {
    id: 'transpor-membran',
    simbol: 'Tm',
    judul: 'Transpor membran',
    subjek: 'biologi',
    bagian: [
      { id: 'membran', judul: 'Membran sel' },
      { id: 'difusi', judul: 'Difusi' },
      { id: 'osmosis', judul: 'Osmosis' },
      { id: 'aktif', judul: 'Transpor aktif' },
      { id: 'vesikel', judul: 'Endositosis dan eksositosis' },
    ],
    permainan: { judul: 'Misi Oralit', alamat: '/misi-oralit.html', gambar: '/brand/misi-oralit.webp', ruang: 5 },
  },
  {
    id: 'sintesis-protein',
    simbol: 'Sp',
    judul: 'Sintesis protein',
    subjek: 'biologi',
    bagian: [
      { id: 'gen', judul: 'Gen dan pesannya' },
      { id: 'transkripsi', judul: 'Transkripsi' },
      { id: 'matang', judul: 'Pematangan mRNA' },
      { id: 'kode', judul: 'Kode genetik' },
      { id: 'translasi', judul: 'Translasi' },
      { id: 'mutasi', judul: 'Mutasi' },
    ],
    permainan: { judul: 'Pabrik Insulin', alamat: '/pabrik-insulin.html', gambar: '/brand/pabrik-insulin.webp', ruang: 6 },
  },
  {
    id: 'metabolisme',
    simbol: 'Mt',
    judul: 'Metabolisme',
    subjek: 'biologi',
    bagian: [
      { id: 'energi', judul: 'Energi dan ATP' },
      { id: 'enzim', judul: 'Enzim' },
      { id: 'krebs', judul: 'Glikolisis dan siklus Krebs' },
      { id: 'elektron', judul: 'Rantai transpor elektron' },
      { id: 'fermentasi', judul: 'Fermentasi' },
      { id: 'terang', judul: 'Reaksi terang' },
      { id: 'calvin', judul: 'Siklus Calvin' },
    ],
    permainan: { judul: 'Jejak Energi', alamat: '/jejak-energi.html', gambar: '/brand/jejak-energi.webp', ruang: 6 },
  },
]
