import * as THREE from "three";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { useCallback, useMemo, useRef, type ReactNode } from "react";
import { useFrame } from "@react-three/fiber";
import { Text } from "@react-three/drei";
import cinzel from "@/assets/cinzel-400.ttf.asset.json";
import inter from "@/assets/inter-300.ttf.asset.json";
import { BRAND_FULL } from "../data";
import { RISE, RUN, STAIR_Z0, STEP_N, stairY, type V3 } from "../paths";
import { store } from "../store";
import { B, Inst, M, Mountains, ScrollDot, Sky, clamp01, glow, inScene, rng, useCanvasTex } from "./kit";

const WARM = "#ffd7a3";
const LINE = "#fff0d4";

const STAIR_CARDS: { letter: string; title: string; desc: string; tag: string }[] = [
  {
    letter: "A",
    title: "Analyser",
    desc: "Comprendre les besoins, les processus et les opportunités.",
    tag: "AXEM - ÉTAPE 01",
  },
  {
    letter: "X",
    title: "eXplorer",
    desc: "Explorer les possibilités offertes par l'intelligence artificielle.",
    tag: "AXEM - ÉTAPE 02",
  },
  {
    letter: "E",
    title: "Expérimenter",
    desc: "Concevoir, tester et déployer des solutions concrètes.",
    tag: "AXEM - ÉTAPE 03",
  },
  {
    letter: "M",
    title: "Mesurer",
    desc: "Évaluer les résultats et faire évoluer les solutions.",
    tag: "AXEM - ÉTAPE 04",
  },
  {
    letter: "AXEM",
    title: "Analyser. eXplorer. Expérimenter. Mesurer.",
    desc: "Une méthode pour transformer les idées en valeur concrète.",
    tag: "MÉTHODE AXEM IMPACT -360",
  },
];

function wrapText(g: CanvasRenderingContext2D, text: string, x: number, y: number, maxW: number, lineH: number) {
  const words = text.split(" ");
  let line = "";
  let cy = y;
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (g.measureText(test).width > maxW && line) {
      g.fillText(line, x, cy);
      line = w;
      cy += lineH;
    } else {
      line = test;
    }
  }
  if (line) g.fillText(line, x, cy);
}

function Drawing({ x, z, seed }: { x: number; z: number; seed: number }) {
  const t = useCanvasTex(512, 680, (g, w, h) => {
    const card = STAIR_CARDS[seed - 1] ?? STAIR_CARDS[0]!;
    g.fillStyle = "#080a0c";
    g.fillRect(0, 0, w, h);
    g.strokeStyle = "rgba(185, 155, 117, 0.38)";
    g.lineWidth = 2;
    g.strokeRect(24, 24, w - 48, h - 48);

    // En-tête
    g.fillStyle = "#b6aca0";
    g.font = "400 16px Inter, sans-serif";
    g.fillText(card.tag, 48, 72);
    g.strokeStyle = "rgba(241, 237, 229, 0.14)";
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(48, 96);
    g.lineTo(w - 48, 96);
    g.stroke();

    // Grande lettre / acronyme
    g.fillStyle = "#d9b88c";
    g.font = card.letter.length > 1 ? "400 68px Cinzel, serif" : "400 148px Cinzel, serif";
    g.fillText(card.letter, 48, card.letter.length > 1 ? 225 : 275);

    // Titre et description
    g.fillStyle = "#f1ede5";
    g.font = "500 30px Inter, sans-serif";
    wrapText(g, card.title, 48, 360, w - 96, 40);

    g.fillStyle = "#b6aca0";
    g.font = "300 22px Inter, sans-serif";
    wrapText(g, card.desc, 48, 465, w - 96, 34);

    // Pied de carte
    g.strokeStyle = "rgba(185, 155, 117, 0.35)";
    g.beginPath();
    g.moveTo(48, h - 78);
    g.lineTo(w - 48, h - 78);
    g.stroke();
    g.fillStyle = "#b99b75";
    g.font = "300 15px Inter, sans-serif";
    g.fillText("AXEM IMPACT-360", 48, h - 46);
  });
  const side = x < 0 ? 1 : -1;
  return (
    <group position={[x, stairY(z) + 2.7, z]} rotation-y={(side * Math.PI) / 2}>
      <B p={[0, 0, 0]} s={[1.5, 1.95, 0.06]} m={M("black")} />
      <mesh position={[0, 0, 0.035]}>
        <planeGeometry args={[1.38, 1.83]} />
        <meshStandardMaterial map={t} emissiveMap={t} emissive="#ffffff" emissiveIntensity={0.7} roughness={0.75} />
      </mesh>
      <B p={[0, 1.2, 0.16]} s={[1.0, 0.05, 0.1]} m={M("black")} cast={false} />
      <B p={[0, 1.17, 0.16]} s={[0.96, 0.015, 0.05]} m={glow(WARM, 3)} cast={false} />
    </group>
  );
}

