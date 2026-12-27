import { Color, DataTexture, DoubleSide, FrontSide, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial, ShaderChunk, Vector3, Vector4, type Material, type Texture } from "three";
import { CITY_MAP_SPAN } from "./cityMap";
import { leafTexture } from "./leaves";
import type { Palette } from "./palette";
import { paneTextures } from "./panes";
import { printTexture } from "./prints";
import { specs, surfaceSpecs, type Surface } from "./specs";
import { surfaceTextures } from "./textures";

/*
 * The materials behind the surfaces in `specs.ts`, and the light that falls on them.
 */

/** Until the city map is painted: no lamplight, no shade. */
const blank = new DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1);
blank.needsUpdate = true;

/** Shared by every surface and updated in place. */
const city = {
  cityMap: { value: blank as Texture },
  lampPower: { value: 0 },
  /** The rickshaw: where it is, then the way it faces, both in world x and z. */
  rickshaw: { value: new Vector4(0, 1e4, 0, 1) },
  /** Points at the key light. */
  toLight: { value: new Vector3(0, 1, 0) },
  /** Light from the sky and surroundings on a surface facing east, west, up, down, south and north. */
  skySides: { value: Array.from({ length: 6 }, () => new Color(0, 0, 0)) },
  time: { value: 0 },
};

export function setCityMap(map: Texture) {
  city.cityMap.value = map;
}

/** Moves the rickshaw's shadow and headlight along with it. `heading` turns from south towards east. */
export function setRickshaw(x: number, z: number, heading: number) {
  city.rickshaw.value.set(x, z, Math.sin(heading), Math.cos(heading));
}

/** Sets the soft light from all around, for surfaces facing east, west, up, down, south and north. */
export function setSkySides(sides: readonly Color[]) {
  sides.forEach((c, i) => city.skySides.value[i].copy(c));
}

/** Moves the wind on. */
export function setCityTime(seconds: number) {
  city.time.value = seconds;
}

/*
 * The rickshaw's shadow, worked out from its shape. The shadow map holds only what stands
 * still, so it never has to be redrawn while the rickshaw drives.
 */
const rickshawShadow = /* glsl */ `
  uniform vec4 rickshaw;
  uniform vec3 toLight;
  varying float vMoves;

  // An upright box shades a six-sided patch: its base slid along the light. The point and the
  // light's lean are in the rickshaw's own axes: across, up, ahead.
  float underBox(vec3 p, vec2 lean, vec2 middle, vec2 size, float bottom, float top) {
    if (p.y > top) return 0.0;
    float low = max(bottom - p.y, 0.0);
    vec2 slide = lean * (top - p.y - low);
    vec2 from = p.xz + lean * low + slide * 0.5 - middle;
    vec2 across = normalize(vec2(-slide.y, slide.x) + 1e-5);
    vec2 past = abs(from) - size - abs(slide) * 0.5;
    float off = max(max(past.x, past.y), abs(dot(from, across)) - dot(size, abs(across)));
    return smoothstep(0.05, -0.05, off);
  }

  // How much of the key light gets past the rickshaw to a point in the city.
  float pastRickshaw(vec3 at) {
    vec2 d = at.xz - rickshaw.xy;
    if (dot(d, d) > 20.0) return 1.0;
    vec2 aside = vec2(rickshaw.w, -rickshaw.z);
    vec3 p = vec3(dot(d, aside), at.y, dot(d, rickshaw.zw));
    vec2 lean = vec2(dot(toLight.xz, aside), dot(toLight.xz, rickshaw.zw)) / toLight.y;
    // Its own seats and driver sit in the shade of the canopy.
    if (vMoves > 0.5) return 1.0 - underBox(p, lean, vec2(0.0, -0.22), vec2(0.54, 0.89), 1.46, 1.46);
    float body = underBox(p, lean, vec2(0.0, -0.06), vec2(0.49, 1.03), 0.2, 0.9);
    float curtains = underBox(p, lean, vec2(0.0, -0.84), vec2(0.52, 0.28), 0.9, 1.48);
    float canopy = underBox(p, lean, vec2(0.0, -0.22), vec2(0.54, 0.89), 1.48, 1.7);
    return 1.0 - max(body, max(curtains, canopy));
  }
`;

/*
 * Two soft looks at the shadow map, on either side of the point. Only along the edge of a
 * shadow, where they disagree, are two more needed. The light's camera sees the whole city.
 */
const cityShadow = /* glsl */ `
  #if defined(USE_SHADOWMAP) && defined(SHADOWMAP_TYPE_PCF)
    float cityShadow(sampler2DShadow map, vec2 size, float bias, float radius, vec4 coord) {
      vec3 at = coord.xyz / coord.w + vec3(0.0, 0.0, bias);
      float turn = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) * 6.2831853;
      vec2 step = vec2(cos(turn), sin(turn)) * radius * 0.85 / size;
      float lit = texture(map, vec3(at.xy + step, at.z)) + texture(map, vec3(at.xy - step, at.z));
      if (lit < 0.001 || lit > 1.999) return lit * 0.5;
      step = vec2(-step.y, step.x) * 0.6;
      return (lit + texture(map, vec3(at.xy + step, at.z)) + texture(map, vec3(at.xy - step, at.z))) * 0.25;
    }
  #endif
`;

