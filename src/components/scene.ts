import * as THREE from "three";

type SceneFrame = {
  y: number;
  pointerX: number;
  pointerY: number;
  portfolio: number;
  opening: number;
  elapsed: number;
  exit: number;
  services: number;
};

const vertexShader = `
  varying vec3 vNormal;
  varying vec3 vLocal;
  varying vec3 vWorld;
  void main() {
    vNormal = normalMatrix * normal;
    vLocal = position;
    vWorld = (modelMatrix * vec4(position, 1.)).xyz;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
  }
`;

const fragmentShader = `
  varying vec3 vNormal;
  varying vec3 vLocal;
  varying vec3 vWorld;
  uniform vec2 uSize;
  uniform sampler2D uLetters;
  uniform sampler2D uNoise;
  uniform float uWord;
  uniform float uScroll;
  uniform float uTime;
  uniform float uIntro;
  uniform float uFade;
  uniform float uService;
  uniform float uPass;
  uniform float uPhone;
  uniform float uProject;
  float noise(vec2 p) {
    return texture2D(uNoise,p).r;
  }
  float grain(vec2 p) {
    return noise(p*.045)*.48+noise(p*.19)*.28+noise(p*.7)*.16+noise(p*2.)*.08;
  }
  vec3 light(float p) {
    vec3 blue=vec3(.07,.21,.68);
    vec3 green=vec3(.04,.55,.55);
    vec3 rust=vec3(.64,.24,.09);
    vec3 col = mix(blue,green,smoothstep(-.95,.85,sin(p*4.+uTime*.6)));
    col=mix(col,rust,smoothstep(.3,.85,cos(uProject*32.+uTime*.34+p*1.7)));
    return mix(col,vec3(.67),.16+.5*pow(.5+.5*sin(uTime*1.75+p),4.));
  }
  vec3 printing(vec2 uv, float softness) {
    float center=mix(.07,.215,smoothstep(.46,.6,uSize.x/uSize.y));
    vec2 q = vec2(uv.x,uv.y-mix(.11,center,uPhone));
    float spread = mix(min(1.15, uSize.x/uSize.y*.70), uSize.x/uSize.y*.927,uPhone);
    q *= vec2(1./spread, 4.48/spread);
    q *= mix(.15,1.,smoothstep(.26,1.,uIntro));
    vec2 t = vec2(q.x*.5+.5, .25-q.y*.25);
    float inside=step(0.,min(t.x,t.y))*step(max(t.x,t.y*2.),1.);
    vec3 mask = texture2D(uLetters,t,softness).rgb;
    return mask*inside*uWord;
  }
  void main(){
    vec2 uv=(gl_FragCoord.xy*2.-uSize)/uSize.y;
    float t=uTime*.25+uProject*8.;
    vec2 grid=vec2(atan(uv.x*.63)*1.59,uv.y*inversesqrt(1.+.41*uv.x*uv.x));
    vec2 p=grid+vec2(uProject*4.,0.);
    float lift = uPass * (1. - uService);
    p *= 1. - .46 * lift;
    p.y -= .24 * lift;
    p.x += .13 * lift * p.y;
    vec2 cell=fract(p*12.+.5)-.5;
    vec2 line=1.-smoothstep(vec2(0.),fwidth(p)*12.*.7,abs(cell));
    float mesh=max(line.x,line.y)*.13;
    float rand=noise(gl_FragCoord.xy/256.);

    float bands=sin((p.x*.7+p.y+sin(t+p.x*3.)*.28+t*.6)*12.);
    float windowLight=smoothstep(-.25,.55,bands)*smoothstep(.0,.9,cos(p.x*2.5));
    float seams=smoothstep(.0,.036,abs(fract(p.x*2.15+.5)-.5));
    vec3 tint=light(uv.x-.3*uv.y);
    vec3 col;
    #ifdef WALL
      float wallWords=texture2D(uLetters,vec2(fract(p.x*.49+.5),.52+fract(.5-p.y*.81)*.48)).r;
      float typeOpacity=smoothstep(.08,.76,uScroll);
      float halo=exp(-4.*dot(uv,uv));
      col=vec3(.009)+mesh*(.57+.64*uService)+tint*(.055+windowLight*.26)*seams*(.6+rand*.4);
      col+=wallWords*(.062+.075*windowLight)*typeOpacity;
      col*=.2+.8*smoothstep(.1,.78,uIntro);
      col*=1.-.78*uService;
      col+=uService*mesh*1.65;
      col+=printing(uv,.35)*(1.+halo*.5);
    #else
      vec3 norm=normalize(vNormal);
      vec3 view=normalize(cameraPosition-vWorld);
      vec3 ref=reflect(-view,norm);
      float facing=abs(dot(norm,view));
      float edge=pow(1.-facing,3.);
      vec2 metal=vLocal.xy*.25+vLocal.z*.18;
      float dust=grain(metal*.75)+.12*(rand-.5);
      vec2 blur=vec2(grain(metal*1.98),grain(metal*2.12+.41))-.5;
      float wave=ref.x*.44+ref.y*.27+ref.z*.15+dot(blur,vec2(.04));
      float shine=smoothstep(.65,1.,sin(wave*29.+t*2.1));
      float strip=smoothstep(.5,1.,cos(wave*42.-t));
      float scratch=pow(rand,7.)*.081;
      vec3 glint=vec3(.84,.91,1.)*shine+.68*strip*vec3(.84,.73,.61);
      float dirt=smoothstep(.09,.92,dust);
      col=(.018+(.18+.45*dirt)*tint)*seams*(.26+windowLight);
      col+=(glint*(.22+.68*uProject)+edge*.85)*(.23+.83*dirt);
      col+=vec3(.11,.13,.14)*dust+scratch+mesh*.55;
      col*=.44+.42*smoothstep(.04,.65,uScroll)+.26*rand;
      float aberration=.001+edge*.01;
      vec2 warp=uv+blur*mix(.052,.019,uPhone)+norm.xy*.013;
      vec3 word=printing(warp,1.1);
      word.r=printing(warp+vec2(aberration,0.),.9).r;
      word.b=printing(warp-vec2(aberration,0.),.9).b;
      col+=word*1.4+printing(warp,4.)*.47;
      #ifndef LENS
        float horizon = .74 - lift * 1.8 + .14 * ref.x;
        float reflection = exp(-6. * abs(ref.y + horizon + blur.x * .14));
        col += vec3(.68,.87,1.) * (reflection + .42 * edge) * lift;
      #endif
      #ifdef LENS
        float angle=atan(norm.y,norm.x);
        float lens=sin(3.14*norm.x+angle*2.+t+blur.y*.35);
        float ring=pow(abs(sin(facing*13.+lens*.73)),5.);
        col=vec3(.015)+smoothstep(.16,.78,lens)*vec3(.86,.95,1.)*(.5+ring)+tint*ring*.68;
        col+=printing(uv*vec2(facing,1.)+norm.xy*.28,2.)*.55;
      #endif
    #endif
    gl_FragColor=vec4(col*uFade,1.);
  }
`;

