/* Live motion for the two picture sections.
   The pictures themselves are never edited: WebGL just samples the original
   PNG a few pixels up/down. If WebGL fails (or reduced-motion is on) the plain
   <img> stays visible, so nothing breaks. */
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const W = 1672, H = 941, LAB = 40;

  const VS = 'attribute vec2 p;varying vec2 q;uniform vec4 uCrop;void main(){q=uCrop.xy+vec2(p.x*.5+.5,.5-p.y*.5)*uCrop.zw;gl_Position=vec4(p,0.,1.);}';
  const FS = `precision mediump float;varying vec2 q;
uniform sampler2D uImg,uLab;uniform float uT,uMode,uOff[6];const vec2 S=vec2(${W}.,${H}.);
void main(){vec2 uv=q;
 if(uMode<.5){float id=floor(texture2D(uLab,q).r*255./${LAB}.+.5);float o=0.;
  for(int i=1;i<6;i++)if(abs(id-float(i))<.5)o=uOff[i];uv.y+=o/S.y;}
 else{float m=smoothstep(.40,.58,q.x),ef=smoothstep(0.,.03,q.y)*smoothstep(1.,.97,q.y);
  vec3 c=texture2D(uImg,q).rgb;float red=clamp((c.r-max(c.g,c.b))*4.,0.,1.);
  float a=(.5+1.2*red)*m*ef*uOff[0];
  float w=sin(uT*.9+q.x*7.+q.y*4.)*.6+sin(uT*.55+q.y*11.-q.x*5.)*.4;
  uv.y+=w*a/S.y;uv.x+=sin(uT*.7+q.y*9.)*.35*a/S.x;}
 gl_FragColor=vec4(texture2D(uImg,uv).rgb,1.);}`;

  function labels() {
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
    const A = 7; // extra rows above/below each card so it can slide into the gap
    const R = {1: [43, 160, 475, 540], 2: [529, 160, 499, 380], 3: [1038, 209, 634, 332], 4: [208, 550, 919, 330], 5: [1138, 550, 483, 330]};
    for (const id of [4, 5, 3, 2, 1]) {
      const [x, y, w, h] = R[id]; g.fillStyle = `rgb(${id * LAB},0,0)`; g.fillRect(x, y - A, w, h + 2 * A);
    }
    return c;
  }

  function start(host, img, o) {
    const cv = document.createElement('canvas');
    cv.setAttribute('aria-hidden', 'true');
    cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none';
    const gl = cv.getContext('webgl', { antialias: false, alpha: false });
    if (!gl) return;
    const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); return x };
    const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
    gl.useProgram(pr);
    const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const tex = (unit, src, filter) => {
      const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, src);
      for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, filter], [gl.TEXTURE_MAG_FILTER, filter], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    };
    tex(0, img, gl.LINEAR); tex(1, o.mode ? img : labels(), gl.NEAREST);
    const U = n => gl.getUniformLocation(pr, n);
    gl.uniform1i(U('uImg'), 0); gl.uniform1i(U('uLab'), 1); gl.uniform1f(U('uMode'), o.mode);
    gl.uniform4f(U('uCrop'), ...o.crop);
    const im0 = host.querySelector('img'); im0 ? im0.after(cv) : host.appendChild(cv);

    let vis = false, raf = 0;
    const size = () => {
      const r = host.getBoundingClientRect(); if (!r.width) return 0;
      const w = Math.min(W, Math.round(r.width * Math.min(devicePixelRatio || 1, 2)));
      const h = Math.round(w * (o.crop[3] * H) / (o.crop[2] * W));
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; gl.viewport(0, 0, w, h); }
      return r.width;
    };
    const frame = ms => {
      raf = 0; if (!vis || document.hidden) return;
      const rw = size(); const t = ms / 1000;
      if (rw) {
        gl.uniform1f(U('uT'), t);
        if (o.mode) gl.uniform1fv(U('uOff'), [o.amp, 0, 0, 0, 0, 0]);
        else {
          const f = o.cards.map(([a, p, w], i) => window.__liveZero ? 0 : a * Math.sin(t * w + p));
          gl.uniform1fv(U('uOff'), [0, ...f]);
          o.hs.forEach((e, i) => e.style.transform = `translateY(${-f[i] * rw / W}px)`);
        }
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        if (!cv.dataset.on) { cv.dataset.on = 1; }
      }
      raf = requestAnimationFrame(frame);
    };
    new IntersectionObserver(es => { vis = es[0].isIntersecting; if (vis && !raf) raf = requestAnimationFrame(frame); }, { rootMargin: '120px' }).observe(host);
    document.addEventListener('visibilitychange', () => { if (!document.hidden && vis && !raf) raf = requestAnimationFrame(frame); });
    cv.addEventListener('webglcontextlost', e => { e.preventDefault(); cv.remove(); });
  }

  const load = src => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; });

  // threads: five cards, amplitude (source px), phase, speed
  const th = document.querySelector('#threads');
  if (th) load('/images/threads.png').then(i => i && start(th, i, {
    mode: 0, crop: [0, 0, 1, 1], hs: [...th.querySelectorAll('.hs')],
    cards: [[5, 0, 1.05], [6, 1.7, .85], [5, 3.1, .95], [5, 4.4, .8], [6, 5.6, .9]]
  }));
  // essay: veil + cloth wave (desktop) and the same art cropped for phones
  load('/images/essay.png').then(i => {
    if (!i) return;
    const e = document.querySelector('#essay'); if (e) start(e, i, { mode: 1, crop: [0, 0, 1, 1], amp: 7 });
    const m = document.querySelector('.me-art'); if (m) start(m, i, { mode: 1, crop: [740 / W, 0, 932 / W, 1], amp: 7 });
  });
})();
