// Järnnatt – renderare med efterbehandling (glow, färgton, filmkorn, vinjett).
import * as THREE from 'three';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {ShaderPass} from 'three/addons/postprocessing/ShaderPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';

export function createRenderer(canvas) {
  const renderer = new THREE.WebGLRenderer({canvas, antialias: true});
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const composer = new EffectComposer(renderer);
  const renderPass = new RenderPass(new THREE.Scene(), new THREE.PerspectiveCamera());
  const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), .55, .7, .72);
  const grade = new ShaderPass({
    uniforms: {tDiffuse: {value: null}, time: {value: 0}, res: {value: new THREE.Vector2(1, 1)}},
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `
      uniform sampler2D tDiffuse; uniform float time; uniform vec2 res; varying vec2 vUv;
      float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)))*43758.5453); }
      void main(){
        vec2 uv = vUv; vec2 c = uv - .5;
        float ca = .0012 * dot(c,c) * 4.;
        vec3 col = vec3(texture2D(tDiffuse, uv + c*ca).r, texture2D(tDiffuse, uv).g, texture2D(tDiffuse, uv - c*ca).b);
        vec2 px = 1./res;
        vec3 blur = (texture2D(tDiffuse, uv+vec2(px.x,0.)).rgb + texture2D(tDiffuse, uv-vec2(px.x,0.)).rgb +
                     texture2D(tDiffuse, uv+vec2(0.,px.y)).rgb + texture2D(tDiffuse, uv-vec2(0.,px.y)).rgb)*.25;
        col = mix(col, blur, .35);
        float l = dot(col, vec3(.299,.587,.114));
        col = mix(col, col * vec3(.92,.98,1.08) + vec3(.012,.018,.03), 1.-smoothstep(.0,.5,l));
        col = mix(col, col * vec3(1.05,1.,.93), smoothstep(.5,1.,l));
        col = (col - .5) * 1.04 + .5;
        col *= 1. - .5 * pow(length(c*vec2(1.,1.25)), 2.2);
        col += (h(uv*res + time) - .5) * .04;
        gl_FragColor = vec4(col, 1.);
      }`
  });
  composer.addPass(renderPass);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());
  composer.addPass(grade);

  function resize() {
    const w = canvas.clientWidth || innerWidth, h = canvas.clientHeight || innerHeight;
    renderer.setSize(w, h, false);
    composer.setSize(w, h);
    grade.uniforms.res.value.set(w, h);
    const cam = renderPass.camera;
    if (cam && cam.isPerspectiveCamera) { cam.aspect = w / h; cam.updateProjectionMatrix(); }
  }
  addEventListener('resize', resize);

  return {
    renderer, composer, resize,
    setView(scene, camera) { renderPass.scene = scene; renderPass.camera = camera; resize(); },
    setExposure(v) { renderer.toneMappingExposure = v; },
    setBloom(strength) { bloom.strength = strength; },
    render(t) { grade.uniforms.time.value = t * 60; composer.render(); },
  };
}
