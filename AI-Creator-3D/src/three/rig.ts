// Procedural mannequin: a jointed rig posed with a walk cycle,
// drawn with one InstancedMesh per body part (a crowd costs ~12 draw calls).
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import type {CharState} from '../timeline';

const capsule = (r: number, len: number, cy: number) => {
  const g = new THREE.CapsuleGeometry(r, len, 6, 14);
  g.translate(0, cy, 0);
  return g;
};
const ellipsoid = (r: number, sx: number, sy: number, sz: number, cy = 0, cz = 0) => {
  const g = new THREE.SphereGeometry(r, 22, 16);
  g.scale(sx, sy, sz);
  g.translate(0, cy, cz);
  return g;
};

type PartDef = {name: string; geo: THREE.BufferGeometry; pairs: boolean};

function partDefs(): PartDef[] {
  const chest = capsule(0.16, 0.17, 0);
  chest.scale(1.3, 1, 0.8);
  chest.translate(0, 0.33, 0);
  const abdomen = capsule(0.13, 0.08, 0);
  abdomen.scale(1.12, 1, 0.82);
  abdomen.translate(0, 0.13, 0);
  const hood = new THREE.TorusGeometry(0.105, 0.05, 10, 20, Math.PI * 1.3);
  hood.rotateX(Math.PI / 2);
  hood.rotateZ(Math.PI * 0.85);
  hood.scale(1.15, 1, 1);
  hood.translate(0, 0.52, -0.02);
  const foot = new THREE.CapsuleGeometry(0.047, 0.15, 4, 10);
  foot.rotateX(Math.PI / 2);
  foot.scale(1.15, 0.8, 1);
  foot.translate(0, -0.045, 0.055);
  const pack = new RoundedBoxGeometry(0.31, 0.4, 0.15, 3, 0.055);
  pack.translate(0, 0.3, -0.21);
  return [
    {name: 'pelvis', geo: ellipsoid(0.15, 1.18, 0.78, 0.82), pairs: false},
    {name: 'abdomen', geo: abdomen, pairs: false},
    {name: 'chest', geo: chest, pairs: false},
    {name: 'hood', geo: hood, pairs: false},
    {name: 'neck', geo: new THREE.CylinderGeometry(0.043, 0.05, 0.14, 12).translate(0, 0.05, 0), pairs: false},
    {name: 'head', geo: ellipsoid(0.104, 0.93, 1.16, 1.02, 0.15, 0.01), pairs: false},
    {name: 'pack', geo: pack, pairs: false},
    {name: 'upperArm', geo: capsule(0.054, 0.19, -0.13), pairs: true},
    {name: 'foreArm', geo: capsule(0.045, 0.17, -0.12), pairs: true},
    {name: 'hand', geo: ellipsoid(0.047, 0.8, 1.25, 0.62, -0.035), pairs: true},
    {name: 'thigh', geo: capsule(0.08, 0.29, -0.215), pairs: true},
    {name: 'shin', geo: capsule(0.06, 0.3, -0.21), pairs: true},
    {name: 'foot', geo: foot, pairs: true},
  ];
}

class Rig {
  root = new THREE.Object3D();
  hips = new THREE.Object3D();
  spine = new THREE.Object3D();
  neck = new THREE.Object3D();
  shoulder = [new THREE.Object3D(), new THREE.Object3D()];
  elbow = [new THREE.Object3D(), new THREE.Object3D()];
  wrist = [new THREE.Object3D(), new THREE.Object3D()];
  hip = [new THREE.Object3D(), new THREE.Object3D()];
  knee = [new THREE.Object3D(), new THREE.Object3D()];
  ankle = [new THREE.Object3D(), new THREE.Object3D()];
  anchors: Record<string, THREE.Object3D[]>;