function AtriumKakemono() {
  const t = useCanvasTex(640, 940, (g, w, h) => {
    g.fillStyle = "#080a0c";
    g.fillRect(0, 0, w, h);

    // Bordure fine dorée
    g.strokeStyle = "rgba(185, 155, 117, 0.42)";
    g.lineWidth = 2;
    g.strokeRect(20, 20, w - 40, h - 40);

    // En-tête AXEM / IMPACT-360
    g.textAlign = "center";
    g.fillStyle = "#f1ede5";
    g.font = "600 48px Cinzel, serif";
    g.fillText("AXEM", w / 2, 108);

    g.fillStyle = "#b99b75";
    g.font = "500 22px Inter, sans-serif";
    g.fillText("IMPACT-360", w / 2, 148);

    const rule = (ry: number) => {
      g.strokeStyle = "rgba(185, 155, 117, 0.55)";
      g.lineWidth = 1.5;
      g.beginPath();
      g.moveTo(46, ry);
      g.lineTo(w - 46, ry);
      g.stroke();
    };

    rule(188);

    // Bloc central
    g.fillStyle = "#f1ede5";
    g.font = "600 30px Inter, sans-serif";
    g.fillText("DE L'IDÉE À L'IMPACT.", w / 2, 258);

    g.fillStyle = "#d9d4ca";
    g.font = "300 22px Inter, sans-serif";
    g.fillText("Nous accompagnons les entreprises dans leur", w / 2, 318);
    g.fillText("transformation par l'intelligence artificielle.", w / 2, 352);

    rule(408);

    // 4 items alignés à gauche avec repères dorés
    const items = [
      { sym: "01", label: "Diagnostic IA" },
      { sym: "02", label: "Formation des équipes" },
      { sym: "03", label: "Automatisation & agents IA" },
      { sym: "04", label: "Accompagnement & maintenance" },
    ];
    g.textAlign = "left";
    items.forEach((it, idx) => {
      const iy = 486 + idx * 78;
      g.strokeStyle = "#b99b75";
      g.lineWidth = 1.6;
      g.strokeRect(62, iy - 22, 30, 26);
      g.fillStyle = "#b99b75";
      g.font = "500 13px Inter, sans-serif";
      g.fillText(it.sym, 69, iy - 5);

      g.fillStyle = "#f1ede5";
      g.font = "500 25px Inter, sans-serif";
      g.fillText(it.label, 114, iy - 2);
    });

    rule(796);

    // Pied de kakémono
    g.textAlign = "center";
    g.fillStyle = "#f1ede5";
    g.font = "500 21px Inter, sans-serif";
    g.fillText("Chaque transformation commence", w / 2, 846);
    g.fillText("par une première pierre.", w / 2, 878);
  });

  return (
    <group>
      <B p={[-2.9, 1.7, -5.3]} s={[2.3, 3.4, 0.12]} m={M("panel")} />
      <B p={[-2.9, 0.03, -5.2]} s={[2.3, 0.03, 0.04]} m={glow(WARM, 2.5)} cast={false} />
      <mesh position={[-2.9, 1.72, -5.232]}>
        <planeGeometry args={[2.16, 3.18]} />
        <meshStandardMaterial map={t} emissiveMap={t} emissive="#ffffff" emissiveIntensity={0.62} roughness={0.6} />
      </mesh>
    </group>
  );
}

