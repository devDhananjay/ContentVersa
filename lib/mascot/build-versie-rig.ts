import * as THREE from "three";
import type { HeadphoneStyle, MascotSnapshot } from "./types";

export interface OrganicArmRig {
  rootBone: THREE.Bone;
  shoulderBone: THREE.Bone;
  upperArmBone: THREE.Bone;
  forearmBone: THREE.Bone;
  handBone: THREE.Bone;
  skeleton: THREE.Skeleton;
}

export type VersieLook = "classic" | "muse";

const MUSE_BODY_REST_Y = 0.52;
const MUSE_FOOT_REST_Y = 0.203;

export interface VersieRig {
  look: VersieLook;
  root: THREE.Group;
  bodyPivot: THREE.Group;
  headGroup: THREE.Group;
  leftEye: THREE.Group;
  rightEye: THREE.Group;
  leftPupil: THREE.Mesh;
  rightPupil: THREE.Mesh;
  leftLidTop: THREE.Mesh;
  rightLidTop: THREE.Mesh;
  leftCheek: THREE.Mesh;
  rightCheek: THREE.Mesh;
  leftBrow: THREE.Mesh;
  rightBrow: THREE.Mesh;
  mouthUpper: THREE.Mesh;
  mouthLower: THREE.Mesh;
  mouthCavity: THREE.Mesh;
  leftArm: OrganicArmRig;
  rightArm: OrganicArmRig;
  leftFoot: THREE.Mesh;
  rightFoot: THREE.Mesh;
  headphonesGroup: THREE.Group;
  headphoneBandMat: THREE.MeshStandardMaterial;
  headphoneRingMat: THREE.MeshStandardMaterial;
  statusHalo: THREE.Mesh;
  statusHaloMat: THREE.MeshBasicMaterial;
  laptopGroup: THREE.Group;
  dispose: () => void;
}

