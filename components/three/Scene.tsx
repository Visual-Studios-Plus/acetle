"use client";

import { Environment, Lightformer } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from "react";
import { ExtrudeGeometry, type Group, type Mesh } from "three";
import { SVGLoader } from "three/examples/jsm/loaders/SVGLoader.js";
import type { Look } from "@/lib/look";

type Common = { look: RefObject<Look>; still: boolean; host: RefObject<HTMLElement | null> };

const INK = "#0B1020";
/** 3D shapes take their colour from the text-* class on their box, like the flat ones. */
const useHostColor = (host: Common["host"]) => useState(() => (host.current ? getComputedStyle(host.current).color : "#0042E2"))[0];

const ease = (dt: number, speed = 7) => 1 - Math.exp(-dt * speed);

/** One canvas per shape. It only draws while on screen, and draws once when motion is off. */
function Stage({ host, still, camera, children }: { host: Common["host"]; still: boolean; camera: [number, number, number]; children: ReactNode }) {
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { rootMargin: "100px" });
    if (host.current) io.observe(host.current);
    return () => io.disconnect();
  }, [host]);

  return (
    <Canvas
      className="!absolute inset-0"
      dpr={[1, 2]}
      resize={{ offsetSize: true }}
      gl={{ alpha: true, antialias: true }}
      camera={{ position: camera, fov: 30 }}
      frameloop={still ? "demand" : seen ? "always" : "never"}
      aria-hidden="true"
    >
      {/* Soft studio light made on the spot, so nothing is fetched from another site. */}
      <ambientLight intensity={0.55} />
      <directionalLight position={[-3, 4, 5]} intensity={2.4} />
      <directionalLight position={[4, -2, 2]} intensity={0.7} color="#BFD0FF" />
      <Environment resolution={128} frames={1}>
        <Lightformer form="rect" intensity={3} position={[-3, 3, 4]} scale={[5, 2, 1]} />
        <Lightformer form="circle" intensity={1.6} position={[4, 1, 3]} scale={2} />
        <Lightformer form="rect" intensity={0.8} position={[0, -4, 2]} scale={[8, 2, 1]} color="#FFD6BF" />
      </Environment>
      {children}
    </Canvas>
  );
}

const EYES = [-0.34, 0.34].map((x) => {
  const y = 0.2;
  return { x, y, z: Math.sqrt(1 - x * x - y * y) };
});

function Character({ color, look, still, happy }: Omit<Common, "host"> & { color: string; happy: boolean }) {
  const body = useRef<Group>(null);
  const eyes = useRef<(Group | null)[]>([]);
  const pupils = useRef<(Mesh | null)[]>([]);
  const mouth = useRef<Mesh>(null);
  const blink = useRef(2.5);

  useFrame((state, dt) => {
    const b = body.current!;
    const t = still ? { x: 0, y: 0 } : look.current;
    const k = ease(dt);
    b.rotation.y += (t.x * 0.75 - b.rotation.y) * k;
    b.rotation.x += (t.y * 0.6 - b.rotation.x) * k;
    b.position.y = still ? 0 : Math.sin(state.clock.elapsedTime * 1.6) * 0.03;
    pupils.current.forEach((p) => {
      if (!p) return;
      p.position.x += (t.x * 0.07 - p.position.x) * k;
      p.position.y += (-t.y * 0.09 - p.position.y) * k;
    });

    let open = 1;
    if (!still) {
      blink.current -= dt;
      if (blink.current < 0) {
        const p = -blink.current / 0.15;
        if (p < 1) open = 1 - Math.sin(p * Math.PI) * 0.94;
        else blink.current = 3 + Math.random() * 2;
      }
    }
    eyes.current.forEach((e) => e && (e.scale.y = open));
    const m = mouth.current!;
    m.scale.setScalar(m.scale.x + ((happy ? 1 : 0.001) - m.scale.x) * ease(dt, 9));
  });

  return (
    <group ref={body}>
      <mesh>
        <sphereGeometry args={[1, 64, 64]} />
        <meshPhysicalMaterial color={color} roughness={0.32} clearcoat={1} clearcoatRoughness={0.18} />
      </mesh>
      {EYES.map((e, i) => (
        <group key={i} ref={(g) => void (eyes.current[i] = g)} position={[e.x * 0.95, e.y * 0.95, e.z * 0.95]}>
          <mesh scale={[0.26, 0.37, 0.14]}>
            <sphereGeometry args={[1, 32, 32]} />
            <meshPhysicalMaterial color="#FFFFFF" roughness={0.15} clearcoat={1} />
          </mesh>
          <group position={[0.02, -0.03, 0.08]}>
            <mesh ref={(m) => void (pupils.current[i] = m)} scale={[0.14, 0.2, 0.08]}>
              <sphereGeometry args={[1, 32, 32]} />
              <meshPhysicalMaterial color={INK} roughness={0.12} clearcoat={1} />
            </mesh>
          </group>
        </group>
      ))}
      <mesh ref={mouth} position={[0, -0.3, 0.93]} rotation={[-0.3, 0, Math.PI]} scale={0.001}>
        <torusGeometry args={[0.22, 0.05, 16, 48, Math.PI]} />
        <meshPhysicalMaterial color="#FF5C05" roughness={0.3} clearcoat={1} />
      </mesh>
    </group>
  );
}

