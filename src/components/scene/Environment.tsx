"use client";

import { Stars } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import {
  BackSide,
  BoxGeometry,
  Color,
  HalfFloatType,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  Vector3,
  WebGLRenderTarget,
  type DirectionalLight,
  type WebGLRenderer,
} from "three";
import { rng } from "@/lib/random";
import { HALF } from "@/lib/world";
import { useCityStore } from "@/store/useCityStore";
import { drawOrder } from "./city";
import { palettes, type Palette } from "./palette";
import { lightSurfaces, setSkySides } from "./surfaces";
import { rippleTexture } from "./textures";

/**
 * Counts the times the browser took the graphics context away and gave it back. Three.js then
 * uploads everything again, except what was drawn on the graphics card: reflections and shadows.
 */
function useRestores() {
  const canvas = useThree((s) => s.gl.domElement);
  const [restores, setRestores] = useState(0);
  useEffect(() => {
    const onRestored = () => setRestores((n) => n + 1);
    canvas.addEventListener("webglcontextrestored", onRestored);
    return () => canvas.removeEventListener("webglcontextrestored", onRestored);
  }, [canvas]);
  return restores;
}

/* ---------------- Sky ---------------- */

const skyVertex = /* glsl */ `
  varying vec3 vDir;
  void main() {
    vDir = normalize(position);
    // Behind everything, however far off.
    gl_Position = (projectionMatrix * modelViewMatrix * vec4(position, 1.0)).xyww;
  }
`;

const skyFragment = /* glsl */ `
  uniform vec3 top;
  uniform vec3 mid;
  uniform vec3 bottom;
  uniform vec3 below;
  uniform vec3 sun;
  uniform vec3 sunDirection;
  uniform float glow;
  varying vec3 vDir;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }
  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + 1.0), f.x), f.y);
  }
  float clouds(vec2 p) {
    float sum = 0.0;
    float size = 0.5;
    for (int i = 0; i < 5; i++) {
      sum += size * noise(p);
      p = p * 2.1 + 17.0;
      size *= 0.5;
    }
    return sum;
  }

  void main() {
    vec3 dir = normalize(vDir);
    float h = dir.y;
    vec3 c = h > 0.12
      ? mix(mid, top, smoothstep(0.12, 0.55, h))
      : mix(bottom, mid, smoothstep(-0.02, 0.12, h));
    float toSun = max(dot(dir, sunDirection), 0.0);
    c += sun * (pow(toSun, 6.0) * 0.22 + pow(toSun, 60.0) * 0.5) * glow;
    if (h > 0.0) {
      // A flat cloud layer high above, thinning out towards the horizon.
      vec2 p = dir.xz / (h + 0.16) * vec2(1.1, 1.7);
      float cover = smoothstep(0.46, 0.8, clouds(p)) * smoothstep(0.015, 0.2, h);
      vec3 lit = mix(mix(mid, vec3(1.0), 0.45), sun, 0.25 + 0.5 * toSun * glow);
      c = mix(c, lit, cover * 0.6);
    } else {
      c = mix(c, below, smoothstep(0.0, -0.3, h));
    }
    gl_FragColor = vec4(c, 1.0);
    #include <colorspace_fragment>
  }
`;

const dome = new SphereGeometry(1, 48, 24);

/** The sun's disc: white-hot in the middle, its colour towards the limb, melting into the sky. */
function sunMaterial(p: Palette) {
  return new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    fog: false,
    vertexShader: /* glsl */ `
      varying vec3 vNormalView;
      varying vec3 vToEye;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vNormalView = normalize(normalMatrix * normal);
        vToEye = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 sun;
      varying vec3 vNormalView;
      varying vec3 vToEye;
      void main() {
        float facing = max(dot(normalize(vNormalView), normalize(vToEye)), 0.0);
        vec3 c = mix(sun, vec3(1.0, 0.95, 0.82), smoothstep(0.25, 0.95, facing) * 0.75);
        gl_FragColor = vec4(c, smoothstep(0.05, 0.42, facing));
        #include <colorspace_fragment>
      }
    `,
    uniforms: { sun: { value: new Color(p.sun) } },
  });
}

