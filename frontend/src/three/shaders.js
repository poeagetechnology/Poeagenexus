export const dots = {
  vertex: /* glsl */ `
    attribute float seed; uniform float uTime; uniform float uSize; varying float vGlow; varying float vFace;
    void main() {
      vec4 mv = modelViewMatrix * vec4(position, 1.0);
      vec3 n = normalize(normalMatrix * normalize(position));
      vFace = smoothstep(0.02, 0.55, dot(n, normalize(-mv.xyz)));
      vGlow = pow(0.5 + 0.5 * sin(uTime * 0.7 + seed * 40.0), 14.0);
      gl_PointSize = uSize * (1.0 + vGlow * 0.7) / -mv.z;
      gl_Position = projectionMatrix * mv;
    }`,
  fragment: /* glsl */ `
    varying float vGlow; varying float vFace;
    void main() {
      float d = length(gl_PointCoord - 0.5);
      float a = smoothstep(0.5, 0.36, d) * mix(0.12, 0.95, vFace);
      gl_FragColor = vec4(mix(vec3(0.36, 0.55, 0.92), vec3(0.45, 0.95, 1.0), vGlow), a);
      #include <colorspace_fragment>
    }`,
};

export const core = {
  vertex: /* glsl */ `
    varying vec3 vN; varying vec3 vV;
    void main() { vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
  fragment: /* glsl */ `
    varying vec3 vN; varying vec3 vV;
    void main() {
      float rim = pow(1.0 - max(dot(vN, vV), 0.0), 3.2);
      float light = max(dot(vN, normalize(vec3(-0.5, 0.7, 0.55))), 0.0);
      vec3 c = mix(vec3(0.003, 0.010, 0.030), vec3(0.008, 0.032, 0.095), light) + rim * vec3(0.03, 0.28, 0.60);
      gl_FragColor = vec4(c, 1.0);
      #include <colorspace_fragment>
    }`,
};

export const halo = {
  vertex: core.vertex,
  fragment: /* glsl */ `
    varying vec3 vN; varying vec3 vV;
    void main() { float g = pow(max(dot(-vN, vV), 0.0), 3.4); gl_FragColor = vec4(0.10, 0.42, 0.95, g * 0.95); }`,
};

export const arc = {
  vertex: /* glsl */ `varying float vT; void main() { vT = uv.x; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragment: /* glsl */ `
    uniform float uTime; uniform float uOffset; uniform float uDraw; uniform vec3 uColor; varying float vT;
    void main() {
      if (vT > uDraw) discard;
      float head = fract(uTime * 0.22 + uOffset);
      float behind = fract(head - vT + 1.0);
      float pulse = pow(1.0 - min(behind * 3.2, 1.0), 2.0);
      gl_FragColor = vec4(mix(uColor, vec3(0.8, 1.0, 1.0), pulse), 0.30 + pulse * 0.70);
      #include <colorspace_fragment>
    }`,
};

export const nodes = {
  vertex: /* glsl */ `
    attribute float seed; uniform float uTime; uniform float uSize; varying float vSeed; varying float vFace;
    void main() {
      vec4 mv = modelViewMatrix * vec4(position, 1.0);
      vFace = smoothstep(-0.05, 0.25, dot(normalize(normalMatrix * normalize(position)), normalize(-mv.xyz)));
      vSeed = seed; gl_PointSize = uSize / -mv.z; gl_Position = projectionMatrix * mv;
    }`,
  fragment: /* glsl */ `
    uniform float uTime; varying float vSeed; varying float vFace;
    void main() {
      float d = length(gl_PointCoord - 0.5) * 2.0;
      float t = fract(uTime * 0.35 + vSeed);
      float ring = smoothstep(0.07, 0.0, abs(d - t * 0.95)) * (1.0 - t);
      float dot_ = smoothstep(0.20, 0.13, d);
      float glow = pow(max(0.0, 1.0 - d), 3.0) * 0.55;
      gl_FragColor = vec4(mix(vec3(0.02, 0.62, 0.83), vec3(0.9, 1.0, 1.0), dot_), max(max(ring, dot_), glow) * vFace);
      #include <colorspace_fragment>
    }`,
};