  constructor() {
    const {root, hips, spine, neck} = this;
    root.add(hips);
    hips.add(spine);
    spine.position.y = 0.05;
    spine.add(neck);
    neck.position.y = 0.55;
    for (let s = 0; s < 2; s++) {
      const sx = s === 0 ? 1 : -1;
      spine.add(this.shoulder[s]);
      this.shoulder[s].position.set(0.215 * sx, 0.47, 0);
      this.shoulder[s].add(this.elbow[s]);
      this.elbow[s].position.y = -0.275;
      this.elbow[s].add(this.wrist[s]);
      this.wrist[s].position.y = -0.25;
      hips.add(this.hip[s]);
      this.hip[s].position.set(0.095 * sx, -0.04, 0);
      this.hip[s].add(this.knee[s]);
      this.knee[s].position.y = -0.44;
      this.knee[s].add(this.ankle[s]);
      this.ankle[s].position.y = -0.43;
    }
    this.anchors = {
      pelvis: [hips],
      abdomen: [spine],
      chest: [spine],
      hood: [spine],
      neck: [neck],
      head: [neck],
      pack: [spine],
      upperArm: this.shoulder,
      foreArm: this.elbow,
      hand: this.wrist,
      thigh: this.hip,
      shin: this.knee,
      foot: this.ankle,
    };
  }

  pose(c: CharState, scale: number) {
    const a = c.amp;
    const ph = c.phase;
    this.root.position.copy(c.pos);
    this.root.rotation.set(0, c.yaw, 0);
    this.root.scale.setScalar(0.94 * scale);
    this.hips.position.y = 1.0 - 0.025 * a + 0.028 * a * Math.cos(2 * ph);
    this.hips.rotation.set(0, 0.1 * a * Math.sin(ph), 0.035 * a * Math.cos(ph));
    this.spine.rotation.set(0.06 * a, -0.17 * a * Math.sin(ph), -0.035 * a * Math.cos(ph));
    this.neck.rotation.set(-0.05 * a + c.headPitch, c.headYaw + 0.07 * a * Math.sin(ph), 0);
    for (let s = 0; s < 2; s++) {
      const p = ph + s * Math.PI;
      const sx = s === 0 ? 1 : -1;
      const thigh = -0.44 * a * Math.sin(p) - 0.04 * a;
      const knee = a * (0.07 + 0.95 * Math.pow(Math.max(0, Math.cos(p + 0.55)), 2));
      this.hip[s].rotation.set(thigh, 0, 0);
      this.knee[s].rotation.set(knee, 0, 0);
      this.ankle[s].rotation.set(-(thigh + knee) * 0.75 + 0.18 * a * Math.max(0, -Math.sin(p)), 0, 0);
      this.shoulder[s].rotation.set(0.38 * a * Math.sin(p) + 0.03, 0, 0.075 * sx + 0.02 * sx * a);
      this.elbow[s].rotation.set(-(0.16 + 0.42 * a * Math.max(0, -Math.sin(p)) + 0.1 * a), 0, 0);
      this.wrist[s].rotation.set(-0.1, 0, 0);
    }
    this.root.updateMatrixWorld(true);
  }
}

export class FigureSet {
  group = new THREE.Group();
  meshes: {def: PartDef; mesh: THREE.InstancedMesh}[] = [];
  rig = new Rig();
  private hidden = new THREE.Matrix4().makeScale(0, 0, 0);

  constructor(public count: number, material: THREE.Material, opts: {backpack?: boolean} = {}) {
    for (const def of partDefs()) {
      if (def.name === 'pack' && !opts.backpack) continue;
      const mesh = new THREE.InstancedMesh(def.geo, material, count * (def.pairs ? 2 : 1));
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.frustumCulled = false;
      this.group.add(mesh);
      this.meshes.push({def, mesh});
    }
  }

  setPose(i: number, c: CharState | null, scale = 1, pack = true) {
    if (!c) {
      for (const {def, mesh} of this.meshes) {
        mesh.setMatrixAt(def.pairs ? i * 2 : i, this.hidden);
        if (def.pairs) mesh.setMatrixAt(i * 2 + 1, this.hidden);
      }
      return;
    }
    this.rig.pose(c, scale);
    for (const {def, mesh} of this.meshes) {
      const anchors = this.rig.anchors[def.name];
      if (def.pairs) {
        mesh.setMatrixAt(i * 2, anchors[0].matrixWorld);
        mesh.setMatrixAt(i * 2 + 1, anchors[1].matrixWorld);
      } else if (def.name === 'pack' && !pack) {
        mesh.setMatrixAt(i, this.hidden);
      } else {
        mesh.setMatrixAt(i, anchors[0].matrixWorld);
      }
    }
  }

  commit() {
    for (const {mesh} of this.meshes) mesh.instanceMatrix.needsUpdate = true;
  }
}