function skyMaterial(p: Palette) {
  return new ShaderMaterial({
    side: BackSide,
    depthWrite: false,
    fog: false,
    vertexShader: skyVertex,
    fragmentShader: skyFragment,
    uniforms: {
      top: { value: new Color(p.skyTop) },
      mid: { value: new Color(p.skyMid) },
      bottom: { value: new Color(p.skyBottom) },
      below: { value: new Color(p.sea).lerp(new Color(p.hemiGround), 0.4) },
      sun: { value: new Color(p.sun) },
      sunDirection: { value: new Vector3(...p.sunPosition).normalize() },
      glow: { value: p.night ? 1 : 0.35 },
    },
  });
}

const sides = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]].map((v) => new Vector3(...v));

/** The light a scene sends to a surface facing each side: a small look each way, added up. */
function lightOnSides(gl: WebGLRenderer, surroundings: Scene): Color[] {
  const size = 16;
  const target = new WebGLRenderTarget(size, size, { type: HalfFloatType });
  const context = gl.getContext() as WebGL2RenderingContext;
  const pixels = new Float32Array(size * size * 4);
  const eye = new PerspectiveCamera(90, 1, 0.1, 100);
  const sums = sides.map(() => new Color(0, 0, 0));
  const weights = sides.map(() => 0);
  const dir = new Vector3();
  const before = gl.getRenderTarget();
  for (const ahead of sides) {
    eye.up.set(0, ahead.y ? 0 : 1, ahead.y ? 1 : 0);
    eye.lookAt(ahead);
    gl.setRenderTarget(target);
    gl.render(surroundings, eye);
    // Three.js would ask for half floats here, which not every browser hands out.
    context.readPixels(0, 0, size, size, context.RGBA, context.FLOAT, pixels);
    for (let i = 0; i < size * size; i++) {
      dir.set(((i % size) + 0.5) / (size / 2) - 1, (Math.floor(i / size) + 0.5) / (size / 2) - 1, -1);
      // Pixels in the corners cover less of the sky.
      const covers = dir.length() ** -3;
      dir.normalize().applyQuaternion(eye.quaternion);
      const [r, g, b] = pixels.subarray(i * 4, i * 4 + 3);
      sides.forEach((side, s) => {
        const w = Math.max(0, dir.dot(side)) * covers;
        sums[s].r += r * w;
        sums[s].g += g * w;
        sums[s].b += b * w;
        weights[s] += w;
      });
    }
  }
  gl.setRenderTarget(before);
  target.dispose();
  return sums.map((sum, s) => sum.multiplyScalar(1 / weights[s]));
}

/**
 * The sky and a ring of plain neighbouring blocks, baked into a reflection map. It lights
 * every surface softly from all around and gives glass, metal and water something to mirror.
 */
function bakeReflections(gl: WebGLRenderer, p: Palette) {
  const surroundings = new Scene();
  const sky = new Mesh(dome, skyMaterial(p));
  sky.scale.setScalar(60);
  surroundings.add(sky);

  const rand = rng(29);
  const block = new BoxGeometry(1, 1, 1);
  const walls = p.night ? ["#2a2340", "#3a2d4a", "#4b3442"] : ["#b9b1a2", "#8f9aa6", "#d6cbb6"];
  const materials = [...walls, p.night ? "#c98a4c" : "#f4efe4"].map((color) => new MeshBasicMaterial({ color }));
  for (let i = 0; i < 54; i++) {
    const angle = rand() * Math.PI * 2;
    const far = 16 + rand() * 18;
    const mesh = new Mesh(block, materials[Math.floor(rand() * materials.length)]);
    const height = 3 + rand() * 9;
    mesh.position.set(Math.cos(angle) * far, height / 2 - 11, Math.sin(angle) * far);
    mesh.scale.set(2 + rand() * 4, height, 2 + rand() * 4);
    surroundings.add(mesh);
  }

  const generator = new PMREMGenerator(gl);
  const target = generator.fromScene(surroundings, 0.008);
  generator.dispose();
  setSkySides(lightOnSides(gl, surroundings).map((c) => c.multiplyScalar(p.skyLight)));
  block.dispose();
  sky.material.dispose();
  for (const m of materials) m.dispose();
  return target;
}

