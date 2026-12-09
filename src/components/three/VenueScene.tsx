"use client";

import { RoundedBox } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import {
  carromTexture,
  chessTexture,
  codeTexture,
  floorTexture,
  movieTexture,
  screenTexture,
  signTexture,
  tileTexture,
} from "./textures";
import { modes, OVERVIEW, type ModeId } from "./venue-modes";

/*
 * The real TGC floor plan — one ~400 sq ft basement room (1 unit ≈ 1 m):
 *   North (−z): wood-slat wall, lit Techeve sign, podcast set, drop-down projector screen, LED cove
 *   East  (+x): white tiles, AC, three fold-down coworking desks
 *   West  (−x): kitchen + washroom doors, one fold-down desk
 *   South (+z): stairs coming down from street level
 *   Centre:     table tennis table that takes a mat and becomes the conference table
 *   Ceiling:    projector hung in the centre, facing the north wall
 * Walls only render from inside, so the camera always sees into the room like a dollhouse.
 */

const W = 7;
const D = 6;
const H = 3;
const N = -D / 2;
const S = D / 2;
const E = W / 2;
const Wx = -W / 2;

const C = {
  black: "#1f2024",
  graphite: "#2b2d33",
  ttBlue: "#2f5fa8",
  led: "#ffb85c",
  carrom: "#c8312b",
  chrome: "#c9ccd2",
  flap: "#8a8f98",
  granite: "#a89276",
  door: "#b8913f",
};

/** Exponential smoothing that behaves the same at any frame rate. */
const damp = (current: number, target: number, dt: number, speed = 6) =>
  THREE.MathUtils.damp(current, target, speed, dt);

function useReducedMotion() {
  const [r, setR] = useState(false);
  useEffect(
    () => setR(window.matchMedia("(prefers-reduced-motion: reduce)").matches),
    [],
  );
  return r;
}

/* ── Building blocks ──────────────────────────────────────────────── */

function Chair({
  position,
  rotation = 0,
}: {
  position?: [number, number, number];
  rotation?: number;
}) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <mesh position={[0, 0.48, 0]} castShadow>
        <boxGeometry args={[0.46, 0.07, 0.44]} />
        <meshStandardMaterial color={C.graphite} roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.82, -0.2]} castShadow>
        <boxGeometry args={[0.44, 0.56, 0.06]} />
        <meshStandardMaterial color="#3a3d44" roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.24, 0]}>
        <cylinderGeometry args={[0.03, 0.03, 0.46, 8]} />
        <meshStandardMaterial
          color={C.chrome}
          metalness={0.6}
          roughness={0.3}
        />
      </mesh>
      <mesh position={[0, 0.03, 0]}>
        <cylinderGeometry args={[0.24, 0.24, 0.04, 16]} />
        <meshStandardMaterial color={C.black} />
      </mesh>
    </group>
  );
}

function Laptop({ seed }: { seed: number }) {
  const tex = useMemo(() => codeTexture(seed), [seed]);
  return (
    <group>
      <mesh castShadow>
        <boxGeometry args={[0.36, 0.02, 0.26]} />
        <meshStandardMaterial
          color="#b8bcc4"
          metalness={0.5}
          roughness={0.35}
        />
      </mesh>
      <group position={[0, 0.01, -0.13]} rotation={[-0.32, 0, 0]}>
        <mesh position={[0, 0.13, 0]}>
          <boxGeometry args={[0.36, 0.25, 0.015]} />
          <meshStandardMaterial
            color="#9ea3ab"
            metalness={0.5}
            roughness={0.35}
          />
        </mesh>
        <mesh position={[0, 0.13, 0.009]}>
          <planeGeometry args={[0.32, 0.21]} />
          <meshBasicMaterial map={tex} toneMapped={false} />
        </mesh>
      </group>
    </group>
  );
}

