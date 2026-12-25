import pg from 'pg'

/** Postgres apa saja. Tanpa `nilai`, `sql` boleh berisi beberapa perintah sekaligus dan berjalan sebagai satu transaksi. */
export type Db = { query: <T = Record<string, unknown>>(sql: string, nilai?: unknown[]) => Promise<{ rows: T[] }> }

/** Skema sendiri, bukan `public`: beberapa penyedia membuka isi `public` lewat API mereka. RLS tanpa aturan menutupnya sekali lagi. */
const SKEMA = `
select pg_advisory_xact_lock(7284120);
create schema if not exists savira;
create table if not exists savira.akun (
  id uuid primary key default gen_random_uuid(),
  nama text not null,
  kelas text not null check (kelas in ('X', 'XI', 'XII')),
  rupa text not null,
  sandi text not null,
  pulih text not null,
  tampil boolean not null default true,
  sejak timestamptz not null
);
create unique index if not exists akun_nama on savira.akun (lower(nama));
create table if not exists savira.sesi (
  kunci text primary key,
  akun uuid not null references savira.akun on delete cascade,
  habis timestamptz not null
);
create index if not exists sesi_akun on savira.sesi (akun);
create table if not exists savira.poin (
  akun uuid not null references savira.akun on delete cascade,
  kunci text not null,
  modul text not null,
  poin int not null check (poin >= 0),
  pada timestamptz not null,
  primary key (akun, kunci)
);
create index if not exists poin_pada on savira.poin (pada);
create table if not exists savira.kemajuan (
  akun uuid not null references savira.akun on delete cascade,
  modul text not null,
  isi jsonb not null,
  primary key (akun, modul)
);
create table if not exists savira.tamu (kunci text primary key, modul text not null, mulai timestamptz not null);
create table if not exists savira.batas (kunci text primary key, n int not null, habis timestamptz not null);
create table if not exists savira.laporan (
  id bigint generated always as identity primary key,
  waktu timestamptz not null,
  sebab text not null,
  modul text,
  tanya text not null,
  jawab text not null
);
alter table savira.akun enable row level security;
alter table savira.sesi enable row level security;
alter table savira.poin enable row level security;
alter table savira.kemajuan enable row level security;
alter table savira.tamu enable row level security;
alter table savira.batas enable row level security;
alter table savira.laporan enable row level security;
`

export async function siapkanTabel(db: Db) {
  const { rows } = await db.query<{ ada: string | null }>(`select to_regclass('savira.laporan')::text as ada`)
  if (!rows[0].ada) await db.query(SKEMA)
  return db
}

let pembuat: (() => Promise<Db>) | null = null
let siap: Promise<Db> | null = null
/** Dipakai Vite di komputer pengembang, supaya situsnya jalan tanpa memasang basis data. */
export const pakaiDb = (f: () => Promise<Db>) => void (pembuat = f)

/** Basis data yang tabelnya sudah siap, atau null kalau alamatnya belum diisi. */
export function ambilDb(): Promise<Db> | null {
  if (siap) return siap
  const alamat = process.env.DATABASE_URL || process.env.POSTGRES_URL
  if (!alamat && !pembuat) return null
  const buka = async () => {
    if (!alamat) return siapkanTabel(await pembuat!())
    const kolam = new pg.Pool({ connectionString: alamat, max: 5, idleTimeoutMillis: 10_000, connectionTimeoutMillis: 10_000 })
    // Sambungan menganggur yang diputus server basis data tidak boleh mematikan fungsinya.
    kolam.on('error', () => {})
    return siapkanTabel({ query: async <T>(sql: string, nilai?: unknown[]) => ({ rows: (await kolam.query(sql, nilai)).rows as T[] }) })
  }
  siap = buka()
  // Gagal menyambung tidak diingat, jadi permintaan berikutnya mencoba lagi.
  siap.catch(() => (siap = null))
  return siap
}
