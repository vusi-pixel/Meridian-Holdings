// The backdrop of the 3D stage: the page's own dark behind the lines of light, and for the climb back the water, then the sky of every height.
import { BufferGeometry, Float32BufferAttribute, Matrix4, ShaderMaterial, Vector3 } from 'three';

const P = (zenith, sky, floor) => ({ zenith, sky, floor });
export const PLACES = {
  open: P([.035, .043, .055], [.035, .043, .055], [.035, .043, .055]),
  core: P([.030, .037, .048], [.043, .052, .066], [.026, .031, .040]),
};
// from the sea floor up
export const CLIMB = [P([.075, .250, .265], [.016, .082, .098], [.004, .014, .021]), P([.020, .030, .042], [.066, .092, .114], [.006, .018, .026]), P([.007, .012, .026], [.026, .038, .068], [.022, .025, .032]), P([.018, .025, .035], [.050, .068, .088], [.020, .026, .034]), P([.004, .007, .016], [.022, .064, .132], [.026, .040, .064])];

const vertexShader = `
uniform mat4 uInv; uniform vec3 uEye; varying vec3 vDir;
void main() { vec4 p = uInv * vec4(position.xy, 1., 1.); vDir = p.xyz / p.w - uEye; gl_Position = vec4(position.xy, 1., 1.); }`;
const fragmentShader = `
precision highp float;
varying vec3 vDir;
uniform vec3 uZenith, uSky, uFloor; uniform float uTime, uAlpha, uWater;
float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float wave(float x, float s) { float i = floor(x), f = fract(x); f = f * f * (3. - 2. * f); return mix(hash(vec2(i, s)), hash(vec2(i + 1., s)), f); }
void main() {
  vec3 d = normalize(vDir), c = mix(mix(uFloor, uSky, smoothstep(-.35, .1, d.y)), uZenith, smoothstep(.05, .5, d.y));
  if (uWater > 0.) {   // daylight that reaches down in shafts
    vec3 w = mix(mix(uFloor, uSky, smoothstep(-.75, .35, d.y)), uZenith, smoothstep(.10, 1.05, d.y) * .8);
    float a = atan(d.z, d.x), ray = wave(a * 9. + uTime * .13, 1.) * .6 + wave(a * 23. - uTime * .18, 2.) * .4;
    c = mix(c, w + uZenith * smoothstep(.48, .78, ray) * smoothstep(-.1, .8, d.y) * .42, uWater);
  }
  gl_FragColor = vec4(c + (hash(gl_FragCoord.xy + fract(uTime) * 61.) - .5) * .009, uAlpha);
}`;

export function backdrop() {
  const v = () => ({ value: new Vector3() }), f = (n = 0) => ({ value: n });
  const material = new ShaderMaterial({ vertexShader, fragmentShader, transparent: true, depthTest: false, depthWrite: false, uniforms: { uInv: { value: new Matrix4() }, uEye: v(), uZenith: v(), uSky: v(), uFloor: v(), uTime: f(), uAlpha: f(1), uWater: f() } });
  const geometry = new BufferGeometry(); geometry.setAttribute('position', new Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
  return { material, geometry };
}

/** Sets the colours, or a mixture of two heights */
export function setPlace(u, a, b = a, t = 0) {
  for (const [name, key] of [['uZenith', 'zenith'], ['uSky', 'sky'], ['uFloor', 'floor']]) u[name].value.set(...a[key].map((v, i) => v + (b[key][i] - v) * t));
}