function Plant({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.22, 0]} castShadow>
        <cylinderGeometry args={[0.16, 0.12, 0.44, 16]} />
        <meshStandardMaterial color="#f2f2ef" />
      </mesh>
      {[0, 1, 2, 3, 4].map((i) => (
        <mesh
          key={i}
          position={[
            Math.cos(i * 1.3) * 0.12,
            0.65 + i * 0.12,
            Math.sin(i * 1.3) * 0.12,
          ]}
          castShadow
        >
          <sphereGeometry args={[0.2 - i * 0.02, 10, 10]} />
          <meshStandardMaterial
            color={i % 2 ? "#3f7d3a" : "#2f6a33"}
            roughness={0.8}
          />
        </mesh>
      ))}
    </group>
  );
}

const labelVec = new THREE.Vector3();

function ProjectedLabelAnchor({
  position,
  elRef,
}: {
  position: [number, number, number];
  elRef: React.RefObject<HTMLSpanElement | null>;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const prev = useRef({ x: NaN, y: NaN, visible: false });
  const { camera, size } = useThree();

  useFrame(() => {
    const g = groupRef.current;
    const el = elRef.current;
    if (!g || !el) return;
    g.updateWorldMatrix(true, false);
    labelVec.setFromMatrixPosition(g.matrixWorld);
    labelVec.project(camera);
    const inFront = labelVec.z >= -1 && labelVec.z <= 1;
    if (!inFront) {
      if (prev.current.visible) {
        prev.current.visible = false;
        el.style.opacity = "0";
      }
      return;
    }
    const x = Math.round((labelVec.x * 0.5 + 0.5) * size.width * 10) / 10;
    const y = Math.round((-labelVec.y * 0.5 + 0.5) * size.height * 10) / 10;
    if (
      !prev.current.visible ||
      Math.abs(prev.current.x - x) > 0.2 ||
      Math.abs(prev.current.y - y) > 0.2
    ) {
      prev.current = { x, y, visible: true };
      el.style.opacity = "1";
      el.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
    }
  });

  return <group ref={groupRef} position={position} />;
}

/* ── Room shell ───────────────────────────────────────────────────── */

function Shell({
  kitchenLabelRef,
  stairsLabelRef,
}: {
  kitchenLabelRef: React.RefObject<HTMLSpanElement | null>;
  stairsLabelRef: React.RefObject<HTMLSpanElement | null>;
}) {
  const tilesEW = useMemo(() => tileTexture([6, 3]), []);
  const tilesS = useMemo(() => tileTexture([7, 3]), []);
  const floor = useMemo(() => floorTexture([7, 6]), []);
  const sign = useMemo(() => signTexture(), []);
  const slats = useRef<THREE.InstancedMesh>(null);
  const count = 52;
  useEffect(() => {
    const m = new THREE.Matrix4();
    const col = new THREE.Color();
    const shades = ["#c98b55", "#b77843", "#d29660", "#bd7f49"];
    for (let i = 0; i < count; i++) {
      m.setPosition(Wx + 0.07 + i * (W / count), H / 2, N + 0.05);
      slats.current!.setMatrixAt(i, m);
      slats.current!.setColorAt(i, col.set(shades[i % shades.length]));
    }
    slats.current!.instanceMatrix.needsUpdate = true;
    if (slats.current!.instanceColor)
      slats.current!.instanceColor.needsUpdate = true;
  }, []);

  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[W, D]} />
        <meshStandardMaterial map={floor} roughness={0.18} metalness={0.05} />
      </mesh>

      {/* North: dark backing + wood slats + LED cove + sign */}
      <mesh position={[0, H / 2, N]} receiveShadow>
        <planeGeometry args={[W, H]} />
        <meshStandardMaterial color="#2a1a0e" />
      </mesh>
      <instancedMesh
        ref={slats}
        args={[undefined, undefined, count]}
        receiveShadow
      >
        <boxGeometry args={[0.1, H, 0.07]} />
        <meshStandardMaterial roughness={0.75} />
      </instancedMesh>
      <mesh position={[0, H - 0.04, N + 0.25]}>
        <boxGeometry args={[W, 0.08, 0.5]} />
        <meshStandardMaterial color="#f0f0ee" side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, H - 0.1, N + 0.12]}>
        <boxGeometry args={[W - 0.2, 0.03, 0.03]} />
        <meshBasicMaterial color={C.led} toneMapped={false} />
      </mesh>
      {[-2.4, 0, 2.4].map((x) => (
        <pointLight
          key={x}
          position={[x, H - 0.35, N + 0.7]}
          color={C.led}
          intensity={4}
          distance={5}
          decay={1.6}
        />
      ))}
      <mesh position={[-2.2, 1.85, N + 0.1]}>
        <planeGeometry args={[1.1, 0.34]} />
        <meshBasicMaterial map={sign} toneMapped={false} />
      </mesh>
      <Plant position={[-3.05, 0, N + 0.4]} />
      <Plant position={[3.05, 0, N + 0.4]} />

      {/* East: tiles + AC */}
      <mesh
        position={[E, H / 2, 0]}
        rotation={[0, -Math.PI / 2, 0]}
        receiveShadow
      >
        <planeGeometry args={[D, H]} />
        <meshStandardMaterial map={tilesEW} roughness={0.25} />
      </mesh>
      <RoundedBox
        args={[0.25, 0.3, 1.0]}
        radius={0.04}
        position={[E - 0.14, 2.45, -0.4]}
        castShadow
      >
        <meshStandardMaterial color="#f6f6f4" />
      </RoundedBox>

      {/* West: tiles + kitchen and washroom sliding doors */}
      <mesh
        position={[Wx, H / 2, 0]}
        rotation={[0, Math.PI / 2, 0]}
        receiveShadow
      >
        <planeGeometry args={[D, H]} />
        <meshStandardMaterial map={tilesEW} roughness={0.25} />
      </mesh>
      {[0.55, 1.55].map((z) => (
        <mesh key={z} position={[Wx + 0.03, 1.05, z]}>
          <boxGeometry args={[0.04, 2.1, 0.92]} />
          <meshStandardMaterial
            color={C.door}
            metalness={0.35}
            roughness={0.35}
          />
        </mesh>
      ))}
      <ProjectedLabelAnchor
        position={[Wx + 0.2, 2.35, 1.05]}
        elRef={kitchenLabelRef}
      />

      {/* South: tiled wall + stairs coming down from street level */}
      <mesh position={[0, H / 2, S]} rotation={[0, Math.PI, 0]} receiveShadow>
        <planeGeometry args={[W, H]} />
        <meshStandardMaterial map={tilesS} roughness={0.25} />
      </mesh>
      <Stairs />
      <ProjectedLabelAnchor position={[2.6, 3.2, 2.5]} elRef={stairsLabelRef} />

      {/* Projector hung from the centre of the ceiling, facing north */}
      <mesh position={[0.3, 2.88, 0.4]}>
        <cylinderGeometry args={[0.02, 0.02, 0.24]} />
        <meshStandardMaterial color={C.black} />
      </mesh>
      <mesh position={[0.3, 2.72, 0.4]} castShadow>
        <boxGeometry args={[0.42, 0.14, 0.36]} />
        <meshStandardMaterial color="#f4f4f4" />
      </mesh>
    </group>
  );
}

