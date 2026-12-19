import * as THREE from 'three';

export interface HologramUniforms {
  uTime: { value: number };
  uReveal: { value: number }; // 0 (hidden) .. 1 (materialized)
  uClipBottom: { value: number }; // 0 (full body) .. ~1.16 (head-only above neck)
  uFloatOffsetY: { value: number }; // keeps neck clip locked to hovering head
  uHoloMix: { value: number }; // 0 (original PBR) .. 1 (hologram)
  uScanlineStrength: { value: number };
  uFresnelStrength: { value: number };
  uDistortion: { value: number };
  uHoloOpacity: { value: number };
  uModelHeight: { value: number };
}

export interface HologramParams {
  enabled: boolean;
  scanlineStrength: number;
  fresnelStrength: number;
  distortion: number;
  holoOpacity: number;
}

export const DEFAULT_HOLOGRAM_PARAMS: HologramParams = {
  enabled: true,
  scanlineStrength: 0.42,
  fresnelStrength: 0.85,
  distortion: 0.25,
  holoOpacity: 0.88,
};

export function createHologramUniforms(): HologramUniforms {
  return {
    uTime: { value: 0 },
    uReveal: { value: 0 },
    uClipBottom: { value: 1.16 },
    uFloatOffsetY: { value: 0 },
    uHoloMix: { value: 1 },
    uScanlineStrength: { value: DEFAULT_HOLOGRAM_PARAMS.scanlineStrength },
    uFresnelStrength: { value: DEFAULT_HOLOGRAM_PARAMS.fresnelStrength },
    uDistortion: { value: DEFAULT_HOLOGRAM_PARAMS.distortion },
    uHoloOpacity: { value: DEFAULT_HOLOGRAM_PARAMS.holoOpacity },
    uModelHeight: { value: 2.05 },
  };
}

/**
 * Patches an existing MeshStandardMaterial via onBeforeCompile so Connor keeps
 * 100% of his original PBR textures, normal maps, proportions, and translucent
 * screen visor while gaining Fresnel rim glow, scanlines, subtle glitch shimmer,
 * and bottom-up materialization.
 */
