"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

/** A tiny table-tennis rally against the TGC bot. First to 7 wins. */

const HALF_W = 0.76;
const HALF_L = 1.37;
const PADDLE_Z = HALF_L - 0.08;
const PADDLE_HALF = 0.2;
const WIN = 7;

type Phase = "idle" | "playing" | "over";

interface GameState {
  ball: THREE.Vector2; // x, z
  vel: THREE.Vector2;
  player: number;
  bot: number;
  speed: number;
}

function Table() {
  return (
    <group>
      <mesh position={[0, -0.02, 0]} receiveShadow>
        <boxGeometry args={[HALF_W * 2, 0.04, HALF_L * 2]} />
        <meshStandardMaterial color="#2f5fa8" roughness={0.55} />
      </mesh>
      {[
        [0, 0.001, 0, 0.012, HALF_L * 2],
        [-HALF_W + 0.01, 0.001, 0, 0.02, HALF_L * 2],
        [HALF_W - 0.01, 0.001, 0, 0.02, HALF_L * 2],
        [0, 0.001, -HALF_L + 0.01, HALF_W * 2, 0.02],
        [0, 0.001, HALF_L - 0.01, HALF_W * 2, 0.02],
      ].map(([x, y, z, w, d], i) => (
        <mesh key={i} position={[x, y, z]}>
          <boxGeometry args={[w, 0.002, d]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
      ))}
      <mesh position={[0, 0.07, 0]}>
        <boxGeometry args={[HALF_W * 2 + 0.1, 0.14, 0.01]} />
        <meshStandardMaterial color="#14203a" transparent opacity={0.75} />
      </mesh>
      {/* wood-slat wall behind */}
      {Array.from({ length: 34 }, (_, i) => (
        <mesh key={`s${i}`} position={[-3.3 + i * 0.2, 0.9, -2.4]}>
          <boxGeometry args={[0.13, 2.4, 0.06]} />
          <meshStandardMaterial color={i % 3 ? "#c3824a" : "#a66a38"} roughness={0.8} />
        </mesh>
      ))}
    </group>
  );
}

function Paddle({ refObj, color }: { refObj: React.RefObject<THREE.Group | null>; color: string }) {
  return (
    <group ref={refObj}>
      <mesh position={[0, 0.12, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.16, 0.16, 0.03, 28]} />
        <meshStandardMaterial color={color} roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.12, 0.2]} rotation={[Math.PI / 2, 0, 0]}>
        <boxGeometry args={[0.05, 0.18, 0.04]} />
        <meshStandardMaterial color="#c3824a" />
      </mesh>
    </group>
  );
}