/** Open-riser stairs (thin granite treads + steel rail) so they don't hide the room. */
function Stairs() {
  const steps = 12;
  const run = 0.33;
  const rise = H / steps;
  const x0 = -0.6;
  const z = S - 0.5;
  const pitch = Math.atan2(rise, run);
  const len = Math.hypot(run * steps, rise * steps);
  return (
    <group>
      {Array.from({ length: steps }, (_, i) => (
        <mesh
          key={i}
          position={[x0 + run * (i + 0.5), (i + 1) * rise - 0.03, z]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[run + 0.02, 0.06, 0.95]} />
          <meshStandardMaterial color={C.granite} roughness={0.7} />
        </mesh>
      ))}
      {/* stringers */}
      {[-0.45, 0.45].map((dz) => (
        <mesh
          key={dz}
          position={[x0 + (run * steps) / 2, (rise * steps) / 2 - 0.12, z + dz]}
          rotation={[0, 0, pitch]}
        >
          <boxGeometry args={[len, 0.1, 0.05]} />
          <meshStandardMaterial color="#8e5a2e" roughness={0.8} />
        </mesh>
      ))}
      {/* steel railing on the room side */}
      {Array.from({ length: 6 }, (_, i) => {
        const x = x0 + run * (i * 2 + 1);
        const y = (i * 2 + 2) * rise;
        return (
          <mesh key={`p${i}`} position={[x, y + 0.45, z - 0.44]}>
            <cylinderGeometry args={[0.012, 0.012, 0.9, 6]} />
            <meshStandardMaterial
              color={C.chrome}
              metalness={0.8}
              roughness={0.2}
            />
          </mesh>
        );
      })}
      <mesh
        position={[x0 + (run * steps) / 2, (rise * steps) / 2 + 0.9, z - 0.44]}
        rotation={[0, 0, pitch]}
      >
        <boxGeometry args={[len, 0.025, 0.025]} />
        <meshStandardMaterial
          color={C.chrome}
          metalness={0.8}
          roughness={0.2}
        />
      </mesh>
    </group>
  );
}