/** The dot from the logo as a glossy ball with eyes. */
export function Ball({ host, happy, ...rest }: Common & { happy: boolean }) {
  const color = useHostColor(host);
  return (
    <Stage host={host} still={rest.still} camera={[0, 0, 4.15]}>
      <Character {...rest} color={color} happy={happy} />
    </Stage>
  );
}

function Extruded({ paths, color, look, still, sway }: Omit<Common, "host"> & { color: string; paths: string[]; sway: number }) {
  const turn = useRef<Group>(null);
  const geometry = useMemo(() => {
    const svg = new SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg">${paths.map((d) => `<path d="${d}"/>`).join("")}</svg>`);
    const shapes = svg.paths.flatMap((p) => p.toShapes());
    const g = new ExtrudeGeometry(shapes, { depth: 5, bevelEnabled: true, bevelThickness: 1.4, bevelSize: 0.9, bevelSegments: 8, curveSegments: 32 });
    g.center();
    g.computeBoundingBox();
    return g;
  }, [paths]);
  // Fill the shape's own box: the canvas is 1.36 times that box (see the -18% inset in solids.tsx).
  const view = useThree((s) => s.viewport);
  const box = geometry.boundingBox!;
  const fit = Math.min(view.width / (box.max.x - box.min.x), view.height / (box.max.y - box.min.y)) / 1.36;
  useEffect(() => () => geometry.dispose(), [geometry]);

  useFrame((state, dt) => {
    const g = turn.current!;
    const t = still ? { x: 0, y: 0 } : look.current;
    const k = ease(dt, 4);
    const time = state.clock.elapsedTime;
    g.rotation.y += (t.x * 0.55 + (still ? 0 : Math.sin(time * 0.7) * sway) - g.rotation.y) * k;
    g.rotation.x += (t.y * 0.45 + (still ? 0 : Math.cos(time * 0.9) * sway * 0.4) - g.rotation.x) * k;
  });

  return (
    <group scale={fit}>
      <group ref={turn}>
        {/* SVG y points down; flipping it here keeps the shape the right way up. */}
        <mesh geometry={geometry} scale={[1, -1, 1]}>
          <meshPhysicalMaterial color={color} roughness={0.3} clearcoat={1} clearcoatRoughness={0.2} />
        </mesh>
      </group>
    </group>
  );
}

/** A logo part (the loop, the arrow) pushed out into a solid. */
export function Solid({ host, paths, sway = 0.25, ...rest }: Common & { paths: string[]; sway?: number }) {
  const color = useHostColor(host);
  return (
    <Stage host={host} still={rest.still} camera={[0, 0, 10]}>
      <Extruded {...rest} color={color} paths={paths} sway={sway} />
    </Stage>
  );
}