/** The key light, cut off by buildings and the rickshaw. Walls that face away from it need no look at the shadow map. */
const keyLight = ShaderChunk.lights_fragment_begin.replace(
  /directLight\.color \*= \( directLight\.visible && receiveShadow \) \? getShadow\( directionalShadowMap.*/,
  "directLight.color *= receiveShadow && dot(geometryNormal, directLight.direction) > 0.0 ? pastRickshaw(vCity) * cityShadow(directionalShadowMap[i], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[i]) : 1.0;",
);

/** Light from the sky, out of the six stored sides: exact for all that stands square to the grid. */
const skyLight = /* glsl */ `
  uniform vec3 skySides[6];
  vec3 skyLight(vec3 facing) {
    vec3 share = facing * facing;
    return share.x * (facing.x > 0.0 ? skySides[0] : skySides[1]) + share.y * (facing.y > 0.0 ? skySides[2] : skySides[3]) + share.z * (facing.z > 0.0 ? skySides[4] : skySides[5]);
  }
`;

/*
 * Rough surfaces mirror nothing, so they skip the costly half of the lighting: sharp highlights
 * and reflections. What is left of those is an even sheen, seen mostly on dark things.
 */
const matteLight = /* glsl */ `
  #undef RE_Direct
  #undef RE_IndirectSpecular
  #define RE_Direct RE_Direct_Matte
  void RE_Direct_Matte(const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
    reflectedLight.directDiffuse += saturate(dot(geometryNormal, directLight.direction)) * directLight.color * BRDF_Lambert(material.diffuseContribution + 0.015);
  }
`;
const isMatte = (m: MeshStandardMaterial) => m.roughness >= 0.7 && m.metalness === 0;

/** Makes a material take lamplight and contact shade from the city map, light from the sky, and the rickshaw's shadow and headlight. */
function litByCity<M extends MeshStandardMaterial>(material: M, leafy = false): M {
  const matte = isMatte(material);
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, city);
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vCity;\nvarying float vMoves;\nuniform float time;")
      // Scenery is baked in place, so only things that move have a height of their own.
      .replace("#include <project_vertex>", "#include <project_vertex>\nvCity = (modelMatrix * vec4(transformed, 1.0)).xyz;\nvMoves = step(0.01, modelMatrix[3].y);");
    if (leafy) {
      // Leaves stir in the sea breeze, more the higher they hang.
      shader.vertexShader = shader.vertexShader.replace(
        "#include <begin_vertex>",
        /* glsl */ `#include <begin_vertex>
        float gust = sin(time * 0.7 + position.x * 0.35) * 0.5 + 0.5;
        transformed.xz += (0.012 + 0.018 * gust) * min(position.y, 2.0) * vec2(sin(time * 2.1 + position.x * 2.3 + position.y), cos(time * 1.7 + position.z * 2.7));`,
      );
    }
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        "#include <common>\nvarying vec3 vCity;\nuniform sampler2D cityMap;\nuniform float lampPower;\n" + rickshawShadow + cityShadow + skyLight,
      )
      .replace("#include <lights_fragment_begin>", keyLight)
      .replace(
        "#include <emissivemap_fragment>",
        /* glsl */ `#include <emissivemap_fragment>
        vec4 cityHere = texture2D(cityMap, vCity.xz / ${CITY_MAP_SPAN.toFixed(1)} + 0.5);
        diffuseColor.rgb *= mix(cityHere.a, 1.0, smoothstep(0.0, 1.1, vCity.y));
        vec3 facing = inverseTransformDirection(normal, viewMatrix);
        vec3 skyFrom = skyLight(facing);
        totalEmissiveRadiance += diffuseColor.rgb * cityHere.rgb * lampPower * (0.6 + 0.4 * max(facing.y, 0.0)) * exp(-0.45 * max(vCity.y, 0.0));
        // The rickshaw darkens the road under it, and its headlight falls on whatever is ahead.
        vec2 fromIt = vCity.xz - rickshaw.xy;
        float ahead = dot(fromIt, rickshaw.zw);
        float aside = abs(dot(fromIt, vec2(rickshaw.w, -rickshaw.z)));
        if (abs(ahead) < 1.3 && aside < 0.75) {
          vec2 beyond = vec2(aside - 0.4, abs(ahead) - 0.95);
          float gap = length(max(beyond, 0.0)) + min(max(beyond.x, beyond.y), 0.0);
          diffuseColor.rgb *= 1.0 - 0.62 * smoothstep(0.32, -0.3, gap) * smoothstep(0.12, 0.03, vCity.y);
        }
        float reach = ahead - 1.15;
        if (lampPower > 0.0 && reach > 0.0 && reach < 12.0 && aside < 5.0) {
          float spread = aside / (0.34 + 0.3 * reach);
          totalEmissiveRadiance += diffuseColor.rgb * vec3(1.0, 0.86, 0.6) * lampPower * 0.8 * smoothstep(0.0, 0.7, reach) * exp(-0.3 * reach - spread * spread - 0.5 * max(vCity.y, 0.0));
        }`,
      );
    if (matte) {
      shader.fragmentShader = shader.fragmentShader
        .replace("#include <lights_physical_pars_fragment>", "#include <lights_physical_pars_fragment>\n" + matteLight)
        .replace("#include <lights_fragment_maps>", "reflectedLight.indirectDiffuse += skyFrom * (material.diffuseContribution + 0.04);");
    } else {
      shader.fragmentShader = shader.fragmentShader.replace(
        "#include <lights_fragment_maps>",
        "iblIrradiance += PI * skyFrom;\n#ifdef USE_ENVMAP\nradiance += getIBLRadiance(geometryViewDir, geometryNormal, material.roughness);\n#endif",
      );
    }
    if (leafy) {
      shader.fragmentShader = shader.fragmentShader
        // Leaves keep the normals they were given, so a crown shades as one round mass.
        .replace("#include <normal_fragment_begin>", "#include <normal_fragment_begin>\nnormal = normalize(vNormal);\nnonPerturbedNormal = normal;")
        // Most of a leaf card is see-through: stop there and then.
        .replace("#include <alphatest_fragment>", "#include <alphatest_fragment>\nif (diffuseColor.a == 0.0) return;");
    }
  };
  material.customProgramCacheKey = () => `city${matte ? "-matte" : ""}${leafy ? "-leaf" : ""}`;
  return material;
}