/* ── Convertible pieces ───────────────────────────────────────────── */

/** A wall-mounted desk that folds down for work and up against the wall otherwise. */
function FoldDesk({
  wallX,
  z,
  side,
  open,
  seed,
}: {
  wallX: number;
  z: number;
  side: 1 | -1;
  open: boolean;
  seed: number;
}) {
  // side = -1 → desk sticks out toward −x (east wall); +1 → toward +x (west wall)
  const flap = useRef<THREE.Group>(null);
  const laptop = useRef<THREE.Group>(null);
  const chair = useRef<THREE.Group>(null);
  const folded = side === -1 ? -Math.PI / 2 : Math.PI / 2;
  useFrame((_, dt) => {
    if (flap.current)
      flap.current.rotation.z = damp(
        flap.current.rotation.z,
        open ? 0 : folded,
        dt,
        5,
      );
    if (laptop.current)
      laptop.current.scale.setScalar(
        damp(laptop.current.scale.x, open ? 1 : 0.001, dt, 8),
      );
    if (chair.current)
      chair.current.position.x = damp(
        chair.current.position.x,
        wallX + side * (open ? 0.85 : 0.45),
        dt,
        5,
      );
  });
  return (
    <group>
      <mesh position={[wallX + side * 0.02, 0.45, z]}>
        <boxGeometry args={[0.04, 0.9, 1.02]} />
        <meshStandardMaterial color="#6c7179" />
      </mesh>
      <group
        ref={flap}
        position={[wallX + side * 0.04, 0.76, z]}
        rotation={[0, 0, open ? 0 : folded]}
      >
        <mesh position={[side * 0.28, 0, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.56, 0.035, 1.0]} />
          <meshStandardMaterial color={C.flap} roughness={0.5} />
        </mesh>
        <group
          ref={laptop}
          position={[side * 0.3, 0.03, 0]}
          rotation={[0, side === -1 ? -Math.PI / 2 : Math.PI / 2, 0]}
        >
          <Laptop seed={seed} />
        </group>
      </group>
      <group ref={chair} position={[wallX + side * 0.85, 0, z]}>
        <Chair rotation={side === -1 ? Math.PI / 2 : -Math.PI / 2} />
      </group>
    </group>
  );
}

