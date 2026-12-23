import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from 'react'
import * as THREE from 'three'
import { Magnet } from './Magnet.tsx'
import { Molekul } from './Molekul.tsx'
import { Sel } from './Sel.tsx'

type Label = { text: string; at: [number, number, number] }
const OBJEK = {
  sel: {
    awal: [0.12, -0.42],
    aria: 'Sel pada tahap metafase: empat kromosom berjejer di tengah, terhubung serat gelendong ke dua kutub',
    label: [
      { text: 'Kromosom', at: [0.1, 1.2, 0.2] },
      { text: 'Serat gelendong', at: [0.95, -0.42, 0.2] },
    ],
  },
  magnet: {
    awal: [0.3, -0.5],
    aria: 'Magnet batang bergerak keluar masuk kumparan. Lampu menyala hanya saat magnet bergerak',
    label: [
      { text: 'Lampu', at: [0.46, 1.5, 0] },
      { text: 'Kumparan', at: [-0.75, -1.3, 0.1] },
    ],
  },
  molekul: {
    awal: [0.18, -0.75],
    aria: 'Molekul air: satu atom oksigen, dua atom hidrogen, dan dua pasangan elektron bebas',
    label: [
      { text: 'Pasangan elektron bebas', at: [0, 1.17, 1.42] },
      { text: '104,5°', at: [0, -0.84, 0] },
    ],
  },
} satisfies Record<string, { awal: [number, number]; aria: string; label: Label[] }>
export type Objek = keyof typeof OBJEK

type PutarProps = {
  still: boolean
  awal: [number, number]
  label: Label[]
  labels: RefObject<(HTMLElement | null)[]>
  onSiap: () => void
  children: ReactNode
}

/** Memutar isi dengan seretan, menempelkan label HTML, dan memberi tahu saat shader siap. */
function Putar({ still, awal, label, labels, onSiap, children }: PutarProps) {
  const group = useRef<THREE.Group>(null!)
  const spin = useRef({ x: awal[0], y: awal[1], vx: 0, vy: 0, held: false })
  const { gl, scene, camera, size, invalidate } = useThree()

  // Shader dikompilasi di latar belakang; tanpa ini bingkai pertama membekukan halaman.
  useEffect(() => {
    let hidup = true
    gl.compileAsync(scene, camera).finally(() => hidup && onSiap())
    return () => {
      hidup = false
    }
    // Cukup sekali per objek: Putar dipasang ulang lewat `key`.
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    const el = gl.domElement
    const s = spin.current
    const down = (e: PointerEvent) => {
      s.held = true
      el.setPointerCapture(e.pointerId)
    }
    const move = (e: PointerEvent) => {
      if (!s.held) return
      s.vy = e.movementX * 0.006
      s.vx = e.movementY * 0.004
      s.y += s.vy
      s.x = THREE.MathUtils.clamp(s.x + s.vx, -0.8, 0.8)
      invalidate()
    }
    const up = () => (s.held = false)
    el.addEventListener('pointerdown', down)
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerup', up)
    el.addEventListener('pointercancel', up)
    return () => {
      el.removeEventListener('pointerdown', down)
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerup', up)
      el.removeEventListener('pointercancel', up)
    }
  }, [gl, invalidate])

  const v = useMemo(() => new THREE.Vector3(), [])
  useFrame(({ camera }, dt) => {
    const s = spin.current
    if (!s.held) {
      s.vy *= 0.94
      s.vx *= 0.9
      s.y += s.vy + (still ? 0 : Math.min(dt, 0.05) * 0.07)
      s.x = THREE.MathUtils.clamp(s.x + s.vx, -0.8, 0.8)
      if (still && Math.abs(s.vy) > 0.0002) invalidate()
    }
    const g = group.current
    g.rotation.set(s.x, s.y, 0)
    g.scale.setScalar(still ? 1 : THREE.MathUtils.damp(g.scale.x, 1, 6, Math.min(dt, 0.05)))
    label.forEach((l, i) => {
      const el = labels.current[i]
      if (!el) return
      v.fromArray(l.at).applyEuler(g.rotation).project(camera)
      const x = ((v.x + 1) / 2) * size.width
      el.style.transform = `translate(${x}px, ${((1 - v.y) / 2) * size.height}px)`
      el.classList.toggle('bawah', x > size.width - 170)
      el.classList.add('siap')
      el.parentElement!.classList.add('siap')
    })
  })

  return (
    <group ref={group} scale={0.8}>
      {children}
    </group>
  )
}

export default function Panggung({ objek, still, hangat }: { objek: Objek; still: boolean; hangat: boolean }) {
  const box = useRef<HTMLDivElement>(null)
  const labels = useRef<(HTMLElement | null)[]>([])
  const [visible, setVisible] = useState(true)
  const [siap, setSiap] = useState<Objek | null>(null)
  const o = OBJEK[objek]
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting))
    io.observe(box.current!)
    return () => io.disconnect()
  }, [])
  return (
    <div className="sel" ref={box} role="img" aria-label={o.aria}>
      <Canvas
        dpr={[1, window.innerWidth < 768 ? 1.5 : 2]}
        camera={{ position: [0, -0.1, 7.3], fov: 42 }}
        frameloop={!visible || siap !== objek ? 'never' : still ? 'demand' : 'always'}
        gl={{ alpha: true, antialias: true, powerPreference: 'low-power' }}
      >
        <hemisphereLight args={['#dff1ff', '#2a3f7a', 1.1]} />
        <directionalLight position={[-3, 4, 5]} intensity={1.6} color="#dff1ff" />
        <directionalLight position={[4, 2.5, -3]} intensity={hangat ? 7 : 3.2} color="#ffcf9e" />
        <pointLight position={[-3, -2, -2]} intensity={14} color="#2f86ee" />
        <Putar key={objek} still={still} awal={o.awal as [number, number]} label={o.label as Label[]} labels={labels} onSiap={() => setSiap(objek)}>
          {objek === 'sel' ? <Sel still={still} hangat={hangat} /> : objek === 'magnet' ? <Magnet still={still} /> : <Molekul />}
        </Putar>
      </Canvas>
      {o.label.map((l, i) => (
        <span key={l.text} className="sel-label" aria-hidden ref={(el) => void (labels.current[i] = el)}>
          <i />
          <b>{l.text}</b>
        </span>
      ))}
    </div>
  )
}