/* ---------- the Aura model: an island that assembles as you scroll ---------- */

function blob(rx: number, rz: number, seed: number, jit: number) {
  const s = new THREE.Shape();
  const N = 56;
  for (let i = 0; i <= N; i++) {
    const th = (i / N) * Math.PI * 2;
    const c = Math.cos(th), sn = Math.sin(th);
    const n = 1 + jit * (Math.sin(th * 3 + seed) + 0.6 * Math.sin(th * 7 + seed * 2.3) + 0.4 * Math.sin(th * 13 + seed * 5.1)) * 0.5;
    const x = rx * Math.sign(c) * Math.abs(c) ** 0.7 * n;
    const y = rz * Math.sign(sn) * Math.abs(sn) ** 0.7 * n;
    if (i === 0) s.moveTo(x, y);
    else s.lineTo(x, y);
  }
  return s;
}

function Part({ d, children, drop = 2.4 }: { d: number; children: ReactNode; drop?: number }) {
  const ref = useRef<THREE.Group>(null);
  useFrame(() => {
    const g = ref.current;
    if (!g || !inScene(0)) return;
    const u = clamp01((store.c - 3.1) / 0.42);
    const k = clamp01((u - d) / 0.14);
    const e = 1 - (1 - k) ** 3;
    g.visible = k > 0;
    g.position.y = (1 - e) * drop;
    g.scale.setScalar(0.6 + 0.4 * e);
  });
  return (
    <group ref={ref} visible={false}>
      {children}
    </group>
  );
}

const std = (c: string, r = 0.8, m = 0, extra: Partial<THREE.MeshStandardMaterialParameters> = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m, ...extra });