function CentreTable({ mode, reduced }: { mode: ModeId; reduced: boolean }) {
  const covered = mode === "meet" || mode === "movie";
  const mat = useRef<THREE.Mesh>(null);
  const net = useRef<THREE.Mesh>(null);
  const play = useRef<THREE.Group>(null);
  const ball = useRef<THREE.Mesh>(null);
  const carrom = useMemo(() => carromTexture(), []);
  const chess = useMemo(() => chessTexture(), []);
  const L = 2.74;
  const Wt = 1.525;
  useFrame(({ clock }, dt) => {
    if (mat.current) {
      const m = mat.current.material as THREE.MeshStandardMaterial;
      m.opacity = damp(m.opacity, covered ? 1 : 0, dt, 5);
      mat.current.visible = m.opacity > 0.02;
      mat.current.position.y = 0.8 + (1 - m.opacity) * 0.35;
    }
    if (net.current)
      net.current.scale.y = damp(
        net.current.scale.y,
        covered ? 0.001 : 1,
        dt,
        6,
      );
    if (play.current)
      play.current.scale.setScalar(
        damp(play.current.scale.x, mode === "play" ? 1 : 0.001, dt, 7),
      );
    if (ball.current && mode === "play" && !reduced) {
      const t = clock.getElapsedTime() * 0.9;
      const phase = t % 2;
      const u = phase < 1 ? phase : 2 - phase;
      ball.current.position.x = -L / 2 + 0.15 + u * (L - 0.3);
      ball.current.position.z = Math.sin(t * 1.3) * 0.35;
      ball.current.position.y =
        0.8 + Math.abs(Math.sin(((u * 2) % 1) * Math.PI)) * 0.42;
    }
  });
  return (
    <group position={[0, 0, 0.2]}>
      <mesh position={[0, 0.76, 0]} castShadow receiveShadow>
        <boxGeometry args={[L, 0.04, Wt]} />
        <meshStandardMaterial color={C.ttBlue} roughness={0.5} />
      </mesh>
      {[
        [0, 0, L - 0.02, 0.02],
        [0, (Wt - 0.02) / 2, L, 0.02],
        [0, -(Wt - 0.02) / 2, L, 0.02],
        [(L - 0.02) / 2, 0, 0.02, Wt],
        [-(L - 0.02) / 2, 0, 0.02, Wt],
      ].map(([x, z, w, d], i) => (
        <mesh key={i} position={[x, 0.782, z]}>
          <boxGeometry args={[w, 0.002, d]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
      ))}
      <mesh ref={net} position={[0, 0.86, 0]}>
        <boxGeometry args={[0.01, 0.15, Wt + 0.12]} />
        <meshStandardMaterial color="#1a2d55" transparent opacity={0.85} />
      </mesh>
      {[
        [-1.15, -0.62],
        [1.15, -0.62],
        [-1.15, 0.62],
        [1.15, 0.62],
      ].map(([x, z]) => (
        <mesh key={`${x}${z}`} position={[x, 0.37, z]}>
          <boxGeometry args={[0.06, 0.74, 0.06]} />
          <meshStandardMaterial color={C.black} />
        </mesh>
      ))}
      {/* the black conference mat that turns it into a meeting table */}
      <mesh ref={mat} position={[0, 0.8, 0]} castShadow receiveShadow>
        <boxGeometry args={[L + 0.16, 0.035, Wt + 0.16]} />
        <meshStandardMaterial
          color="#141518"
          roughness={0.95}
          transparent
          opacity={0}
        />
      </mesh>

      {/* game time: paddles, ball, carrom + chess on the side */}
      <group ref={play} scale={0.001}>
        {[-1, 1].map((s) => (
          <group
            key={s}
            position={[s * 1.62, 1.0, s * 0.2]}
            rotation={[0, 0, s * 0.5]}
          >
            <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
              <cylinderGeometry args={[0.13, 0.13, 0.02, 24]} />
              <meshStandardMaterial color={C.carrom} roughness={0.7} />
            </mesh>
            <mesh position={[0, -0.18, 0]}>
              <boxGeometry args={[0.025, 0.14, 0.04]} />
              <meshStandardMaterial color="#c3824a" />
            </mesh>
          </group>
        ))}
        <mesh ref={ball} position={[0, 1, 0]} castShadow>
          <sphereGeometry args={[0.045, 16, 16]} />
          <meshStandardMaterial
            color="#ffffff"
            emissive="#ffffff"
            emissiveIntensity={0.3}
          />
        </mesh>
        <mesh position={[-2.4, 0.5, 1.5]} rotation={[-Math.PI / 2, 0, 0.3]}>
          <planeGeometry args={[0.74, 0.74]} />
          <meshStandardMaterial map={carrom} />
        </mesh>
        <mesh position={[-2.4, 0.24, 1.5]}>
          <boxGeometry args={[0.5, 0.48, 0.5]} />
          <meshStandardMaterial color={C.graphite} />
        </mesh>
        <mesh position={[2.3, 0.62, 1.55]} rotation={[-Math.PI / 2, 0, -0.3]}>
          <planeGeometry args={[0.5, 0.5]} />
          <meshStandardMaterial map={chess} />
        </mesh>
        <mesh position={[2.3, 0.3, 1.55]}>
          <cylinderGeometry args={[0.36, 0.36, 0.6, 24]} />
          <meshStandardMaterial color="#ece7dc" />
        </mesh>
      </group>
    </group>
  );
}

/** Chairs that roll in around the table for meetings and turn to the screen for movies. */
function MeetingChairs({ mode }: { mode: ModeId }) {
  const spots = useMemo(() => {
    const out: [number, number][] = [];
    for (const x of [-1.0, 0, 1.0]) {
      out.push([x, 0.2 - 1.15]);
      out.push([x, 0.2 + 1.15]);
    }
    out.push([-1.85, 0.2], [1.85, 0.2]);
    return out;
  }, []);
  const refs = useRef<(THREE.Group | null)[]>([]);
  const show = mode === "meet" || mode === "movie";
  useFrame((_, dt) => {
    refs.current.forEach((g, i) => {
      if (!g) return;
      const [x, z] = spots[i];
      const face = mode === "movie" ? Math.PI : Math.atan2(0 - x, 0.2 - z);
      g.rotation.y = damp(g.rotation.y, face, dt, 5);
      g.scale.setScalar(damp(g.scale.x, show ? 1 : 0.001, dt, 7));
    });
  });
  return (
    <>
      {spots.map(([x, z], i) => (
        <group
          key={i}
          ref={(el) => {
            refs.current[i] = el;
          }}
          position={[x, 0, z]}
          scale={0.001}
        >
          <Chair />
        </group>
      ))}
    </>
  );
}

function ScreenAndBeam({ mode }: { mode: ModeId }) {
  const slide = useMemo(() => screenTexture(), []);
  const movie = useMemo(() => movieTexture(), []);
  const screen = useRef<THREE.Mesh>(null);
  const beam = useRef<THREE.Mesh>(null);
  const spill = useRef<THREE.PointLight>(null);
  const down = mode === "meet" || mode === "movie";
  const SW = 2.6;
  const SH = 1.6;
  const top = H - 0.2;
  const sx = 0.3;
  const target = useMemo(
    () => new THREE.Vector3(sx, top - SH / 2, N + 0.15),
    [top],
  );
  const origin = useMemo(() => new THREE.Vector3(0.3, 2.72, 0.2), []);
  const beamLen = origin.distanceTo(target);
  const beamGroup = useRef<THREE.Group>(null);
  useEffect(() => beamGroup.current?.lookAt(target), [target]);
  useFrame((_, dt) => {
    if (screen.current) {
      const s = damp(screen.current.scale.y, down ? 1 : 0.02, dt, 4);
      screen.current.scale.y = s;
      screen.current.position.y = top - (SH * s) / 2;
      (screen.current.material as THREE.MeshBasicMaterial).map =
        mode === "movie" ? movie : slide;
    }
    if (beam.current) {
      const m = beam.current.material as THREE.MeshBasicMaterial;
      m.opacity = damp(m.opacity, down ? 0.09 : 0, dt, 4);
      beam.current.visible = m.opacity > 0.005;
    }
    if (spill.current)
      spill.current.intensity = damp(
        spill.current.intensity,
        down ? 3 : 0,
        dt,
        4,
      );
  });
  return (
    <group>
      <mesh position={[sx, top + 0.05, N + 0.16]}>
        <boxGeometry args={[SW + 0.2, 0.1, 0.1]} />
        <meshStandardMaterial color={C.black} />
      </mesh>
      <mesh ref={screen} position={[sx, top, N + 0.16]} scale={[1, 0.02, 1]}>
        <planeGeometry args={[SW, SH]} />
        <meshBasicMaterial map={slide} toneMapped={false} />
      </mesh>
      <group ref={beamGroup} position={origin}>
        <mesh
          ref={beam}
          position={[0, 0, beamLen / 2]}
          rotation={[-Math.PI / 2, Math.PI / 4, 0]}
        >
          <coneGeometry args={[1.5, beamLen, 4, 1, true]} />
          <meshBasicMaterial
            color="#fff6e6"
            transparent
            opacity={0}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>
      <pointLight
        ref={spill}
        position={[sx, 1.6, N + 1.2]}
        color="#cfe2ff"
        intensity={0}
        distance={5}
      />
    </group>
  );
}

function PodcastSet({ mode }: { mode: ModeId }) {
  const props = useRef<THREE.Group>(null);
  const ring = useRef<THREE.PointLight>(null);
  const on = mode === "record";
  useFrame((_, dt) => {
    if (props.current)
      props.current.scale.setScalar(
        damp(props.current.scale.x, on ? 1 : 0.001, dt, 7),
      );
    if (ring.current)
      ring.current.intensity = damp(ring.current.intensity, on ? 4 : 0, dt, 5);
  });
  return (
    <group ref={props} position={[-1.7, 0, N + 0.95]} scale={0.001}>
      <Chair position={[-0.55, 0, 0]} rotation={0.6} />
      <Chair position={[0.55, 0, 0]} rotation={-0.6} />
      {[-0.32, 0.32].map((x) => (
        <group key={x} position={[x, 0, 0.32]}>
          <mesh position={[0, 0.55, 0]}>
            <cylinderGeometry args={[0.012, 0.012, 1.1, 8]} />
            <meshStandardMaterial color={C.black} metalness={0.5} />
          </mesh>
          <mesh position={[0, 1.13, -0.05]} rotation={[0.5, 0, 0]} castShadow>
            <capsuleGeometry args={[0.04, 0.1, 6, 12]} />
            <meshStandardMaterial
              color="#3a3c42"
              metalness={0.6}
              roughness={0.3}
            />
          </mesh>
        </group>
      ))}
      <group position={[1.25, 0, 0.9]} rotation={[0, -0.9, 0]}>
        <mesh position={[0, 0.75, 0]}>
          <cylinderGeometry args={[0.015, 0.015, 1.5, 8]} />
          <meshStandardMaterial color={C.black} />
        </mesh>
        <mesh position={[0, 1.6, 0]}>
          <torusGeometry args={[0.24, 0.035, 12, 40]} />
          <meshBasicMaterial color="#fff3df" toneMapped={false} />
        </mesh>
        <pointLight
          ref={ring}
          position={[0, 1.6, -0.3]}
          intensity={0}
          distance={3.5}
          color="#fff3df"
        />
      </group>
    </group>
  );
}

function Lights({ mode }: { mode: ModeId }) {
  const amb = useRef<THREE.AmbientLight>(null);
  const sun = useRef<THREE.DirectionalLight>(null);
  const hemi = useRef<THREE.HemisphereLight>(null);
  const dark = mode === "movie";
  useFrame((_, dt) => {
    if (amb.current)
      amb.current.intensity = damp(
        amb.current.intensity,
        dark ? 0.08 : 0.4,
        dt,
        3,
      );
    if (sun.current)
      sun.current.intensity = damp(
        sun.current.intensity,
        dark ? 0.12 : 1.3,
        dt,
        3,
      );
    if (hemi.current)
      hemi.current.intensity = damp(
        hemi.current.intensity,
        dark ? 0.05 : 0.35,
        dt,
        3,
      );
  });
  return (
    <>
      <ambientLight ref={amb} intensity={0.4} color="#fff1e0" />
      <hemisphereLight ref={hemi} args={["#fff4e6", "#3a3020", 0.35]} />
      <directionalLight
        ref={sun}
        position={[2, 9, 6]}
        intensity={1.3}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-6}
        shadow-camera-right={6}
        shadow-camera-top={6}
        shadow-camera-bottom={-6}
        shadow-bias={-0.0004}
      />
    </>
  );
}

