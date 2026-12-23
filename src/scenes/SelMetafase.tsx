import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useCallback, useEffect, useMemo, useRef, useState, type RefObject } from 'react'
import * as THREE from 'three'

// Metafase mitosis, 2n = 4: kromosom berjejer satu-satu di ekuator dan tiap
// kromatid saudara terhubung ke kutubnya sendiri. Merah dari ibu, biru dari ayah.
const POLE = 1.7
const CHROMOSOMES = [
  { color: '#e8493f', half: 0.44, y: 0.98, z: 0.12, tilt: 0.35 },
  { color: '#2f86ee', half: 0.28, y: 0.34, z: -0.42, tilt: -0.5 },
  { color: '#2f86ee', half: 0.44, y: -0.3, z: 0.42, tilt: 0.9 },
  { color: '#e8493f', half: 0.28, y: -0.98, z: -0.05, tilt: -0.25 },
]
const LABELS = [
  { text: 'Kromosom', at: [0.1, 1.2, 0.2] },
  { text: 'Serat gelendong', at: [0.95, -0.42, 0.2] },
] as const

function chromatid(half: number, side: 1 | -1) {
  const curve = new THREE.CatmullRomCurve3(
    [-1, -0.6, -0.2, 0, 0.2, 0.6, 1].map(
      (t) => new THREE.Vector3(side * (0.07 + 0.2 * Math.abs(t) ** 1.6), t * half, 0.05 * Math.sin(t * 4)),
    ),
  )
  const geo = new THREE.TubeGeometry(curve, 120, 0.088, 12)
  const p = geo.attributes.position
  const n = geo.attributes.normal
  // Alur heliks tipis dan ujung membulat supaya terbaca sebagai kromatin yang memadat.
  for (let i = 0; i < p.count; i++) {
    const t = Math.floor(i / 13) / 120
    const around = ((i % 13) / 12) * Math.PI * 2
    const end = Math.min(1, Math.sqrt(Math.max(0, 1 - Math.max(0, Math.abs(t * 2 - 1) - 0.86) ** 2 / 0.0196)))
    const push = 0.011 * Math.sin(t * half * 230 + around) - 0.088 * (1 - end)
    p.setXYZ(i, p.getX(i) + n.getX(i) * push, p.getY(i) + n.getY(i) * push, p.getZ(i) + n.getZ(i) * push)
  }
  geo.computeVertexNormals()
  return geo
}

const fibre = (points: THREE.Vector3[], r: number) =>
  new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 28, r, 5)

const membrane = {
  uniforms: { uTime: { value: 0 }, uHangat: { value: 0 } },
  vertexShader: `
    uniform float uTime; varying vec3 vN; varying vec3 vV;
    void main() {
      vec3 p = position + normal * 0.03 * (sin(position.y * 3.1 + uTime) + sin(position.x * 2.7 - uTime * .8));
      vec4 mv = modelViewMatrix * vec4(p, 1.);
      vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz);
      gl_Position = projectionMatrix * mv;
    }`,
  fragmentShader: `
    uniform float uHangat; varying vec3 vN; varying vec3 vV;
    void main() {
      float rim = pow(1. - abs(dot(normalize(vN), normalize(vV))), 2.4);
      float warm = smoothstep(.1 - uHangat * .5, .9, vN.x * .75 + vN.y * .55);
      vec3 col = mix(vec3(.16, .55, 1.), vec3(1., .82 - uHangat * .12, .62 - uHangat * .18), warm * .85);
      rim *= 1. + uHangat * (warm - .35);
      gl_FragColor = vec4(col * (.35 + rim * 1.25), .05 + rim * .8);
      #include <colorspace_fragment>
    }`,
}