export function Sky() {
  const theme = useCityStore((s) => s.theme);
  const get = useThree((s) => s.get);
  const restores = useRestores();
  const p = palettes[theme];
  const material = useMemo(() => skyMaterial(p), [p]);
  const sun = useMemo(() => sunMaterial(p), [p]);

  useLayoutEffect(() => {
    const { gl, scene } = get();
    const target = bakeReflections(gl, p);
    scene.environment = target.texture;
    scene.environmentIntensity = p.skyLight;
    return () => target.dispose();
  }, [get, p, restores]);

  return (
    <>
      <mesh scale={420} renderOrder={drawOrder("sky")} geometry={dome} material={material} />
      <mesh position={p.sunPosition} geometry={dome} scale={p.night ? 20 : 7} material={sun} />
      {p.night ? <Stars radius={260} depth={60} count={1500} factor={6} saturation={0} fade speed={0.4} /> : null}
      <fog attach="fog" args={[p.fog, 110, 330]} />
    </>
  );
}

/* ---------------- Lights ---------------- */

/** Fits a light's shadow camera around the city, so none of the shadow map is wasted. */
function fitShadow(light: DirectionalLight) {
  const camera = light.shadow.camera;
  const view = new Matrix4().lookAt(light.position, new Vector3(), new Vector3(0, 1, 0)).setPosition(light.position).invert();
  const corner = new Vector3();
  const min = new Vector3(Infinity, Infinity, Infinity);
  const max = new Vector3(-Infinity, -Infinity, -Infinity);
  for (const x of [-HALF - 1.5, HALF + 1.5]) {
    for (const y of [-1, 19]) {
      for (const z of [-HALF - 1.5, HALF + 3.5]) {
        corner.set(x, y, z).applyMatrix4(view);
        min.min(corner);
        max.max(corner);
      }
    }
  }
  camera.left = min.x;
  camera.right = max.x;
  camera.bottom = min.y;
  camera.top = max.y;
  camera.near = -max.z;
  camera.far = -min.z;
  camera.updateProjectionMatrix();
}

/** Phones get a smaller shadow map: a quarter of the memory. */
const shadowMapSize = () => (window.matchMedia("(pointer: coarse)").matches ? 2048 : 4096);

export function Lights() {
  const theme = useCityStore((s) => s.theme);
  const p = palettes[theme];
  const key = useRef<DirectionalLight>(null);
  const settling = useRef(0);
  const restores = useRestores();
  const [size] = useState(shadowMapSize);

  useLayoutEffect(() => {
    lightSurfaces(p);
    if (key.current) fitShadow(key.current);
    settling.current = 0;
  }, [p, restores]);

  // The city stands still, so its shadows are drawn once per theme, over the first few frames.
  // The rickshaw's is worked out in the shader instead (`surfaces.ts`).
  useFrame(() => {
    const light = key.current;
    if (!light || settling.current > 8) return;
    settling.current += 1;
    light.shadow.needsUpdate = true;
  });

  // Only the light's direction matters. Pull a far-off sun in so the light keeps its angle.
  const [sx, , sz] = p.sunPosition;
  const k = Math.min(1, 165 / Math.hypot(sx, sz));
  return (
    <>
      <hemisphereLight args={[p.hemiSky, p.hemiGround, p.hemiIntensity]} />
      <directionalLight
        ref={key}
        position={p.keyPosition}
        intensity={p.keyIntensity}
        color={p.keyLight}
        castShadow
        shadow-autoUpdate={false}
        shadow-mapSize={[size, size]}
        shadow-radius={size / 1600}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
      />
      <directionalLight position={[sx * k, 30, sz * k]} intensity={p.night ? 0.5 : 0.3} color={p.sun} />
    </>
  );
}

/* ---------------- Sea ---------------- */

const SEA_Y = -0.95;

/** Shared by the sea's shader and updated in place: time every frame, colours with the theme. */
const sea = {
  time: { value: 0 },
  ripples: { value: null as ReturnType<typeof rippleTexture> | null },
  shallow: { value: new Color() },
  far: { value: new Color() },
};

/**
 * Water: three layers of drifting ripples, paler shallows, and foam that washes in and out
 * along the shore. Far out it blends into the far coast's colour (`Horizon.tsx`).
 */