/* ── Camera + interaction ─────────────────────────────────────────── */

function Rig({
  mode,
  focus,
  rotation,
}: {
  mode: ModeId;
  focus: boolean;
  rotation: React.RefObject<{ target: number; current: number }>;
}) {
  const { camera, size } = useThree();
  const look = useRef(new THREE.Vector3(...OVERVIEW.look));
  const pos = useMemo(() => new THREE.Vector3(), []);
  const tgt = useMemo(() => new THREE.Vector3(), []);
  useFrame((_, dt) => {
    const aspect = size.width / size.height;
    const m = modes.find((x) => x.id === mode)!;
    if (focus) {
      pos.set(...m.cam.pos);
      tgt.set(...m.cam.look);
    } else {
      // Pull back on tall/narrow screens so the whole floor fits.
      const far = aspect < 1.05 ? Math.min(1.9, 1.15 / aspect) : 1;
      pos.set(
        OVERVIEW.pos[0] * far,
        OVERVIEW.pos[1] * far,
        OVERVIEW.pos[2] * far,
      );
      tgt.set(...OVERVIEW.look);
    }
    const k = 1 - Math.exp(-dt * 3);
    camera.position.lerp(pos, k);
    look.current.lerp(tgt, k);
    camera.lookAt(look.current);
    const r = rotation.current!;
    r.current += (r.target - r.current) * k;
  });
  return null;
}

