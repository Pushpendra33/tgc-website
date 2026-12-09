"use client";

import { Float, RoundedBox } from "@react-three/drei";
import { Canvas, useFrame, type ThreeEvent } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";

/**
 * Floating game pieces for the gaming page hero. Tap any piece to flick it
 * into a spin; the whole cluster leans toward the pointer.
 */

function useSpin() {
  const ref = useRef<THREE.Group>(null);
  const vel = useRef(new THREE.Vector3());
  useFrame((_, dt) => {
    if (!ref.current) return;
    ref.current.rotation.x += vel.current.x * dt;
    ref.current.rotation.y += vel.current.y * dt;
    vel.current.multiplyScalar(Math.pow(0.25, dt));
  });
  const flick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    vel.current.set((Math.random() - 0.5) * 18, 10 + Math.random() * 10, 0);
  };
  return { ref, flick };
}

function Hoverable({
  children,
  position,
  rotation,
  still,
}: {
  children: React.ReactNode;
  position: [number, number, number];
  rotation?: [number, number, number];
  still?: boolean;
}) {
  const { ref, flick } = useSpin();
  return (
    <Float
      speed={still ? 0 : 1.6}
      rotationIntensity={still ? 0 : 0.5}
      floatIntensity={still ? 0 : 0.9}
    >
      <group
        ref={ref}
        position={position}
        rotation={rotation}
        onClick={flick}
        onPointerOver={() => (document.body.style.cursor = "pointer")}
        onPointerOut={() => (document.body.style.cursor = "")}
      >
        {children}
      </group>
    </Float>
  );
}

function Paddle() {
  return (
    <group>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.75, 0.75, 0.08, 40]} />
        <meshStandardMaterial color="#c8312b" roughness={0.65} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, -0.045]}>
        <cylinderGeometry args={[0.76, 0.76, 0.02, 40]} />
        <meshStandardMaterial color="#1c1d21" roughness={0.7} />
      </mesh>
      <mesh position={[0, -1.0, 0]}>
        <boxGeometry args={[0.2, 0.75, 0.16]} />
        <meshStandardMaterial color="#c3824a" roughness={0.6} />
      </mesh>
    </group>
  );
}

function Dice() {
  const pips = useMemo(() => {
    const s = 0.5;
    const o = 0.26;
    const faces: { n: THREE.Vector3; up: THREE.Vector3; count: number }[] = [
      {
        n: new THREE.Vector3(0, 0, 1),
        up: new THREE.Vector3(0, 1, 0),
        count: 1,
      },
      {
        n: new THREE.Vector3(1, 0, 0),
        up: new THREE.Vector3(0, 1, 0),
        count: 3,
      },
      {
        n: new THREE.Vector3(0, 1, 0),
        up: new THREE.Vector3(0, 0, 1),
        count: 5,
      },
      {
        n: new THREE.Vector3(0, 0, -1),
        up: new THREE.Vector3(0, 1, 0),
        count: 6,
      },
      {
        n: new THREE.Vector3(-1, 0, 0),
        up: new THREE.Vector3(0, 1, 0),
        count: 4,
      },
      {
        n: new THREE.Vector3(0, -1, 0),
        up: new THREE.Vector3(0, 0, 1),
        count: 2,
      },
    ];
    const layouts: Record<number, [number, number][]> = {
      1: [[0, 0]],
      2: [
        [-1, -1],
        [1, 1],
      ],
      3: [
        [-1, -1],
        [0, 0],
        [1, 1],
      ],
      4: [
        [-1, -1],
        [1, -1],
        [-1, 1],
        [1, 1],
      ],
      5: [
        [-1, -1],
        [1, -1],
        [0, 0],
        [-1, 1],
        [1, 1],
      ],
      6: [
        [-1, -1],
        [1, -1],
        [-1, 0],
        [1, 0],
        [-1, 1],
        [1, 1],
      ],
    };
    const out: THREE.Vector3[] = [];
    for (const f of faces) {
      const right = new THREE.Vector3().crossVectors(f.up, f.n);
      for (const [a, b] of layouts[f.count]) {
        out.push(
          f.n
            .clone()
            .multiplyScalar(s + 0.001)
            .add(right.clone().multiplyScalar(a * o))
            .add(f.up.clone().multiplyScalar(b * o)),
        );
      }
    }
    return out;
  }, []);
  return (
    <group>
      <RoundedBox args={[1, 1, 1]} radius={0.16} smoothness={4}>
        <meshStandardMaterial color="#f6f4ee" roughness={0.3} />
      </RoundedBox>
      {pips.map((p, i) => (
        <mesh key={i} position={p}>
          <sphereGeometry args={[0.085, 12, 12]} />
          <meshStandardMaterial color={i === 0 ? "#c8312b" : "#1c1d21"} />
        </mesh>
      ))}
    </group>
  );
}

