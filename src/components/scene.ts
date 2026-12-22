import * as THREE from "three";

type SceneControls = {
  update: (scroll: number, pointerX: number, pointerY: number) => void;
  resize: () => void;
  dispose: () => void;
};

export function createScene(canvas: HTMLCanvasElement): SceneControls {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: "low-power",
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, window.innerWidth < 700 ? 1.25 : 1.75));
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.25;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 60);
  camera.position.set(0, 0, 8.5);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const studioCanvas = document.createElement("canvas");
  studioCanvas.width = 1024;
  studioCanvas.height = 512;
  const studio = studioCanvas.getContext("2d")!;
  studio.fillStyle = "#06090d";
  studio.fillRect(0, 0, 1024, 512);
  for (const [x, y, w, h, color] of [
    [70, 60, 100, 380, "#ffffff"],
    [310, 175, 260, 35, "#d9eeff"],
    [650, 20, 75, 450, "#ffffff"],
    [880, 250, 130, 110, "#89c6e0"],
    [470, 350, 60, 120, "#e9aa77"],
  ] as const) {
    const glow = studio.createLinearGradient(x - 30, 0, x + w + 30, 0);
    glow.addColorStop(0, "#06090d");
    glow.addColorStop(0.2, color);
    glow.addColorStop(0.8, color);
    glow.addColorStop(1, "#06090d");
    studio.fillStyle = glow;
    studio.fillRect(x - 30, y, w + 60, h);
  }
  const studioTexture = new THREE.CanvasTexture(studioCanvas);
  studioTexture.mapping = THREE.EquirectangularReflectionMapping;
  studioTexture.colorSpace = THREE.SRGBColorSpace;
  const environment = pmrem.fromEquirectangular(studioTexture);
  scene.environment = environment.texture;
  studioTexture.dispose();
  pmrem.dispose();
  const group = new THREE.Group();
  scene.add(group);
  const shape = new THREE.Shape();
  const points = [
    [-1.45, 1.5],
    [-0.62, 1.5],
    [0, 0.54],
    [0.62, 1.5],
    [1.45, 1.5],
    [0.54, 0],
    [1.45, -1.5],
    [0.62, -1.5],
    [0, -0.54],
    [-0.62, -1.5],
    [-1.45, -1.5],
    [-0.54, 0],
  ];
  shape.moveTo(points[0][0], points[0][1]);
  points.slice(1).forEach(([x, y]) => shape.lineTo(x, y));
  shape.closePath();
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: 0.6,
    bevelEnabled: true,
    bevelSegments: 7,
    steps: 1,
    bevelSize: 0.14,
    bevelThickness: 0.14,
    curveSegments: 12,
  });
  geometry.center();
  const textureCanvas = document.createElement("canvas");
  textureCanvas.width = textureCanvas.height = 128;
  const ctx = textureCanvas.getContext("2d")!;
  const pixels = ctx.createImageData(128, 128);
  let seed = 103;
  for (let i = 0; i < pixels.data.length; i += 4) {
    seed = (seed * 16807) % 2147483647;
    const v = 140 + (seed % 80);
    pixels.data[i] = pixels.data[i + 1] = pixels.data[i + 2] = v;
    pixels.data[i + 3] = 255;
  }
  ctx.putImageData(pixels, 0, 0);
  const grain = new THREE.CanvasTexture(textureCanvas);
  grain.wrapS = grain.wrapT = THREE.RepeatWrapping;
  grain.repeat.set(6, 6);
  const normalCanvas = document.createElement("canvas");
  normalCanvas.width = normalCanvas.height = 128;
  const normalCtx = normalCanvas.getContext("2d")!;
  const normalPixels = normalCtx.createImageData(128, 128);
  for (let y = 0; y < 128; y++)
    for (let x = 0; x < 128; x++) {
      const i = (y * 128 + x) * 4;
      normalPixels.data[i] = 128 + Math.sin(x / 21 + y / 38) * 24 + Math.sin(y / 12) * 8;
      normalPixels.data[i + 1] = 128 + Math.cos(y / 23 + x / 35) * 20;
      normalPixels.data[i + 2] = 255;
      normalPixels.data[i + 3] = 255;
    }
  normalCtx.putImageData(normalPixels, 0, 0);
  const normalTexture = new THREE.CanvasTexture(normalCanvas);
  normalTexture.wrapS = normalTexture.wrapT = THREE.RepeatWrapping;
  const material = new THREE.MeshPhysicalMaterial({
    color: 0xd6dce5,
    metalness: 1,
    roughness: 0.12,
    roughnessMap: grain,
    normalMap: normalTexture,
    normalScale: new THREE.Vector2(0.4, 0.4),
    clearcoat: 1,
    clearcoatRoughness: 0.08,
    envMapIntensity: 2.3,
    iridescence: 0.17,
    iridescenceIOR: 1.3,
  });
  const cross = new THREE.Mesh(geometry, material);
  group.add(cross);
  const edgeGeometry = new THREE.EdgesGeometry(geometry, 35);
  const edgeMaterial = new THREE.LineBasicMaterial({
    color: 0xbfe9ee,
    transparent: true,
    opacity: 0.14,
  });
  cross.add(new THREE.LineSegments(edgeGeometry, edgeMaterial));
  const sphereGeometry = new THREE.SphereGeometry(1.5, 48, 32);
  const positions = sphereGeometry.attributes.position;
  const vector = new THREE.Vector3();
  for (let i = 0; i < positions.count; i++) {
    vector.fromBufferAttribute(positions, i);
    const a = Math.atan2(vector.y, vector.x);
    const d = 1 + 0.1 * Math.sin(a * 4) * Math.cos(vector.z * 2);
    vector.multiplyScalar(d);
    positions.setXYZ(i, vector.x, vector.y, vector.z);
  }
  sphereGeometry.computeVertexNormals();
  const sphere = new THREE.Mesh(sphereGeometry, material);
  scene.add(sphere);
  const key = new THREE.DirectionalLight(0xffffff, 1.5);
  key.position.set(-3, 5, 6);
  scene.add(key);
  const cyan = new THREE.PointLight(0x22dbed, 22, 14);
  cyan.position.set(4, 0, 2);
  scene.add(cyan);
  const orange = new THREE.PointLight(0xff681e, 18, 14);
  orange.position.set(-4, 1, -1);
  scene.add(orange);
  const tunnelGeometry = new THREE.CylinderGeometry(7, 7, 20, 64, 35, true);
  const tunnelMaterial = new THREE.MeshBasicMaterial({
    color: 0x5d707d,
    wireframe: true,
    transparent: true,
    opacity: 0.12,
    side: THREE.BackSide,
  });
  const tunnel = new THREE.Mesh(tunnelGeometry, tunnelMaterial);
  tunnel.rotation.x = Math.PI / 2;
  tunnel.position.z = -3;
  scene.add(tunnel);
  const typeCanvas = document.createElement("canvas");
  typeCanvas.width = 2048;
  typeCanvas.height = 1024;
  const typeCtx = typeCanvas.getContext("2d")!;
  typeCtx.fillStyle = "#72818a";
  typeCtx.font = "600 100px Arial";
  for (let row = 0; row < 8; row++) {
    typeCtx.globalAlpha = row % 2 ? 0.14 : 0.35;
    for (let col = 0; col < 5; col++)
      typeCtx.fillText(
        row % 2 ? "WORKS" : "POSITION XERO",
        col * 550 - (row % 2) * 140,
        row * 145 + 100,
      );
  }
  const typeTexture = new THREE.CanvasTexture(typeCanvas);
  typeTexture.wrapS = THREE.RepeatWrapping;
  const typeMaterial = new THREE.MeshBasicMaterial({
    map: typeTexture,
    transparent: true,
    opacity: 0.5,
    side: THREE.BackSide,
    depthWrite: false,
  });
  const typeGeometry = new THREE.CylinderGeometry(6.8, 6.8, 12, 64, 1, true);
  const typeTunnel = new THREE.Mesh(typeGeometry, typeMaterial);
  typeTunnel.rotation.x = Math.PI / 2;
  typeTunnel.position.z = -3;
  scene.add(typeTunnel);
  const projectElements = [...document.querySelectorAll<HTMLElement>(".project-step")];
  const positionElement = document.getElementById("position-zero");
  const serviceElement = document.getElementById("services");
  let width = 0,
    height = 0;
  const resize = () => {
    width = window.innerWidth;
    height = window.innerHeight;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  };
  resize();
  const update = (scroll: number, pointerX: number, pointerY: number) => {
    const mobile = width < 700;
    const hero = Math.min(scroll / (height * 1.5), 1);
    const firstProject = projectElements[0]?.offsetTop || height * 3;
    const lastProject = positionElement?.offsetTop || height * 14;
    const proof = THREE.MathUtils.clamp(
      (scroll - firstProject + height) / (lastProject - firstProject),
      0,
      1,
    );
    const inProof = scroll > firstProject - height * 0.6 && scroll < lastProject;
    group.position.set(mobile ? 0.55 : 1.65 - hero * 0.75, mobile ? 0.65 : 0, -0.4);
    const scale = mobile ? 0.76 : 1.08 + hero * 0.45;
    group.scale.setScalar(scale);
    cross.rotation.set(
      0.1 + pointerY * 0.045,
      -0.38 + hero * 0.65 + proof * Math.PI * 2 + pointerX * 0.06,
      -0.08 + Math.sin(proof * Math.PI * 2) * 0.12,
    );
    cross.visible = hero > 0.48 || scroll === 0 || mobile;
    sphere.visible = hero > 0 && hero < 0.62 && !mobile;
    sphere.position.set(1.0 - hero, 0, 0);
    sphere.scale.setScalar(0.3 + hero * 2.5);
    sphere.rotation.set(hero * 2, hero * 3, 0);
    tunnelMaterial.opacity = inProof ? 0.18 : 0.045;
    typeMaterial.opacity = inProof ? 0.42 : 0.07;
    tunnel.rotation.z = proof * 0.4;
    typeTunnel.rotation.y = proof * 0.7;
    typeTexture.offset.x = -proof * 0.14;
    if (scroll > lastProject - height * 0.5) {
      const phase = THREE.MathUtils.clamp(
        (scroll - lastProject + height * 0.5) / (height * 2),
        0,
        1,
      );
      group.position.x = THREE.MathUtils.lerp(mobile ? 0.55 : 0.9, 0, phase);
      group.scale.setScalar(scale * (1 - phase * 0.65));
      cross.rotation.y = proof * Math.PI * 2 + phase * Math.PI;
      material.color.setHex(phase > 0.5 ? 0x343e4b : 0xd6dce5);
    } else material.color.setHex(0xd6dce5);
    if (serviceElement && scroll > serviceElement.offsetTop - height * 0.5) {
      group.position.x = mobile ? 0.7 : 2;
      group.scale.setScalar(0.75);
      cross.rotation.y = (scroll / height) * 0.3;
    }
    renderer.render(scene, camera);
  };
  const onLost = (event: Event) => {
    event.preventDefault();
    document.documentElement.classList.remove("has-webgl");
  };
  canvas.addEventListener("webglcontextlost", onLost);
  return {
    update,
    resize,
    dispose: () => {
      canvas.removeEventListener("webglcontextlost", onLost);
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh || object instanceof THREE.LineSegments) {
          object.geometry.dispose();
          const materials = Array.isArray(object.material) ? object.material : [object.material];
          materials.forEach((m) => m.dispose());
        }
      });
      grain.dispose();
      normalTexture.dispose();
      typeTexture.dispose();
      environment.dispose();
      renderer.dispose();
    },
  };
}