function Island() {
  const { layers, mats, foam, sea } = useMemo(() => {
    const cols = ["#cbb688", "#b89f70", "#d9c79c", "#a99064", "#c4ad7d"];
    const speckMap = M("plinth", 3, 3).map;
    const mats = cols.map((c) => std(c, 0.95, 0, { map: speckMap }));
    const layers = Array.from({ length: 11 }, (_, i) => {
      const k = 1.04 - 0.012 * i + 0.03 * Math.sin(i * 1.7);
      const g = new THREE.ExtrudeGeometry(blob(1.8 * k, 1.0 * k, i * 0.37, 0.07), { depth: 0.1, bevelEnabled: true, bevelSize: 0.025, bevelThickness: 0.02, bevelSegments: 1, steps: 1 });
      g.rotateX(-Math.PI / 2);
      return g;
    });
    const flat = (k: number) => {
      const g = new THREE.ShapeGeometry(blob(1.8 * k, 1.0 * k, 0.4, 0.07));
      g.rotateX(-Math.PI / 2);
      return g;
    };
    return { layers, mats, foam: flat(1.1), sea: flat(1.25) };
  }, []);
  const m = useMemo(
    () => ({
      grass: std("#7d8b4a", 1),
      white: std("#ecebe6", 0.6),
      stone: std("#a8946c", 0.95, 0, { map: M("board", 1, 4).map, bumpMap: M("board", 1, 4).bumpMap, bumpScale: 3 }),
      glass: new THREE.MeshPhysicalMaterial({ color: "#9fc0c8", roughness: 0.05, metalness: 0, transparent: true, opacity: 0.28 }),
      wood: std("#8a5a36", 0.6, 0, { map: M("wood", 6, 1).map }),
      pool: std("#35c4cc", 0.1, 0, { emissive: "#1aa0aa", emissiveIntensity: 0.9 }),
      seaD: std("#0c2a30", 0.15, 0.2),
      seaL: std("#1ea39d", 0.2, 0, { emissive: "#0f6e6c", emissiveIntensity: 0.5 }),
      foam: std("#c9f1ea", 0.5, 0, { emissive: "#9fdcd4", emissiveIntensity: 0.3 }),
      leaf: std("#3f5a2c", 1),
      trunk: std("#5a4632", 1),
      car: std("#0c0c0d", 0.25, 0.6),
      warm: glow("#ffcf8f", 1.6),
    }),
    [],
  );
  const cols = [-1.25, -0.6, 0.05, 0.7];
  return (
    <group position={[0, 7.62, -43]}>
      <B p={[0, 0.01, 0]} s={[4.4, 0.03, 2.8]} m={m.seaD} cast={false} />
      <Part d={0} drop={0}>
        <mesh geometry={sea} material={m.seaL} position-y={0.03} />
        <mesh geometry={foam} material={m.foam} position-y={0.04} />
      </Part>
      {layers.map((g, i) => (
        <Part key={i} d={0.02 + i * 0.03} drop={0.9}>
          <mesh geometry={g} material={mats[i % mats.length]!} position-y={0.05 + i * 0.12} castShadow receiveShadow />
        </Part>
      ))}
      <Part d={0.38} drop={1}>
        <mesh geometry={layers[10]!} material={m.grass} position-y={1.36} scale={[0.97, 0.5, 0.97]} receiveShadow />
      </Part>
      <Part d={0.44}>
        <B p={[1.25, 1.3, 0.92]} s={[0.4, 2.6, 0.4]} m={m.stone} />
        {[0.6, 1.1, 1.6, 2.1].map((y, i) => (
          <B key={i} p={[1.25 + (i % 2 ? 0.08 : -0.08), y, 1.125]} s={[0.05, 0.22, 0.02]} m={m.warm} cast={false} />
        ))}
        <B p={[1.25, 2.75, 0.92]} s={[0.34, 0.3, 0.34]} m={m.glass} cast={false} />
        <B p={[1.25, 2.93, 0.92]} s={[0.6, 0.05, 0.6]} m={m.white} />
        <B p={[1.75, 0.09, 1.2]} s={[0.5, 0.07, 0.16]} m={m.wood} />
      </Part>
      <Part d={0.52}>
        <B p={[-0.35, 1.5, 0.12]} s={[2.7, 0.06, 1.35]} m={m.white} />
        <B p={[-0.8, 1.52, 0.86]} s={[1.5, 0.07, 0.26]} m={m.pool} cast={false} />
        <B p={[0.55, 1.535, 0.5]} s={[0.9, 0.02, 0.5]} m={m.wood} cast={false} />
      </Part>
      <Part d={0.6}>
        {cols.map((x) => (
          <B key={x} p={[x, 1.75, 0.38]} s={[0.03, 0.44, 0.03]} m={m.white} />
        ))}
        <B p={[-0.3, 1.75, -0.42]} s={[2.0, 0.42, 0.05]} m={m.wood} />
        <B p={[-0.3, 1.66, -0.2]} s={[1.6, 0.16, 0.2]} m={m.warm} cast={false} />
        <B p={[-0.3, 1.75, -0.02]} s={[2.0, 0.42, 0.8]} m={m.glass} cast={false} />
      </Part>
      <Part d={0.68}>
        <B p={[-0.3, 1.99, 0.02]} s={[2.55, 0.06, 1.15]} m={m.white} />
        <B p={[-1.1, 2.035, 0.1]} s={[0.8, 0.03, 0.55]} m={m.grass} cast={false} />
      </Part>
      <Part d={0.76}>
        <B p={[0.3, 2.22, -0.1]} s={[0.9, 0.4, 0.6]} m={m.wood} />
        <B p={[-0.5, 2.21, -0.1]} s={[0.7, 0.38, 0.55]} m={m.glass} cast={false} />
        <B p={[-0.5, 2.12, -0.2]} s={[0.5, 0.14, 0.2]} m={m.warm} cast={false} />
        <B p={[-0.1, 2.45, -0.1]} s={[2.0, 0.05, 0.9]} m={m.white} />
      </Part>
      <Part d={0.84}>
        {(
          [
            [-1.55, -0.45],
            [-1.3, -0.7],
            [-1.65, 0.05],
          ] as const
        ).map(([x, z], i) => (
          <group key={i} position={[x, 1.42, z]}>
            <mesh position-y={0.28} material={m.trunk} castShadow>
              <cylinderGeometry args={[0.012, 0.02, 0.56, 5]} />
            </mesh>
            <mesh position-y={0.6} scale={[1, 0.35, 1]} material={m.leaf} castShadow>
              <icosahedronGeometry args={[0.24, 1]} />
            </mesh>
          </group>
        ))}
        <B p={[1.2, 1.5, -0.35]} s={[0.46, 0.09, 0.2]} m={m.car} />
        <B p={[1.17, 1.57, -0.35]} s={[0.24, 0.07, 0.18]} m={m.car} />
      </Part>
    </group>
  );
}

