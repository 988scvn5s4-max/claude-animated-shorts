import * as THREE from 'three';
import { buildWorld } from './world.js';
import { FX } from './fx.js';
import { Director } from './director.js';
import { drawCaptions } from './captions.js';

const P = new URLSearchParams(location.search);
const EP = P.get('ep');
const W = +(P.get('w') || 720), H = +(P.get('h') || 1280);

const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(1); renderer.setSize(W, H);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
// sky dome
const skyGeo = new THREE.SphereGeometry(400, 32, 16);
const skyMat = new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false,
  uniforms: { top: { value: new THREE.Color('#3f86d8') }, hor: { value: new THREE.Color('#cfe3f7') } },
  vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: 'uniform vec3 top; uniform vec3 hor; varying vec3 vP; void main(){ float k = pow(clamp(vP.y,0.,1.),0.55); gl_FragColor = vec4(mix(hor, top, k),1.); }',
});
scene.add(new THREE.Mesh(skyGeo, skyMat));
// a few clouds
for (let i = 0; i < 9; i++) {
  const g = new THREE.Group();
  const m = new THREE.MeshBasicMaterial({ color: '#ffffff', fog: false });
  for (let k = 0; k < 4; k++) { const s = new THREE.Mesh(new THREE.SphereGeometry(6 + k * 1.5, 12, 8), m); s.position.set(k * 7 - 10, Math.sin(k) * 2, 0); s.scale.y = 0.45; g.add(s); }
  const a = i / 9 * Math.PI * 2;
  g.position.set(Math.cos(a) * 220, 70 + (i % 3) * 18, Math.sin(a) * 220); g.lookAt(0, 70, 0); scene.add(g);
}
scene.fog = new THREE.Fog('#cfe3f7', 45, 260);

const hemi = new THREE.HemisphereLight('#dcecff', '#8c8170', 1.1); scene.add(hemi);
const sun = new THREE.DirectionalLight('#fff1dc', 3.0); sun.position.set(9, 16, 14);
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -15, right: 15, top: 22, bottom: -10, near: 1, far: 60 });
sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02; sun.shadow.radius = 3;
sun.target.position.set(0, 0, 6); scene.add(sun, sun.target);
const fill = new THREE.DirectionalLight('#ffffff', 0.55); fill.position.set(-8, 6, 10); scene.add(fill);
for (const x of [-3.2, 3.2]) { const hl = new THREE.PointLight('#fff6e6', 10, 14, 1.6); hl.position.set(x, 4.2, 1.5); scene.add(hl); }
const underLight = new THREE.PointLight('#fff6e6', 7, 6, 1.4); underLight.position.set(0.3, 1.0, 1.2); scene.add(underLight);
const officeLight = new THREE.PointLight('#fff2dc', 6, 5, 1.5); officeLight.position.set(-4.9, 2.6, -1.0); scene.add(officeLight);

const camera = new THREE.PerspectiveCamera(40, W / H, 0.05, 600);

// ---------------------------------------------------------------- depth-of-field post
const rt = new THREE.WebGLRenderTarget(W, H, { samples: 4, type: THREE.HalfFloatType });
rt.depthTexture = new THREE.DepthTexture(W, H); rt.depthTexture.type = THREE.UnsignedIntType;
const post = new THREE.ShaderMaterial({
  uniforms: {
    tColor: { value: rt.texture }, tDepth: { value: rt.depthTexture },
    near: { value: 0.05 }, far: { value: 600 }, focus: { value: 2 }, amount: { value: 1 },
    res: { value: new THREE.Vector2(W, H) }, maxR: { value: 14 * H / 1920 },
  },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy,0.,1.); }',
  fragmentShader: `
    uniform sampler2D tColor, tDepth; uniform float near, far, focus, amount, maxR; uniform vec2 res; varying vec2 vUv;
    float lin(float d){ float z = d*2.-1.; return 2.*near*far/(far+near - z*(far-near)); }
    float coc(vec2 uv){ float z = lin(texture2D(tDepth, uv).x); return clamp(abs(z-focus)/max(z,0.01) * 2.2 * amount, 0., 1.); }
    void main(){
      vec4 c0 = texture2D(tColor, vUv);
      float c = coc(vUv);
      if (amount <= 0.001) { gl_FragColor = vec4(c0.rgb,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        return; }
      vec3 acc = c0.rgb; float wsum = 1.;
      const int N = 28; float ga = 2.39996;
      for (int i = 1; i < N; i++) {
        float r = sqrt(float(i)/float(N)) * maxR;
        vec2 o = vec2(cos(float(i)*ga), sin(float(i)*ga)) * r / res;
        float cs = coc(vUv+o);
        float w = smoothstep(r-1.5, r+0.5, max(cs, c)*maxR);
        acc += texture2D(tColor, vUv+o).rgb * w; wsum += w;
      }
      gl_FragColor = vec4(acc/wsum, 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
  depthTest: false, depthWrite: false,
});
const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), post);
const postScene = new THREE.Scene(); postScene.add(quad);
const postCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
// tone mapping happens when rendering into the RT? No: RT renders are linear; apply tone map in the final quad.
post.toneMapped = true;

// ---------------------------------------------------------------- output canvas with captions
const out = document.createElement('canvas'); out.width = W; out.height = H; document.body.appendChild(out);
const g2 = out.getContext('2d');

let director, tl, world, fx;
async function init() {
  await document.fonts.load('800 80px Inter');
  tl = await (await fetch(`../build/${EP}/timeline.json`)).json();
  world = buildWorld(scene);
  fx = new FX(scene);
  director = new Director(scene, world, fx, tl);
  window.TL = { frames: tl.frames, fps: tl.fps, duration: tl.duration };
  window.ready = true;
}

window.renderFrame = (f, quality = 0.9) => {
  const t = f / tl.fps;
  director.pose(t, tl.fps);
  scene.updateMatrixWorld(true);
  const { focus, blur } = director.camera(t, camera);
  scene.updateMatrixWorld(true);
  // particles right in front of the lens become a white haze: fade them out
  for (const pool of [fx.smoke, fx.steam, fx.dust]) for (const sp of pool.items) {
    if (!sp.visible) continue;
    const d = sp.position.distanceTo(camera.position);
    if (d < 0.9) sp.material.opacity *= Math.max(0, (d - 0.35) / 0.55);
  }
  renderer.setRenderTarget(rt); renderer.render(scene, camera);
  post.uniforms.focus.value = focus; post.uniforms.amount.value = blur;
  renderer.setRenderTarget(null); renderer.render(postScene, postCam);
  g2.drawImage(renderer.domElement, 0, 0);
  drawCaptions(g2, W, H, tl, t);
  return out.toDataURL('image/jpeg', quality);
};

init().catch(e => { window.initError = String(e.stack || e); console.error(e); });
