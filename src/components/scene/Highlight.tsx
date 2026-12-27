"use client";

import { useLayoutEffect, useMemo } from "react";
import { CustomBlending, OneFactor, OneMinusDstColorFactor, Path, ShaderMaterial, Shape, Vector2, Vector4 } from "three";
import { projectBuildings, toWorld, type BlockSpec, type Vec2 } from "@/lib/world";
import { useCityStore } from "@/store/useCityStore";
import { ignorePointer } from "./Baked";
import { arc, type Part } from "./kit";
import type { Surface } from "./specs";

/*
 * Marks a project's building: floodlit under the pointer and, more softly, while its project is
 * open, with a line of light around its foot. The light is a see-through coat drawn over the
 * building, so it costs nothing while nothing is picked.
 */

/** Lit from within or see-through: these need no floodlight. */
const unlit = new Set<Surface>(["glass", "clear", "glow", "print", "lightbox", "leaf"]);

const floodlight = (strength: number) =>
  new ShaderMaterial({
    uniforms: { area: { value: new Vector4() }, strength: { value: strength } },
    vertexShader: /* glsl */ `
      attribute vec3 color;
      varying vec3 vPaint;
      varying vec2 vGround;
      void main() {
        vPaint = color;
        vGround = position.xz;
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec4 area;
      uniform float strength;
      varying vec3 vPaint;
      varying vec2 vGround;
      void main() {
        if (any(lessThan(vGround, area.xy)) || any(greaterThan(vGround, area.zw))) discard;
        // In the building's own colours, the darker ones more so.
        vec3 light = vPaint / (max(vPaint.r, max(vPaint.g, vPaint.b)) + 0.12) * vec3(1.0, 0.82, 0.55);
        gl_FragColor = vec4(light * strength, 1.0);
        #include <colorspace_fragment>
      }
    `,
    transparent: true,
    depthWrite: false,
    // Adds light without washing out what is already bright.
    blending: CustomBlending,
    blendSrc: OneMinusDstColorFactor,
    blendDst: OneFactor,
    // It lies exactly on the walls, so pull it a hair towards the viewer.
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
/** For the building under the pointer, and for the one whose project is open. */
const coats = { hovered: floodlight(0.1), open: floodlight(0.055) };

/** A building's footprint in world units, with room for awnings and balconies: west, north, east, south. */
function footprint({ gx, gy, w, d }: BlockSpec): Vector4 {
  const [west, north] = toWorld(gx - 0.1, gy - 0.1);
  return new Vector4(west, north, west + w + 0.9, north + d + 0.9);
}

function Floodlight({ parts, building, coat }: { parts: Part[]; building: BlockSpec; coat: keyof typeof coats }) {
  const material = coats[coat];
  useLayoutEffect(() => {
    coats[coat].uniforms.area.value.copy(footprint(building));
  }, [building, coat]);
  return parts.map(({ surface, geometry }) =>
    unlit.has(surface) ? null : <mesh key={surface} geometry={geometry} material={material} raycast={ignorePointer} renderOrder={1} />,
  );
}

/** Height of the line of light: just clear of the lawns, the highest ground beside a building. */
const FOOT = 0.17;

/** A line of light on the ground around a building, its corners rounded. */
function FootLine({ building }: { building: BlockSpec }) {
  const [west, north, east, south] = footprint(building).toArray();
  const [w, d] = [(east - west) / 2, (south - north) / 2];
  const line = useMemo(() => {
    const around = (r: number) =>
      ([[w, d], [-w, d], [-w, -d], [w, -d]] as Vec2[]).flatMap(([x, y], i) => arc(x, y, r, (i * Math.PI) / 2, ((i + 1) * Math.PI) / 2, 6)).map(([x, y]) => new Vector2(x, y));
    const shape = new Shape(around(0.32));
    shape.holes.push(new Path(around(0.12)));
    return shape;
  }, [w, d]);
  return (
    <mesh position={[(west + east) / 2, FOOT, (north + south) / 2]} rotation-x={-Math.PI / 2} raycast={ignorePointer}>
      <shapeGeometry args={[line]} />
      <meshBasicMaterial color="#ffd166" toneMapped={false} />
    </mesh>
  );
}

/** `parts` are the meshes of the whole project district. */
export function ProjectHighlight({ parts }: { parts: Part[] }) {
  const hovered = useCityStore((s) => s.hovered);
  const selected = useCityStore((s) => (s.openSection === "work" ? s.projectId : null));
  const under = hovered ? projectBuildings[hovered] : undefined;
  const open = selected ? projectBuildings[selected] : undefined;
  return (
    <>
      {under ? <Floodlight parts={parts} building={under} coat="hovered" /> : null}
      {open && open !== under ? <Floodlight parts={parts} building={open} coat="open" /> : null}
      {open ? <FootLine building={open} /> : null}
    </>
  );
}
