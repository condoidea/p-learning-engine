// Three.js r180: bloom only. All star positions come from the same trajectories as the trails.
import * as T from '../vendor/three.module.min.js';

export function createGlow(canvas, gl) {
  const renderer = new T.WebGLRenderer({canvas, context:gl, alpha:true});
  const scene = new T.Scene(), camera = new T.OrthographicCamera(-1,1,1,-1,0,2);
  camera.position.z = 1;
  const geometry = new T.BufferGeometry(), capacity = 1300;
  const attribute = (name, size) => {
    const a = new T.BufferAttribute(new Float32Array(capacity*size),size).setUsage(T.DynamicDrawUsage);
    geometry.setAttribute(name,a);
    return a;
  };
  const pos=attribute('position',3), rgb=attribute('color',3);
  const material=new T.ShaderMaterial({
    transparent:true, blending:T.AdditiveBlending, depthWrite:false, vertexColors:true,
    vertexShader:`
      varying vec3 tint;
      void main(){
        tint=color;
        gl_Position=vec4(position.xy,0.,1.);
        gl_PointSize=position.z;
      }`,
    fragmentShader:`
      varying vec3 tint;
      void main(){
        vec2 d=gl_PointCoord-.5;
        float r=dot(d,d);
        gl_FragColor=vec4(tint, .27*exp(-r*22.)+.5*exp(-r*155.));
      }`
  });
  const points=new T.Points(geometry,material);
  points.frustumCulled=false;
  scene.add(points);
  let n=0,w,h;
  const colors=new Map();
  return {
    add(x,y,size,c,f){
      if(n>=capacity) return;
      if(!colors.has(c)) colors.set(c,new T.Color(c));
      const tint=colors.get(c);
      pos.setXYZ(n,2*x/innerWidth-1,1-2*y/innerHeight,size*Math.min(1,1200/Math.max(innerWidth,innerHeight)));
      rgb.setXYZ(n++,tint.r*f,tint.g*f,tint.b*f);
    },
    flush(){
      if(w!==innerWidth||h!==innerHeight){
        w=innerWidth; h=innerHeight;
        renderer.setPixelRatio(Math.min(1,1200/Math.max(w,h)));
        renderer.setSize(w,h,false);
      }
      geometry.setDrawRange(0,n);
      pos.needsUpdate=rgb.needsUpdate=true;
      renderer.render(scene,camera);
      n=0;
    }
  };
}
