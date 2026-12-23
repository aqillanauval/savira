import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef, type RefObject } from 'react'
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { gglRelatif } from './fisika.ts'

const KUTUB = 0.72 // jarak kutub dari pusat magnet
const AYUN = 1.15
const LILITAN = 9

/** Garis medan dari kutub utara (kiri) ke selatan (kanan), dihitung dari model dua kutub. */
function garisMedan() {
  const u = new THREE.Vector3(-KUTUB, 0, 0)
  const s = new THREE.Vector3(KUTUB, 0, 0)
  const medan = (p: THREE.Vector3) => {
    const a = p.clone().sub(u)
    const b = p.clone().sub(s)
    return a.multiplyScalar(1 / a.length() ** 3).sub(b.multiplyScalar(1 / b.length() ** 3))
  }
  const bagian: THREE.BufferGeometry[] = []
  for (const sudut of [1.44, 1.74, 2.14]) {
    const titik = [u.clone().add(new THREE.Vector3(-Math.cos(sudut), Math.sin(sudut), 0).multiplyScalar(0.2))]
    for (let i = 0; i < 900 && titik[titik.length - 1].distanceTo(s) > 0.2; i++) {
      const p = titik[titik.length - 1]
      titik.push(p.clone().add(medan(p).normalize().multiplyScalar(0.03)))
    }
    const kurva = new THREE.CatmullRomCurve3(titik.filter((_, i) => i % 8 === 0))
    const tabung = new THREE.TubeGeometry(kurva, 60, 0.009, 5)
    const panah = new THREE.ConeGeometry(0.05, 0.15, 10).rotateZ(-Math.PI / 2)
    const tengah = kurva.getPointAt(0.5)
    panah.translate(tengah.x, tengah.y, 0)
    for (let k = 0; k < 6; k++) {
      const putar = (k / 6) * Math.PI * 2
      bagian.push(tabung.clone().rotateX(putar), panah.clone().rotateX(putar))
    }
    tabung.dispose()
    panah.dispose()
  }
  const gabung = mergeGeometries(bagian)
  bagian.forEach((g) => g.dispose())
  return gabung
}

function huruf(teks: string, warna: string) {
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const x = c.getContext('2d')!
  x.fillStyle = warna
  x.fillRect(0, 0, 128, 128)
  x.fillStyle = '#fff'
  x.font = '800 92px "Plus Jakarta Sans Variable", system-ui, sans-serif'
  x.textAlign = 'center'
  x.textBaseline = 'middle'
  x.fillText(teks, 64, 70)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}

/** Pendar bulat yang memudar ke tepi. */
function pendaran() {
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const x = c.getContext('2d')!
  const g = x.createRadialGradient(64, 64, 0, 64, 64, 64)
  g.addColorStop(0, 'rgba(255,205,120,1)')
  g.addColorStop(0.35, 'rgba(255,180,80,0.38)')
  g.addColorStop(1, 'rgba(255,170,60,0)')
  x.fillStyle = g
  x.fillRect(0, 0, 128, 128)
  return new THREE.CanvasTexture(c)
}

/** `cahaya` dipasang di Panggung: jumlah lampu yang berubah membuat three menyusun ulang semua shader. */
export function Magnet({ still, cahaya }: { still: boolean; cahaya: RefObject<THREE.PointLight> }) {
  const magnet = useRef<THREE.Group>(null!)
  const lampu = useRef<THREE.MeshStandardMaterial>(null!)
  const pendar = useRef<THREE.SpriteMaterial>(null!)

  const g = useMemo(() => {
    const heliks = Array.from({ length: LILITAN * 24 + 1 }, (_, i) => {
      const a = (i / 24) * Math.PI * 2
      return new THREE.Vector3(-0.8 + (1.6 * i) / (LILITAN * 24), Math.cos(a) * 0.92, Math.sin(a) * 0.92)
    })
    const kabel = [-1, 1].map(
      (s) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0.8, 0.92], [0.78, 1.3], [0.3, 1.58], [0.08, 1.62]].map(([x, y]) => new THREE.Vector3(s * x, y, 0))), 30, 0.035, 8),
    )
    return { koil: new THREE.TubeGeometry(new THREE.CatmullRomCurve3(heliks), LILITAN * 48, 0.062, 10), kabel, medan: garisMedan(), u: huruf('U', '#e8493f'), s: huruf('S', '#2f86ee'), pendar: pendaran() }
  }, [])
  useEffect(() => () => [g.koil, ...g.kabel, g.medan, g.u, g.s, g.pendar].forEach((x) => x.dispose()), [g])

  const fase = useRef(still ? -Math.PI / 2 : 0.6)
  useFrame((_, dt) => {
    if (!still) fase.current += Math.min(dt, 0.05) * 1.15
    const x = AYUN * Math.sin(fase.current)
    const terang = still ? 0 : Math.abs(gglRelatif(x, Math.cos(fase.current)))
    magnet.current.position.x = x
    lampu.current.emissiveIntensity = 0.08 + terang * 1.5
    pendar.current.opacity = terang * 0.9
    cahaya.current.intensity = terang * 9
  })

  return (
    <group scale={0.98} position={[0.2, -0.4, 0]}>
      <mesh geometry={g.koil}>
        <meshPhysicalMaterial color="#e08a3c" metalness={0.55} roughness={0.32} clearcoat={0.4} />
      </mesh>
      {g.kabel.map((k, i) => (
        <mesh key={i} geometry={k}>
          <meshPhysicalMaterial color="#e08a3c" metalness={0.55} roughness={0.32} />
        </mesh>
      ))}
      {[-0.8, 0.8].map((x) => (
        <mesh key={x} position={[x, 0.92, 0]}>
          <sphereGeometry args={[0.075, 16, 12]} />
          <meshPhysicalMaterial color="#e08a3c" metalness={0.55} roughness={0.32} />
        </mesh>
      ))}
      <group position={[0, 1.62, 0]}>
        <mesh>
          <cylinderGeometry args={[0.13, 0.13, 0.2, 20]} />
          <meshStandardMaterial color="#9fb3dc" metalness={0.7} roughness={0.35} />
        </mesh>
        <mesh position={[0, 0.3, 0]}>
          <sphereGeometry args={[0.24, 28, 20]} />
          <meshStandardMaterial ref={lampu} color="#ffe9b8" emissive="#ffc05a" emissiveIntensity={0.08} roughness={0.25} transparent opacity={0.92} />
        </mesh>
        <sprite position={[0, 0.3, 0]} scale={2.1}>
          <spriteMaterial ref={pendar} map={g.pendar} transparent opacity={0} depthWrite={false} blending={THREE.AdditiveBlending} />
        </sprite>
      </group>
      <group ref={magnet}>
        {([[-1, g.u, '#e8493f'], [1, g.s, '#2f86ee']] as const).map(([sisi, peta, warna]) => (
          <mesh key={sisi} position={[sisi * 0.46, 0, 0]}>
            <boxGeometry args={[0.92, 0.5, 0.5]} />
            {[0, 1, 2, 3, 4, 5].map((m) => (
              <meshPhysicalMaterial key={m} attach={`material-${m}`} color={m === 4 || m === 5 ? '#ffffff' : warna} map={m === 4 || m === 5 ? peta : null} roughness={0.38} clearcoat={0.6} clearcoatRoughness={0.3} />
            ))}
          </mesh>
        ))}
        <mesh geometry={g.medan}>
          <meshBasicMaterial color="#99f2ff" transparent opacity={0.42} depthWrite={false} />
        </mesh>
      </group>
    </group>
  )
}