function typeMap() {
  const canvas = document.createElement("canvas");
  canvas.width = 2048;
  canvas.height = 1024;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, 2048, 1024);
  ctx.fillStyle = "#fff";
  ctx.scale(2, 2);
  ctx.translate(0, 2);
  ctx.fill(
    new Path2D(
      "M0 0H88L125 37L162 0H250V77L211 114L250 151V228H162L125 191L88 228H0V151L39 114L0 77Z",
    ),
  );
  ctx.fill(new Path2D("M284 0H506V51H341V87H465V140H341V177H506V228H284Z"));
  ctx.fill(
    new Path2D("M540 0H765V141H708L775 228H706L645 144H599V228H540ZM599 53V93H708V53Z"),
    "evenodd",
  );
  ctx.fill(new Path2D("M803 0H1024V228H803ZM856 51V177H971V51Z"), "evenodd");
  ctx.font = "bold 61px Arial";
  for (let row = 0; row < 3; row++) {
    for (let i = 0; i < 4; i++) {
      const x = i * 265 - (row % 2 ? 58 : 0);
      if ((i + row) % 2) ctx.fillText("WORKS", x, 329 + row * 81);
      else {
        ctx.strokeStyle = "#fff";
        ctx.strokeText("WORKS", x, 329 + row * 81);
      }
    }
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.flipY = false;
  return texture;
}