/*
 * These three change with the theme: windows, light boxes and bulbs come on at night.
 */
const lazily = <T>(make: () => T) => {
  let made: T | null = null;
  return () => (made ??= make());
};
const glass = lazily(() =>
  // A high refractive index makes the panes reflect the sky like coated glass.
  litByCity(new MeshPhysicalMaterial({ vertexColors: true, roughness: specs.glass.roughness, ior: 2.1, ...paneTextures() })),
);
const lightbox = lazily(() => {
  const map = printTexture();
  return litByCity(new MeshStandardMaterial({ vertexColors: true, map, emissiveMap: map, roughness: specs.lightbox.roughness, alphaTest: 0.5 }));
});
const glow = lazily(() => new MeshBasicMaterial({ vertexColors: true, toneMapped: false }));

/** Switches everything that glows, and sets how strong the lamplight is and where the key light stands. */
export function lightSurfaces(p: Palette) {
  city.lampPower.value = p.lampPower;
  city.toLight.value.set(...p.keyPosition).normalize();
  glass().color.set(p.windowDark);
  glass().emissive.set(p.windowLit);
  glass().emissiveIntensity = p.night ? 1.5 : 0;
  lightbox().emissive.set("#ffffff");
  lightbox().emissiveIntensity = p.night ? 0.85 : 0;
  glow().color.setScalar(p.night ? 1 : 0.62);
}

function standard(surface: Surface): MeshStandardMaterial {
  const { texture, roughness, metalness = 0, double } = surfaceSpecs[surface];
  return litByCity(
    new MeshStandardMaterial({ vertexColors: true, roughness, metalness, side: double ? DoubleSide : FrontSide, ...(texture ? surfaceTextures(texture) : {}) }),
  );
}

const materials = new Map<Surface, Material>();

/** The shared material of a surface. Colours come from the geometry. */
export function surfaceMaterial(surface: Surface): Material {
  if (surface === "glass") return glass();
  if (surface === "lightbox") return lightbox();
  if (surface === "glow") return glow();
  let m = materials.get(surface);
  if (!m) {
    // Print and light box corners may be rounded: the atlas is see-through there.
    if (surface === "print") m = litByCity(new MeshStandardMaterial({ vertexColors: true, map: printTexture(), roughness: specs.print.roughness, alphaTest: 0.5 }));
    else if (surface === "clear") m = litByCity(new MeshStandardMaterial({ vertexColors: true, roughness: specs.clear.roughness, transparent: true, opacity: 0.3, depthWrite: false, side: DoubleSide }));
    else if (surface === "leaf")
      m = litByCity(new MeshStandardMaterial({ vertexColors: true, map: leafTexture(), roughness: specs.leaf.roughness, side: DoubleSide, alphaTest: 0.5, alphaToCoverage: true }), true);
    else m = standard(surface);
    materials.set(surface, m);
  }
  return m;
}