function Cell({ still, labels, hangat, onSiap }: { still: boolean; labels: RefObject<(HTMLElement | null)[]>; hangat: boolean; onSiap: () => void }) {
  const group = useRef<THREE.Group>(null!)
  const shell = useRef<THREE.ShaderMaterial>(null!)
  const spin = useRef({ x: 0.12, y: -0.42, vx: 0, vy: 0, held: false })
  const { gl, scene, camera, size, invalidate } = useThree()

  // Shader dikompilasi di latar belakang; tanpa ini bingkai pertama membekukan halaman.
  useEffect(() => {
    let hidup = true
    gl.compileAsync(scene, camera).finally(() => hidup && onSiap())
    return () => {
      hidup = false
    }
  }, [gl, scene, camera, onSiap])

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

  const parts = useMemo(() => {
    const kinetochore = (c: (typeof CHROMOSOMES)[number], side: number) => new THREE.Vector3(side * 0.15, c.y, c.z)
    const fibres = [-1, 1].flatMap((side) => {
      const pole = new THREE.Vector3(side * POLE, 0, 0)
      return CHROMOSOMES.flatMap((c) =>
        [-0.025, 0.025].map((o) => {
          const k = kinetochore(c, side)
          k.z += o
          return fibre([pole, pole.clone().lerp(k, 0.5).add(new THREE.Vector3(0, c.y * 0.12, c.z * 0.12)), k], 0.007)
        }),
      )
    })
    const arcs = Array.from({ length: 11 }, (_, i) => {
      const a = (i / 11) * Math.PI * 2
      const mid = new THREE.Vector3(0, Math.cos(a) * 1.35, Math.sin(a) * 1.35)
      return fibre([new THREE.Vector3(-POLE, 0, 0), mid, new THREE.Vector3(POLE, 0, 0)], 0.0045)
    })
    const chromatids = CHROMOSOMES.map((c) => [chromatid(c.half, -1), chromatid(c.half, 1)])
    return { fibres, arcs, chromatids, kinetochore }
  }, [])
  useEffect(
    () => () => [...parts.fibres, ...parts.arcs, ...parts.chromatids.flat()].forEach((g) => g.dispose()),
    [parts],
  )

  const grains = useMemo(() => {
    const mesh = new THREE.InstancedMesh(
      new THREE.IcosahedronGeometry(0.017, 1),
      new THREE.MeshStandardMaterial({ color: '#7fc8ff', roughness: 0.4, transparent: true, opacity: 0.55 }),
      130,
    )
    const m = new THREE.Matrix4()
    for (let i = 0; i < 130; i++) {
      // Sebaran deterministik (sudut emas) supaya tampilan sama di setiap muat.
      const u = 1 - (2 * (i + 0.5)) / 130
      const a = i * 2.39996
      const r = 1.45 + ((i * 7) % 10) * 0.045
      const s = Math.sqrt(1 - u * u)
      m.makeScale(1 + (i % 4) * 0.5, 1 + (i % 3) * 0.4, 1 + (i % 4) * 0.5)
      m.setPosition(Math.cos(a) * s * r * 1.08, u * r, Math.sin(a) * s * r)
      mesh.setMatrixAt(i, m)
    }
    return mesh
  }, [])
  useEffect(
    () => () => {
      grains.geometry.dispose()
      ;(grains.material as THREE.Material).dispose()
    },
    [grains],
  )

  const v = useMemo(() => new THREE.Vector3(), [])
  useFrame(({ camera, clock }, dt) => {
    const s = spin.current
    if (!s.held) {
      s.vy *= 0.94
      s.vx *= 0.9
      s.y += s.vy + (still ? 0 : Math.min(dt, 0.05) * 0.07)
      s.x = THREE.MathUtils.clamp(s.x + s.vx, -0.8, 0.8)
      if (still && Math.abs(s.vy) > 0.0002) invalidate()
    }
    group.current.rotation.set(s.x, s.y, 0)
    shell.current.uniforms.uHangat.value = hangat ? 1 : 0
    if (!still) shell.current.uniforms.uTime.value = clock.elapsedTime * 0.7
    LABELS.forEach((l, i) => {
      const el = labels.current[i]
      if (!el) return
      v.fromArray(l.at).applyEuler(group.current.rotation).project(camera)
      const x = ((v.x + 1) / 2) * size.width
      el.style.transform = `translate(${x}px, ${((1 - v.y) / 2) * size.height}px)`
      el.classList.toggle('bawah', x > size.width - 170)
      el.parentElement!.classList.add('siap')
    })
  })

  return (
    <group ref={group}>
      {CHROMOSOMES.map((c, i) => (
        <group key={i} position={[0, c.y, c.z]} rotation={[c.tilt, 0, 0]}>
          {parts.chromatids[i].map((g, j) => (
            <mesh key={j} geometry={g}>
              <meshPhysicalMaterial color={c.color} roughness={0.42} clearcoat={0.5} clearcoatRoughness={0.35} />
            </mesh>
          ))}
          <mesh scale={[1.35, 0.8, 0.8]}>
            <sphereGeometry args={[0.085, 20, 14]} />
            <meshPhysicalMaterial color={c.color} roughness={0.45} />
          </mesh>
        </group>
      ))}
      {[-1, 1].flatMap((side) =>
        CHROMOSOMES.map((c, i) => (
          <mesh key={`${side}${i}`} position={parts.kinetochore(c, side)}>
            <sphereGeometry args={[0.032, 12, 10]} />
            <meshStandardMaterial color="#fec633" emissive="#fec633" emissiveIntensity={0.5} />
          </mesh>
        )),
      )}
      {parts.fibres.map((g, i) => (
        <mesh key={i} geometry={g}>
          <meshBasicMaterial color="#9fe9ff" transparent opacity={0.75} />
        </mesh>
      ))}
      {parts.arcs.map((g, i) => (
        <mesh key={i} geometry={g}>
          <meshBasicMaterial color="#5cb3f6" transparent opacity={0.28} depthWrite={false} />
        </mesh>
      ))}
      {[-1, 1].map((side) => (
        <group key={side} position={[side * POLE, 0, 0]}>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.055, 0.055, 0.2, 9]} />
            <meshStandardMaterial color="#fec633" roughness={0.5} flatShading />
          </mesh>
          <mesh position={[side * 0.05, 0.13, 0]}>
            <cylinderGeometry args={[0.055, 0.055, 0.2, 9]} />
            <meshStandardMaterial color="#f0b21f" roughness={0.5} flatShading />
          </mesh>
        </group>
      ))}
      <mesh rotation={[0, Math.PI / 2, 0]}>
        <ringGeometry args={[1.5, 1.515, 96]} />
        <meshBasicMaterial color="#99f2ff" transparent opacity={0.55} side={THREE.DoubleSide} />
      </mesh>
      <mesh rotation={[0, Math.PI / 2, 0]}>
        <circleGeometry args={[1.5, 64]} />
        <meshBasicMaterial color="#5cb3f6" transparent opacity={0.05} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
      <primitive object={grains} />
      <mesh scale={[1.12, 1, 1]} renderOrder={2}>
        <sphereGeometry args={[2.05, 72, 48]} />
        <shaderMaterial ref={shell} {...membrane} transparent depthWrite={false} />
      </mesh>
    </group>
  )
}