function AuraPoster() {
  const t = useCanvasTex(1024, 640, (g, w, h) => {
    const sky = g.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, "#0f1a20");
    sky.addColorStop(0.7, "#1d2f37");
    sky.addColorStop(1, "#0a0f12");
    g.fillStyle = sky;
    g.fillRect(0, 0, w, h);
    g.fillStyle = "#d9d3c2";
    g.beginPath();
    g.arc(700, 110, 34, 0, 6.3);
    g.fill();
    g.fillStyle = "#9aa7a6";
    g.beginPath();
    g.moveTo(250, 230); g.lineTo(650, 190); g.lineTo(780, 250); g.lineTo(330, 300);
    g.fill();
    g.fillStyle = "#6f7c7c";
    g.beginPath();
    g.moveTo(250, 230); g.lineTo(330, 300); g.lineTo(330, 400); g.lineTo(250, 330);
    g.fill();
    g.fillStyle = "#b9c2bf";
    g.fillRect(330, 300, 450, 100);
    g.fillStyle = "#4a5b5c";
    g.fillRect(350, 318, 410, 66);
    g.strokeStyle = "#d8ddd8";
    g.lineWidth = 3;
    for (const x of [450, 560, 660]) { g.beginPath(); g.moveTo(x, 318); g.lineTo(x, 384); g.stroke(); }
    g.beginPath(); g.moveTo(350, 350); g.lineTo(760, 350); g.stroke();
    g.fillStyle = "#070a0b";
    g.fillRect(0, 440, w, 200);
    g.fillStyle = "#f1ede5";
    g.font = "400 44px Cinzel, serif";
    g.fillText("AXEM IMPACT -360", 110, 518);
    g.fillStyle = "#b99b75";
    g.font = "300 18px Inter, sans-serif";
    g.fillText("Une méthode pour transformer les idées en valeur concrète.", 112, 560);
    g.fillStyle = "#f1ede5";
    g.font = "200 34px Inter, sans-serif";
    g.fillText("→", 880, 540);
  });
  return (
    <>
      <B p={[0, 10.4, -51.92]} s={[4.75, 3.08, 0.12]} m={M("frame")} />
      <mesh position={[0, 10.4, -51.85]}>
        <planeGeometry args={[4.4, 2.75]} />
        <meshStandardMaterial map={t} emissiveMap={t} emissive="#ffffff" emissiveIntensity={0.75} roughness={0.6} />
      </mesh>
      <B p={[0, 12.15, -51.6]} s={[2.2, 0.04, 0.08]} m={glow(WARM, 3)} cast={false} />
    </>
  );
}