function createCheekBlushTexture(): THREE.CanvasTexture {
  const size = 128;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d");
  if (ctx) {
    const grad = ctx.createRadialGradient(size / 2, size / 2, 2, size / 2, size / 2, size / 2);
    grad.addColorStop(0, "rgba(244, 130, 165, 0.85)");
    grad.addColorStop(0.45, "rgba(244, 130, 165, 0.42)");
    grad.addColorStop(1, "rgba(244, 130, 165, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createPlushFurTextures(): {
  colorMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  shellAlphaMaps: THREE.CanvasTexture[];
} {
  const size = 512;
  const colCanvas = document.createElement("canvas");
  colCanvas.width = size;
  colCanvas.height = size;
  const colCtx = colCanvas.getContext("2d");

  const bumpCanvas = document.createElement("canvas");
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bumpCtx = bumpCanvas.getContext("2d");

  if (colCtx && bumpCtx) {
    colCtx.fillStyle = "#EAD6B8";
    colCtx.fillRect(0, 0, size, size);
    bumpCtx.fillStyle = "#888888";
    bumpCtx.fillRect(0, 0, size, size);

    for (let i = 0; i < 20000; i++) {
      const x = Math.random() * size;
      const y = Math.random() * size;
      const len = 3 + Math.random() * 5;
      const dx = (Math.random() - 0.5) * 2.2;
      const light = Math.random() > 0.45;
      colCtx.strokeStyle = light ? "rgba(255,248,234,0.48)" : "rgba(202,176,140,0.4)";
      colCtx.lineWidth = 1.15;
      colCtx.beginPath();
      colCtx.moveTo(x, y);
      colCtx.lineTo(x + dx, y + len);
      colCtx.stroke();

      const b = light ? 200 : 80;
      bumpCtx.strokeStyle = `rgba(${b},${b},${b},0.65)`;
      bumpCtx.lineWidth = 1.15;
      bumpCtx.beginPath();
      bumpCtx.moveTo(x, y);
      bumpCtx.lineTo(x + dx, y + len);
      bumpCtx.stroke();
    }
  }

  const colorMap = new THREE.CanvasTexture(colCanvas);
  colorMap.colorSpace = THREE.SRGBColorSpace;
  colorMap.wrapS = THREE.RepeatWrapping;
  colorMap.wrapT = THREE.RepeatWrapping;
  colorMap.repeat.set(3, 3);

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(3, 3);

  const shellAlphaMaps: THREE.CanvasTexture[] = [];
  const counts = [26000, 19000, 13000, 7500];
  const alphas = [0.46, 0.35, 0.25, 0.16];

  for (let s = 0; s < counts.length; s++) {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext("2d");
    if (ctx) {
      ctx.fillStyle = "#000000";
      ctx.fillRect(0, 0, 256, 256);
      for (let i = 0; i < counts[s]; i++) {
        const x = Math.random() * 256;
        const y = Math.random() * 256;
        const r = 0.85 + Math.random() * 0.95;
        const v = Math.floor(175 + Math.random() * 80);
        ctx.fillStyle = `rgba(${v},${v},${v},${alphas[s]})`;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(4, 4);
    shellAlphaMaps.push(tex);
  }

  return { colorMap, bumpMap, shellAlphaMaps };
}

/** Uniform world-space fur shell thickness (0.007 .. 0.028 units) across ALL body parts */
const FUR_SHELL_THICKNESS = [0.007, 0.014, 0.021, 0.028];

function createNormalInflatedGeo(
  source: THREE.BufferGeometry,
  thickness: number,
  track: <T extends { dispose: () => void }>(item: T) => T
): THREE.BufferGeometry {
  const geo = source.clone();
  const pos = geo.getAttribute("position");
  const norm = geo.getAttribute("normal");
  if (pos && norm) {
    for (let i = 0; i < pos.count; i++) {
      pos.setXYZ(
        i,
        pos.getX(i) + norm.getX(i) * thickness,
        pos.getY(i) + norm.getY(i) * thickness,
        pos.getZ(i) + norm.getZ(i) * thickness
      );
    }
    pos.needsUpdate = true;
  }
  return track(geo);
}

function addSoftFurShells(
  parent: THREE.Object3D,
  geo: THREE.BufferGeometry,
  baseScale: [number, number, number],
  shellMaterials: THREE.MeshPhysicalMaterial[],
  pos: [number, number, number],
  track: <T extends { dispose: () => void }>(item: T) => T
) {
  shellMaterials.forEach((mat, idx) => {
    const sGeo = createNormalInflatedGeo(geo, FUR_SHELL_THICKNESS[idx], track);
    const shell = new THREE.Mesh(sGeo, mat);
    shell.scale.set(...baseScale);
    shell.position.set(...pos);
    parent.add(shell);
  });
}

/**
 * Builds a single continuous SkinnedMesh plush arm with:
 * - World-space-matched UV density so fur hairs match torso 1:1
 * - Normal-offset SkinnedMesh fur shells at identical world thickness (0.007..0.028)
 * - Rounded shoulder, gently curved arm, and plump hemispherical mitten hand
 */
function buildOrganicSkinnedArm(
  side: -1 | 1,
  plushMat: THREE.MeshPhysicalMaterial,
  shellMaterials: THREE.MeshPhysicalMaterial[],
  track: <T extends { dispose: () => void }>(item: T) => T
): { container: THREE.Group; rig: OrganicArmRig } {
  const rings = 32;
  const radialSegs = 28;
  const totalLen = 0.52;
  return buildOrganicSkinnedArmSized(side, plushMat, shellMaterials, track, totalLen, 0.5, 0.62);
}

function buildOrganicSkinnedArmSized(
  side: -1 | 1,
  plushMat: THREE.MeshPhysicalMaterial,
  shellMaterials: THREE.MeshPhysicalMaterial[],
  track: <T extends { dispose: () => void }>(item: T) => T,
  totalLen: number,
  shoulderX: number,
  shoulderY: number,
  radiusScale = 1
): { container: THREE.Group; rig: OrganicArmRig } {
  const rings = 32;
  const radialSegs = 28;

  const positions: number[] = [];
  const uvs: number[] = [];
  const skinIndices: number[] = [];
  const skinWeights: number[] = [];
  const indices: number[] = [];

  for (let r = 0; r <= rings; r++) {
    const t = r / rings;
    const y = -t * totalLen;

    let baseR = 0.168 * radiusScale;
    if (t < 0.12) {
      const k = t / 0.12;
      baseR = 0.186 * radiusScale * Math.sin(k * Math.PI * 0.5);
    } else if (t < 0.78) {
      const k = (t - 0.12) / 0.66;
      baseR = (0.186 - 0.018 * k) * radiusScale;
    } else if (t < 0.999) {
      const k = (t - 0.78) / 0.22;
      baseR = 0.168 * radiusScale * Math.sqrt(Math.max(0, 1 - k * k));
    } else {
      baseR = 0.0005;
    }

    const zFlatten = t > 0.75 ? 1 - 0.16 * ((t - 0.75) / 0.25) : 1;

    const w = [0, 0, 0, 0];
    if (t < 0.52) {
      const blend = Math.max(0, (t - 0.32) / 0.2);
      w[1] = 1 - blend;
      w[2] = blend;
    } else if (t < 0.8) {
      const blend = Math.max(0, (t - 0.65) / 0.15);
      w[2] = 1 - blend;
      w[3] = blend;
    } else {
      w[3] = 1;
    }

    for (let s = 0; s <= radialSegs; s++) {
      const u = s / radialSegs;
      const theta = u * Math.PI * 2;
      let rx = baseR;
      let rz = baseR * zFlatten;

      if (t > 0.77 && t < 0.93) {
        const thumbT = Math.sin(((t - 0.77) / 0.16) * Math.PI);
        const targetAngle = side === 1 ? Math.PI * 0.78 : Math.PI * 0.22;
        const angleDiff = Math.atan2(Math.sin(theta - targetAngle), Math.cos(theta - targetAngle));
        const thumbMask = Math.exp(-(angleDiff * angleDiff) / 0.28);
        rx += 0.032 * thumbT * thumbMask;
        rz += 0.02 * thumbT * thumbMask;
      }

      positions.push(Math.cos(theta) * rx, y, Math.sin(theta) * rz);
      // Match torso world-space UV density (~0.45 repeats per unit circumference/length)
      uvs.push(u * 0.32, t * 0.28);
      skinIndices.push(0, 1, 2, 3);
      skinWeights.push(w[0], w[1], w[2], w[3]);
    }
  }

  const rowStride = radialSegs + 1;
  for (let r = 0; r < rings; r++) {
    for (let s = 0; s < radialSegs; s++) {
      const a = r * rowStride + s;
      const b = (r + 1) * rowStride + s;
      const c = (r + 1) * rowStride + (s + 1);
      const d = r * rowStride + (s + 1);
      indices.push(a, d, b);
      indices.push(b, d, c);
    }
  }

  const baseGeo = track(new THREE.BufferGeometry());
  baseGeo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  baseGeo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  baseGeo.setAttribute("skinIndex", new THREE.Uint16BufferAttribute(skinIndices, 4));
  baseGeo.setAttribute("skinWeight", new THREE.Float32BufferAttribute(skinWeights, 4));
  baseGeo.setIndex(indices);
  baseGeo.computeVertexNormals();

  const container = new THREE.Group();
  // Arms sit outside the torso silhouette, slightly forward, angled like the video Versie.
  container.position.set(side * shoulderX, shoulderY, 0.1);
  container.rotation.z = side * 0.38;

  const shoulderBone = new THREE.Bone();
  shoulderBone.position.set(0, 0, 0);

  const boneScale = totalLen / 0.52;
  const upperArmBone = new THREE.Bone();
  upperArmBone.position.set(0, -0.09 * boneScale, 0);
  shoulderBone.add(upperArmBone);

  const forearmBone = new THREE.Bone();
  forearmBone.position.set(0, -0.24 * boneScale, 0);
  upperArmBone.add(forearmBone);

  const handBone = new THREE.Bone();
  handBone.position.set(0, -0.2 * boneScale, 0);
  forearmBone.add(handBone);

  const bones = [shoulderBone, upperArmBone, forearmBone, handBone];
  const skeleton = new THREE.Skeleton(bones);

  const baseMesh = new THREE.SkinnedMesh(baseGeo, plushMat);
  baseMesh.castShadow = true;
  baseMesh.receiveShadow = true;
  baseMesh.frustumCulled = false;
  baseMesh.add(shoulderBone);
  baseMesh.bind(skeleton);
  container.add(baseMesh);

  // Normal-inflated SkinnedMesh fur shells at identical world thickness as torso
  shellMaterials.forEach((mat, idx) => {
    const sGeo = createNormalInflatedGeo(baseGeo, FUR_SHELL_THICKNESS[idx], track);
    const sMesh = new THREE.SkinnedMesh(sGeo, mat);
    sMesh.frustumCulled = false;
    sMesh.bind(skeleton, baseMesh.bindMatrix);
    container.add(sMesh);
  });

  return {
    container,
    rig: {
      rootBone: shoulderBone,
      shoulderBone,
      upperArmBone,
      forearmBone,
      handBone,
      skeleton,
    },
  };
}

export function buildVersieRig(look: VersieLook = "classic"): VersieRig {
  if (look === "muse") return buildMuseVersieRig();
  const disposables: { dispose: () => void }[] = [];
  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  const { colorMap, bumpMap, shellAlphaMaps } = createPlushFurTextures();
  const blushMap = track(createCheekBlushTexture());
  track(colorMap);
  track(bumpMap);
  shellAlphaMaps.forEach((m) => track(m));

  const plushMat = track(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#F4E5CA"),
      map: colorMap,
      roughness: 0.94,
      metalness: 0.0,
      sheen: 1.0,
      sheenRoughness: 0.65,
      sheenColor: new THREE.Color("#FFF8E8"),
      bumpMap,
      bumpScale: 0.018,
    })
  );

  const shellMaterials = shellAlphaMaps.map((alphaMap) =>
    track(
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color("#F7E9CF"),
        alphaMap,
        transparent: true,
        depthWrite: false,
        roughness: 0.96,
        sheen: 1.0,
        sheenRoughness: 0.55,
        sheenColor: new THREE.Color("#FFFBF0"),
      })
    )
  );

  const faceMat = track(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#FFE8CF"),
      roughness: 0.65,
      metalness: 0.0,
      sheen: 0.35,
      sheenColor: new THREE.Color("#FFF4E8"),
    })
  );

  const eyeMat = track(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#141110"),
      roughness: 0.1,
      metalness: 0.05,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
    })
  );

  const shineMat = track(new THREE.MeshBasicMaterial({ color: "#FFFFFF" }));

  const cheekMat = track(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color("#F48FB1"),
      roughness: 0.85,
      transparent: true,
      opacity: 0.5,
    })
  );

  const mouthCavityMat = track(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color("#2A1618"),
      roughness: 0.78,
    })
  );

  const mouthLipMat = track(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color("#241B17"),
      roughness: 0.35,
    })
  );

  const headphoneBandMat = track(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#EFE6D8"),
      roughness: 0.38,
      metalness: 0.08,
      clearcoat: 0.25,
      clearcoatRoughness: 0.4,
    })
  );

  const headphoneRingMat = track(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color("#E6B86A"),
      emissive: new THREE.Color("#E6B86A"),
      emissiveIntensity: 0.35,
      roughness: 0.25,
    })
  );

  const statusHaloMat = track(
    new THREE.MeshBasicMaterial({
      color: new THREE.Color("#F59E0B"),
      transparent: true,
      opacity: 0.0,
    })
  );

  const root = new THREE.Group();
  const bodyPivot = new THREE.Group();
  bodyPivot.position.set(0, 0.32, 0);
  root.add(bodyPivot);

  // Feet (grounded with identical plush fur shells)
  const footGeo = track(new THREE.CapsuleGeometry(0.17, 0.15, 10, 16));
  const leftFoot = new THREE.Mesh(footGeo, plushMat);
  leftFoot.position.set(-0.24, 0.18, 0.04);
  leftFoot.castShadow = true;
  leftFoot.receiveShadow = true;
  root.add(leftFoot);
  addSoftFurShells(root, footGeo, [1, 1, 1], shellMaterials, [-0.24, 0.18, 0.04], track);

  const rightFoot = new THREE.Mesh(footGeo, plushMat);
  rightFoot.position.set(0.24, 0.18, 0.04);
  rightFoot.castShadow = true;
  rightFoot.receiveShadow = true;
  root.add(rightFoot);
  addSoftFurShells(root, footGeo, [1, 1, 1], shellMaterials, [0.24, 0.18, 0.04], track);

  // Slimmer Torso + Soft Velvety Fur Shells
  const torsoGeo = track(new THREE.SphereGeometry(0.62, 36, 32));
  const torso = new THREE.Mesh(torsoGeo, plushMat);
  torso.scale.set(0.84, 1.05, 0.72);
  torso.position.set(0, 0.46, 0);
  torso.castShadow = true;
  torso.receiveShadow = true;
  bodyPivot.add(torso);
  addSoftFurShells(bodyPivot, torsoGeo, [0.84, 1.05, 0.72], shellMaterials, [0, 0.46, 0], track);

  // Head group + Soft Velvety Hood Fur Shells
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.08, 0.02);
  bodyPivot.add(headGroup);

  const hoodGeo = track(new THREE.SphereGeometry(0.56, 36, 32));
  const hood = new THREE.Mesh(hoodGeo, plushMat);
  hood.scale.set(1.02, 0.96, 0.94);
  hood.castShadow = true;
  hood.receiveShadow = true;
  headGroup.add(hood);
  addSoftFurShells(headGroup, hoodGeo, [1.02, 0.96, 0.94], shellMaterials, [0, 0, 0], track);

  // Smooth face oval
  const faceGeo = track(new THREE.SphereGeometry(0.44, 32, 28));
  const face = new THREE.Mesh(faceGeo, faceMat);
  face.scale.set(1.05, 0.89, 0.48);
  face.position.set(0, -0.02, 0.34);
  face.castShadow = true;
  headGroup.add(face);

  // Eyes
  const eyeBallGeo = track(new THREE.SphereGeometry(0.068, 20, 20));
  const shineGeo = track(new THREE.SphereGeometry(0.022, 12, 12));
  const lidGeo = track(new THREE.SphereGeometry(0.075, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.55));

  const makeEye = (x: number) => {
    const group = new THREE.Group();
    group.position.set(x, 0.04, 0.52);
    const pupil = new THREE.Mesh(eyeBallGeo, eyeMat);
    pupil.scale.set(1, 1.08, 0.72);
    const shine = new THREE.Mesh(shineGeo, shineMat);
    shine.position.set(0.02, 0.025, 0.045);
    pupil.add(shine);
    group.add(pupil);

    const lidTop = new THREE.Mesh(lidGeo, faceMat);
    lidTop.rotation.x = -Math.PI * 0.44;
    group.add(lidTop);
    headGroup.add(group);
    return { group, pupil, lidTop };
  };

  const leftE = makeEye(-0.165);
  const rightE = makeEye(0.165);

  const browGeo = track(new THREE.TorusGeometry(0.058, 0.012, 8, 18, Math.PI * 0.78));
  const browMat = track(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color("#3A2A22"),
      roughness: 0.55,
    })
  );
  const makeBrow = (x: number) => {
    const brow = new THREE.Mesh(browGeo, browMat);
    brow.position.set(x, 0.152, 0.548);
    brow.rotation.set(-0.35, 0, x < 0 ? -0.22 : 0.22);
    headGroup.add(brow);
    return brow;
  };
  const leftBrow = makeBrow(-0.165);
  const rightBrow = makeBrow(0.165);

  // Cute rosy pink cheeks (restored)
  const cheekGeo = track(new THREE.SphereGeometry(0.088, 16, 16));
  const leftCheek = new THREE.Mesh(cheekGeo, cheekMat);
  leftCheek.scale.set(1.22, 0.75, 0.3);
  leftCheek.position.set(-0.24, -0.075, 0.495);
  headGroup.add(leftCheek);

  const rightCheek = new THREE.Mesh(cheekGeo, cheekMat);
  rightCheek.scale.set(1.22, 0.75, 0.3);
  rightCheek.position.set(0.24, -0.075, 0.495);
  headGroup.add(rightCheek);

  // Mouth (Muse-style crisp smile curve; inner cavity hidden when closed)
  const mouthSmileGeo = track(new THREE.TorusGeometry(0.068, 0.013, 12, 28, Math.PI * 0.92));
  const mouthUpper = new THREE.Mesh(mouthSmileGeo, mouthLipMat);
  mouthUpper.rotation.z = Math.PI * 1.04;
  mouthUpper.position.set(0, -0.092, 0.548);
  headGroup.add(mouthUpper);

  const mouthLower = new THREE.Mesh(mouthSmileGeo, mouthLipMat);
  mouthLower.rotation.z = Math.PI * 0.04;
  mouthLower.position.set(0, -0.128, 0.538);
  mouthLower.visible = false;
  headGroup.add(mouthLower);

  const mouthCavityGeo = track(new THREE.SphereGeometry(0.066, 22, 18));
  const mouthCavity = new THREE.Mesh(mouthCavityGeo, mouthCavityMat);
  mouthCavity.scale.set(1.08, 0.1, 0.38);
  mouthCavity.position.set(0, -0.114, 0.538);
  mouthCavity.visible = false;
  headGroup.add(mouthCavity);

  // Premium Rounded Padded Wireless Headphones + Smart AI Halo Ring
  const headphonesGroup = new THREE.Group();
  headGroup.add(headphonesGroup);

  const bandGeo = track(new THREE.TorusGeometry(0.58, 0.052, 18, 48, Math.PI * 1.08));
  const band = new THREE.Mesh(bandGeo, headphoneBandMat);
  band.rotation.z = -Math.PI * 0.04;
  band.position.set(0, 0.04, 0.02);
  band.castShadow = true;
  headphonesGroup.add(band);

  // Smooth rounded padded ear-cup profile
  const cupPts = [
    new THREE.Vector2(0.001, -0.065),
    new THREE.Vector2(0.14, -0.062),
    new THREE.Vector2(0.18, -0.035),
    new THREE.Vector2(0.185, 0.01),
    new THREE.Vector2(0.16, 0.055),
    new THREE.Vector2(0.09, 0.072),
    new THREE.Vector2(0.001, 0.075),
  ];
  const cupGeo = track(new THREE.LatheGeometry(cupPts, 28));
  const ringGeo = track(new THREE.TorusGeometry(0.135, 0.013, 12, 32));

  const addEarCup = (side: -1 | 1) => {
    const cup = new THREE.Mesh(cupGeo, headphoneBandMat);
    cup.rotation.z = side === 1 ? -Math.PI / 2 : Math.PI / 2;
    cup.position.set(side * 0.585, 0.02, 0.02);
    cup.castShadow = true;
    const ring = new THREE.Mesh(ringGeo, headphoneRingMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(0, 0.062, 0);
    cup.add(ring);
    headphonesGroup.add(cup);
  };
  addEarCup(-1);
  addEarCup(1);

  const statusHalo = new THREE.Mesh(
    track(new THREE.TorusGeometry(0.32, 0.016, 12, 40)),
    statusHaloMat
  );
  statusHalo.rotation.x = Math.PI / 2;
  statusHalo.position.set(0, 0.72, 0);
  headGroup.add(statusHalo);

  // Seamless SkinnedMesh Organic Plush Arms + Mitten Hands
  const leftBuilt = buildOrganicSkinnedArm(-1, plushMat, shellMaterials, track);
  const rightBuilt = buildOrganicSkinnedArm(1, plushMat, shellMaterials, track);
  bodyPivot.add(leftBuilt.container, rightBuilt.container);

  const palmMat = track(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color("#F3B3C4"),
      roughness: 0.72,
    })
  );
  const palmGeo = track(new THREE.SphereGeometry(0.086, 14, 12));
  const addPalm = (arm: OrganicArmRig, side: -1 | 1) => {
    const palm = new THREE.Mesh(palmGeo, palmMat);
    palm.scale.set(0.95, 1.08, 0.48);
    palm.position.set(side * 0.01, -0.05, 0.07);
    arm.handBone.add(palm);
  };
  addPalm(leftBuilt.rig, -1);
  addPalm(rightBuilt.rig, 1);

  // Mini laptop prop (visible during typeLaptop gesture)
  const laptopGroup = new THREE.Group();
  laptopGroup.position.set(0, 0.42, 0.76);
  laptopGroup.visible = false;
  const lapBase = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.76, 0.035, 0.48)),
    headphoneBandMat
  );
  lapBase.castShadow = true;
  const lapScreen = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.76, 0.46, 0.03)),
    headphoneBandMat
  );
  lapScreen.position.set(0, 0.22, -0.22);
  lapScreen.rotation.x = -0.28;
  const lapGlow = new THREE.Mesh(
    track(new THREE.PlaneGeometry(0.68, 0.38)),
    track(new THREE.MeshBasicMaterial({ color: "#F59E0B" }))
  );
  lapGlow.position.set(0, 0, 0.018);
  lapScreen.add(lapGlow);
  laptopGroup.add(lapBase, lapScreen);
  bodyPivot.add(laptopGroup);

  return {
    look: "classic",
    root,
    bodyPivot,
    headGroup,
    leftEye: leftE.group,
    rightEye: rightE.group,
    leftPupil: leftE.pupil,
    rightPupil: rightE.pupil,
    leftLidTop: leftE.lidTop,
    rightLidTop: rightE.lidTop,
    leftCheek,
    rightCheek,
    leftBrow,
    rightBrow,
    mouthUpper,
    mouthLower,
    mouthCavity,
    leftArm: leftBuilt.rig,
    rightArm: rightBuilt.rig,
    leftFoot,
    rightFoot,
    headphonesGroup,
    headphoneBandMat,
    headphoneRingMat,
    statusHalo,
    statusHaloMat,
    laptopGroup,
    dispose: () => {
      leftBuilt.rig.skeleton.dispose();
      rightBuilt.rig.skeleton.dispose();
      for (const d of disposables) d.dispose();
    },
  };
}

