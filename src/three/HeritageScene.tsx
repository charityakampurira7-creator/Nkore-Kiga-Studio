import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { Volume2, RotateCcw, ChevronUp, ChevronDown, Compass } from 'lucide-react';
import { speakRunyankore } from '../engine/tts';
import type { AppSettings } from '../types';

type SceneId = 'bagyendanwa' | 'ekyanzi' | 'vowels' | 'kigezi';

interface SceneMeta {
  id: SceneId;
  title: string;
  rkName: string;
  subtitle: string;
  description: string;
  pronunciation: string;
  cameraPos: [number, number, number];
  target: [number, number, number];
}

const SCENES: SceneMeta[] = [
  {
    id: 'bagyendanwa',
    title: 'Bagyendanwa Royal Drum',
    rkName: 'Engoma ya Bagyendanwa',
    subtitle: 'Symbol of the Ankole Kingdom',
    description:
      'Procedural composite model of the ceremonial Ankole royal drum crafted from carved wood, cowhide membrane, woven tension thongs, and resting pedestal.',
    pronunciation: 'Bagyendanwa',
    cameraPos: [0, 2.2, 5.2],
    target: [0, 0.9, 0],
  },
  {
    id: 'ekyanzi',
    title: 'Ekyanzi & Kraal',
    rkName: 'Ekyanzi n’Orugo',
    subtitle: 'Traditional Milk Pot & Enclosure',
    description:
      'Turned wooden milk pot (ekyanzi) on its woven stand (ekiteeko) beside gourd calabashes inside a curved acacia-pole cattle kraal enclosure.',
    pronunciation: 'Ekyanzi',
    cameraPos: [2.8, 2.1, 4.6],
    target: [0, 0.7, 0],
  },
  {
    id: 'vowels',
    title: '3D Vowel Formant Sculpture',
    rkName: 'Engambisa z’Orunyankore',
    subtitle: 'Interactive Acoustic Map — Click a Vowel',
    description:
      'Short and long Runyankore–Rukiga vowels plotted by tongue height (F1) and front/back position (F2). Click any glowing node to hear its synthesized pronunciation.',
    pronunciation: 'A, E, I, O, U',
    cameraPos: [0, 2.3, 6.2],
    target: [0, 0.9, 0],
  },
  {
    id: 'kigezi',
    title: 'Kigezi Terraced Hills & Enju',
    rkName: 'Enshozi za Kigezi n’Enju',
    subtitle: 'Highland Terraces & Thatch Homestead',
    description:
      'Stepped contour terraces of highland Kigezi rising beneath a mist-kissed sky, crowned with a conical grass-thatched homestead hut (enju).',
    pronunciation: 'Enshozi za Kigezi',
    cameraPos: [4.6, 3.2, 5.6],
    target: [0, 0.85, 0],
  },
];

interface VowelNodeMeta {
  vowel: string;
  ipa: string;
  exampleRk: string;
  exampleEn: string;
  f1: number;
  f2: number;
  isLong: boolean;
  color: number;
}

const VOWEL_NODES: VowelNodeMeta[] = [
  { vowel: 'i', ipa: '/i/', exampleRk: 'kurira', exampleEn: 'to cry', f1: 300, f2: 2300, isLong: false, color: 0x0ea5e9 },
  { vowel: 'ii', ipa: '/iː/', exampleRk: 'kuhiiga', exampleEn: 'to hunt', f1: 280, f2: 2400, isLong: true, color: 0x0284c7 },
  { vowel: 'e', ipa: '/e/', exampleRk: 'kuheza', exampleEn: 'to finish', f1: 480, f2: 1950, isLong: false, color: 0x14b8a6 },
  { vowel: 'ee', ipa: '/eː/', exampleRk: 'kuteeka', exampleEn: 'to cook', f1: 460, f2: 2050, isLong: true, color: 0x0f766e },
  { vowel: 'a', ipa: '/a/', exampleRk: 'kubara', exampleEn: 'to count', f1: 760, f2: 1280, isLong: false, color: 0xd97706 },
  { vowel: 'aa', ipa: '/aː/', exampleRk: 'kubaaga', exampleEn: 'to slaughter', f1: 790, f2: 1220, isLong: true, color: 0xb45309 },
  { vowel: 'o', ipa: '/o/', exampleRk: 'kukora', exampleEn: 'to work', f1: 500, f2: 880, isLong: false, color: 0x9333ea },
  { vowel: 'oo', ipa: '/oː/', exampleRk: 'kuroota', exampleEn: 'to dream', f1: 470, f2: 820, isLong: true, color: 0x7e22ce },
  { vowel: 'u', ipa: '/u/', exampleRk: 'kubura', exampleEn: 'to get lost', f1: 320, f2: 720, isLong: false, color: 0xe11d48 },
  { vowel: 'uu', ipa: '/uː/', exampleRk: 'kubuuza', exampleEn: 'to ask', f1: 295, f2: 670, isLong: true, color: 0xbe123c },
];

function createRadialWoodTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#5c341d';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 48; i++) {
    const y = (i / 48) * 256;
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(138, 86, 48, 0.45)' : 'rgba(52, 26, 12, 0.5)';
    ctx.lineWidth = 2 + (i % 3);
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(85, y + (i % 5) - 2, 170, y - (i % 4) + 2, 256, y);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createHideTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createRadialGradient(128, 128, 16, 128, 128, 128);
  grad.addColorStop(0, '#f3dfb8');
  grad.addColorStop(0.65, '#dfc092');
  grad.addColorStop(1, '#b88f5d');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  // Subtle leather flecks
  ctx.fillStyle = 'rgba(120, 74, 34, 0.22)';
  for (let i = 0; i < 90; i++) {
    const x = (i * 53) % 256;
    const y = (i * 97) % 256;
    ctx.beginPath();
    ctx.arc(x, y, (i % 4) + 1.2, 0, Math.PI * 2);
    ctx.fill();
  }
  // Royal concentric ring
  ctx.strokeStyle = 'rgba(105, 58, 22, 0.45)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(128, 128, 92, 0, Math.PI * 2);
  ctx.stroke();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createLabelSprite(text: string, colorHex: string): THREE.Sprite {
  const c = document.createElement('canvas');
  c.width = 160;
  c.height = 80;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, 160, 80);
  ctx.fillStyle = 'rgba(15, 23, 42, 0.82)';
  ctx.beginPath();
  ctx.roundRect(14, 14, 132, 52, 14);
  ctx.fill();
  ctx.strokeStyle = colorHex;
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 34px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 80, 41);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(0.75, 0.375, 1);
  return sprite;
}

