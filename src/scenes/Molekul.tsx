import { useMemo } from 'react'
import * as THREE from 'three'
import { ARAH_H } from './fisika.ts'

// Molekul air, model bola dan batang. Pasangan bebas ada di bidang tegak lurus H-O-H.
const IKATAN = 1.62
const ATAS = new THREE.Vector3(0, 1, 0)
const BEBAS = [-1, 1].map((s) => new THREE.Vector3(0, Math.cos(1), s * Math.sin(1)))
const SUDUT = (104.5 * Math.PI) / 180

export function Molekul() {
  const putarIkatan = useMemo(() => ARAH_H.map((a) => new THREE.Quaternion().setFromUnitVectors(ATAS, new THREE.Vector3(...a))), [])
  const putarBebas = useMemo(() => BEBAS.map((a) => new THREE.Quaternion().setFromUnitVectors(ATAS, a)), [])
  return (
    <group scale={0.92} position={[0, 0.25, 0]}>
      <mesh>
        <sphereGeometry args={[0.86, 64, 48]} />
        <meshPhysicalMaterial color="#e8493f" roughness={0.3} clearcoat={0.8} clearcoatRoughness={0.2} />
      </mesh>
      {ARAH_H.map((_, i) => (
        <group key={i} quaternion={putarIkatan[i]}>
          <mesh position={[0, IKATAN / 2, 0]}>
            <cylinderGeometry args={[0.15, 0.15, IKATAN, 24]} />
            <meshPhysicalMaterial color="#b9c9ea" roughness={0.35} metalness={0.2} />
          </mesh>
          <mesh position={[0, IKATAN, 0]}>
            <sphereGeometry args={[0.54, 48, 32]} />
            <meshPhysicalMaterial color="#f4f7ff" roughness={0.28} clearcoat={0.8} clearcoatRoughness={0.2} />
          </mesh>
        </group>
      ))}
      {putarBebas.map((q, i) => (
        <group key={i} quaternion={q}>
          <mesh position={[0, 1.12, 0]} scale={[0.62, 1, 0.62]} renderOrder={2}>
            <sphereGeometry args={[0.72, 40, 28]} />
            <meshPhysicalMaterial color="#7fe3ff" emissive="#2f9fe0" emissiveIntensity={0.35} roughness={0.15} transparent opacity={0.34} depthWrite={false} />
          </mesh>
          {[-1, 1].map((s) => (
            <mesh key={s} position={[s * 0.16, 1.3, 0]} renderOrder={3}>
              <sphereGeometry args={[0.085, 20, 14]} />
              <meshStandardMaterial color="#fec633" emissive="#fec633" emissiveIntensity={0.7} transparent />
            </mesh>
          ))}
        </group>
      ))}
      <mesh rotation={[0, 0, -Math.PI / 2 - SUDUT / 2]}>
        <torusGeometry args={[1.18, 0.014, 8, 48, SUDUT]} />
        <meshBasicMaterial color="#99f2ff" />
      </mesh>
    </group>
  )
}
