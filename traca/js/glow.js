// Three.js r180. One point batch for the whole sky, driven by Sky's clock.
import * as T from '../vendor/three.module.min.js';

export function createGlow(canvas, gl) {
  const renderer = new T.WebGLRenderer({ canvas, context: gl, alpha: true });
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(50, 1, 1, 6000);
  const capacity = 640;
  const geometry = new T.BufferGeometry();
  const pos = new T.BufferAttribute(new Float32Array(capacity * 3), 3).setUsage(T.DynamicDrawUsage);
  const rgb = new T.BufferAttribute(new Float32Array(capacity * 3), 3).setUsage(T.DynamicDrawUsage);
  geometry.setAttribute('position', pos);
  geometry.setAttribute('color', rgb);
  const material = new T.ShaderMaterial({
    vertexColors: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
    vertexShader: `
      varying vec3 tint;
      void main(){
        tint=color;
        vec4 v=modelViewMatrix*vec4(position,1.);
        gl_Position=projectionMatrix*v;
        gl_PointSize=clamp(13000./-v.z,9.,28.);
      }`,
    fragmentShader: `
      varying vec3 tint;
      void main(){
        float d=length(gl_PointCoord-.5);
        gl_FragColor=vec4(tint,exp(-d*d*22.)*.52+exp(-d*d*330.));
      }`
  });
  const stars = new T.Points(geometry, material);
  stars.frustumCulled = false;
  scene.add(stars);
  let particles = [], dirty = false, w, h;
  const color = new T.Color();
  function burst(s) {
    if (gl.isContextLost()) return;
    const n = Math.round(52*s.size);
    for(let i=0;i<n;i++){
      const z = 1-2*(i+.5)/n, a=i*2.39996, r=Math.sqrt(1-z*z);
      const speed=(3+Math.random()*1.5)*Math.sqrt(s.size);
      particles.push({x:s.x,y:s.y,z:0,vx:r*Math.cos(a)*speed,vy:r*Math.sin(a)*speed,vz:z*speed,
        life:50+Math.random()*30, c:color.set(s.cols[i%s.cols.length]).clone()});
    }
    if(particles.length>capacity) particles.splice(0,particles.length-capacity);
  }
  function tick(dt) {
    if(!particles.length && !dirty) return;
    if(w!==innerWidth || h!==innerHeight){
      w=innerWidth; h=innerHeight;
      renderer.setPixelRatio(Math.min(1,1200/Math.max(w,h)));
      renderer.setSize(w,h,false);
      camera.aspect=w/h;
      camera.position.z=h*.5/Math.tan(Math.PI*50/360);
      camera.updateProjectionMatrix();
    }
    let n=0;
    const drag=.966**dt;
    for(const p of particles){
      if((p.life-=dt)<=0) continue;
      p.x+=p.vx*dt; p.y+=p.vy*dt; p.z+=p.vz*dt;
      p.vx*=drag; p.vy=p.vy*drag+.036*dt; p.vz*=drag;
      const f=Math.min(1,p.life/36);
      pos.setXYZ(n,p.x-w/2,h/2-p.y,p.z);
      rgb.setXYZ(n,p.c.r*f,p.c.g*f,p.c.b*f);
      particles[n++]=p;
    }
    particles.length=n;
    geometry.setDrawRange(0,n);
    pos.needsUpdate=rgb.needsUpdate=true;
    renderer.render(scene,camera);
    dirty=n>0;
  }
  return {burst,tick,clear(){particles.length=0; tick(0);}};
}