function buildBagyendanwaScene(woodTex: THREE.CanvasTexture, hideTex: THREE.CanvasTexture): THREE.Group {
  const root = new THREE.Group();

  // Floor stage disc
  const stageMat = new THREE.MeshStandardMaterial({ color: 0x3b2a1e, roughness: 0.9, metalness: 0.04 });
  const stage = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.5, 0.16, 48), stageMat);
  stage.position.y = -0.08;
  stage.receiveShadow = true;
  root.add(stage);

  // Decorative woven mat ring under drum
  const matRing = new THREE.Mesh(
    new THREE.CylinderGeometry(1.75, 1.82, 0.04, 40),
    new THREE.MeshStandardMaterial({ color: 0xb08448, roughness: 0.92 })
  );
  matRing.position.y = 0.02;
  matRing.receiveShadow = true;
  root.add(matRing);

  // Low carved stand pedestal
  const standMat = new THREE.MeshStandardMaterial({ map: woodTex, color: 0x4b2a16, roughness: 0.72 });
  const standRing = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.09, 14, 36), standMat);
  standRing.rotation.x = Math.PI / 2;
  standRing.position.y = 0.14;
  standRing.castShadow = true;
  root.add(standRing);

  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 0.24, 12), standMat);
    leg.position.set(Math.cos(a) * 0.95, 0.08, Math.sin(a) * 0.95);
    leg.castShadow = true;
    root.add(leg);
  }

  // Drum body (LatheGeometry hourglass/barrel shape)
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.55, 0.0),
    new THREE.Vector2(0.72, 0.25),
    new THREE.Vector2(0.92, 0.65),
    new THREE.Vector2(1.12, 1.05),
    new THREE.Vector2(1.24, 1.38),
    new THREE.Vector2(1.18, 1.56),
    new THREE.Vector2(0.0, 1.56),
  ];
  const bodyGeo = new THREE.LatheGeometry(pts, 48);
  const bodyMat = new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.58, metalness: 0.06 });
  const drumGroup = new THREE.Group();
  drumGroup.position.y = 0.2;
  const drumBody = new THREE.Mesh(bodyGeo, bodyMat);
  drumBody.castShadow = true;
  drumBody.receiveShadow = true;
  drumGroup.add(drumBody);

  // Top cowhide membrane
  const hideMat = new THREE.MeshStandardMaterial({ map: hideTex, roughness: 0.78 });
  const topMembrane = new THREE.Mesh(new THREE.CylinderGeometry(1.185, 1.19, 0.05, 48), hideMat);
  topMembrane.position.y = 1.565;
  topMembrane.castShadow = true;
  topMembrane.receiveShadow = true;
  drumGroup.add(topMembrane);

  // Brass rim band
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xc9963b, metalness: 0.65, roughness: 0.3 });
  const rim = new THREE.Mesh(new THREE.TorusGeometry(1.2, 0.032, 12, 48), brassMat);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 1.55;
  drumGroup.add(rim);

  const lowRim = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.025, 12, 40), brassMat);
  lowRim.rotation.x = Math.PI / 2;
  lowRim.position.y = 0.2;
  drumGroup.add(lowRim);

  // Woven crisscrossing tension thongs (authentic Ankole drum lacing)
  const thongMat = new THREE.MeshStandardMaterial({ color: 0xd9be8c, roughness: 0.85 });
  const lacingCount = 24;
  for (let i = 0; i < lacingCount; i++) {
    const a1 = (i / lacingCount) * Math.PI * 2;
    const a2 = ((i + 0.5) / lacingCount) * Math.PI * 2;
    const pTop = new THREE.Vector3(Math.cos(a1) * 1.2, 1.53, Math.sin(a1) * 1.2);
    const pMid = new THREE.Vector3(Math.cos(a2) * 1.07, 0.88, Math.sin(a2) * 1.07);
    const pBot = new THREE.Vector3(Math.cos(a1) * 0.66, 0.16, Math.sin(a1) * 0.66);
    const curve = new THREE.CatmullRomCurve3([pTop, pMid, pBot]);
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 12, 0.017, 6, false), thongMat);
    tube.castShadow = true;
    drumGroup.add(tube);
  }

  // Two royal ceremonial drumsticks resting beside it
  const stickMat = new THREE.MeshStandardMaterial({ color: 0x3b2214, roughness: 0.5 });
  for (let s = 0; s < 2; s++) {
    const stick = new THREE.Group();
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.036, 1.25, 10), stickMat);
    shaft.rotation.z = Math.PI / 2;
    const tip = new THREE.Mesh(
      new THREE.SphereGeometry(0.075, 14, 14),
      new THREE.MeshStandardMaterial({ color: 0xf1dfb8, roughness: 0.85 })
    );
    tip.position.x = 0.62;
    stick.add(shaft, tip);
    stick.position.set(1.45 + s * 0.15, 0.08 + s * 0.06, 0.55 - s * 0.45);
    stick.rotation.y = s === 0 ? -0.42 : -0.15;
    stick.rotation.z = s === 0 ? 0.0 : 0.05;
    stick.castShadow = true;
    root.add(stick);
  }

  root.add(drumGroup);
  return root;
}

