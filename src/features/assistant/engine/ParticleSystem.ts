import * as THREE from 'three';

const BASE_VERT = `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const BASE_FRAG = `
uniform float uTime;
uniform float uIntensity;
varying vec2 vUv;

void main() {
  vec2 p = vUv * 2.0 - 1.0;
  float r = length(p);
  if (r > 1.0) discard;

  float angle = atan(p.y, p.x);

  // Inner soft projection disc + dual concentric precision rings
  float coreGlow = exp(-r * r * 5.2) * 0.42;
  float innerRing = exp(-pow((r - 0.52) * 26.0, 2.0));
  float outerRing = exp(-pow((r - 0.78) * 32.0, 2.0));
  float outerArc = 0.55 + 0.45 * sin(angle * 3.0 - uTime * 1.4);
  float innerTicks = 0.6 + 0.4 * cos(angle * 12.0 + uTime * 1.1);

  float pulse = 0.88 + 0.12 * sin(uTime * 2.8);

  vec3 cyan = vec3(0.196, 0.875, 1.0); // #32DFFF
  vec3 blue = vec3(0.145, 0.545, 1.0); // #258BFF

  vec3 col = blue * coreGlow;
  col += cyan * innerRing * innerTicks * 0.85;
  col += mix(blue, cyan, outerArc) * outerRing * outerArc * 0.95;

  float alpha = clamp((coreGlow + innerRing * 0.78 + outerRing * outerArc * 0.75) * pulse * uIntensity, 0.0, 0.95);
  alpha *= smoothstep(1.0, 0.86, r);

  gl_FragColor = vec4(col * uIntensity, alpha);
}
`;

const PARTICLE_VERT = `
attribute float aSeed;
attribute float aRadius;
attribute float aAngle;
attribute float aSpeed;

uniform float uTime;
uniform float uIntensity;
uniform float uDpr;
uniform float uMaxHeight;

varying float vAlpha;
varying float vMix;

void main() {
  float life = fract(aSeed + uTime * aSpeed);
  float y = life * uMaxHeight;

  // Gentle helical upward drift tightening slightly as particles rise
  float theta = aAngle + uTime * (0.45 + aSeed * 0.35) + life * 1.6;
  float rad = aRadius * (1.0 - life * 0.25);

  vec3 pos = vec3(cos(theta) * rad, y, sin(theta) * rad);
  vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);

  gl_Position = projectionMatrix * mvPos;
  gl_PointSize = clamp((3.2 + aSeed * 2.8) * uDpr * (2.6 / max(0.8, -mvPos.z)), 1.0, 11.0);

  float fadeIn = smoothstep(0.0, 0.14, life);
  float fadeOut = smoothstep(1.0, 0.58, life);
  vAlpha = fadeIn * fadeOut * uIntensity;
  vMix = aSeed;
}
`;

const PARTICLE_FRAG = `
varying float vAlpha;
varying float vMix;

void main() {
  vec2 c = gl_PointCoord - 0.5;
  float d = length(c) * 2.0;
  if (d > 1.0) discard;

  float soft = pow(1.0 - d, 2.0);
  vec3 cyan = vec3(0.196, 0.875, 1.0);
  vec3 ice  = vec3(0.424, 0.922, 1.0);
  vec3 col = mix(cyan, ice, vMix);

  gl_FragColor = vec4(col, soft * vAlpha * 0.85);
}
`;

/**
 * Pure GPU holographic projection base + rising particle emitter.
 * Zero per-frame buffer allocations or JS vertex updates.
 */
export class HologramProjectionRig {
  public readonly group = new THREE.Group();
  private baseMesh: THREE.Mesh;
  private baseMat: THREE.ShaderMaterial;
  private points: THREE.Points;
  private pointsMat: THREE.ShaderMaterial;
  private pointsGeo: THREE.BufferGeometry;

  constructor(particleCount = 85, dpr = 1) {
    this.group.name = 'ConnorProjectionBase';

    // 1. Floor projection disc & concentric rings
    const baseGeo = new THREE.PlaneGeometry(2.1, 2.1);
    baseGeo.rotateX(-Math.PI / 2);
    this.baseMat = new THREE.ShaderMaterial({
      vertexShader: BASE_VERT,
      fragmentShader: BASE_FRAG,
      uniforms: {
        uTime: { value: 0 },
        uIntensity: { value: 0 },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    this.baseMesh = new THREE.Mesh(baseGeo, this.baseMat);
    this.baseMesh.position.y = 0.008;
    this.group.add(this.baseMesh);

    // 2. GPU rising particle emitter
    this.pointsGeo = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const seeds = new Float32Array(particleCount);
    const radii = new Float32Array(particleCount);
    const angles = new Float32Array(particleCount);
    const speeds = new Float32Array(particleCount);

    for (let i = 0; i < particleCount; i++) {
      seeds[i] = Math.random();
      radii[i] = 0.22 + Math.random() * 0.54;
      angles[i] = Math.random() * Math.PI * 2;
      speeds[i] = 0.14 + Math.random() * 0.18;
    }

    this.pointsGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    this.pointsGeo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));
    this.pointsGeo.setAttribute('aRadius', new THREE.BufferAttribute(radii, 1));
    this.pointsGeo.setAttribute('aAngle', new THREE.BufferAttribute(angles, 1));
    this.pointsGeo.setAttribute('aSpeed', new THREE.BufferAttribute(speeds, 1));

    this.pointsMat = new THREE.ShaderMaterial({
      vertexShader: PARTICLE_VERT,
      fragmentShader: PARTICLE_FRAG,
      uniforms: {
        uTime: { value: 0 },
        uIntensity: { value: 0 },
        uDpr: { value: dpr },
        uMaxHeight: { value: 2.15 },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    this.points = new THREE.Points(this.pointsGeo, this.pointsMat);
    this.points.frustumCulled = false;
    this.group.add(this.points);
  }

  public update(time: number, intensity: number, dpr: number) {
    this.baseMat.uniforms.uTime.value = time;
    this.baseMat.uniforms.uIntensity.value = intensity;
    this.pointsMat.uniforms.uTime.value = time;
    this.pointsMat.uniforms.uIntensity.value = intensity;
    this.pointsMat.uniforms.uDpr.value = dpr;
    this.group.visible = intensity > 0.005;
  }

  public dispose() {
    this.baseMesh.geometry.dispose();
    this.baseMat.dispose();
    this.pointsGeo.dispose();
    this.pointsMat.dispose();
  }
}