function noiseMap() {
  const bytes = new Uint8Array(256 * 256);
  let seed = 321;
  for (let i = 0; i < bytes.length; i++) {
    seed = (seed * 16807) % 2147483647;
    bytes[i] = seed % 256;
  }
  const texture = new THREE.DataTexture(bytes, 256, 256, THREE.RedFormat);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.minFilter = texture.magFilter = THREE.LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

export function createScene(canvas: HTMLCanvasElement, invalidate: () => void) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: "low-power",
  });
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 40);
  camera.position.z = 8.5;
  const uniforms = {
    uSize: { value: new THREE.Vector2() },
    uLetters: { value: typeMap() },
    uNoise: { value: noiseMap() },
    uWord: { value: 1 },
    uIntro: { value: 1 },
    uTime: { value: 0 },
    uScroll: { value: 0 },
    uProject: { value: 0 },
    uFade: { value: 1 },
    uPhone: { value: 0 },
    uService: { value: 0 },
    uPass: { value: 0 },
  };
  const shader = (defines: Record<string, number>) =>
    new THREE.ShaderMaterial({
      uniforms,
      vertexShader,
      fragmentShader,
      defines,
      side: defines.WALL ? THREE.BackSide : THREE.FrontSide,
    });
  const wall = new THREE.Mesh(
    new THREE.CylinderGeometry(9, 9, 16, 64, 1, true),
    shader({ WALL: 1 }),
  );
  wall.position.z = camera.position.z;
  scene.add(wall);
  const contours = [
    [-1.72, 1.5],
    [-0.53, 1.5],
    [0, 1.04],
    [0.53, 1.5],
    [1.72, 1.5],
    [1.72, 0.48],
    [1.21, 0],
    [1.72, -0.48],
    [1.72, -1.5],
    [0.53, -1.5],
    [0, -1.04],
    [-0.53, -1.5],
    [-1.72, -1.5],
    [-1.72, -0.48],
    [-1.21, 0],
    [-1.72, 0.48],
  ];
  const shape = new THREE.Shape(contours.map(([x, y]) => new THREE.Vector2(x, y)));
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: 0.71,
    bevelEnabled: true,
    bevelSegments: 4,
    bevelSize: 0.024,
    bevelThickness: 0.024,
  });
  geometry.center();
  const cross = new THREE.Mesh(geometry, shader({}));
  const lens = new THREE.Mesh(new THREE.SphereGeometry(1.4, 64, 48), shader({ LENS: 1 }));
  scene.add(cross, lens);
  let phone = false,
    budget = 2250000,
    slowFrames = 0,
    previous = 0;
  const resize = () => {
    const width = canvas.clientWidth || innerWidth,
      height = canvas.clientHeight || innerHeight;
    phone = width <= 700;
    renderer.setPixelRatio(
      Math.min(devicePixelRatio, phone ? 1.6 : 1.4, Math.sqrt(budget / (width * height))),
    );
    renderer.setSize(width, height, false);
    renderer.getDrawingBufferSize(uniforms.uSize.value);
    uniforms.uPhone.value = Number(phone);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  };
  resize();
  const { smoothstep } = THREE.MathUtils;
  const update = ({
    y,
    pointerX,
    pointerY,
    portfolio,
    opening,
    elapsed,
    exit,
    services,
  }: SceneFrame) => {
    if (opening < 1 && elapsed > 0.1 && previous > 0 && elapsed - previous > 0.065) {
      slowFrames++;
      if (slowFrames === 3 && budget > 640000) {
        budget = 640000;
        resize();
      }
    }
    previous = elapsed;
    uniforms.uTime.value = elapsed;
    uniforms.uWord.value = (1 - smoothstep(y, 0.02, 0.36)) * smoothstep(opening, 0.27, 0.67);
    uniforms.uIntro.value = opening;
    uniforms.uScroll.value = y;
    uniforms.uProject.value = portfolio;
    uniforms.uFade.value = 1 - exit * 0.22 * (1 - services);
    uniforms.uPass.value = exit;
    uniforms.uService.value = services;
    const settled = smoothstep(opening, 0.4, 1);
    const expand = smoothstep(opening, 0.0, 0.45);
    const reveal = smoothstep(opening, 0.35, 0.72);
    lens.visible = opening < 0.72;
    lens.scale.setScalar(0.13 + expand * 2.15 - reveal * 2.28);
    lens.position.z = 0.1;
    cross.visible = opening > 0.35 && exit < 1 && services === 0;
    const size = phone ? Math.min(1.1, camera.aspect * 1.58) : Math.min(1.29, camera.aspect * 0.9);
    cross.scale.setScalar(size * (0.005 + reveal * (1.71 - 0.715 * settled)) * (1 + exit * 0.65));
    cross.position.set(pointerX * 0.1, phone ? 0.06 : -0.12, -0.35 - portfolio * 0.26 + exit * 4.5);
    cross.rotation.set(
      pointerY * 0.12 + 0.028 * Math.sin(elapsed * 0.64) - exit * 0.45,
      -0.035 -
        Math.sin(elapsed * 0.51) * 0.05 -
        smoothstep(y, 0.1, 2.9) * 0.54 -
        portfolio * Math.PI * 1.45 -
        exit * 1.45 +
        pointerX * 0.18,
      0.018 * Math.sin(elapsed * 0.41) + exit * 0.19,
    );
    renderer.render(scene, camera);
  };
  const lost = (event: Event) => {
    event.preventDefault();
    document.documentElement.classList.remove("has-webgl");
  };
  const restored = () => {
    resize();
    document.documentElement.classList.add("has-webgl");
    invalidate();
  };
  canvas.addEventListener("webglcontextlost", lost);
  canvas.addEventListener("webglcontextrestored", restored);
  return {
    update,
    resize,
    dispose() {
      canvas.removeEventListener("webglcontextlost", lost);
      canvas.removeEventListener("webglcontextrestored", restored);
      for (const item of [wall, cross, lens]) {
        item.geometry.dispose();
        item.material.dispose();
      }
      uniforms.uNoise.value.dispose();
      uniforms.uLetters.value.dispose();
      renderer.dispose();
    },
  };
}