function buildEkyanziScene(woodTex: THREE.CanvasTexture): THREE.Group {
  const root = new THREE.Group();

  // Earth ground pad
  const ground = new THREE.Mesh(
    new THREE.CylinderGeometry(3.6, 3.8, 0.16, 48),
    new THREE.MeshStandardMaterial({ color: 0x6b4b32, roughness: 0.95 })
  );
  ground.position.y = -0.08;
  ground.receiveShadow = true;
  root.add(ground);

  // Woven milk-pot stand (ekiteeko)
  const reedMat = new THREE.MeshStandardMaterial({ color: 0xc8a15e, roughness: 0.88 });
  const ekiteekoBase = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.72, 0.12, 24), reedMat);
  ekiteekoBase.position.y = 0.06;
  ekiteekoBase.castShadow = true;
  root.add(ekiteekoBase);

  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    const ribCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(Math.cos(a) * 0.55, 0.12, Math.sin(a) * 0.55),
      new THREE.Vector3(Math.cos(a) * 0.72, 0.65, Math.sin(a) * 0.72),
      new THREE.Vector3(Math.cos(a) * 0.52, 1.15, Math.sin(a) * 0.52),
    ]);
    const rib = new THREE.Mesh(new THREE.TubeGeometry(ribCurve, 14, 0.032, 8, false), reedMat);
    rib.castShadow = true;
    root.add(rib);
  }

  // Main wooden Ekyanzi milk pot
  const potPts: THREE.Vector2[] = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.32, 0),
    new THREE.Vector2(0.45, 0.25),
    new THREE.Vector2(0.5, 0.62),
    new THREE.Vector2(0.44, 0.95),
    new THREE.Vector2(0.34, 1.15),
    new THREE.Vector2(0.4, 1.28),
    new THREE.Vector2(0.36, 1.32),
    new THREE.Vector2(0.0, 1.22),
  ];
  const ekyanzi = new THREE.Mesh(
    new THREE.LatheGeometry(potPts, 36),
    new THREE.MeshStandardMaterial({ map: woodTex, color: 0x7b4722, roughness: 0.42, metalness: 0.08 })
  );
  ekyanzi.position.y = 0.12;
  ekyanzi.castShadow = true;
  root.add(ekyanzi);

  // Conical woven lid (omutana / cover)
  const lidPts: THREE.Vector2[] = [
    new THREE.Vector2(0.0, 0.42),
    new THREE.Vector2(0.14, 0.34),
    new THREE.Vector2(0.34, 0.12),
    new THREE.Vector2(0.44, 0.0),
    new THREE.Vector2(0.0, 0.0),
  ];
  const lid = new THREE.Mesh(
    new THREE.LatheGeometry(lidPts, 28),
    new THREE.MeshStandardMaterial({ color: 0xd9b775, roughness: 0.85 })
  );
  lid.position.y = 1.34;
  lid.castShadow = true;
  root.add(lid);

  // Secondary calabash gourd (ekishaabo) beside the ekyanzi
  const gourdPts: THREE.Vector2[] = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.2, 0),
    new THREE.Vector2(0.48, 0.28),
    new THREE.Vector2(0.52, 0.52),
    new THREE.Vector2(0.34, 0.78),
    new THREE.Vector2(0.12, 0.96),
    new THREE.Vector2(0.16, 1.12),
    new THREE.Vector2(0.0, 1.14),
  ];
  const gourd = new THREE.Mesh(
    new THREE.LatheGeometry(gourdPts, 28),
    new THREE.MeshStandardMaterial({ color: 0xb97732, roughness: 0.52 })
  );
  gourd.position.set(-1.15, 0, 0.42);
  gourd.castShadow = true;
  root.add(gourd);

  // Smaller wooden milk cup
  const cup = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.17, 0.45, 24),
    new THREE.MeshStandardMaterial({ map: woodTex, color: 0x62361b, roughness: 0.46 })
  );
  cup.position.set(1.05, 0.225, 0.48);
  cup.castShadow = true;
  root.add(cup);

  // Curved cattle kraal fence arc behind (orugo)
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x563923, roughness: 0.92 });
  const arcCount = 15;
  for (let i = 0; i < arcCount; i++) {
    const angle = Math.PI * 0.95 + (i / (arcCount - 1)) * Math.PI * 1.1;
    const h = 1.1 + (i % 3) * 0.16;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.075, h, 8), poleMat);
    pole.position.set(Math.cos(angle) * 2.55, h / 2, Math.sin(angle) * 2.55);
    pole.rotation.z = (i % 2 === 0 ? 1 : -1) * 0.04;
    pole.castShadow = true;
    root.add(pole);
  }
  for (let railY of [0.42, 0.82]) {
    const rail = new THREE.Mesh(new THREE.TorusGeometry(2.55, 0.04, 8, 36, Math.PI * 1.1), poleMat);
    rail.rotation.x = Math.PI / 2;
    rail.rotation.z = Math.PI * 0.95;
    rail.position.y = railY;
    rail.castShadow = true;
    root.add(rail);
  }

  return root;
}