function buildMuseVersieRig(): VersieRig {
  const disposables: { dispose: () => void }[] = [];
  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  const { colorMap, bumpMap, shellAlphaMaps } = createPlushFurTextures();
  track(colorMap);
  track(bumpMap);
  shellAlphaMaps.forEach((m) => track(m));

  const plushMat = track(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#F3E6D2"),
      map: colorMap,
      roughness: 0.96,
      metalness: 0,
      sheen: 1,
      sheenRoughness: 0.72,
      sheenColor: new THREE.Color("#FFF8EE"),
      bumpMap,
      bumpScale: 0.014,
    })
  );

  const shellMaterials = shellAlphaMaps.map((alphaMap) =>
    track(
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color("#F7EDDD"),
        alphaMap,
        transparent: true,
        depthWrite: false,
        roughness: 0.97,
        sheen: 1,
        sheenRoughness: 0.6,
        sheenColor: new THREE.Color("#FFFDF8"),
      })
    )
  );

  const faceMat = track(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#F8EFE3"),
      roughness: 0.58,
      metalness: 0,
      sheen: 0.28,
      sheenColor: new THREE.Color("#FFF8F0"),
    })
  );

  const eyeMat = track(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#1A120E"),
      roughness: 0.08,
      metalness: 0.04,
      clearcoat: 1,
      clearcoatRoughness: 0.04,
    })
  );
  const shineMat = track(new THREE.MeshBasicMaterial({ color: "#FFFFFF" }));
  const cheekMat = track(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color("#F2A0B4"),
      roughness: 0.82,
      transparent: true,
      opacity: 0.72,
    })
  );
  const mouthCavityMat = track(
    new THREE.MeshStandardMaterial({ color: new THREE.Color("#3A1C1E"), roughness: 0.7 })
  );
  const mouthLipMat = track(
    new THREE.MeshStandardMaterial({ color: new THREE.Color("#2A1C18"), roughness: 0.4 })
  );
  const tongueMat = track(
    new THREE.MeshStandardMaterial({ color: new THREE.Color("#E38A96"), roughness: 0.55 })
  );
  const headphoneBandMat = track(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#EFE6D8"),
      roughness: 0.42,
      metalness: 0.04,
      clearcoat: 0.2,
      clearcoatRoughness: 0.45,
    })
  );
  const headphoneRingMat = track(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color("#E0B15A"),
      emissive: new THREE.Color("#C8963E"),
      emissiveIntensity: 0.22,
      roughness: 0.28,
    })
  );
  const statusHaloMat = track(
    new THREE.MeshBasicMaterial({
      color: new THREE.Color("#F59E0B"),
      transparent: true,
      opacity: 0,
    })
  );
  const browMat = track(
    new THREE.MeshStandardMaterial({ color: new THREE.Color("#2C211C"), roughness: 0.5 })
  );

  const root = new THREE.Group();
  const bodyPivot = new THREE.Group();
  bodyPivot.position.set(0, MUSE_BODY_REST_Y, 0);
  root.add(bodyPivot);

  const legProfile = new THREE.SplineCurve([
    new THREE.Vector2(0, -0.19),
    new THREE.Vector2(0.10, -0.185),
    new THREE.Vector2(0.155, -0.15),
    new THREE.Vector2(0.162, -0.09),
    new THREE.Vector2(0.147, -0.01),
    new THREE.Vector2(0.145, 0.11),
    new THREE.Vector2(0.131, 0.18),
    new THREE.Vector2(0.08, 0.23),
    new THREE.Vector2(0, 0.245),
  ]);
  const legGeo = track(new THREE.LatheGeometry(legProfile.getPoints(30), 28, Math.PI));
  // Extend the toe out of the same mesh so the ankle has no visible join.
  const legPositions = legGeo.getAttribute("position");
  for (let i = 0; i < legPositions.count; i++) {
    const toe = 1 - THREE.MathUtils.smoothstep(legPositions.getY(i), -0.16, 0.04);
    legPositions.setZ(i, legPositions.getZ(i) * (1.03 + toe * 0.3) + toe * 0.038);
  }
  legGeo.computeVertexNormals();

  const makeLeg = (side: -1 | 1) => {
    const leg = new THREE.Mesh(legGeo, plushMat);
    leg.position.set(side * 0.185, MUSE_FOOT_REST_Y, 0);
    leg.rotation.y = side * 0.10;
    leg.castShadow = true;
    leg.receiveShadow = true;
    root.add(leg);
    addSoftFurShells(leg, legGeo, [1, 1, 1], shellMaterials, [0, 0, 0], track);
    return leg;
  };
  const leftFoot = makeLeg(-1);
  const rightFoot = makeLeg(1);

  const torsoProfile = new THREE.SplineCurve([
    new THREE.Vector2(0, -0.24),
    new THREE.Vector2(0.18, -0.23),
    new THREE.Vector2(0.32, -0.16),
    new THREE.Vector2(0.405, -0.025),
    new THREE.Vector2(0.425, 0.16),
    new THREE.Vector2(0.41, 0.34),
    new THREE.Vector2(0.379, 0.52),
    new THREE.Vector2(0.343, 0.68),
    new THREE.Vector2(0.28, 0.82),
    new THREE.Vector2(0.16, 0.92),
    new THREE.Vector2(0, 0.95),
  ]);
  const torsoGeo = track(new THREE.LatheGeometry(torsoProfile.getPoints(36), 36));
  const torso = new THREE.Mesh(torsoGeo, plushMat);
  torso.scale.z = 0.78;
  torso.castShadow = true;
  torso.receiveShadow = true;
  bodyPivot.add(torso);
  addSoftFurShells(bodyPivot, torsoGeo, [1, 1, 0.78], shellMaterials, [0, 0, 0], track);

  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.02, 0.02);
  bodyPivot.add(headGroup);

  const hoodGeo = track(new THREE.SphereGeometry(0.6, 40, 32));
  const hood = new THREE.Mesh(hoodGeo, plushMat);
  hood.scale.set(1.02, 0.98, 0.94);
  hood.castShadow = true;
  headGroup.add(hood);
  addSoftFurShells(headGroup, hoodGeo, [1.02, 0.98, 0.94], shellMaterials, [0, 0, 0], track);

  const neckGeo = track(new THREE.SphereGeometry(0.34, 22, 18));
  const neck = new THREE.Mesh(neckGeo, plushMat);
  neck.scale.set(1.2, 0.78, 1.0);
  neck.position.set(0, 0.9, 0.02);
  bodyPivot.add(neck);
  addSoftFurShells(bodyPivot, neckGeo, [1.2, 0.78, 1.0], shellMaterials, [0, 0.9, 0.02], track);

  const rimGeo = track(new THREE.TorusGeometry(0.392, 0.034, 16, 48));
  const rimPositions = rimGeo.getAttribute("position");
  const rimColors = new Float32Array(rimPositions.count * 3);
  const lowerGold = new THREE.Color("#E8C888");
  const upperGold = new THREE.Color("#F6EAD3");
  const tint = new THREE.Color();
  for (let i = 0; i < rimPositions.count; i++) {
    const height = THREE.MathUtils.smoothstep(rimPositions.getY(i), -0.35, 0.38);
    tint.copy(lowerGold).lerp(upperGold, height).toArray(rimColors, i * 3);
    rimPositions.setZ(i, rimPositions.getZ(i) + height * 0.025);
  }
  rimPositions.needsUpdate = true;
  rimGeo.computeVertexNormals();
  rimGeo.setAttribute("color", new THREE.BufferAttribute(rimColors, 3));
  const rimMaterial = track(plushMat.clone());
  rimMaterial.color.set("#FFFFFF");
  rimMaterial.vertexColors = true;
  const rim = new THREE.Mesh(rimGeo, rimMaterial);
  rim.position.set(0, -0.02, 0.4);
  headGroup.add(rim);

  const faceGeo = track(new THREE.SphereGeometry(0.385, 36, 28));
  const face = new THREE.Mesh(faceGeo, faceMat);
  face.scale.set(1.0, 0.98, 0.4);
  face.position.set(0, -0.02, 0.405);
  headGroup.add(face);

  const eyeBallGeo = track(new THREE.SphereGeometry(0.078, 24, 20));
  const shineGeo = track(new THREE.SphereGeometry(0.02, 12, 12));
  const shineSmallGeo = track(new THREE.SphereGeometry(0.01, 10, 10));
  const lidGeo = track(new THREE.SphereGeometry(0.086, 20, 16, 0, Math.PI * 2, 0, Math.PI * 0.55));

  const makeEye = (x: number) => {
    const group = new THREE.Group();
    group.position.set(x, 0.02, 0.555);
    const pupil = new THREE.Mesh(eyeBallGeo, eyeMat);
    pupil.scale.set(0.88, 1.18, 0.68);
    const shine = new THREE.Mesh(shineGeo, shineMat);
    shine.position.set(0.021, 0.032, 0.071);
    const shineSmall = new THREE.Mesh(shineSmallGeo, shineMat);
    shineSmall.position.set(-0.024, -0.021, 0.071);
    pupil.add(shine, shineSmall);
    group.add(pupil);
    const lidTop = new THREE.Mesh(lidGeo, faceMat);
    lidTop.rotation.x = -Math.PI * 0.44;
    group.add(lidTop);
    headGroup.add(group);
    return { group, pupil, lidTop };
  };
  const leftE = makeEye(-0.148);
  const rightE = makeEye(0.148);

  const browGeo = track(new THREE.TorusGeometry(0.038, 0.0065, 8, 14, Math.PI * 0.62));
  const makeBrow = (x: number) => {
    const brow = new THREE.Mesh(browGeo, browMat);
    brow.position.set(x, 0.148, 0.568);
    brow.rotation.set(-0.28, 0, x < 0 ? -0.12 : 0.12);
    brow.userData.restY = 0.148;
    headGroup.add(brow);
    return brow;
  };
  const leftBrow = makeBrow(-0.148);
  const rightBrow = makeBrow(0.148);

  const cheekGeo = track(new THREE.SphereGeometry(0.052, 16, 16));
  const leftCheek = new THREE.Mesh(cheekGeo, cheekMat);
  leftCheek.scale.set(1.08, 1.0, 0.28);
  leftCheek.position.set(-0.22, -0.078, 0.538);
  headGroup.add(leftCheek);
  const rightCheek = new THREE.Mesh(cheekGeo, cheekMat);
  rightCheek.scale.set(1.08, 1.0, 0.28);
  rightCheek.position.set(0.22, -0.078, 0.538);
  headGroup.add(rightCheek);

  const mouthSmileGeo = track(new THREE.TorusGeometry(0.052, 0.009, 12, 28, Math.PI * 0.92));
  const mouthUpper = new THREE.Mesh(mouthSmileGeo, mouthLipMat);
  mouthUpper.rotation.z = Math.PI * 1.04;
  mouthUpper.position.set(0, -0.112, 0.568);
  mouthUpper.userData.restY = -0.112;
  headGroup.add(mouthUpper);

  const mouthLower = new THREE.Mesh(mouthSmileGeo, mouthLipMat);
  mouthLower.rotation.z = Math.PI * 0.04;
  mouthLower.position.set(0, -0.142, 0.552);
  mouthLower.visible = false;
  headGroup.add(mouthLower);

  const mouthCavity = new THREE.Mesh(track(new THREE.SphereGeometry(0.058, 22, 18)), mouthCavityMat);
  mouthCavity.scale.set(1.08, 0.12, 0.4);
  mouthCavity.position.set(0, -0.128, 0.567);
  mouthCavity.visible = false;
  headGroup.add(mouthCavity);

  const tongue = new THREE.Mesh(track(new THREE.SphereGeometry(0.028, 14, 12)), tongueMat);
  tongue.scale.set(1.15, 0.55, 0.7);
  tongue.position.set(0, -0.148, 0.591);
  tongue.visible = false;
  tongue.name = "museTongue";
  headGroup.add(tongue);

  const headphonesGroup = new THREE.Group();
  headGroup.add(headphonesGroup);
  const band = new THREE.Mesh(track(new THREE.TorusGeometry(0.63, 0.048, 18, 48, Math.PI * 1.05)), headphoneBandMat);
  band.rotation.z = -Math.PI * 0.03;
  band.position.set(0, 0.05, 0.01);
  band.castShadow = true;
  headphonesGroup.add(band);

  const cupPts = [
    new THREE.Vector2(0.001, -0.078),
    new THREE.Vector2(0.15, -0.074),
    new THREE.Vector2(0.195, -0.04),
    new THREE.Vector2(0.2, 0.012),
    new THREE.Vector2(0.17, 0.062),
    new THREE.Vector2(0.095, 0.08),
    new THREE.Vector2(0.001, 0.082),
  ];
  const cupGeo = track(new THREE.LatheGeometry(cupPts, 28));
  const ringGeo = track(new THREE.TorusGeometry(0.148, 0.014, 12, 32));
  const addEarCup = (side: -1 | 1) => {
    const cup = new THREE.Mesh(cupGeo, headphoneBandMat);
    cup.rotation.z = side === 1 ? -Math.PI / 2 : Math.PI / 2;
    cup.position.set(side * 0.62, 0.02, 0.02);
    cup.castShadow = true;
    const ring = new THREE.Mesh(ringGeo, headphoneRingMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(0, 0.068, 0);
    cup.add(ring);
    headphonesGroup.add(cup);
  };
  addEarCup(-1);
  addEarCup(1);

  const statusHalo = new THREE.Mesh(track(new THREE.TorusGeometry(0.28, 0.012, 12, 40)), statusHaloMat);
  statusHalo.rotation.x = Math.PI / 2;
  statusHalo.position.set(0, 0.74, 0);
  headGroup.add(statusHalo);

  const leftBuilt = buildOrganicSkinnedArmSized(-1, plushMat, shellMaterials, track, 0.76, 0.325, 0.66, 0.78);
  const rightBuilt = buildOrganicSkinnedArmSized(1, plushMat, shellMaterials, track, 0.76, 0.325, 0.66, 0.78);
  leftBuilt.container.rotation.z = -0.215;
  rightBuilt.container.rotation.z = 0.215;
  bodyPivot.add(leftBuilt.container, rightBuilt.container);

  const laptopGroup = new THREE.Group();
  laptopGroup.visible = false;
  bodyPivot.add(laptopGroup);

  return {
    look: "muse",
    root,
    bodyPivot,
    headGroup,
    leftEye: leftE.group,
    rightEye: rightE.group,
    leftPupil: leftE.pupil,
    rightPupil: rightE.pupil,
    leftLidTop: leftE.lidTop,
    rightLidTop: rightE.lidTop,
    leftCheek,
    rightCheek,
    leftBrow,
    rightBrow,
    mouthUpper,
    mouthLower,
    mouthCavity,
    leftArm: leftBuilt.rig,
    rightArm: rightBuilt.rig,
    leftFoot,
    rightFoot,
    headphonesGroup,
    headphoneBandMat,
    headphoneRingMat,
    statusHalo,
    statusHaloMat,
    laptopGroup,
    dispose: () => {
      leftBuilt.rig.skeleton.dispose();
      rightBuilt.rig.skeleton.dispose();
      for (const d of disposables) d.dispose();
    },
  };
}