function ChessKing() {
  const geo = useMemo(
    () =>
      new THREE.LatheGeometry(
        [
          [0, 0],
          [0.55, 0],
          [0.55, 0.14],
          [0.32, 0.36],
          [0.22, 1.2],
          [0.42, 1.36],
          [0.26, 1.6],
          [0.14, 1.75],
          [0, 1.75],
        ].map(([x, y]) => new THREE.Vector2(x, y)),
        32,
      ),
    [],
  );
  return (
    <group position={[0, -0.9, 0]}>
      <mesh geometry={geo}>
        <meshStandardMaterial color="#f3efe4" roughness={0.3} />
      </mesh>
      <mesh position={[0, 1.95, 0]}>
        <boxGeometry args={[0.1, 0.38, 0.1]} />
        <meshStandardMaterial color="#f3efe4" roughness={0.3} />
      </mesh>
      <mesh position={[0, 2.0, 0]}>
        <boxGeometry args={[0.3, 0.1, 0.1]} />
        <meshStandardMaterial color="#f3efe4" roughness={0.3} />
      </mesh>
    </group>
  );
}

function Striker() {
  return (
    <group rotation={[Math.PI / 2.4, 0, 0]}>
      <mesh>
        <cylinderGeometry args={[0.55, 0.55, 0.12, 40]} />
        <meshStandardMaterial
          color="#ff6b8b"
          roughness={0.25}
          transparent
          opacity={0.92}
        />
      </mesh>
      <mesh position={[0, 0.065, 0]}>
        <torusGeometry args={[0.32, 0.025, 8, 40]} />
        <meshStandardMaterial color="#ffffff" />
      </mesh>
    </group>
  );
}

function Card() {
  const tex = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 384;
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, 256, 384);
    ctx.fillStyle = "#24d2f8";
    ctx.beginPath();
    ctx.roundRect(14, 14, 228, 356, 18);
    ctx.fill();
    ctx.save();
    ctx.translate(128, 192);
    ctx.rotate(-0.5);
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.ellipse(0, 0, 80, 140, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = "#24d2f8";
    ctx.font = "bold 110px Arial";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("+4", 128, 196);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 40px Arial";
    ctx.fillText("+4", 50, 50);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);
  return (
    <mesh>
      <boxGeometry args={[1, 1.5, 0.02]} />
      <meshStandardMaterial map={tex} roughness={0.4} />
    </mesh>
  );
}