function seaMaterial() {
  const m = new MeshStandardMaterial({ roughness: 0.16, metalness: 0 });
  m.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, sea);
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec2 vSea;")
      .replace("#include <project_vertex>", "#include <project_vertex>\nvSea = (modelMatrix * vec4(transformed, 1.0)).xz;");
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        /* glsl */ `#include <common>
        varying vec2 vSea;
        uniform float time;
        uniform sampler2D ripples;
        uniform vec3 shallow;
        uniform vec3 far;
        float toBox(vec2 p, vec2 centre, vec2 size) {
          vec2 q = abs(p - centre) - size;
          return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0);
        }`,
      )
      .replace(
        "#include <color_fragment>",
        /* glsl */ `#include <color_fragment>
        float away = length(vSea);
        vec4 rippleA = texture2D(ripples, vSea * 0.17 + time * vec2(0.012, 0.007));
        vec4 rippleB = texture2D(ripples, vSea.yx * 0.071 + time * vec2(-0.006, 0.009));
        vec4 rippleC = texture2D(ripples, vSea * 0.021 + time * vec2(0.002, -0.003));
        float wall = toBox(vSea, vec2(0.0), vec2(${HALF.toFixed(1)}));
        float beach = toBox(vSea, vec2(-6.5, 17.2), vec2(12.5, 4.7));
        float shore = min(wall, beach);
        diffuseColor.rgb = mix(diffuseColor.rgb, shallow, 0.75 * exp(-max(beach, 0.0) * 0.42) + 0.3 * exp(-max(wall, 0.0) * 0.8));
        diffuseColor.rgb *= 0.82 + 0.36 * rippleC.a;
        // Foam lapping at the edge, and a broken line of it rolling in behind.
        float froth = rippleA.a * 0.6 + rippleB.a * 0.4;
        float lace = texture2D(ripples, vSea * 0.63 + time * vec2(0.016, -0.011)).a;
        float wash = 0.35 + 0.22 * sin(time * 0.55 + rippleC.a * 9.0);
        float edge = smoothstep(wash + 0.35, wash - 0.1, shore) * smoothstep(0.38, 0.62, froth + 0.12 - shore * 0.16);
        // Among the boulders of the sea wall the foam is thin and torn.
        edge *= mix(0.55 * smoothstep(0.4, 0.62, froth), 0.8, smoothstep(-0.4, 0.4, wall - beach));
        float roll = fract(time * 0.05 + rippleC.a * 0.35);
        float behind = beach - 3.6 * (1.0 - roll) - 0.3;
        float line = smoothstep(-0.12, 0.0, behind) * (1.0 - smoothstep(0.0, 0.55, behind)) * smoothstep(0.46, 0.66, rippleB.a);
        float torn = smoothstep(0.38, 0.66, lace);
        float foam = clamp(edge * mix(torn, 1.0, 0.45) + line * torn * sin(roll * 3.1416) * 0.6, 0.0, 1.0);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.7, 0.76, 0.78), foam);
        diffuseColor.rgb = mix(diffuseColor.rgb, far, smoothstep(60.0, 165.0, away));`,
      )
      .replace(
        "#include <roughnessmap_fragment>",
        /* glsl */ `#include <roughnessmap_fragment>
        roughnessFactor = mix(roughnessFactor, 0.42, smoothstep(20.0, 190.0, length(vViewPosition)));
        roughnessFactor = mix(roughnessFactor, 0.95, foam);`,
      )
      .replace(
        "#include <normal_fragment_maps>",
        /* glsl */ `vec2 tilt = (rippleA.xy * 2.0 - 1.0) * 0.5 + (rippleB.yx * 2.0 - 1.0) * 0.6 + (rippleC.xy * 2.0 - 1.0) * 0.4;
        normal = normalize((viewMatrix * vec4(tilt.x * 0.55, 1.0, tilt.y * 0.55, 0.0)).xyz);`,
      );
  };
  m.customProgramCacheKey = () => "sea";
  return m;
}

export function Sea() {
  const theme = useCityStore((s) => s.theme);
  const p = palettes[theme];
  const geometry = useMemo(() => new PlaneGeometry(900, 900).rotateX(-Math.PI / 2), []);
  const material = useMemo(() => seaMaterial(), []);

  useLayoutEffect(() => {
    sea.ripples.value ??= rippleTexture();
    sea.shallow.value.set(p.seaShallow);
    sea.far.value.set(p.farLand);
    material.color.set(p.sea);
  }, [material, p]);

  useFrame(({ clock }) => {
    sea.time.value = clock.elapsedTime;
  });

  return <mesh position={[0, SEA_Y, 0]} geometry={geometry} material={material} renderOrder={drawOrder("sea")} />;
}
