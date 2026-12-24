import { useEffect, useRef } from 'react';

// Silk light in the brand metals, drawn by one fragment shader. Renders at half resolution, stops off screen,
// draws a single frame under reduced motion, and leaves the CSS gradient behind it where WebGL is missing.
const VERTEX = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
const FRAGMENT = `precision mediump float;
uniform vec2 size; uniform float time; uniform vec2 pointer;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*noise(p);p=p*2.03+7.1;a*=.5;}return v;}
void main(){
  vec2 uv=gl_FragCoord.xy/size; vec2 p=(gl_FragCoord.xy-.5*size)/size.y;
  float t=time*.055;
  vec2 warp=vec2(fbm(p*1.3+t),fbm(p*1.3-t+4.2));
  p+=(pointer-.5)*.12;
  float flow=fbm(p*1.6+warp*1.9+vec2(t*1.4,0.));
  float ribbonA=pow(1.-abs(sin((p.y+flow*.9+p.x*.35)*5.2+t*4.)),7.);
  float ribbonB=pow(1.-abs(sin((p.y*.8-flow*1.1-p.x*.2)*4.1-t*3.)),10.);
  vec3 emerald=vec3(0.,.55,.4), gold=vec3(.84,.71,.46);
  vec3 col=emerald*ribbonA*(.35+flow)+gold*ribbonB*flow*.9+emerald*smoothstep(.45,.95,flow)*.35;
  float alpha=clamp(max(col.r,max(col.g,col.b)),0.,1.)*smoothstep(0.,.35,uv.y);
  gl_FragColor=vec4(col,alpha);
}`;

export default function Aurora() {
  const canvas = useRef(null);
  useEffect(() => {
    const el = canvas.current;
    const gl = el.getContext('webgl', { premultipliedAlpha: true, antialias: false, powerPreference: 'low-power' });
    if (!gl) return undefined;
    const program = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]]) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return undefined;
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const at = gl.getAttribLocation(program, 'p');
    gl.enableVertexAttribArray(at);
    gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
    const [uSize, uTime, uPointer] = ['size', 'time', 'pointer'].map((n) => gl.getUniformLocation(program, n));

    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const pointer = [0.5, 0.5];
    const aim = [0.5, 0.5];
    let frame = 0;
    function draw(now) {
      pointer[0] += (aim[0] - pointer[0]) * 0.04;
      pointer[1] += (aim[1] - pointer[1]) * 0.04;
      gl.uniform2f(uSize, el.width, el.height);
      gl.uniform1f(uTime, now / 1000 + 8);
      gl.uniform2f(uPointer, pointer[0], pointer[1]);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (!still) frame = requestAnimationFrame(draw);
    }
    const resize = new ResizeObserver(() => {
      el.width = Math.max(1, Math.round(el.clientWidth / 2));
      el.height = Math.max(1, Math.round(el.clientHeight / 2));
      gl.viewport(0, 0, el.width, el.height);
      if (still) draw(0);
    });
    const sight = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (entry.isIntersecting) frame = requestAnimationFrame(draw);
    });
    const move = (e) => { aim[0] = e.clientX / innerWidth; aim[1] = 1 - e.clientY / innerHeight; };
    resize.observe(el);
    sight.observe(el);
    window.addEventListener('pointermove', move, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      sight.disconnect();
      window.removeEventListener('pointermove', move);
    };
  }, []);
  return <canvas ref={canvas} className='aurora' aria-hidden='true' />;
}