function buildVowelsScene(): { group: THREE.Group; clickables: THREE.Mesh[] } {
  const root = new THREE.Group();
  const clickables: THREE.Mesh[] = [];

  // Acoustic floor grid platform
  const base = new THREE.Mesh(
    new THREE.BoxGeometry(5.6, 0.14, 3.6),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.65, metalness: 0.18 })
  );
  base.position.y = -0.07;
  base.receiveShadow = true;
  root.add(base);

  const grid = new THREE.GridHelper(5.4, 12, 0x38bdf8, 0x334155);
  grid.position.y = 0.01;
  root.add(grid);

  // Build trapezoidal vowel space wireframe
  const mapCoord = (f1: number, f2: number, isLong: boolean): THREE.Vector3 => {
    const x = ((1600 - f2) / 1000) * 2.2; // front vowels on left, back on right
    const y = ((880 - f1) / 620) * 1.85 + 0.35; // high vowels higher up
    const z = isLong ? 0.85 : -0.7;
    return new THREE.Vector3(x, y, z);
  };

  for (const zLayer of [-0.7, 0.85]) {
    const layerOrder = VOWEL_NODES.filter((v) => (zLayer > 0 ? v.isLong : !v.isLong)).sort((a, b) => {
      const idx = ['i', 'e', 'a', 'o', 'u'];
      return idx.indexOf(a.vowel[0]) - idx.indexOf(b.vowel[0]);
    });
    const pts = layerOrder.map((v) => mapCoord(v.f1, v.f2, v.isLong));
    const lineGeo = new THREE.BufferGeometry().setFromPoints(pts);
    const lineMat = new THREE.LineBasicMaterial({ color: zLayer > 0 ? 0xf59e0b : 0x38bdf8 });
    root.add(new THREE.Line(lineGeo, lineMat));
  }

  for (const node of VOWEL_NODES) {
    const pos = mapCoord(node.f1, node.f2, node.isLong);
    const radius = node.isLong ? 0.27 : 0.2;
    const mat = new THREE.MeshStandardMaterial({
      color: node.color,
      emissive: node.color,
      emissiveIntensity: 0.28,
      roughness: 0.25,
      metalness: 0.2,
    });
    const sphere = new THREE.Mesh(new THREE.SphereGeometry(radius, 24, 24), mat);
    sphere.position.copy(pos);
    sphere.castShadow = true;
    sphere.userData = { vowelNode: node };
    root.add(sphere);
    clickables.push(sphere);

    // Pedestal pillar to show exact height projection
    const pillar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.02, 0.02, Math.max(0.05, pos.y), 8),
      new THREE.MeshStandardMaterial({ color: node.color, transparent: true, opacity: 0.45 })
    );
    pillar.position.set(pos.x, pos.y / 2, pos.z);
    root.add(pillar);

    // Label sprite floating above sphere
    const label = createLabelSprite(node.vowel, `#${node.color.toString(16).padStart(6, '0')}`);
    label.position.set(pos.x, pos.y + radius + 0.26, pos.z);
    root.add(label);
  }

  return { group: root, clickables };
}