export function Building() {
  const stone = useMemo(() => {
    const raw = new THREE.IcosahedronGeometry(1.15, 5);
    raw.deleteAttribute("normal");
    raw.deleteAttribute("uv");
    const g = mergeVertices(raw);
    const p = g.attributes["position"]!;
    const v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      const n = 1 + 0.16 * Math.sin(v.x * 2.3 + 1) * Math.sin(v.y * 2.9) + 0.1 * Math.sin(v.z * 5.1 + v.x * 3.3) + 0.05 * Math.sin(v.y * 9 + v.z * 7);
      v.multiplyScalar(n);
      p.setXYZ(i, v.x, v.y * 1.25, v.z * 0.85);
    }
    g.computeVertexNormals();
    return g;
  }, []);
  const stoneRef = useRef<THREE.Mesh>(null);
  const spotA = useRef<THREE.SpotLight>(null);
  const spotB = useRef<THREE.SpotLight>(null);
  const spotC = useRef<THREE.SpotLight>(null);
  useFrame((st) => {
    if (!inScene(0)) return;
    if (stoneRef.current) stoneRef.current.rotation.y = st.clock.elapsedTime * 0.12;
    spotA.current?.target.position.set(4.5, 0, -8);
    spotB.current?.target.position.set(0, 5, -29);
    spotC.current?.target.position.set(0, 7.6, -43);
    spotA.current?.target.updateMatrixWorld();
    spotB.current?.target.updateMatrixWorld();
    spotC.current?.target.updateMatrixWorld();
  });
  const step = useCallback((i: number, o: THREE.Object3D) => {
    o.position.set(0, ((i + 1) * RISE) / 2, STAIR_Z0 - (i + 0.5) * RUN);
    o.scale.set(6, (i + 1) * RISE, RUN);
  }, []);
  const nose = useCallback((i: number, o: THREE.Object3D) => {
    o.position.set(0, (i + 1) * RISE - 0.035, STAIR_Z0 - i * RUN + 0.012);
    o.scale.set(6, 0.018, 0.02);
  }, []);
  const guide = useCallback((i: number, o: THREE.Object3D) => {
    o.position.set(0, (i + 1) * RISE + 0.006, STAIR_Z0 - (i + 0.5) * RUN);
    o.scale.set(0.05, 0.012, RUN + 0.02);
  }, []);
  const frame: [V3, V3][] = [
    [[0, 6.86, -40.2], [8.4, 0.12, 0.35]],
    [[0, 6.86, -45.8], [8.4, 0.12, 0.35]],
    [[-4.03, 6.86, -43], [0.35, 0.12, 5.6]],
    [[4.03, 6.86, -43], [0.35, 0.12, 5.6]],
  ];
  return (
    <>
      <Sky top="#070b10" hor="#5a6e7b" moon={[0.62, 0.5, -0.6]} moonCol="#dfe9f2" stars={0.5} size={0.0012} />
      <Mountains radius={420} height={70} seed={4} color="#3d4c57" from={-2.6} to={-0.2} />
      <Mountains radius={380} height={38} seed={9} color="#27323a" from={-2.9} to={0.2} />
      <directionalLight position={[60, 50, -60]} intensity={0.5} color="#b8c9d8" />

      {/* courtyard */}
      <mesh rotation-x={-Math.PI / 2} material={M("paver", 50, 50)} receiveShadow>
        <planeGeometry args={[200, 200]} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position-y={-0.3}>
        <planeGeometry args={[1000, 1000]} />
        <meshBasicMaterial color="#05080a" />
      </mesh>
      <B p={[-17, 0.2, 6]} s={[13, 0.4, 7]} m={M("floorDark")} />
      <B p={[10, 0.35, 7.5]} s={[3.6, 0.7, 1.1]} m={M("panel")} />
      <B p={[0, 0.014, -1]} s={[0.05, 0.014, 30]} m={glow(LINE, 2.4)} cast={false} />

      {/* façade */}
      <B p={[-5.35, 4.5, -0.3]} s={[7.3, 9, 0.6]} m={M("basalt", 3, 3)} />
      <B p={[14.35, 4.5, -0.3]} s={[25.3, 9, 0.6]} m={M("basalt", 8, 3)} />
      <B p={[0, 6.8, -0.3]} s={[3.4, 4.4, 0.6]} m={M("basalt", 1, 2)} />
      <B p={[-9.3, 4.5, -30]} s={[0.6, 9, 60]} m={M("basalt", 16, 3)} />
      <B p={[9, 9.15, -8]} s={[37.2, 0.3, 16.6]} m={M("roof")} />
      <B p={[1.25, 5.37, 1.6]} s={[17.6, 0.3, 3.3]} m={M("roof")} />
      <B p={[1.25, 5.2, 1.6]} s={[17.4, 0.04, 3.1]} m={M("wood", 40, 1)} cast={false} />
      <B p={[1.25, 5.17, 3.17]} s={[17.6, 0.04, 0.05]} m={glow(WARM, 4)} cast={false} />
      <B p={[-1.78, 2.3, 0.04]} s={[0.05, 4.6, 0.05]} m={glow(WARM, 4)} cast={false} />
      <B p={[1.78, 2.3, 0.04]} s={[0.05, 4.6, 0.05]} m={glow(WARM, 4)} cast={false} />
      <B p={[-5.45, 0.03, 0.06]} s={[7.1, 0.03, 0.04]} m={glow(WARM, 3)} cast={false} />
      <B p={[14.4, 0.03, 0.06]} s={[25, 0.03, 0.04]} m={glow(WARM, 3)} cast={false} />
      <pointLight position={[-4.5, 4.6, 2]} intensity={34} distance={16} color="#ffb877" />
      <pointLight position={[5.5, 4.6, 2]} intensity={34} distance={16} color="#ffb877" />
      <Text font={cinzel.url} position={[-5.3, 3.55, 0.08]} fontSize={0.36} letterSpacing={0.22} anchorX="center" anchorY="middle">
        {BRAND_FULL}
        <meshBasicMaterial color={[2.6, 2.0, 1.35]} toneMapped={false} />
      </Text>
      <Text font={inter.url} position={[-5.3, 2.78, 0.08]} fontSize={0.14} letterSpacing={0.03} anchorX="center" anchorY="middle" maxWidth={5.6} textAlign="center" color="#d9b88c">
        {"Une vision immersive pour explorer les nouvelles opportunités."}
      </Text>

      {/* atrium */}
      <B p={[1, -0.02, -8.3]} s={[16, 0.1, 15.4]} m={M("floorDark")} />
      <B p={[-7.15, 4.5, -8.3]} s={[0.3, 9, 15.4]} m={M("concrete", 5, 3)} />
      <B p={[9.15, 4.5, -8.3]} s={[0.3, 9, 15.4]} m={M("concrete", 5, 3)} />
      <B p={[-5, 4.5, -16.15]} s={[4, 9, 0.3]} m={M("concrete", 2, 3)} />
      <B p={[6, 4.5, -16.15]} s={[6, 9, 0.3]} m={M("concrete", 2, 3)} />
      <B p={[0, 7.1, -16.15]} s={[6, 3.8, 0.3]} m={M("concrete", 2, 1)} />
      <B p={[0, 5.32, -15.6]} s={[6.8, 0.2, 1.3]} m={M("roof")} />
      <B p={[0, 5.2, -15.5]} s={[5.6, 0.04, 0.5]} m={glow("#fff3df", 3)} cast={false} />
      <mesh position={[4.5, 8.97, -8]} rotation-x={Math.PI / 2} material={glow("#9fb6c8", 0.9)}>
        <circleGeometry args={[2.2, 48]} />
      </mesh>
      <mesh position={[4.5, 8.9, -8]} rotation-x={Math.PI / 2} material={glow("#ffffff", 4)}>
        <torusGeometry args={[2.25, 0.03, 8, 96]} />
      </mesh>
      <mesh position={[4.5, 4.5, -8]}>
        <cylinderGeometry args={[2.2, 3.6, 9, 48, 1, true]} />
        <meshBasicMaterial color="#a9c0d2" transparent opacity={0.075} blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.DoubleSide} />
      </mesh>
      <spotLight ref={spotA} position={[4.5, 8.8, -8]} angle={0.4} penumbra={0.8} intensity={420} color="#d2e3f2" castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.0004} />
      <pointLight position={[-1, 6, -6]} intensity={22} color="#ffe2c2" />
      <mesh ref={stoneRef} geometry={stone} position={[4.5, 5.2, -8]} castShadow>
        <meshStandardMaterial color="#35383a" roughness={0.85} metalness={0.1} />
      </mesh>
      <ScrollDot id="stone-1" size={0.055} />
      <ScrollDot id="stone-2" size={0.055} />
      <ScrollDot id="stone-3" size={0.055} />
      <ScrollDot id="stone-4" size={0.055} />
      <B p={[4.5, 7.9, -8]} s={[0.012, 2.2, 0.012]} m={M("black")} cast={false} />
      <mesh position={[4.5, 0.08, -8]} rotation-x={Math.PI / 2} scale={[1, 1, 0.6]} material={M("panel")}>
        <torusGeometry args={[1.95, 0.13, 8, 64]} />
      </mesh>
      <AtriumKakemono />

      {/* stair */}
      <B p={[-3.15, 7, -25.2]} s={[0.3, 14, 18.4]} m={M("board", 6, 5)} />
      <B p={[3.15, 7, -25.2]} s={[0.3, 14, 18.4]} m={M("board", 6, 5)} />
      <B p={[0, 11.6, -16.4]} s={[6, 5, 0.3]} m={M("roof")} />
      <B p={[0, 14.15, -34]} s={[17, 0.3, 36.6]} m={M("roof")} />
      <B p={[0, 13.96, -30.5]} s={[3, 0.05, 4.2]} m={glow("#fff4e2", 5)} cast={false} />
      <mesh position={[0.7, 10.2, -30.5]} rotation-z={-0.16} scale={[3, 8, 4.2]}>
        <boxGeometry />
        <meshBasicMaterial color="#cfe0ee" transparent opacity={0.05} blending={THREE.AdditiveBlending} depthWrite={false} />
      </mesh>
      <spotLight ref={spotB} position={[0, 13.8, -30.5]} angle={0.75} penumbra={1} intensity={900} color="#fff1dc" castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.0004} />
      <Inst count={STEP_N} m={M("step", 4, 1)} set={step} />
      <Inst count={STEP_N} m={glow(WARM, 1.7)} set={nose} />
      <Inst count={STEP_N} m={glow(LINE, 2.4)} set={guide} />
      <Drawing x={-2.98} z={-21} seed={1} />
      <Drawing x={2.98} z={-23} seed={2} />
      <Drawing x={2.98} z={-26.5} seed={3} />
      <Drawing x={-2.98} z={-27.5} seed={4} />
      <Drawing x={2.98} z={-30.5} seed={5} />

      {/* Aura room */}
      <B p={[0, 3.4, -43]} s={[17, 6.8, 18.4]} m={M("floorDark")} />
      <B p={[-8.15, 10.4, -43]} s={[0.3, 7.6, 18.4]} m={M("dark", 6, 3)} />
      <B p={[8.15, 10.4, -43]} s={[0.3, 7.6, 18.4]} m={M("dark", 6, 3)} />
      <B p={[0, 10.4, -52.15]} s={[17, 7.6, 0.3]} m={M("dark", 6, 3)} />
      <B p={[-5.65, 10.4, -34.1]} s={[5, 7.6, 0.3]} m={M("dark", 2, 3)} />
      <B p={[5.65, 10.4, -34.1]} s={[5, 7.6, 0.3]} m={M("dark", 2, 3)} />
      <B p={[0, 6.81, -37.2]} s={[0.05, 0.014, 6]} m={glow(LINE, 2.4)} cast={false} />
      {frame.map(([p, s], i) => (
        <B key={i} p={p} s={s} m={M("plinth")} />
      ))}
      <B p={[0, 7.2, -43]} s={[4.7, 0.82, 3.1]} m={M("plinth", 2, 1)} />
      <spotLight ref={spotC} position={[0.5, 13.6, -41.5]} angle={0.5} penumbra={0.9} intensity={1100} color="#ffe6c4" castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0003} shadow-normalBias={0.02} />
      <pointLight position={[0, 12, -50.6]} intensity={26} distance={9} color="#ffc98a" />
      <AuraPoster />
      <Island />
      <ScrollDot id="method-1" size={0.05} color="#fff0d4" />
      <ScrollDot id="method-2" size={0.05} color="#fff0d4" />
      <ScrollDot id="method-3" size={0.05} color="#fff0d4" />
      <ScrollDot id="method-4" size={0.05} color="#fff0d4" />
    </>
  );
}