export function applyHeadphoneStyle(rig: VersieRig, style: HeadphoneStyle) {
  if (style === "none") {
    rig.headphonesGroup.visible = false;
    return;
  }
  rig.headphonesGroup.visible = true;
  const palette: Record<Exclude<HeadphoneStyle, "none">, { band: string; ring: string }> = {
    charcoal: { band: "#232530", ring: "#F59E0B" },
    saffron: { band: "#B45309", ring: "#FBBF24" },
    indigo: { band: "#312E81", ring: "#38BDF8" },
    pearl: { band: "#EFE6D8", ring: "#E6B86A" },
  };
  const p = palette[style];
  rig.headphoneBandMat.color.set(p.band);
  rig.headphoneRingMat.color.set(p.ring);
  rig.headphoneRingMat.emissive.set(p.ring);
}

export function updateVersieRigPose(
  rig: VersieRig,
  snap: MascotSnapshot,
  time: number,
  dt: number,
  reducedMotion: boolean
) {
  const damp = (cur: number, target: number, lambda = 9) =>
    THREE.MathUtils.damp(cur, target, lambda, dt);

  const speed = snap.animationSpeed;
  const t = time * speed;
  const inten = snap.emotionIntensity;

  const muse = rig.look === "muse";
  const bodyRestY = muse ? MUSE_BODY_REST_Y : 0.32;
  const browRestY = muse ? 0.148 : 0.145;
  const mouthLowerRestY = muse ? -0.128 : -0.108;
  const footRestY = muse ? MUSE_FOOT_REST_Y : 0.18;
  const breathe = reducedMotion ? 0 : Math.sin(t * 2.1) * 0.018;
  let bodyY = bodyRestY + breathe;
  let bodyRotX = 0;
  let bodyRotZ = 0;
  let headRotX = -snap.cursorY * 0.14;
  let headRotY = snap.cursorX * 0.24;
  let headRotZ = 0;

  let lidDrop = -Math.PI * 0.44;
  let eyeScaleY = muse ? 1.12 : 1.08;
  let cheekOpacity = muse ? 0.78 : 0.65;
  let mouthSmileRotX = 0;
  let mouthSmileRotZ = Math.PI;
  let mouthOpen = snap.speaking ? Math.max(0.06, snap.mouthOpen) : 0.0;
  let mouthWidth = snap.speaking ? snap.mouthWidth : 1.08;
  let mouthRound = snap.speaking ? snap.mouthRound : 0;
  let browLift = 0;
  let browTilt = 0;
  let lookX = snap.cursorX * 0.015;
  let lookY = snap.cursorY * 0.012;

  // Idle arms angled outward + slightly forward so hands stay visible beside the body.
  let lUpperZ = muse ? -0.06 : -0.55;
  let lUpperX = muse ? -0.12 : -0.3;
  let rUpperZ = muse ? 0.06 : 0.55;
  let rUpperX = muse ? -0.12 : -0.3;
  let lForearmX = -0.22;
  let lForearmZ = 0.12;
  let rForearmX = -0.22;
  let rForearmZ = -0.12;
  let lHandX = 0;
  let rHandX = 0;
  let lFootY = footRestY;
  let rFootY = footRestY;

  let haloOpacity = 0;
  let haloColor = "#F59E0B";
  if (snap.state === "THINKING") {
    haloOpacity = 0.72;
    haloColor = "#6366F1";
  } else if (snap.state === "LISTENING") {
    haloOpacity = 0.85;
    haloColor = "#10B981";
  } else if (snap.state === "CELEBRATING") {
    haloOpacity = 0.9;
    haloColor = "#F59E0B";
  }
  rig.statusHaloMat.color.set(haloColor);
  rig.statusHaloMat.opacity = damp(rig.statusHaloMat.opacity, haloOpacity, 8);
  rig.statusHalo.rotation.z = t * 1.5;

  switch (snap.emotion) {
    case "happy":
      cheekOpacity = 0.78 * inten;
      mouthOpen = Math.max(mouthOpen, 0.16);
      browLift = 0.012;
      break;
    case "excited":
    case "celebrating":
      cheekOpacity = 0.92 * inten;
      eyeScaleY = 0.55;
      mouthOpen = Math.max(mouthOpen, 0.55 * inten);
      browLift = 0.028;
      bodyY += Math.abs(Math.sin(t * 4.5)) * 0.04;
      break;
    case "laughing":
      cheekOpacity = 0.95 * inten;
      eyeScaleY = 0.38;
      mouthOpen = 0.65 + Math.abs(Math.sin(t * 11)) * 0.35;
      headRotX += Math.sin(t * 11) * 0.08;
      break;
    case "sad":
    case "worried":
      headRotX += 0.22 * inten;
      headRotZ = -0.08 * inten;
      lidDrop = -Math.PI * 0.22;
      mouthSmileRotZ = 0;
      mouthOpen = 0.04;
      cheekOpacity = 0.25;
      browLift = 0.03;
      browTilt = 0.28;
      break;
    case "thinking":
    case "curious":
      headRotZ = 0.16 * inten;
      headRotX -= 0.08 * inten;
      lidDrop = -Math.PI * 0.32;
      lookX = 0.028;
      lookY = 0.01;
      browLift = 0.018;
      browTilt = -0.16;
      break;
    case "confused":
      headRotZ = -0.2 * inten;
      mouthSmileRotZ = 0.15;
      mouthOpen = 0.12;
      browTilt = 0.22;
      break;
    case "surprised":
      eyeScaleY = 1.28;
      lidDrop = -Math.PI * 0.52;
      mouthOpen = 0.75 * inten;
      mouthWidth = 0.82;
      mouthRound = 0.9;
      browLift = 0.045;
      break;
    case "sleeping":
      lidDrop = 0.08;
      headRotX = 0.26;
      headRotZ = 0.12;
      mouthOpen = 0.08 + Math.sin(t * 1.4) * 0.05;
      cheekOpacity = 0.35;
      break;
    case "listening":
      headRotZ = 0.12;
      headRotX -= 0.06;
      eyeScaleY = 1.15;
      break;
    case "shy":
      cheekOpacity = 1.0 * inten;
      headRotZ = -0.14;
      headRotX += 0.12;
      break;
    case "talking":
      if (!snap.speaking) {
        mouthOpen = 0.2 + Math.abs(Math.sin(t * 8.2)) * 0.64 * inten;
        mouthWidth = 0.94 + Math.cos(t * 6.4) * 0.22;
      }
      break;
    default:
      break;
  }

  const blinkCycle = t % 4.4;
  if (snap.emotion !== "sleeping" && blinkCycle > 4.22 && blinkCycle < 4.36) {
    lidDrop = 0.05;
  }

  rig.laptopGroup.visible = snap.gesture === "typeLaptop";
  const gT = snap.gestureElapsed;

  switch (snap.gesture) {
    case "waveHello":
    case "waveGoodbye":
      rUpperZ = (muse ? 2.10 : 2.35) + Math.sin(gT * 7.5) * 0.28;
      rUpperX = muse ? 0.26 : -0.15;
      rForearmZ = (muse ? 0.30 : 0.55) + Math.sin(gT * 7.5 + 0.6) * 0.32;
      rForearmX = muse ? 0.12 : -0.2;
      rHandX = Math.sin(gT * 7.5 + 1.1) * 0.22;
      headRotZ += 0.08;
      break;
    case "thumbsUp":
      rUpperZ = muse ? 2.15 : 1.95;
      rUpperX = muse ? -0.38 : -0.42;
      rForearmX = muse ? -1.05 : -1.15;
      rForearmZ = muse ? 0.35 : 0.42;
      rHandX = muse ? -0.35 : -0.15;
      headRotZ += 0.06;
      break;
    case "clap":
      lUpperZ = -0.35;
      rUpperZ = 0.35;
      lUpperX = -0.85 - Math.abs(Math.sin(gT * 10)) * 0.2;
      rUpperX = -0.85 - Math.abs(Math.sin(gT * 10)) * 0.2;
      lForearmZ = -0.42;
      rForearmZ = 0.42;
      lForearmX = -0.55;
      rForearmX = -0.55;
      break;
    case "point":
      rUpperZ = 0.55;
      rUpperX = -1.05;
      rForearmX = -0.25;
      headRotY = -0.18;
      break;
    case "thinkChin":
      rUpperZ = 0.52;
      rUpperX = -0.95;
      rForearmX = -1.05;
      rForearmZ = -0.45;
      headRotZ = 0.18;
      break;
    case "typeLaptop":
      lUpperZ = -0.18;
      rUpperZ = 0.18;
      lUpperX = -0.68 + Math.sin(gT * 14) * 0.08;
      rUpperX = -0.68 + Math.cos(gT * 14) * 0.08;
      lForearmX = -0.55 + Math.cos(gT * 14) * 0.12;
      rForearmX = -0.55 + Math.sin(gT * 14) * 0.12;
      headRotX = 0.22;
      break;
    case "stretch":
      lUpperZ = -2.05;
      rUpperZ = 2.05;
      lForearmZ = -0.3;
      rForearmZ = 0.3;
      bodyY += 0.06;
      headRotX = -0.18;
      break;
    case "dance":
      bodyRotZ = Math.sin(gT * 6) * 0.14;
      lUpperZ = -1.1 - Math.sin(gT * 6) * 0.55;
      rUpperZ = 1.1 + Math.sin(gT * 6) * 0.55;
      lForearmX = -0.55;
      rForearmX = -0.55;
      lFootY = footRestY + Math.max(0, Math.sin(gT * 6)) * 0.12;
      rFootY = footRestY + Math.max(0, -Math.sin(gT * 6)) * 0.12;
      break;
    case "celebrate":
      lUpperZ = -2.05 - Math.sin(gT * 9) * 0.18;
      rUpperZ = 2.05 + Math.sin(gT * 9) * 0.18;
      lForearmZ = -0.25;
      rForearmZ = 0.25;
      bodyY += Math.abs(Math.sin(gT * 7)) * 0.12;
      break;
    case "scratchHead":
      rUpperZ = 1.75;
      rUpperX = -0.35 + Math.sin(gT * 10) * 0.12;
      rForearmX = -1.05;
      rForearmZ = -0.45;
      headRotZ = -0.16;
      break;
    case "speakHands":
      lUpperZ = -0.42 - Math.sin(t * 4.5) * 0.14;
      rUpperZ = 0.42 + Math.cos(t * 4.2) * 0.16;
      lUpperX = -0.45 + Math.sin(t * 3.8) * 0.14;
      rUpperX = -0.45 + Math.cos(t * 4.1) * 0.14;
      lForearmX = -0.55;
      rForearmX = -0.55;
      lHandX = Math.sin(t * 4.5) * 0.15;
      rHandX = Math.cos(t * 4.2) * 0.15;
      if (muse) {
        lForearmX = -1.05;
        rForearmX = -1.05;
        lHandX -= 0.12;
        rHandX -= 0.12;
      }
      break;
    case "nodYes":
      headRotX += Math.sin(gT * 9) * 0.24;
      break;
    case "shakeNo":
      headRotY += Math.sin(gT * 10) * 0.34;
      break;
    default:
      break;
  }

  rig.bodyPivot.position.y = damp(rig.bodyPivot.position.y, bodyY);
  rig.bodyPivot.rotation.x = damp(rig.bodyPivot.rotation.x, bodyRotX);
  rig.bodyPivot.rotation.z = damp(rig.bodyPivot.rotation.z, bodyRotZ);

  rig.headGroup.rotation.x = damp(rig.headGroup.rotation.x, headRotX);
  rig.headGroup.rotation.y = damp(rig.headGroup.rotation.y, headRotY);
  rig.headGroup.rotation.z = damp(rig.headGroup.rotation.z, headRotZ);

  rig.leftLidTop.rotation.x = damp(rig.leftLidTop.rotation.x, lidDrop, 16);
  rig.rightLidTop.rotation.x = damp(rig.rightLidTop.rotation.x, lidDrop, 16);
  rig.leftPupil.scale.y = damp(rig.leftPupil.scale.y, eyeScaleY, 14);
  rig.rightPupil.scale.y = damp(rig.rightPupil.scale.y, eyeScaleY, 14);

  rig.leftPupil.position.x = damp(rig.leftPupil.position.x, lookX, 12);
  rig.leftPupil.position.y = damp(rig.leftPupil.position.y, lookY, 12);
  rig.rightPupil.position.x = damp(rig.rightPupil.position.x, lookX, 12);
  rig.rightPupil.position.y = damp(rig.rightPupil.position.y, lookY, 12);

  rig.leftBrow.position.y = damp(rig.leftBrow.position.y, browRestY + browLift, 12);
  rig.rightBrow.position.y = damp(rig.rightBrow.position.y, browRestY + browLift, 12);
  rig.leftBrow.rotation.z = damp(rig.leftBrow.rotation.z, (muse ? -0.18 : -0.22) + browTilt, 12);
  rig.rightBrow.rotation.z = damp(rig.rightBrow.rotation.z, (muse ? 0.18 : 0.22) - browTilt, 12);

  (rig.leftCheek.material as THREE.MeshStandardMaterial).opacity = damp(
    (rig.leftCheek.material as THREE.MeshStandardMaterial).opacity,
    cheekOpacity * 0.68
  );
  (rig.rightCheek.material as THREE.MeshStandardMaterial).opacity = damp(
    (rig.rightCheek.material as THREE.MeshStandardMaterial).opacity,
    cheekOpacity * 0.68
  );

  const isTalkingState = snap.speaking || snap.emotion === "talking";
  if (muse && snap.speaking) {
    mouthOpen = snap.mouthOpen;
    mouthWidth = snap.mouthWidth;
    mouthRound = snap.mouthRound;
  }
  const showOpenMouth =
    (isTalkingState && mouthOpen > 0.14) ||
    (!isTalkingState && mouthOpen > 0.22);
  rig.mouthUpper.visible = !showOpenMouth;
  rig.mouthUpper.rotation.x = damp(rig.mouthUpper.rotation.x, mouthSmileRotX);
  rig.mouthUpper.rotation.z = damp(rig.mouthUpper.rotation.z, mouthSmileRotZ);
  rig.mouthLower.visible = showOpenMouth && !muse;
  rig.mouthCavity.visible = showOpenMouth;
  const tongue = rig.headGroup.getObjectByName("museTongue");
  const openY = Math.max(0.12, mouthOpen * (0.72 + mouthRound * 0.38));
  if (tongue) {
    tongue.visible = showOpenMouth && openY > 0.26;
    tongue.position.y = -0.128 - openY * 0.031;
    tongue.scale.y = 0.14 + openY * 0.44;
  }
  const openX = mouthWidth * (1.08 - mouthRound * 0.42);
  const openZ = 0.34 + mouthRound * 0.28;
  rig.mouthCavity.scale.y = damp(rig.mouthCavity.scale.y, openY, 24);
  rig.mouthCavity.scale.x = damp(rig.mouthCavity.scale.x, openX, 20);
  rig.mouthCavity.scale.z = damp(rig.mouthCavity.scale.z, openZ, 20);
  rig.mouthLower.position.y = damp(rig.mouthLower.position.y, mouthLowerRestY - openY * 0.055, 22);
  rig.mouthLower.scale.x = damp(rig.mouthLower.scale.x, openX, 20);

  rig.leftArm.upperArmBone.rotation.z = damp(rig.leftArm.upperArmBone.rotation.z, lUpperZ);
  rig.leftArm.upperArmBone.rotation.x = damp(rig.leftArm.upperArmBone.rotation.x, lUpperX);
  rig.leftArm.forearmBone.rotation.x = damp(rig.leftArm.forearmBone.rotation.x, lForearmX);
  rig.leftArm.forearmBone.rotation.z = damp(rig.leftArm.forearmBone.rotation.z, lForearmZ);
  rig.leftArm.handBone.rotation.x = damp(rig.leftArm.handBone.rotation.x, lHandX);

  rig.rightArm.upperArmBone.rotation.z = damp(rig.rightArm.upperArmBone.rotation.z, rUpperZ);
  rig.rightArm.upperArmBone.rotation.x = damp(rig.rightArm.upperArmBone.rotation.x, rUpperX);
  rig.rightArm.forearmBone.rotation.x = damp(rig.rightArm.forearmBone.rotation.x, rForearmX);
  rig.rightArm.forearmBone.rotation.z = damp(rig.rightArm.forearmBone.rotation.z, rForearmZ);
  rig.rightArm.handBone.rotation.x = damp(rig.rightArm.handBone.rotation.x, rHandX);

  rig.leftFoot.position.y = damp(rig.leftFoot.position.y, lFootY);
  rig.rightFoot.position.y = damp(rig.rightFoot.position.y, rFootY);
}