function buildKigeziScene(): THREE.Group {
  const root = new THREE.Group();

  // Stacked green highland terraces (Kigezi hills)
  const terraceColors = [0x2e5e32, 0x3d7338, 0x4f893f, 0x629e46, 0x77b152];
  for (let i = 0; i < 5; i++) {
    const radiusTop = 3.8 - i * 0.58;
    const radiusBot = 4.1 - i * 0.58;
    const terrace = new THREE.Mesh(
      new THREE.CylinderGeometry(radiusTop, radiusBot, 0.34, 40),
      new THREE.MeshStandardMaterial({ color: terraceColors[i], roughness: 0.92 })
    );
    terrace.position.y = i * 0.32 - 0.17;
    terrace.receiveShadow = true;
    terrace.castShadow = true;
    root.add(terrace);
  }

  const summitY = 4 * 0.32;

  // Traditional Ankole–Kigezi circular mud-and-wattle hut (enju)
  const wall = new THREE.Mesh(
    new THREE.CylinderGeometry(0.92, 0.96, 0.95, 28),
    new THREE.MeshStandardMaterial({ color: 0xb9895b, roughness: 0.9 })
  );
  wall.position.y = summitY + 0.475;
  wall.castShadow = true;
  wall.receiveShadow = true;
  root.add(wall);

  // Dark doorway arch
  const door = new THREE.Mesh(
    new THREE.BoxGeometry(0.38, 0.62, 0.12),
    new THREE.MeshStandardMaterial({ color: 0x2b1b12, roughness: 0.95 })
  );
  door.position.set(0, summitY + 0.31, 0.93);
  root.add(door);

  // Conical thatched grass roof
  const thatchMat = new THREE.MeshStandardMaterial({ color: 0xc29e57, roughness: 0.95 });
  const roof = new THREE.Mesh(new THREE.ConeGeometry(1.42, 1.38, 32), thatchMat);
  roof.position.y = summitY + 1.56;
  roof.castShadow = true;
  root.add(roof);

  // Roof apex bundle (akanono)
  const apex = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.11, 0.32, 12), new THREE.MeshStandardMaterial({ color: 0x8f6b32, roughness: 0.9 }));
  apex.position.y = summitY + 2.3;
  root.add(apex);

  // Stylized banana plants (ebitookye) on mid terraces
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x6f8c3a, roughness: 0.8 });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x2f7d32, roughness: 0.72, side: THREE.DoubleSide });
  const plantPositions: [number, number, number][] = [
    [-1.9, 0.96, 0.6],
    [1.85, 0.96, -0.5],
    [-1.4, 0.64, -1.7],
    [1.6, 0.64, 1.5],
    [-2.4, 0.32, -0.9],
  ];
  for (const [px, py, pz] of plantPositions) {
    const plant = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.085, 0.75, 8), trunkMat);
    trunk.position.y = 0.375;
    trunk.castShadow = true;
    plant.add(trunk);
    for (let l = 0; l < 5; l++) {
      const a = (l / 5) * Math.PI * 2;
      const leaf = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 0.72), leafMat);
      leaf.position.set(Math.cos(a) * 0.28, 0.78, Math.sin(a) * 0.28);
      leaf.rotation.order = 'YXZ';
      leaf.rotation.y = -a + Math.PI / 2;
      leaf.rotation.x = 0.95;
      plant.add(leaf);
    }
    plant.position.set(px, py, pz);
    root.add(plant);
  }

  return root;
}

interface HeritageSceneProps {
  settings: AppSettings;
}