export default function SelMetafase({ still, hangat }: { still: boolean; hangat: boolean }) {
  const box = useRef<HTMLDivElement>(null)
  const labels = useRef<(HTMLElement | null)[]>([])
  const [visible, setVisible] = useState(true)
  const [siap, setSiap] = useState(false)
  const onSiap = useCallback(() => setSiap(true), [])
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting))
    io.observe(box.current!)
    return () => io.disconnect()
  }, [])
  return (
    <div className="sel" ref={box} role="img" aria-label="Sel pada tahap metafase: empat kromosom berjejer di tengah, terhubung serat gelendong ke dua kutub">
      <Canvas
        dpr={[1, window.innerWidth < 768 ? 1.5 : 2]}
        camera={{ position: [0, -0.1, 7.3], fov: 42 }}
        frameloop={!visible || !siap ? 'never' : still ? 'demand' : 'always'}
        gl={{ alpha: true, antialias: true, powerPreference: 'low-power' }}
      >
        <hemisphereLight args={['#dff1ff', '#2a3f7a', 1.1]} />
        <directionalLight position={[-3, 4, 5]} intensity={1.6} color="#dff1ff" />
        <directionalLight position={[4, 2.5, -3]} intensity={hangat ? 7 : 3.2} color="#ffcf9e" />
        <pointLight position={[-3, -2, -2]} intensity={14} color="#2f86ee" />
        <Cell still={still} labels={labels} hangat={hangat} onSiap={onSiap} />
      </Canvas>
      {LABELS.map((l, i) => (
        <span key={l.text} className="sel-label" aria-hidden ref={(el) => void (labels.current[i] = el)}>
          <i />
          <b>{l.text}</b>
        </span>
      ))}
    </div>
  )
}