function Turntable({
  children,
  rotation,
}: {
  children: React.ReactNode;
  rotation: React.RefObject<{ target: number; current: number }>;
}) {
  const g = useRef<THREE.Group>(null);
  useFrame(() => {
    if (g.current) g.current.rotation.y = rotation.current!.current;
  });
  return <group ref={g}>{children}</group>;
}

export default function VenueScene({
  mode,
  focus,
}: {
  mode: ModeId;
  focus: boolean;
}) {
  const [visible, setVisible] = useState(true);
  const reduced = useReducedMotion();
  const wrap = useRef<HTMLDivElement>(null);
  const kitchenLabelRef = useRef<HTMLSpanElement>(null);
  const stairsLabelRef = useRef<HTMLSpanElement>(null);
  const rotation = useRef({ target: 0, current: 0 });
  const drag = useRef<{ x: number; start: number } | null>(null);

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), {
      threshold: 0.05,
    });
    if (wrap.current) io.observe(wrap.current);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (focus) rotation.current.target = 0;
  }, [focus, mode]);

  const work = mode === "work";

  return (
    <div
      ref={wrap}
      className="relative h-full w-full touch-pan-y select-none"
      onPointerDown={(e) => {
        drag.current = { x: e.clientX, start: rotation.current.target };
      }}
      onPointerMove={(e) => {
        if (!drag.current) return;
        rotation.current.target = Math.max(
          -0.6,
          Math.min(
            0.6,
            drag.current.start + (e.clientX - drag.current.x) / 400,
          ),
        );
      }}
      onPointerUp={() => (drag.current = null)}
      onPointerLeave={() => (drag.current = null)}
    >
      <Canvas
        shadows="percentage"
        dpr={[1, 1.75]}
        frameloop={visible ? "always" : "never"}
        camera={{ position: OVERVIEW.pos, fov: 38, near: 0.1, far: 60 }}
        gl={{ antialias: true, powerPreference: "high-performance" }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 1.0;
        }}
        aria-label="Interactive 3D model of the TGC room in its current setup"
      >
        <color attach="background" args={["#1c1d21"]} />
        <Lights mode={mode} />
        <Rig mode={mode} focus={focus} rotation={rotation} />
        <Turntable rotation={rotation}>
          <Shell
            kitchenLabelRef={kitchenLabelRef}
            stairsLabelRef={stairsLabelRef}
          />
          {[-1.6, -0.4, 0.8].map((z, i) => (
            <FoldDesk
              key={z}
              wallX={E}
              z={z}
              side={-1}
              open={work}
              seed={i * 17 + 3}
            />
          ))}
          <FoldDesk wallX={Wx} z={-1.75} side={1} open={work} seed={61} />
          <CentreTable mode={mode} reduced={reduced} />
          <MeetingChairs mode={mode} />
          <ScreenAndBeam mode={mode} />
          <PodcastSet mode={mode} />
        </Turntable>
      </Canvas>
      <div
        className="pointer-events-none absolute inset-0 z-10 overflow-hidden"
        aria-hidden
      >
        <span
          ref={kitchenLabelRef}
          style={{ opacity: 0 }}
          className="absolute left-0 top-0 whitespace-nowrap rounded-md bg-graphite/85 px-2 py-0.5 text-[11px] font-medium text-ink shadow"
        >
          🍳 Kitchen &amp; washroom
        </span>
        <span
          ref={stairsLabelRef}
          style={{ opacity: 0 }}
          className="absolute left-0 top-0 whitespace-nowrap rounded-md bg-graphite/85 px-2 py-0.5 text-[11px] font-medium text-ink shadow"
        >
          🪜 Stairs from street level
        </span>
      </div>
    </div>
  );
}