export function patchConnorHologramMaterial(
  material: THREE.MeshStandardMaterial,
  sharedUniforms: HologramUniforms,
  isScreenVisor: boolean,
) {
  const baseTransparent = material.transparent;
  const baseOpacity = material.opacity;
  const baseDepthWrite = material.depthWrite;

  // Store original flags for clean switching between Original PBR and Hologram
  material.userData.__holoBase = {
    transparent: baseTransparent,
    opacity: baseOpacity,
    depthWrite: baseDepthWrite,
    isScreenVisor,
  };

  // Allow controlled translucency when hologram is active or during materialization
  material.transparent = true;
  if (isScreenVisor) {
    // Keep original visor alpha blend & depthWrite behavior intact
    material.depthWrite = baseDepthWrite;
  }

  material.customProgramCacheKey = () => (isScreenVisor ? 'connor-holo-visor-v1' : 'connor-holo-body-v1');

  material.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = sharedUniforms.uTime;
    shader.uniforms.uReveal = sharedUniforms.uReveal;
    shader.uniforms.uClipBottom = sharedUniforms.uClipBottom;
    shader.uniforms.uFloatOffsetY = sharedUniforms.uFloatOffsetY;
    shader.uniforms.uHoloMix = sharedUniforms.uHoloMix;
    shader.uniforms.uScanlineStrength = sharedUniforms.uScanlineStrength;
    shader.uniforms.uFresnelStrength = sharedUniforms.uFresnelStrength;
    shader.uniforms.uDistortion = sharedUniforms.uDistortion;
    shader.uniforms.uHoloOpacity = sharedUniforms.uHoloOpacity;
    shader.uniforms.uModelHeight = sharedUniforms.uModelHeight;

    // 1. Vertex shader: pass world position + subtle restrained horizontal shimmer
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform float uTime;
        uniform float uReveal;
        uniform float uClipBottom;
        uniform float uFloatOffsetY;
        uniform float uHoloMix;
        uniform float uDistortion;
        uniform float uModelHeight;
        varying vec3 vHoloWorldPos;`,
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        vec4 holoWorldPre = modelMatrix * vec4(transformed, 1.0);
        float revealYPre = mix(uClipBottom - 0.08, uModelHeight + 0.12, uReveal);
        float edgeBand = exp(-abs((holoWorldPre.y - uFloatOffsetY) - revealYPre) * 8.0);
        float wave = sin(holoWorldPre.y * 28.0 - uTime * 9.0) * 0.004 * uDistortion;
        float pulseGlitch = step(0.965, sin(uTime * 7.3 + holoWorldPre.y * 12.0)) * 0.012 * uDistortion;
        transformed.x += (wave + edgeBand * 0.018 * sin(uTime * 22.0) + pulseGlitch) * uHoloMix;`,
      )
      .replace(
        '#include <worldpos_vertex>',
        `#include <worldpos_vertex>
        vHoloWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;`,
      );

    // 2. Fragment shader: bottom-up clip + head-only neck dissolve + scanlines + Fresnel rim
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform float uTime;
        uniform float uReveal;
        uniform float uClipBottom;
        uniform float uFloatOffsetY;
        uniform float uHoloMix;
        uniform float uScanlineStrength;
        uniform float uFresnelStrength;
        uniform float uHoloOpacity;
        uniform float uModelHeight;
        varying vec3 vHoloWorldPos;

        float holoHash(vec2 p) {
          return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
        }`,
      )
      .replace(
        '#include <dithering_fragment>',
        `
        // Character-local Y so neck clip & reveal stay locked to Connor during floating
        float localY = vHoloWorldPos.y - uFloatOffsetY;
        float noiseJitter = (holoHash(floor(vHoloWorldPos.xz * 48.0) + floor(uTime * 18.0)) - 0.5) * 0.04;

        // Head-only bottom clip (dissolves torso cleanly below neck when uClipBottom > 0)
        float aboveNeck = (localY + noiseJitter * 0.45) - uClipBottom;
        if (uClipBottom > 0.02 && aboveNeck < -0.02) discard;
        float neckFade = uClipBottom > 0.02 ? smoothstep(-0.02, 0.09, aboveNeck) : 1.0;

        // Bottom-up materialization boundary
        float revealY = mix(max(0.0, uClipBottom) - 0.08, uModelHeight + 0.12, uReveal);
        float distBelow = revealY - (localY + noiseJitter);
        if (distBelow < -0.02) discard;

        float revealEdge = smoothstep(-0.02, 0.08, distBelow) * neckFade;
        float scanFront = exp(-abs(distBelow) * 18.0) * smoothstep(0.0, 0.08, uReveal) * smoothstep(1.0, 0.92, uReveal);

        // View-space Fresnel rim glow
        vec3 holoViewDir = normalize(vViewPosition);
        float ndotv = clamp(abs(dot(normalize(normal), holoViewDir)), 0.0, 1.0);
        float fresnel = pow(1.0 - ndotv, 2.5);

        // Fine horizontal scanlines + slow sweeping vertical highlight
        float fineScan = 0.5 + 0.5 * sin(vHoloWorldPos.y * 145.0 - uTime * 5.2);
        float sweepBand = exp(-pow(fract(vHoloWorldPos.y * 0.55 - uTime * 0.24) - 0.5, 2.0) * 32.0);

        vec3 cyanCol = vec3(0.196, 0.875, 1.0);   // #32DFFF
        vec3 blueCol = vec3(0.145, 0.545, 1.0);   // #258BFF
        vec3 rimTint = mix(blueCol, cyanCol, 0.55 + 0.45 * sweepBand);

        ${
          isScreenVisor
            ? `
        // Visor material: preserve original transparency & glowing eyes, add subtle edge rim & scan front
        gl_FragColor.rgb += rimTint * fresnel * 0.35 * uHoloMix;
        gl_FragColor.rgb += cyanCol * scanFront * 1.45;
        gl_FragColor.a *= revealEdge;
        `
            : `
        // Body/lights/details: preserve original PBR identity + layered cyan/blue holographic projection
        vec3 holoLit = mix(gl_FragColor.rgb, gl_FragColor.rgb * vec3(0.76, 0.94, 1.12), 0.55 * uHoloMix);
        holoLit += rimTint * fresnel * (0.85 * uFresnelStrength) * uHoloMix;
        holoLit += cyanCol * sweepBand * 0.14 * uHoloMix;
        holoLit *= mix(1.0, 0.84 + 0.16 * fineScan, uScanlineStrength * uHoloMix);
        holoLit += vec3(0.424, 0.922, 1.0) * scanFront * 1.65;

        gl_FragColor.rgb = holoLit;
        float targetAlpha = mix(1.0, mix(uHoloOpacity, 1.0, fresnel * 0.65), uHoloMix);
        gl_FragColor.a *= targetAlpha * revealEdge;
        `
        }

        #include <dithering_fragment>
        `,
      );
  };

  material.needsUpdate = true;
}