function Game({ phase, onPoint }: { phase: Phase; onPoint: (who: "player" | "bot") => void }) {
  const ball = useRef<THREE.Mesh>(null);
  const shadow = useRef<THREE.Mesh>(null);
  const me = useRef<THREE.Group>(null);
  const bot = useRef<THREE.Group>(null);
  const s = useRef<GameState>({ ball: new THREE.Vector2(0, 0), vel: new THREE.Vector2(0.3, 1.1), player: 0, bot: 0, speed: 1.4 });
  const { camera } = useThree();

  useEffect(() => {
    camera.lookAt(0, 0, 0.2);
  }, [camera]);

  const serve = (toward: 1 | -1) => {
    const st = s.current;
    st.ball.set(0, toward * -0.4);
    st.speed = 1.4;
    st.vel.set((Math.random() - 0.5) * 0.8, toward).normalize().multiplyScalar(st.speed);
  };

  useEffect(() => {
    if (phase === "playing") serve(1);
  }, [phase]);

  useFrame(({ pointer }, rawDt) => {
    const dt = Math.min(rawDt, 1 / 30);
    const st = s.current;
    // player paddle follows pointer
    st.player = THREE.MathUtils.clamp(pointer.x * 1.1, -HALF_W, HALF_W);
    if (me.current) me.current.position.set(st.player, 0, PADDLE_Z + 0.06);

    if (phase === "playing") {
      st.ball.addScaledVector(st.vel, dt);
      if (Math.abs(st.ball.x) > HALF_W - 0.03) {
        st.ball.x = Math.sign(st.ball.x) * (HALF_W - 0.03);
        st.vel.x *= -1;
      }
      // bot tracks the ball, a little slower than the ball can move
      const botMax = 0.9 + st.speed * 0.25;
      st.bot += THREE.MathUtils.clamp(st.ball.x - st.bot, -botMax * dt, botMax * dt);

      if (st.vel.y > 0 && st.ball.y >= PADDLE_Z) {
        if (Math.abs(st.ball.x - st.player) <= PADDLE_HALF) {
          st.speed = Math.min(st.speed * 1.07, 3.6);
          const english = (st.ball.x - st.player) / PADDLE_HALF;
          st.vel.set(english * 1.1, -1).normalize().multiplyScalar(st.speed);
          st.ball.y = PADDLE_Z;
        } else {
          onPoint("bot");
          serve(1);
        }
      } else if (st.vel.y < 0 && st.ball.y <= -PADDLE_Z) {
        if (Math.abs(st.ball.x - st.bot) <= PADDLE_HALF) {
          st.speed = Math.min(st.speed * 1.04, 3.6);
          const aim = (Math.random() - 0.5) * 1.2;
          st.vel.set(aim, 1).normalize().multiplyScalar(st.speed);
          st.ball.y = -PADDLE_Z;
        } else {
          onPoint("player");
          serve(-1);
        }
      }
    }
    if (bot.current) bot.current.position.set(st.bot, 0, -PADDLE_Z - 0.06);
    if (ball.current) {
      const hop = Math.abs(Math.sin((st.ball.y / HALF_L) * Math.PI)) * 0.28;
      ball.current.position.set(st.ball.x, 0.06 + hop, st.ball.y);
      if (shadow.current) {
        shadow.current.position.set(st.ball.x, 0.002, st.ball.y);
        shadow.current.scale.setScalar(1 - hop * 1.5);
      }
    }
  });

  return (
    <>
      <Table />
      <Paddle refObj={me} color="#c8312b" />
      <Paddle refObj={bot} color="#1c1d21" />
      <mesh ref={ball} castShadow>
        <sphereGeometry args={[0.035, 16, 16]} />
        <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={0.3} />
      </mesh>
      <mesh ref={shadow} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.035, 16]} />
        <meshBasicMaterial color="#000000" transparent opacity={0.35} />
      </mesh>
    </>
  );
}

export default function RallyGame() {
  const [phase, setPhase] = useState<Phase>("idle");
  const [score, setScore] = useState({ you: 0, bot: 0 });

  const onPoint = (who: "player" | "bot") => {
    setScore((sc) => {
      const next = who === "player" ? { ...sc, you: sc.you + 1 } : { ...sc, bot: sc.bot + 1 };
      if (next.you >= WIN || next.bot >= WIN) setPhase("over");
      return next;
    });
  };

  const start = () => {
    setScore({ you: 0, bot: 0 });
    setPhase("playing");
  };

  return (
    <div className="relative h-full w-full touch-none select-none">
      <Canvas shadows="percentage" dpr={[1, 1.75]} camera={{ position: [0, 2.3, 2.6], fov: 45 }} aria-label="Table tennis mini game. Move your pointer or finger left and right to play.">
        <color attach="background" args={["#1c1d21"]} />
        <ambientLight intensity={0.6} />
        <directionalLight position={[2, 5, 3]} intensity={1.6} castShadow shadow-mapSize={[1024, 1024]} />
        <pointLight position={[0, 2, -2.2]} color="#ffb85c" intensity={6} distance={6} />
        <Game phase={phase} onPoint={onPoint} />
      </Canvas>

      <div className="pointer-events-none absolute inset-x-0 top-3 z-20 flex justify-center">
        <div className="flex items-center gap-4 rounded-lg bg-graphite/85 px-4 py-1.5 font-display text-lg backdrop-blur" aria-live="polite">
          <span>
            You <b className="text-led">{score.you}</b>
          </span>
          <span className="text-ink-muted">vs</span>
          <span>
            TGC bot <b>{score.bot}</b>
          </span>
        </div>
      </div>

      {phase !== "playing" && (
        <div className="absolute inset-0 grid place-items-center bg-graphite/55 backdrop-blur-[2px]">
          <div className="text-center">
            {phase === "over" && (
              <p className="mb-3 font-display text-2xl font-bold">{score.you > score.bot ? "You beat the bot 🏆" : "The bot wins this one 🤖"}</p>
            )}
            <button type="button" onClick={start} className="btn btn-led">
              {phase === "over" ? "Play again" : "Serve"}
            </button>
            <p className="mt-3 text-sm text-ink-muted">Move left and right to return. First to {WIN}.</p>
          </div>
        </div>
      )}
    </div>
  );
}