function Controller() {
  return (
    <group>
      <RoundedBox args={[1.7, 0.75, 0.38]} radius={0.18} smoothness={4}>
        <meshStandardMaterial color="#26282d" roughness={0.5} />
      </RoundedBox>
      {[-1, 1].map((s) => (
        <RoundedBox
          key={s}
          args={[0.55, 0.85, 0.36]}
          radius={0.2}
          position={[s * 0.62, -0.32, 0]}
          rotation={[0, 0, s * 0.35]}
        >
          <meshStandardMaterial color="#26282d" roughness={0.5} />
        </RoundedBox>
      ))}
      {/* d-pad */}
      <mesh position={[-0.45, 0.05, 0.2]}>
        <boxGeometry args={[0.3, 0.09, 0.04]} />
        <meshStandardMaterial color="#111" />
      </mesh>
      <mesh position={[-0.45, 0.05, 0.2]}>
        <boxGeometry args={[0.09, 0.3, 0.04]} />
        <meshStandardMaterial color="#111" />
      </mesh>
      {[
        [0.45, 0.17, "#ffb85c"],
        [0.58, 0.05, "#24d2f8"],
        [0.32, 0.05, "#c8312b"],
        [0.45, -0.07, "#2f8a4c"],
      ].map(([x, y, c]) => (
        <mesh key={c as string} position={[x as number, y as number, 0.2]}>
          <sphereGeometry args={[0.06, 16, 16]} />
          <meshStandardMaterial
            color={c as string}
            emissive={c as string}
            emissiveIntensity={0.4}
          />
        </mesh>
      ))}
    </group>
  );
}

function Ball() {
  return (
    <mesh>
      <sphereGeometry args={[0.32, 32, 32]} />
      <meshStandardMaterial
        color="#ffffff"
        roughness={0.35}
        emissive="#ffb85c"
        emissiveIntensity={0.08}
      />
    </mesh>
  );
}

function Cluster({ reduced }: { reduced: boolean }) {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ pointer }, dt) => {
    if (!ref.current) return;
    const k = 1 - Math.pow(0.02, dt);
    ref.current.rotation.y +=
      ((reduced ? 0 : pointer.x * 0.35) - ref.current.rotation.y) * k;
    ref.current.rotation.x +=
      ((reduced ? 0 : -pointer.y * 0.2) - ref.current.rotation.x) * k;
  });
  return (
    <group ref={ref}>
      <Hoverable
        still={reduced}
        position={[-2.3, 0.6, 0]}
        rotation={[0.2, 0.5, -0.4]}
      >
        <Paddle />
      </Hoverable>
      <Hoverable still={reduced} position={[-0.6, 1.5, 0.6]}>
        <Ball />
      </Hoverable>
      <Hoverable
        still={reduced}
        position={[0.4, -0.2, 0.4]}
        rotation={[0.6, 0.8, 0.2]}
      >
        <Dice />
      </Hoverable>
      <Hoverable
        still={reduced}
        position={[2.3, 0.3, -0.4]}
        rotation={[0.1, 0, 0.15]}
      >
        <ChessKing />
      </Hoverable>
      <Hoverable
        still={reduced}
        position={[-1.4, -1.5, 0.3]}
        rotation={[0, 0.3, 0]}
      >
        <Striker />
      </Hoverable>
      <Hoverable
        still={reduced}
        position={[1.5, -1.6, 0.5]}
        rotation={[0.2, -0.5, 0.25]}
      >
        <Card />
      </Hoverable>
      <Hoverable
        still={reduced}
        position={[0.9, 1.85, -0.6]}
        rotation={[0.4, -0.3, 0.1]}
      >
        <Controller />
      </Hoverable>
    </group>
  );
}

export default function GameObjects() {
  const [reduced, setReduced] = useState(false);
  const [visible, setVisible] = useState(true);
  const wrap = useRef<HTMLDivElement>(null);
  useEffect(() => {
    setReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting));
    if (wrap.current) io.observe(wrap.current);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={wrap} className="h-full w-full">
      <Canvas
        dpr={[1, 1.75]}
        frameloop={visible ? "always" : "never"}
        camera={{ position: [0, 0, 8], fov: 40 }}
        aria-label="Floating 3D game pieces - tap one to spin it"
      >
        <ambientLight intensity={0.7} />
        <directionalLight
          position={[4, 6, 5]}
          intensity={1.8}
          color="#fff1e0"
        />
        <pointLight position={[-5, -2, 3]} intensity={30} color="#24d2f8" />
        <pointLight position={[5, 3, 2]} intensity={20} color="#ffb85c" />
        <Cluster reduced={reduced} />
      </Canvas>
    </div>
  );
}
