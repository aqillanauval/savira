import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faLock, faPlay } from '@fortawesome/free-solid-svg-icons'
import { terkunci, type Sesi } from '../akun/sesi.ts'
import type { Diikuti } from './Kemajuanmu.tsx'

const CERITA: Record<string, string> = {
  'pembelahan-sel': 'Kulitmu lecet. Masuk ke dalam satu sel, salin DNA-nya, lalu belah sampai lukanya menutup.',
  'induksi-magnet': 'Badai memadamkan satu kota. Gerakkan magnet raksasa sampai semua jendelanya menyala lagi.',
  'bentuk-molekul': 'Piring berminyak tidak mau bersih dengan air saja. Rakit molekulnya, lalu kalahkan minyaknya.',
  'transpor-membran': 'Adikmu lemas karena diare. Menyusut masuk ke ususnya, lalu cari tahu cara gula dan garam menolongnya.',
  'sintesis-protein': 'Gula darahmu naik, dan simpanan insulin menipis. Menyusut ke inti sel, lalu buat insulinnya dari gennya sendiri.',
  termodinamika: 'Desa di puncak gunung menunggu es krim. Hidupkan lokomotif uap tua dari sebutir bara, lalu jaga gerbongnya tetap dingin.',
  'medan-listrik': 'Awan badai mengarah ke sekolahmu. Pelajari cara muatan terkumpul, simpan energinya, lalu beri petirnya jalan yang aman ke tanah.',
  'gelombang-elektromagnetik': 'Mercusuar Pulau Lentera padam di tengah kabut. Naik ke kapal, lalu pakai tujuh gelombang untuk menemukan jalan dan menyalakannya lagi.',
  relativitas: 'Di kota ini cahaya cuma melaju 30 km/jam, dan jam menaranya berhenti. Naik keretanya, cari tahu kenapa jam warga tidak pernah cocok, lalu hidupkan lagi menaranya.',
  elektrokimia: 'Robot penjaga sarang penyu berhenti: akinya kosong dan kakinya berkarat. Ikuti elektronnya, isi lagi dayanya, lalu nyalakan sebelum telurnya menetas.',
  'kimia-organik': 'Buku resep aroma di kedai es lilin Nenek hilang. Cari molekul harum di kebun, suling minyak bumi, lalu racik sendiri aroma pisangnya.',
  metabolisme: 'Besok kamu lomba lari. Masuk ke daun padi, tangkap cahaya matahari, lalu ikuti energinya sampai ke otot kakimu.',
}

export const Permainan = ({ modul, sesi }: { modul: Diikuti[]; sesi: Sesi }) => (
  <section id="permainan" className="blok">
    <h2>Dua belas dunia untuk dijelajahi</h2>
    <p className="pengantar">Tiap ruang dibuka dengan latihan singkat, jadi kamu tahu gerakannya sebelum misinya dimulai.</p>
    {!sesi.akun && (
      <p className="dunia-akun">
        Tanpa akun kamu bisa mencoba satu modul beserta permainannya, sekali saja.{' '}
        <a className="tautan" href="/daftar.html">
          Buat akun untuk membuka semuanya
        </a>
      </p>
    )}
    <div className="dunia">
      {modul.map((m) => {
        const beres = m.k.jelajah?.ruang.length ?? 0
        const kunci = terkunci(sesi, m.id)
        return (
          <a key={m.id} className={`dunia-kartu ${m.subjek} ${kunci ? 'kunci' : ''}`} href={m.permainan.alamat}>
            <img src={m.permainan.gambar} alt="" loading="lazy" />
            <span className="dunia-teks">
              <b>{m.permainan.judul}</b>
              <span>{CERITA[m.id]}</span>
              <span className="dunia-main">
                <FontAwesomeIcon icon={kunci ? faLock : faPlay} aria-hidden /> {kunci ? 'Terbuka setelah kamu punya akun' : beres ? `Lanjutkan, ${beres} dari ${m.permainan.ruang} ruang selesai` : `Mainkan, ${m.permainan.ruang} ruang`}
              </span>
            </span>
          </a>
        )
      })}
    </div>
  </section>
)