export default function HeritageScene({ settings }: HeritageSceneProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [activeScene, setActiveScene] = useState<SceneId>('bagyendanwa');
  const [dockOpen, setDockOpen] = useState(true);
  const [contextLost, setContextLost] = useState(false);
  const [selectedVowel, setSelectedVowel] = useState<VowelNodeMeta | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const settingsRef = useRef(settings);
  settingsRef.current = settings;

  const currentMeta = SCENES.find((s) => s.id === activeScene) || SCENES[0];

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    } catch {
      setContextLost(true);
      return;
    }

    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 360);
    const gl = renderer.getContext();
    const dbgInfo = gl.getExtension('WEBGL_debug_renderer_info');
    const rendererStr = dbgInfo ? String(gl.getParameter(dbgInfo.UNMASKED_RENDERER_WEBGL)) : '';
    const isSoftwareGl = /swiftshader|llvmpipe|software|mesa/i.test(rendererStr);

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isSoftwareGl ? 1 : 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const handleLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const handleRestored = () => setContextLost(false);
    renderer.domElement.addEventListener('webglcontextlost', handleLost);
    renderer.domElement.addEventListener('webglcontextrestored', handleRestored);

    const scene = new THREE.Scene();
    const bgColor = activeScene === 'vowels' ? 0x0f172a : settingsRef.current.darkMode ? 0x16120e : 0xe9dfd0;
    scene.background = new THREE.Color(bgColor);
    scene.fog = new THREE.FogExp2(bgColor, activeScene === 'kigezi' ? 0.045 : 0.032);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;

    const camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 100);
    const meta = SCENES.find((s) => s.id === activeScene) || SCENES[0];
    camera.position.set(...meta.cameraPos);
    cameraRef.current = camera;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.target.set(...meta.target);
    controls.minDistance = 2.4;
    controls.maxDistance = 12;
    controls.maxPolarAngle = Math.PI * 0.49;
    controlsRef.current = controls;

    // Warm 3-point heritage lighting
    const hemi = new THREE.HemisphereLight(0xfff4df, 0x3f2e1f, 0.85);
    scene.add(hemi);

    const key = new THREE.DirectionalLight(0xffe7c2, 1.9);
    key.position.set(5, 8, 5);
    if (!isSoftwareGl) {
      key.castShadow = true;
      key.shadow.mapSize.set(1024, 1024);
      key.shadow.camera.near = 1;
      key.shadow.camera.far = 24;
      const d = 5.5;
      key.shadow.camera.left = -d;
      key.shadow.camera.right = d;
      key.shadow.camera.top = d;
      key.shadow.camera.bottom = -d;
    }
    scene.add(key);

    const rim = new THREE.DirectionalLight(0x7dd3fc, 0.65);
    rim.position.set(-5, 4, -5);
    scene.add(rim);

    const woodTex = createRadialWoodTexture();
    const hideTex = createHideTexture();

    let modelGroup: THREE.Group;
    let clickables: THREE.Mesh[] = [];
    if (activeScene === 'bagyendanwa') {
      modelGroup = buildBagyendanwaScene(woodTex, hideTex);
    } else if (activeScene === 'ekyanzi') {
      modelGroup = buildEkyanziScene(woodTex);
    } else if (activeScene === 'vowels') {
      const built = buildVowelsScene();
      modelGroup = built.group;
      clickables = built.clickables;
    } else {
      modelGroup = buildKigeziScene();
    }
    scene.add(modelGroup);

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const onPointerDown = (ev: PointerEvent) => {
      if (clickables.length === 0) return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(clickables, false);
      if (hits.length > 0) {
        const node = hits[0].object.userData.vowelNode as VowelNodeMeta | undefined;
        if (node) {
          setSelectedVowel(node);
          void speakRunyankore(node.exampleRk, settingsRef.current);
        }
      }
    };
    renderer.domElement.addEventListener('pointerdown', onPointerDown);

    const onResize = () => {
      if (!container) return;
      const w = Math.max(container.clientWidth, 320);
      const h = Math.max(container.clientHeight, 360);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    let disposed = false;
    let rafId = 0;
    let timerId: number | undefined;
    const clock = new THREE.Clock();

    const tick = () => {
      if (disposed) return;
      const t = clock.getElapsedTime();
      if (activeScene !== 'vowels') {
        modelGroup.rotation.y = Math.sin(t * 0.25) * 0.14;
      }
      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        timerId = window.setTimeout(() => {
          if (!disposed) rafId = window.requestAnimationFrame(tick);
        }, 120);
      } else {
        rafId = window.requestAnimationFrame(tick);
      }
    };
    rafId = window.requestAnimationFrame(tick);

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      if (timerId !== undefined) window.clearTimeout(timerId);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('webglcontextlost', handleLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleRestored);
      controls.dispose();
      envTex.dispose();
      pmrem.dispose();
      woodTex.dispose();
      hideTex.dispose();
      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const m = obj as THREE.Mesh;
          m.geometry?.dispose();
          if (Array.isArray(m.material)) {
            m.material.forEach((mat) => mat.dispose());
          } else {
            m.material?.dispose();
          }
        }
      });
      renderer.dispose();
    };
  }, [activeScene, settings.darkMode]);

  const resetCamera = () => {
    if (cameraRef.current && controlsRef.current) {
      cameraRef.current.position.set(...currentMeta.cameraPos);
      controlsRef.current.target.set(...currentMeta.target);
      controlsRef.current.update();
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight" style={{ color: 'var(--ink-primary)' }}>
            3D Heritage &amp; Acoustics Studio
          </h2>
          <p className="text-sm" style={{ color: 'var(--ink-secondary)' }}>
            100% offline procedural WebGL scenes celebrating Ankole–Kigezi culture and Runyankore–Rukiga vowels.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {SCENES.map((s) => (
            <button
              key={s.id}
              onClick={() => {
                setSelectedVowel(null);
                setActiveScene(s.id);
              }}
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition cursor-pointer ${
                activeScene === s.id ? 'btn-primary' : 'btn-secondary'
              }`}
            >
              {s.title}
            </button>
          ))}
        </div>
      </div>

      <div className="relative overflow-hidden rounded-2xl border" style={{ borderColor: 'var(--border-color)', height: '520px' }}>
        {contextLost ? (
          <div className="flex h-full flex-col items-center justify-center p-8 text-center surface-card">
            <Compass className="mb-3 h-10 w-10" style={{ color: 'var(--accent-primary)' }} />
            <h3 className="font-display text-lg font-bold" style={{ color: 'var(--ink-primary)' }}>
              3D Canvas Unavailable
            </h3>
            <p className="mt-1 max-w-md text-sm" style={{ color: 'var(--ink-secondary)' }}>
              WebGL context was lost or disabled in this browser. Switch scenes or reload the view to re-initialize.
            </p>
          </div>
        ) : (
          <div ref={mountRef} className="h-full w-full" />
        )}

        {/* Top-right solid control (no backdrop-blur over WebGL) */}
        <div className="absolute right-3 top-3 flex gap-2">
          <button
            onClick={() => void speakRunyankore(currentMeta.pronunciation, settings)}
            className="flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold shadow-md cursor-pointer"
            style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--ink-primary)', borderColor: 'var(--border-color)' }}
          >
            <Volume2 className="h-3.5 w-3.5" style={{ color: 'var(--accent-primary)' }} />
            Hear Name
          </button>
          <button
            onClick={resetCamera}
            title="Reset camera"
            className="rounded-xl border p-2 shadow-md cursor-pointer"
            style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--ink-primary)', borderColor: 'var(--border-color)' }}
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Collapsible bottom dock (solid opaque surface, no backdrop-blur) */}
        <div
          className="absolute bottom-3 left-3 right-3 rounded-2xl border shadow-lg transition-all"
          style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-color)' }}
        >
          <button
            onClick={() => setDockOpen((o) => !o)}
            className="flex w-full items-center justify-between px-4 py-2.5 text-left cursor-pointer"
          >
            <div>
              <div className="font-display text-sm font-bold" style={{ color: 'var(--ink-primary)' }}>
                {currentMeta.title} — <span style={{ color: 'var(--accent-primary)' }}>{currentMeta.rkName}</span>
              </div>
              <div className="text-xs" style={{ color: 'var(--ink-muted)' }}>
                {currentMeta.subtitle}
              </div>
            </div>
            {dockOpen ? <ChevronDown className="h-4 w-4" style={{ color: 'var(--ink-muted)' }} /> : <ChevronUp className="h-4 w-4" style={{ color: 'var(--ink-muted)' }} />}
          </button>
          {dockOpen && (
            <div className="border-t px-4 py-3 text-xs leading-relaxed" style={{ borderColor: 'var(--border-color)', color: 'var(--ink-secondary)' }}>
              <p>{currentMeta.description}</p>
              {activeScene === 'vowels' && (
                <div className="mt-2.5 flex flex-wrap items-center gap-2">
                  {VOWEL_NODES.map((v) => (
                    <button
                      key={v.vowel}
                      onClick={() => {
                        setSelectedVowel(v);
                        void speakRunyankore(v.exampleRk, settings);
                      }}
                      className="rounded-lg border px-2.5 py-1 font-mono-code text-xs font-semibold cursor-pointer transition"
                      style={{
                        borderColor: selectedVowel?.vowel === v.vowel ? 'var(--accent-primary)' : 'var(--border-color)',
                        backgroundColor: selectedVowel?.vowel === v.vowel ? 'var(--accent-soft)' : 'var(--bg-subtle)',
                        color: 'var(--ink-primary)',
                      }}
                    >
                      {v.vowel} ({v.exampleRk})
                    </button>
                  ))}
                  {selectedVowel && (
                    <span className="ml-1 font-medium" style={{ color: 'var(--accent-primary)' }}>
                      {selectedVowel.ipa} • F1 {selectedVowel.f1} Hz / F2 {selectedVowel.f2} Hz • &ldquo;{selectedVowel.exampleEn}&rdquo;
                    </span>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
