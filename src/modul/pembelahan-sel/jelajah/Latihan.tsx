import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faArrowUp, faArrowsLeftRight, faCircleCheck, faCircleQuestion, faHandPointer, faUpDownLeftRight, type IconDefinition } from '@fortawesome/free-solid-svg-icons'
import type { Isyarat } from '../../../engine/tangan.ts'
import { GERAK, GUNA, type IdLatih, type IdRuang, type Latih } from './aturan.ts'
import { GambarTangan } from './GambarTangan.tsx'

const IKON: Partial<Record<IdLatih, IconDefinition>> = { toleh: faArrowsLeftRight, maju: faArrowUp, dekat: faCircleQuestion, tahan: faHandPointer, seret: faUpDownLeftRight }
const Gambar = ({ id }: { id: IdLatih }) => (IKON[id] ? <FontAwesomeIcon icon={IKON[id]} aria-hidden /> : <GambarTangan isyarat={id as Isyarat} />)

type DaftarProps = { daftar: Latih[]; ke: number; beres: boolean }
/** Urutan gerakan yang dilatih sebelum misi, lengkap dengan tanda yang sudah berhasil. */
export function DaftarLatihan({ daftar, ke, beres }: DaftarProps) {
  return (
    <ol className="j-latihan" aria-label="Urutan latihan">
      {daftar.map((l, i) => {
        const sudah = i < ke || (i === ke && beres)
        return (
          <li key={l.id} className={sudah ? 'beres' : i === ke ? 'kini' : ''} aria-current={i === ke ? 'step' : undefined}>
            <Gambar id={l.id} />
            <span>
              <b>{l.nama}</b> {l.guna}
            </span>
            {sudah && <FontAwesomeIcon className="j-sudah" icon={faCircleCheck} title="Berhasil" />}
          </li>
        )
      })}
    </ol>
  )
}

type ViraProps = { latih: Latih; beres: boolean; seret: boolean; pakaiTangan: boolean; isyarat: Isyarat | null | undefined; onLewati: () => void }
/** Isi kotak Vira selama latihan. `isyarat` yang tak terdefinisi berarti tangannya belum terlihat. */
export function KataLatihan({ latih, beres, seret, pakaiTangan, isyarat, onLewati }: ViraProps) {
  const cocok = isyarat === latih.id
  const baca = beres
    ? 'Berhasil.'
    : !pakaiTangan
      ? ''
      : isyarat === undefined
        ? 'Tanganmu belum terlihat. Angkat ke depan kamera.'
        : cocok
          ? seret
            ? 'Terbaca. Sekarang geser, lalu buka jarimu.'
            : 'Terbaca. Tahan sebentar.'
          : isyarat
            ? `Yang terbaca: ${GERAK[isyarat].nama.toLowerCase()}. Tirukan tangan putihnya.`
            : 'Belum terbaca. Tirukan tangan putihnya.'
  return (
    <>
      <p>
        <strong>
          {latih.nama} untuk {latih.guna}
        </strong>
        {latih.cara}
      </p>
      {baca && (
        <p className={beres || cocok ? 'j-baca ya' : 'j-baca'} aria-live="off">
          {(beres || cocok) && <FontAwesomeIcon icon={faCircleCheck} aria-hidden />} {baca}
        </p>
      )}
      <button type="button" className="tautan" onClick={onLewati}>
        Lewati latihan
      </button>
    </>
  )
}

type PetunjukProps = { ruang: IdRuang; isyarat: Isyarat | null | undefined; perlu: Isyarat | null }
/** Contekan gerakan selama misi. Yang sedang terbaca dan yang sedang diminta ditandai. */
export function Petunjuk({ ruang, isyarat, perlu }: PetunjukProps) {
  return (
    <ul className="j-petunjuk" aria-label="Arti gerakan tangan">
      {(Object.entries(GUNA[ruang]) as [Isyarat, string][]).map(([id, guna]) => (
        <li key={id} className={`${id === isyarat ? 'aktif' : ''} ${id === perlu ? 'perlu' : ''}`}>
          <GambarTangan isyarat={id} />
          <span>
            <b className="sr">{GERAK[id].nama}: </b>
            {guna}
          </span>
        </li>
      ))}
    </ul>
  )
}
