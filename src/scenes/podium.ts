import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { siapkanHuruf } from '../akun/lukis.ts'
import type { Pemain } from '../akun/aturan.ts'
import { WARNA_RUPA } from '../akun/rupa.ts'
import type { Isi } from './studio.ts'
import { buatTeman, type Teman } from './teman.ts'
import { gambar } from './tinta.ts'
import type { NamaPose } from './vira.ts'

type Juara = Pick<Pemain, 'nama' | 'rupa' | 'poin' | 'peringkat'>
const TEMPAT: { x: number; tinggi: number; pose: NamaPose }[] = [
  { x: 0, tinggi: 1.75, pose: 'sorak' },
  { x: -1.86, tinggi: 1.2, pose: 'kagum' },
  { x: 1.86, tinggi: 0.86, pose: 'labu' },
]
const LEBAR = 1.76

function muka(j: Juara, tinggi: number, warna: string) {
  const [w, h] = [512, Math.round((512 * tinggi) / LEBAR)]
  const kanvas = Object.assign(document.createElement('canvas'), { width: w, height: h })
  const peta = new THREE.CanvasTexture(kanvas)
  peta.colorSpace = THREE.SRGBColorSpace
  const tulis = () => {
    const c = kanvas.getContext('2d')!
    c.fillStyle = '#fffcf4'
    c.fillRect(0, 0, w, h)
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    // Angkanya mengisi sisa tinggi di atas nama.
    const besar = h - 150
    c.fillStyle = warna
    c.font = `${besar}px Anton, Impact, sans-serif`
    c.fillText(String(j.peringkat), w / 2, besar / 2 + 22)
    c.fillStyle = '#1f1c1d'
    let u = 72
    do c.font = `${(u -= 4)}px Anton, Impact, sans-serif`
    while (u > 24 && c.measureText(j.nama).width > w - 56)
    c.fillText(j.nama, w / 2, h - 96)
    c.font = `700 38px 'Plus Jakarta Sans Variable', system-ui, sans-serif`
    c.fillText(`${j.poin.toLocaleString('id-ID')} poin`, w / 2, h - 40)
    peta.needsUpdate = true
  }
  tulis()
  void siapkanHuruf().then(tulis)
  return new THREE.Mesh(new THREE.PlaneGeometry(LEBAR - 0.14, tinggi - 0.12), new THREE.MeshBasicMaterial({ map: peta }))
}

/** Tiga pemain teratas di atas podium. Baloknya naik satu per satu, lalu penghuninya melompat. */
export function buatPodium(juara: Juara[], onPilih: (i: number) => void): Isi {
  const grup = new THREE.Group()
  const orang: { poros: THREE.Group; teman: Teman; tinggi: number; naik: number; v: number; mulai: number; sudah: boolean }[] = juara.slice(0, 3).map((j, i) => {
    const { x, tinggi, pose } = TEMPAT[i]
    const poros = new THREE.Group()
    poros.position.x = x
    const balok = gambar([[new RoundedBoxGeometry(LEBAR, tinggi, 1.5, 3, 0.07), WARNA_RUPA[j.rupa].alas]])
    const m = muka(j, tinggi, WARNA_RUPA[j.rupa].utama)
    m.position.z = 0.762
    const teman = buatTeman(j.rupa, pose)
    teman.grup.scale.setScalar(0.47)
    teman.grup.position.y = tinggi / 2 + 1.1
    poros.add(balok, m, teman.grup)
    grup.add(poros)
    return { poros, teman, tinggi, naik: 0, v: 0, mulai: 0.15 + (2 - i) * 0.28, sudah: false }
  })
  return {
    grup,
    kotak: [5.9, 4.7, 2.1],
    awal: [0.1, 0],
    kena(sinar, tekan) {
      if (!tekan) return
      const i = orang.findIndex((o) => sinar.intersectObject(o.poros).length > 0)
      if (i < 0) return
      orang[i].teman.sapa()
      onPilih(i)
    },
    detak(dt, waktu, _hidup, arah) {
      grup.updateMatrixWorld()
      for (const o of orang) {
        if (dt === 0 && waktu === 0) {
          o.naik = 1
          o.teman.diam()
        } else {
          if (waktu > o.mulai) {
            const t = Math.min(dt, 0.04)
            o.v += ((1 - o.naik) * 150 - o.v * 15) * t
            o.naik += o.v * t
          }
          if (!o.sudah && o.naik > 0.96) (o.teman.sapa(), (o.sudah = true))
          o.teman.detak(dt, waktu, arah)
        }
        o.poros.position.y = o.tinggi / 2 - (1 - o.naik) * (o.tinggi + 3.2)
      }
    },
  }
}
