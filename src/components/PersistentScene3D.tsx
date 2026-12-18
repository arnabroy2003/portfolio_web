import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

interface PersistentScene3DProps {
  heroAnchorRef: React.RefObject<HTMLDivElement | null>;
  onFallbackChange?: (isFallback: boolean) => void;
}

interface ScrollSceneWeights {
  heroExit: number;
  archWeight: number;
  aboutWeight: number;
  aboutDrift: number;
  skillsWeight: number;
  expWeight: number;
  expProgress: number;
  projWeight: number;
  projProgress: number;
  contactWeight: number;
}

function disposeObject3D(root: THREE.Object3D) {
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry) {
      mesh.geometry.dispose();
    }
    const mat = (mesh as { material?: THREE.Material | THREE.Material[] }).material;
    if (mat) {
      if (Array.isArray(mat)) {
        mat.forEach((m) => m.dispose());
      } else {
        mat.dispose();
      }
    }
  });
}

function setGroupOpacity(group: THREE.Object3D, opacity: number) {
  const clamped = Math.max(0, Math.min(1, opacity));
  group.visible = clamped > 0.015;
  if (!group.visible) return;

  group.traverse((obj) => {
    const mat = (obj as { material?: THREE.Material | THREE.Material[] }).material;
    if (!mat) return;
    const mats = Array.isArray(mat) ? mat : [mat];
    for (const m of mats) {
      if (m.userData.baseOpacity === undefined) {
        m.userData.baseOpacity = m.opacity;
        m.userData.baseTransparent = m.transparent;
      }
      const targetOpacity = (m.userData.baseOpacity as number) * clamped;
      const nextTransparent = targetOpacity < 0.99 || Boolean(m.userData.baseTransparent);
      if (m.transparent !== nextTransparent) {
        m.transparent = nextTransparent;
        m.needsUpdate = true;
      }
      m.opacity = targetOpacity;
    }
  });
}

export function PersistentScene3D({ heroAnchorRef, onFallbackChange }: PersistentScene3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [fallback, setFallback] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (fallback) {
      onFallbackChange?.(true);
      return;
    }

    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer | null = null;
    let scene: THREE.Scene | null = null;
    let rafId = 0;
    let isMounted = true;
    let gsapCtx: gsap.Context | null = null;

    try {
      const width = window.innerWidth;
      const height = window.innerHeight;
      const isMobile = width < 768;

      scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
      camera.position.set(0, 0.2, 8.4);

      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
      renderer.setSize(width, height);
      renderer.setClearColor(0x000000, 0);

      container.innerHTML = '';
      container.appendChild(renderer.domElement);
      onFallbackChange?.(false);

      // ======================================================================
      // LIGHTING (Warm Ivory + Cobalt + Orange accents)
      // ======================================================================
      const ambientLight = new THREE.AmbientLight(0xf5f3ee, 1.35);
      scene.add(ambientLight);

      const keyLight = new THREE.DirectionalLight(0xffffff, 2.15);
      keyLight.position.set(6, 8, 7);
      scene.add(keyLight);

      const cobaltLight = new THREE.PointLight(0x3457e8, 3.6, 26);
      cobaltLight.position.set(-4.5, 2.5, 5);
      scene.add(cobaltLight);

      const orangeLight = new THREE.PointLight(0xf36b3f, 2.5, 22);
      orangeLight.position.set(4.5, -3, 4);
      scene.add(orangeLight);

      // ======================================================================
      // SCENE 1: HERO ARCHITECTURAL SCULPTURE
      // ======================================================================
      const heroGroup = new THREE.Group();
      scene.add(heroGroup);

      const octGeo = new THREE.OctahedronGeometry(1.55, 0);
      const octMat = new THREE.MeshStandardMaterial({
        color: 0x171717,
        metalness: 0.78,
        roughness: 0.25,
        wireframe: true,
      });
      const octCore = new THREE.Mesh(octGeo, octMat);
      heroGroup.add(octCore);

      const innerGeo = new THREE.OctahedronGeometry(0.95, 0);
      const innerMat = new THREE.MeshStandardMaterial({
        color: 0x3457e8,
        metalness: 0.55,
        roughness: 0.2,
        flatShading: true,
      });
      const innerCore = new THREE.Mesh(innerGeo, innerMat);
      heroGroup.add(innerCore);

      const torusGeo1 = new THREE.TorusGeometry(2.15, 0.045, 16, 80);
      const torusMat1 = new THREE.MeshStandardMaterial({
        color: 0x3457e8,
        metalness: 0.7,
        roughness: 0.22,
      });
      const torus1 = new THREE.Mesh(torusGeo1, torusMat1);
      torus1.rotation.x = Math.PI / 2.6;
      torus1.rotation.y = Math.PI / 6;
      heroGroup.add(torus1);

      const torusGeo2 = new THREE.TorusGeometry(2.65, 0.02, 12, 96);
      const torusMat2 = new THREE.MeshStandardMaterial({
        color: 0x171717,
        metalness: 0.85,
        roughness: 0.3,
      });
      const torus2 = new THREE.Mesh(torusGeo2, torusMat2);
      torus2.rotation.x = -Math.PI / 3.2;
      torus2.rotation.z = Math.PI / 4;
      heroGroup.add(torus2);

      const planeGeo = new THREE.BoxGeometry(1.15, 0.04, 1.15);
      const planeMat = new THREE.MeshStandardMaterial({
        color: 0xf5f3ee,
        metalness: 0.2,
        roughness: 0.4,
        transparent: true,
        opacity: 0.88,
      });
      const plane1 = new THREE.Mesh(planeGeo, planeMat);
      plane1.position.set(1.5, 1.1, 0.4);
      plane1.rotation.set(0.3, 0.4, 0.2);
      heroGroup.add(plane1);

      const plane2 = new THREE.Mesh(planeGeo, planeMat);
      plane2.position.set(-1.6, -0.95, -0.5);
      plane2.rotation.set(-0.2, 0.6, -0.3);
      heroGroup.add(plane2);

      const heroNodeGeo = new THREE.SphereGeometry(0.11, 18, 18);
      const orangeNodeMat = new THREE.MeshStandardMaterial({
        color: 0xf36b3f,
        metalness: 0.4,
        roughness: 0.25,
      });
      const darkNodeMat = new THREE.MeshStandardMaterial({
        color: 0x171717,
        metalness: 0.8,
        roughness: 0.2,
      });

      const heroNodeCoords: [number, number, number][] = [
        [2.15, 0, 0],
        [-2.15, 0, 0],
        [0, 1.9, 1.2],
        [0, -1.9, -1.1],
        [1.4, -1.2, 1.6],
        [-1.3, 1.4, -1.4],
      ];
      const heroLinePositions: number[] = [];
      const heroOrbitNodes: THREE.Mesh[] = [];
      heroNodeCoords.forEach((pos, idx) => {
        const m = new THREE.Mesh(heroNodeGeo, idx % 2 === 0 ? orangeNodeMat : darkNodeMat);
        m.position.set(pos[0], pos[1], pos[2]);
        heroGroup.add(m);
        heroOrbitNodes.push(m);
        heroLinePositions.push(0, 0, 0, pos[0], pos[1], pos[2]);
      });

      const heroLinesGeo = new THREE.BufferGeometry();
      heroLinesGeo.setAttribute('position', new THREE.Float32BufferAttribute(heroLinePositions, 3));
      const heroLinesMat = new THREE.LineBasicMaterial({
        color: 0x777777,
        transparent: true,
        opacity: 0.45,
      });
      const heroLines = new THREE.LineSegments(heroLinesGeo, heroLinesMat);
      heroGroup.add(heroLines);

      // ======================================================================
      // SCENE 2: ENGINEERING ARCHITECTURE (SEPARATING MODULES + ENERGY FLOW)
      // ======================================================================
      const archGroup = new THREE.Group();
      scene.add(archGroup);

      const modTargetCoordsDesktop: [number, number, number][] = [
        [-3.05, 0.55, 0.35], // Frontend
        [-1.05, -0.55, 0.75], // API
        [1.05, 0.55, 0.3], // Backend
        [3.05, -0.45, -0.1], // Database
      ];
      const modTargetCoordsMobile: [number, number, number][] = [
        [-1.35, 1.25, 0.25],
        [-0.45, 0.35, 0.55],
        [0.45, -0.45, 0.35],
        [1.35, -1.25, 0.1],
      ];

      // 1) Frontend Module (Layered UI frames)
      const frontendMod = new THREE.Group();
      const feBackPlane = new THREE.Mesh(
        new THREE.BoxGeometry(1.05, 0.72, 0.05),
        new THREE.MeshStandardMaterial({ color: 0xf5f3ee, metalness: 0.2, roughness: 0.35 })
      );
      const feFrontFrame = new THREE.Mesh(
        new THREE.BoxGeometry(0.86, 0.54, 0.06),
        new THREE.MeshStandardMaterial({ color: 0x3457e8, metalness: 0.5, roughness: 0.25 })
      );
      feFrontFrame.position.set(0.14, 0.12, 0.14);
      const feWire = new THREE.Mesh(
        new THREE.BoxGeometry(1.22, 0.9, 0.34),
        new THREE.MeshBasicMaterial({ color: 0x3457e8, wireframe: true, transparent: true, opacity: 0.5 })
      );
      frontendMod.add(feBackPlane, feFrontFrame, feWire);
      archGroup.add(frontendMod);

      // 2) API Gateway Module (Octahedron + Orbital Signal Ring)
      const apiMod = new THREE.Group();
      const apiCore = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.42, 0),
        new THREE.MeshStandardMaterial({ color: 0x3457e8, metalness: 0.6, roughness: 0.2, flatShading: true })
      );
      const apiRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.66, 0.03, 12, 48),
        new THREE.MeshStandardMaterial({ color: 0xf36b3f, metalness: 0.5, roughness: 0.25 })
      );
      apiRing.rotation.x = Math.PI / 2.4;
      apiMod.add(apiCore, apiRing);
      archGroup.add(apiMod);

      // 3) Backend Module (Stacked Server Prisms)
      const backendMod = new THREE.Group();
      for (let i = 0; i < 3; i++) {
        const tier = new THREE.Mesh(
          new THREE.BoxGeometry(0.95, 0.18, 0.65),
          new THREE.MeshStandardMaterial({
            color: i === 1 ? 0x3457e8 : 0xf5f3ee,
            metalness: 0.45,
            roughness: 0.3,
          })
        );
        tier.position.y = (i - 1) * 0.28;
        backendMod.add(tier);
      }
      const beCage = new THREE.Mesh(
        new THREE.BoxGeometry(1.12, 0.92, 0.8),
        new THREE.MeshBasicMaterial({ color: 0xf5f3ee, wireframe: true, transparent: true, opacity: 0.35 })
      );
      backendMod.add(beCage);
      archGroup.add(backendMod);

      // 4) Database Module (Tri-Disc Cylindrical Stack)
      const dbMod = new THREE.Group();
      for (let i = 0; i < 3; i++) {
        const disc = new THREE.Mesh(
          new THREE.CylinderGeometry(0.48, 0.48, 0.17, 28),
          new THREE.MeshStandardMaterial({
            color: i === 2 ? 0xf36b3f : 0xf5f3ee,
            metalness: 0.5,
            roughness: 0.25,
          })
        );
        disc.position.y = (i - 1) * 0.25;
        dbMod.add(disc);
      }
      const dbHalo = new THREE.Mesh(
        new THREE.TorusGeometry(0.64, 0.025, 10, 48),
        new THREE.MeshStandardMaterial({ color: 0x3457e8, metalness: 0.6, roughness: 0.25 })
      );
      dbHalo.rotation.x = Math.PI / 2;
      dbMod.add(dbHalo);
      archGroup.add(dbMod);

      const archModules = [frontendMod, apiMod, backendMod, dbMod];

      // Build spline conduits & flowing energy particles
      const getArchCoords = (mobile: boolean) =>
        mobile ? modTargetCoordsMobile : modTargetCoordsDesktop;

      const buildArchCurve = (coords: [number, number, number][]) =>
        new THREE.CatmullRomCurve3(coords.map((c) => new THREE.Vector3(c[0], c[1], c[2])));

      let archSpline = buildArchCurve(getArchCoords(isMobile));
      let archTubeGeo = new THREE.TubeGeometry(archSpline, 64, 0.022, 8, false);
      const archTubeMat = new THREE.MeshBasicMaterial({
        color: 0x3457e8,
        transparent: true,
        opacity: 0.65,
      });
      const archTubeMesh = new THREE.Mesh(archTubeGeo, archTubeMat);
      archGroup.add(archTubeMesh);

      const archParticleCount = isMobile ? 20 : 34;
      const archParticles: { mesh: THREE.Mesh; offset: number; speed: number }[] = [];
      const archPulseGeo = new THREE.SphereGeometry(0.055, 12, 12);
      const archPulseCobalt = new THREE.MeshBasicMaterial({ color: 0x3457e8, transparent: true, opacity: 0.95 });
      const archPulseOrange = new THREE.MeshBasicMaterial({ color: 0xf36b3f, transparent: true, opacity: 0.95 });

      for (let i = 0; i < archParticleCount; i++) {
        const p = new THREE.Mesh(
          archPulseGeo,
          i % 3 === 0 ? archPulseOrange : archPulseCobalt
        );
        archGroup.add(p);
        archParticles.push({
          mesh: p,
          offset: i / archParticleCount,
          speed: 0.18 + (i % 4) * 0.025,
        });
      }

      // ======================================================================
      // SCENE 3: ABOUT GEOMETRIC DEPTH LAYERS
      // ======================================================================
      const aboutGroup = new THREE.Group();
      scene.add(aboutGroup);

      const aboutShapes: {
        mesh: THREE.Mesh;
        basePos: [number, number, number];
        rotSpeed: [number, number];
        depthSpeed: number;
      }[] = [];

      const aboutConfigs: {
        geo: THREE.BufferGeometry;
        color: number;
        wireframe: boolean;
        pos: [number, number, number];
        rot: [number, number];
        depthSpeed: number;
      }[] = [
        { geo: new THREE.BoxGeometry(0.95, 0.95, 0.95), color: 0x171717, wireframe: true, pos: [-3.4, 1.4, -1.6], rot: [0.3, 0.25], depthSpeed: 0.8 },
        { geo: new THREE.OctahedronGeometry(0.65, 0), color: 0x3457e8, wireframe: false, pos: [-2.8, -1.5, -2.1], rot: [-0.2, 0.4], depthSpeed: 1.2 },
        { geo: new THREE.TorusGeometry(1.15, 0.022, 12, 64), color: 0x171717, wireframe: false, pos: [3.2, 1.5, -2.4], rot: [0.15, -0.3], depthSpeed: 0.9 },
        { geo: new THREE.TetrahedronGeometry(0.55, 0), color: 0xf36b3f, wireframe: false, pos: [3.4, -1.3, -1.3], rot: [0.4, 0.2], depthSpeed: 1.4 },
        { geo: new THREE.IcosahedronGeometry(0.85, 0), color: 0x3457e8, wireframe: true, pos: [-0.6, 2.2, -3.5], rot: [0.18, 0.22], depthSpeed: 0.6 },
        { geo: new THREE.BoxGeometry(1.6, 0.03, 1.6), color: 0x171717, wireframe: true, pos: [1.9, -2.1, -3.2], rot: [0.1, 0.15], depthSpeed: 0.7 },
        { geo: new THREE.OctahedronGeometry(0.45, 0), color: 0xf36b3f, wireframe: true, pos: [2.6, 0.1, -1.8], rot: [-0.35, 0.2], depthSpeed: 1.1 },
      ];

      aboutConfigs.forEach((cfg) => {
        const mat = new THREE.MeshStandardMaterial({
          color: cfg.color,
          metalness: 0.55,
          roughness: 0.3,
          wireframe: cfg.wireframe,
          flatShading: !cfg.wireframe,
          transparent: true,
          opacity: 0.85,
        });
        const mesh = new THREE.Mesh(cfg.geo, mat);
        mesh.position.set(cfg.pos[0], cfg.pos[1], cfg.pos[2]);
        aboutGroup.add(mesh);
        aboutShapes.push({
          mesh,
          basePos: cfg.pos,
          rotSpeed: cfg.rot,
          depthSpeed: cfg.depthSpeed,
        });
      });

      // ======================================================================
      // SCENE 4: SKILLS ARCHITECTURAL FRAMING ORBIT
      // ======================================================================
      const skillsBgGroup = new THREE.Group();
      scene.add(skillsBgGroup);

      const skillsOuterRing = new THREE.Mesh(
        new THREE.TorusGeometry(3.8, 0.018, 12, 96),
        new THREE.MeshBasicMaterial({ color: 0x3457e8, transparent: true, opacity: 0.35 })
      );
      skillsOuterRing.rotation.x = Math.PI / 2.8;
      skillsBgGroup.add(skillsOuterRing);

      const skillsInnerRing = new THREE.Mesh(
        new THREE.TorusGeometry(2.9, 0.015, 10, 84),
        new THREE.MeshBasicMaterial({ color: 0x171717, transparent: true, opacity: 0.25 })
      );
      skillsInnerRing.rotation.y = Math.PI / 3.2;
      skillsBgGroup.add(skillsInnerRing);

      // ======================================================================
      // SCENE 5: EXPERIENCE 3D ARCHITECTURAL TIMELINE
      // ======================================================================
      const expGroup = new THREE.Group();
      scene.add(expGroup);

      const expSpine = new THREE.Mesh(
        new THREE.CylinderGeometry(0.025, 0.025, 4.6, 16),
        new THREE.MeshStandardMaterial({ color: 0x171717, metalness: 0.7, roughness: 0.3, transparent: true, opacity: 0.5 })
      );
      expGroup.add(expSpine);

      const expColors = [0x3457e8, 0xf36b3f, 0x777777];
      const expMilestones: { group: THREE.Group; ring: THREE.Mesh; baseY: number }[] = [];
      expColors.forEach((col, i) => {
        const mGroup = new THREE.Group();
        const baseY = (1 - i) * 1.6;
        mGroup.position.set(0, baseY, 0);

        const block = new THREE.Mesh(
          new THREE.BoxGeometry(0.92, 0.58, 0.52),
          new THREE.MeshStandardMaterial({
            color: i === 2 ? 0x171717 : col,
            metalness: 0.5,
            roughness: 0.25,
            transparent: true,
            opacity: 0.92,
          })
        );
        const cage = new THREE.Mesh(
          new THREE.BoxGeometry(1.16, 0.78, 0.72),
          new THREE.MeshBasicMaterial({ color: 0x171717, wireframe: true, transparent: true, opacity: 0.35 })
        );
        const ring = new THREE.Mesh(
          new THREE.TorusGeometry(0.75, 0.028, 12, 48),
          new THREE.MeshStandardMaterial({ color: col, metalness: 0.6, roughness: 0.2 })
        );
        ring.rotation.x = Math.PI / 2.2;

        mGroup.add(block, cage, ring);
        expGroup.add(mGroup);
        expMilestones.push({ group: mGroup, ring, baseY });
      });

      const expScannerRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.32, 0.022, 10, 36),
        new THREE.MeshBasicMaterial({ color: 0x3457e8, transparent: true, opacity: 0.85 })
      );
      expScannerRing.rotation.x = Math.PI / 2;
      expGroup.add(expScannerRing);

      // ======================================================================
      // SCENE 6: PROJECTS 3D MONOLITH SHOWCASE
      // ======================================================================
      const projectsGroup = new THREE.Group();
      scene.add(projectsGroup);

      const projectMonoliths: THREE.Group[] = [];

      // Project 01 — QSkill Platform (Cobalt Stepped Prism + Verification Halo)
      const p1 = new THREE.Group();
      p1.add(
        new THREE.Mesh(
          new THREE.BoxGeometry(1.45, 1.9, 0.16),
          new THREE.MeshStandardMaterial({ color: 0xf5f3ee, metalness: 0.25, roughness: 0.35 })
        ),
        (() => {
          const core = new THREE.Mesh(
            new THREE.OctahedronGeometry(0.5, 0),
            new THREE.MeshStandardMaterial({ color: 0x3457e8, metalness: 0.6, roughness: 0.2, flatShading: true })
          );
          core.position.z = 0.42;
          return core;
        })(),
        (() => {
          const halo = new THREE.Mesh(
            new THREE.TorusGeometry(0.92, 0.03, 12, 64),
            new THREE.MeshStandardMaterial({ color: 0x3457e8, metalness: 0.7, roughness: 0.25 })
          );
          halo.position.z = 0.22;
          return halo;
        })()
      );
      projectsGroup.add(p1);
      projectMonoliths.push(p1);

      // Project 02 — QSkill LMS (Dark Architectural Cube + Orange Pulse Ring)
      const p2 = new THREE.Group();
      p2.add(
        new THREE.Mesh(
          new THREE.BoxGeometry(1.35, 1.35, 1.35),
          new THREE.MeshStandardMaterial({ color: 0x171717, metalness: 0.65, roughness: 0.28 })
        ),
        new THREE.Mesh(
          new THREE.BoxGeometry(1.65, 1.65, 1.65),
          new THREE.MeshBasicMaterial({ color: 0xf36b3f, wireframe: true, transparent: true, opacity: 0.55 })
        ),
        (() => {
          const r = new THREE.Mesh(
            new THREE.TorusGeometry(1.18, 0.035, 12, 64),
            new THREE.MeshStandardMaterial({ color: 0xf36b3f, metalness: 0.5, roughness: 0.25 })
          );
          r.rotation.x = Math.PI / 3;
          return r;
        })()
      );
      projectsGroup.add(p2);
      projectMonoliths.push(p2);

      // Project 03 — Sundarban Safari (Layered Topographic Planes + Compass Ring)
      const p3 = new THREE.Group();
      for (let i = 0; i < 4; i++) {
        const layer = new THREE.Mesh(
          new THREE.BoxGeometry(1.6 - i * 0.22, 0.09, 1.2 - i * 0.16),
          new THREE.MeshStandardMaterial({
            color: i % 2 === 0 ? 0xf5f3ee : 0x3457e8,
            metalness: 0.35,
            roughness: 0.3,
          })
        );
        layer.position.y = (i - 1.5) * 0.28;
        layer.rotation.y = i * 0.18;
        p3.add(layer);
      }
      const p3Orb = new THREE.Mesh(
        new THREE.SphereGeometry(0.18, 18, 18),
        new THREE.MeshStandardMaterial({ color: 0xf36b3f, metalness: 0.4, roughness: 0.25 })
      );
      p3Orb.position.set(0.65, 0.75, 0.4);
      p3.add(p3Orb);
      projectsGroup.add(p3);
      projectMonoliths.push(p3);

      // Project 04 — Admin Management System (Interlocking Pipeline Sync Cubes)
      const p4 = new THREE.Group();
      const p4Left = new THREE.Mesh(
        new THREE.BoxGeometry(0.75, 1.15, 0.45),
        new THREE.MeshStandardMaterial({ color: 0x3457e8, metalness: 0.5, roughness: 0.25 })
      );
      p4Left.position.set(-0.52, 0.15, 0);
      const p4Right = new THREE.Mesh(
        new THREE.BoxGeometry(0.75, 1.15, 0.45),
        new THREE.MeshStandardMaterial({ color: 0x171717, metalness: 0.65, roughness: 0.3 })
      );
      p4Right.position.set(0.52, -0.15, 0.25);
      const p4Bridge = new THREE.Mesh(
        new THREE.CylinderGeometry(0.06, 0.06, 1.5, 16),
        new THREE.MeshStandardMaterial({ color: 0xf36b3f, metalness: 0.45, roughness: 0.25 })
      );
      p4Bridge.rotation.z = Math.PI / 2;
      p4.add(p4Left, p4Right, p4Bridge);
      projectsGroup.add(p4);
      projectMonoliths.push(p4);

      // ======================================================================
      // SCENE 7: CONTACT FINAL CONVERGENCE (NODAL SPHERE + PARTICLES)
      // ======================================================================
      const contactGroup = new THREE.Group();
      scene.add(contactGroup);

      const contactCore = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.88, 0),
        new THREE.MeshStandardMaterial({
          color: 0x3457e8,
          metalness: 0.6,
          roughness: 0.2,
          flatShading: true,
        })
      );
      contactGroup.add(contactCore);

      const contactCage = new THREE.Mesh(
        new THREE.IcosahedronGeometry(1.75, 1),
        new THREE.MeshBasicMaterial({
          color: 0xf5f3ee,
          wireframe: true,
          transparent: true,
          opacity: 0.22,
        })
      );
      contactGroup.add(contactCage);

      const contactRing1 = new THREE.Mesh(
        new THREE.TorusGeometry(2.25, 0.028, 12, 80),
        new THREE.MeshStandardMaterial({ color: 0x3457e8, metalness: 0.7, roughness: 0.22 })
      );
      contactRing1.rotation.x = Math.PI / 2.5;
      contactGroup.add(contactRing1);

      const contactRing2 = new THREE.Mesh(
        new THREE.TorusGeometry(2.65, 0.018, 10, 88),
        new THREE.MeshStandardMaterial({ color: 0xf36b3f, metalness: 0.6, roughness: 0.25 })
      );
      contactRing2.rotation.y = Math.PI / 3;
      contactGroup.add(contactRing2);

      // Connected orbital nodes on Fibonacci sphere
      const contactNodeCount = 16;
      const contactNodePts: THREE.Vector3[] = [];
      const contactNodeGeo = new THREE.SphereGeometry(0.085, 14, 14);
      const contactLinePositions: number[] = [];

      for (let i = 0; i < contactNodeCount; i++) {
        const phi = Math.acos(1 - (2 * (i + 0.5)) / contactNodeCount);
        const theta = Math.PI * (1 + Math.sqrt(5)) * i;
        const r = 1.95;
        const v = new THREE.Vector3(
          r * Math.sin(phi) * Math.cos(theta),
          r * Math.sin(phi) * Math.sin(theta),
          r * Math.cos(phi)
        );
        contactNodePts.push(v);

        const nodeMesh = new THREE.Mesh(
          contactNodeGeo,
          i % 3 === 0
            ? new THREE.MeshBasicMaterial({ color: 0xf36b3f, transparent: true, opacity: 0.95 })
            : i % 2 === 0
            ? new THREE.MeshBasicMaterial({ color: 0x3457e8, transparent: true, opacity: 0.95 })
            : new THREE.MeshBasicMaterial({ color: 0xf5f3ee, transparent: true, opacity: 0.85 })
        );
        nodeMesh.position.copy(v);
        contactGroup.add(nodeMesh);
      }

      for (let i = 0; i < contactNodePts.length; i++) {
        for (let j = i + 1; j < contactNodePts.length; j++) {
          if (contactNodePts[i].distanceTo(contactNodePts[j]) < 2.15) {
            contactLinePositions.push(
              contactNodePts[i].x,
              contactNodePts[i].y,
              contactNodePts[i].z,
              contactNodePts[j].x,
              contactNodePts[j].y,
              contactNodePts[j].z
            );
          }
        }
      }
      const contactNetGeo = new THREE.BufferGeometry();
      contactNetGeo.setAttribute(
        'position',
        new THREE.Float32BufferAttribute(contactLinePositions, 3)
      );
      const contactNet = new THREE.LineSegments(
        contactNetGeo,
        new THREE.LineBasicMaterial({ color: 0xf5f3ee, transparent: true, opacity: 0.25 })
      );
      contactGroup.add(contactNet);

      // Subtle 3D particle cloud for Scene 7
      const cloudCount = isMobile ? 45 : 85;
      const cloudPositions = new Float32Array(cloudCount * 3);
      for (let i = 0; i < cloudCount; i++) {
        cloudPositions[i * 3] = (Math.random() - 0.5) * 9.5;
        cloudPositions[i * 3 + 1] = (Math.random() - 0.5) * 5.5;
        cloudPositions[i * 3 + 2] = (Math.random() - 0.5) * 4.5;
      }
      const cloudGeo = new THREE.BufferGeometry();
      cloudGeo.setAttribute('position', new THREE.BufferAttribute(cloudPositions, 3));
      const cloudMat = new THREE.PointsMaterial({
        color: 0xf5f3ee,
        size: 0.045,
        transparent: true,
        opacity: 0.55,
      });
      const contactCloud = new THREE.Points(cloudGeo, cloudMat);
      contactGroup.add(contactCloud);

      // ======================================================================
      // HERO ANCHOR WORLD-COORDINATE MEASUREMENT
      // ======================================================================
      const heroAnchorWorld = { x: 2.0, y: 0.05 };
      const updateHeroAnchorWorld = () => {
        const anchor = heroAnchorRef.current;
        if (!anchor || !camera) return;
        const rect = anchor.getBoundingClientRect();
        // Recover page-top coordinates independent of current scrollY
        const absTop = rect.top + window.scrollY;
        const cx = rect.left + rect.width / 2;
        const cy = absTop + rect.height / 2;

        const dist = 8.4;
        const vFov = THREE.MathUtils.degToRad(camera.fov);
        const visH = 2 * Math.tan(vFov / 2) * dist;
        const visW = visH * camera.aspect;

        const nx = (cx / window.innerWidth) * 2 - 1;
        const ny = -((cy / window.innerHeight) * 2 - 1);

        heroAnchorWorld.x = nx * (visW / 2);
        heroAnchorWorld.y = ny * (visH / 2) + 0.2;
      };
      updateHeroAnchorWorld();

      // ======================================================================
      // GSAP SCROLLTRIGGER TIMELINES (NON-OVERLAPPING SECTION WEIGHTS)
      // ======================================================================
      const weights: ScrollSceneWeights = {
        heroExit: 0,
        archWeight: 0,
        aboutWeight: 0,
        aboutDrift: 0,
        skillsWeight: 0,
        expWeight: 0,
        expProgress: 0,
        projWeight: 0,
        projProgress: 0,
        contactWeight: 0,
      };

      gsapCtx = gsap.context(() => {
        // Scene 1: Hero scroll-in & rotation
        gsap.to(weights, {
          heroExit: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: '#home',
            start: 'top top',
            end: 'bottom top',
            scrub: 0.85,
          },
        });

        // Scene 2: Engineering Architecture separation + energy particles
        const archTl = gsap.timeline({
          scrollTrigger: {
            trigger: '#architecture',
            start: 'top 92%',
            end: 'bottom 8%',
            scrub: 0.8,
          },
        });
        archTl.to(weights, { archWeight: 1, duration: 0.42, ease: 'power2.out' });
        archTl.to(weights, { archWeight: 1, duration: 0.24 });
        archTl.to(weights, { archWeight: 0, duration: 0.34, ease: 'power2.in' });

        // Scene 3: About depth geometry
        const aboutTl = gsap.timeline({
          scrollTrigger: {
            trigger: '#about',
            start: 'top 85%',
            end: 'bottom 15%',
            scrub: 0.9,
          },
        });
        aboutTl.to(weights, { aboutWeight: 1, aboutDrift: 0.35, duration: 0.3, ease: 'power2.out' });
        aboutTl.to(weights, { aboutWeight: 1, aboutDrift: 0.75, duration: 0.45, ease: 'none' });
        aboutTl.to(weights, { aboutWeight: 0, aboutDrift: 1, duration: 0.25, ease: 'power2.in' });

        // Scene 4: Skills subtle orbital background
        const skillsTl = gsap.timeline({
          scrollTrigger: {
            trigger: '#skills',
            start: 'top 82%',
            end: 'bottom 18%',
            scrub: 0.85,
          },
        });
        skillsTl.to(weights, { skillsWeight: 1, duration: 0.3, ease: 'power2.out' });
        skillsTl.to(weights, { skillsWeight: 1, duration: 0.45 });
        skillsTl.to(weights, { skillsWeight: 0, duration: 0.25, ease: 'power2.in' });

        // Scene 5: Experience 3D timeline
        const expTl = gsap.timeline({
          scrollTrigger: {
            trigger: '#experience',
            start: 'top 85%',
            end: 'bottom 15%',
            scrub: 0.85,
          },
        });
        expTl.to(weights, { expWeight: 1, duration: 0.22, ease: 'power2.out' });
        expTl.to(weights, { expWeight: 1, duration: 0.56 });
        expTl.to(weights, { expWeight: 0, duration: 0.22, ease: 'power2.in' });

        gsap.to(weights, {
          expProgress: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: '#experience',
            start: 'top 65%',
            end: 'bottom 35%',
            scrub: 0.85,
          },
        });

        // Scene 6: Projects 3D monolith showcase
        const projTl = gsap.timeline({
          scrollTrigger: {
            trigger: '#projects',
            start: 'top 85%',
            end: 'bottom 15%',
            scrub: 0.85,
          },
        });
        projTl.to(weights, { projWeight: 1, duration: 0.16, ease: 'power2.out' });
        projTl.to(weights, { projWeight: 1, duration: 0.68 });
        projTl.to(weights, { projWeight: 0, duration: 0.16, ease: 'power2.in' });

        gsap.to(weights, {
          projProgress: 3,
          ease: 'none',
          scrollTrigger: {
            trigger: '#projects',
            start: 'top 55%',
            end: 'bottom 45%',
            scrub: 0.9,
          },
        });

        // Scene 7: Contact final convergence
        gsap.to(weights, {
          contactWeight: 1,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: '#contact',
            start: 'top 92%',
            end: 'center center',
            scrub: 0.9,
          },
        });
      });

      // Mouse parallax & Resize
      let targetMouseX = 0;
      let targetMouseY = 0;
      let currentMouseX = 0;
      let currentMouseY = 0;
      let currentMobileMode = isMobile;

      const onMouseMove = (e: MouseEvent) => {
        targetMouseX = (e.clientX / window.innerWidth) * 2 - 1;
        targetMouseY = (e.clientY / window.innerHeight) * 2 - 1;
      };

      const onResize = () => {
        if (!renderer) return;
        const w = window.innerWidth;
        const h = window.innerHeight;
        const mobileNow = w < 768;

        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobileNow ? 1.5 : 2));
        renderer.setSize(w, h);
        updateHeroAnchorWorld();

        if (mobileNow !== currentMobileMode) {
          currentMobileMode = mobileNow;
          archSpline = buildArchCurve(getArchCoords(mobileNow));
          archTubeGeo.dispose();
          archTubeGeo = new THREE.TubeGeometry(archSpline, 64, 0.022, 8, false);
          archTubeMesh.geometry = archTubeGeo;
        }
        ScrollTrigger.refresh();
      };

      window.addEventListener('mousemove', onMouseMove, { passive: true });
      window.addEventListener('resize', onResize, { passive: true });

      // Smooth damped camera target state
      const smoothCam = { x: 0, y: 0.2, z: 8.4, lookX: 0, lookY: 0, lookZ: 0 };
      const clock = new THREE.Clock();
      const tempVec = new THREE.Vector3();

      const animate = () => {
        if (!isMounted || !renderer || !scene) return;
        rafId = requestAnimationFrame(animate);

        const t = clock.getElapsedTime();
        currentMouseX += (targetMouseX - currentMouseX) * 0.06;
        currentMouseY += (targetMouseY - currentMouseY) * 0.06;

        const wHero = Math.max(0, 1 - weights.heroExit);
        const wArch = weights.archWeight;
        const wAbout = weights.aboutWeight;
        const wSkills = weights.skillsWeight;
        const wExp = weights.expWeight;
        const wProj = weights.projWeight;
        const wContact = weights.contactWeight;

        // --------------------------------------------------------------------
        // CAMERA CHOREOGRAPHY ACROSS ALL 7 SCENES
        // --------------------------------------------------------------------
        const zoomInHero = weights.heroExit * (1 - wAbout * 0.6) * (1 - wContact * 0.5);
        const targetCamX =
          -wAbout * (currentMobileMode ? 0.25 : 0.75) +
          wExp * (currentMobileMode ? 0 : -0.45) +
          wProj * (currentMobileMode ? 0 : -0.25) +
          currentMouseX * 0.16;

        const targetCamY =
          0.2 -
          weights.heroExit * 0.35 +
          wAbout * 0.45 +
          wExp * (0.8 - weights.expProgress * 1.6) +
          currentMouseY * -0.12;

        const targetCamZ =
          8.4 -
          zoomInHero * 2.25 +
          wArch * 1.35 +
          wAbout * 2.2 +
          wSkills * 1.5 +
          wExp * 1.2 +
          wProj * 1.4 -
          wContact * 0.55;

        const targetLookX =
          wAbout * -0.25 + wExp * 0.35 + wProj * 0.2 + wContact * (currentMobileMode ? 0 : 0.35);
        const targetLookY = wExp * (0.4 - weights.expProgress * 0.8);

        smoothCam.x += (targetCamX - smoothCam.x) * 0.07;
        smoothCam.y += (targetCamY - smoothCam.y) * 0.07;
        smoothCam.z += (targetCamZ - smoothCam.z) * 0.07;
        smoothCam.lookX += (targetLookX - smoothCam.lookX) * 0.07;
        smoothCam.lookY += (targetLookY - smoothCam.lookY) * 0.07;

        camera.position.set(smoothCam.x, smoothCam.y, smoothCam.z);
        camera.lookAt(smoothCam.lookX, smoothCam.lookY, 0);

        // --------------------------------------------------------------------
        // SCENE 1: HERO SCULPTURE
        // --------------------------------------------------------------------
        const heroVis = Math.max(
          0,
          (1 - weights.heroExit * 0.55) *
            (1 - wSkills * 0.85) *
            (1 - wExp) *
            (1 - wProj) *
            (1 - wContact)
        );
        const heroBlendToCenter = Math.min(1, weights.heroExit * 1.35);

        const targetHeroX = THREE.MathUtils.lerp(heroAnchorWorld.x, 0, heroBlendToCenter);
        const targetHeroY = THREE.MathUtils.lerp(heroAnchorWorld.y, 0, heroBlendToCenter);
        heroGroup.position.set(
          targetHeroX,
          targetHeroY + Math.sin(t * 0.75) * 0.16,
          -wAbout * 2.2
        );

        const heroBaseScale = currentMobileMode ? 0.72 : 0.96;
        const heroScale =
          heroBaseScale *
          (1 - wArch * 0.52 - wAbout * 0.25) *
          (1 + Math.sin(weights.heroExit * Math.PI) * 0.08);
        heroGroup.scale.setScalar(Math.max(0.25, heroScale));

        heroGroup.rotation.y =
          t * 0.18 + currentMouseX * 0.55 + weights.heroExit * Math.PI * 1.35;
        heroGroup.rotation.x =
          Math.sin(t * 0.25) * 0.12 + currentMouseY * 0.35 + weights.heroExit * 0.5;

        innerCore.rotation.y = -t * 0.38;
        innerCore.rotation.x = t * 0.22;
        torus1.rotation.z = t * 0.14 + wArch * 0.8;
        torus2.rotation.y = -t * 0.12 - wArch * 0.6;
        plane1.position.y = 1.1 + Math.sin(t * 0.9) * 0.12 + wArch * 0.6;
        plane2.position.y = -0.95 + Math.cos(t * 0.85) * 0.12 - wArch * 0.6;
        setGroupOpacity(heroGroup, heroVis * (1 - wArch * 0.45));

        // --------------------------------------------------------------------
        // SCENE 2: SYSTEM ARCHITECTURE SEPARATION + FLOWING ENERGY
        // --------------------------------------------------------------------
        const archVis = Math.max(wArch, wAbout * 0.18) * (1 - wExp) * (1 - wProj) * (1 - wContact);
        setGroupOpacity(archGroup, archVis);

        if (archGroup.visible) {
          const sep = THREE.MathUtils.clamp(wArch * 1.12 + wAbout * 0.35, 0, 1.35);
          const coords = getArchCoords(currentMobileMode);

          archModules.forEach((mod, i) => {
            const target = coords[i];
            const driftZ = -wAbout * 1.8;
            mod.position.set(
              target[0] * sep,
              target[1] * sep + Math.sin(t * 1.1 + i * 1.3) * 0.1,
              target[2] * sep + driftZ
            );
            mod.rotation.y = t * (0.28 + i * 0.05) + currentMouseX * 0.25;
            mod.rotation.x = Math.sin(t * 0.6 + i) * 0.15 + currentMouseY * 0.15;
            const modScale = (currentMobileMode ? 0.62 : 0.92) * Math.min(1, sep * 1.25);
            mod.scale.setScalar(Math.max(0.01, modScale));
          });

          apiRing.rotation.z = t * 1.2;
          archTubeMesh.scale.setScalar(Math.max(0.01, sep));
          archTubeMesh.position.z = -wAbout * 1.8;

          archParticles.forEach((p) => {
            const u = (p.offset + t * p.speed) % 1;
            archSpline.getPointAt(u, tempVec);
            p.mesh.position.set(
              tempVec.x * sep,
              tempVec.y * sep,
              tempVec.z * sep - wAbout * 1.8
            );
            const pulseScale = (0.75 + Math.sin(t * 4 + p.offset * 10) * 0.3) * Math.min(1, sep * 1.5);
            p.mesh.scale.setScalar(Math.max(0.01, pulseScale));
          });
        }

        // --------------------------------------------------------------------
        // SCENE 3: ABOUT FLOATING GEOMETRIC DEPTH LAYERS
        // --------------------------------------------------------------------
        setGroupOpacity(aboutGroup, wAbout);
        if (aboutGroup.visible) {
          aboutShapes.forEach((item, idx) => {
            item.mesh.position.x =
              item.basePos[0] + currentMouseX * (0.25 * item.depthSpeed) + Math.sin(t * 0.4 + idx) * 0.14;
            item.mesh.position.y =
              item.basePos[1] +
              (weights.aboutDrift - 0.5) * 1.2 * item.depthSpeed +
              Math.cos(t * 0.45 + idx) * 0.14;
            item.mesh.position.z = item.basePos[2] + (1 - wAbout) * -2.0;
            item.mesh.rotation.x += item.rotSpeed[0] * 0.008;
            item.mesh.rotation.y += item.rotSpeed[1] * 0.008;
          });
        }

        // --------------------------------------------------------------------
        // SCENE 4: SKILLS ORBITAL FRAMING
        // --------------------------------------------------------------------
        setGroupOpacity(skillsBgGroup, wSkills * 0.75);
        if (skillsBgGroup.visible) {
          skillsOuterRing.rotation.z = t * 0.12 + wHero * 0.5;
          skillsInnerRing.rotation.x = -t * 0.15;
          skillsBgGroup.position.set(currentMouseX * 0.25, currentMouseY * -0.2, -1.5);
        }

        // --------------------------------------------------------------------
        // SCENE 5: EXPERIENCE 3D ARCHITECTURAL TIMELINE
        // --------------------------------------------------------------------
        setGroupOpacity(expGroup, wExp);
        if (expGroup.visible) {
          expGroup.position.set(
            currentMobileMode ? 0.95 : -2.65,
            (weights.expProgress - 0.5) * 0.85,
            currentMobileMode ? -1.4 : 0.2
          );
          expGroup.rotation.y = currentMouseX * 0.2 + Math.sin(t * 0.4) * 0.08;

          const activeExpFloat = weights.expProgress * (expMilestones.length - 1);
          expScannerRing.position.y = THREE.MathUtils.lerp(1.6, -1.6, weights.expProgress);
          expScannerRing.scale.setScalar(1 + Math.sin(t * 3.5) * 0.12);

          expMilestones.forEach((m, idx) => {
            const distFromActive = Math.abs(activeExpFloat - idx);
            const focus = Math.max(0, 1 - distFromActive * 0.85);
            const targetScale = (currentMobileMode ? 0.65 : 0.85) + focus * 0.35;
            m.group.scale.setScalar(targetScale);
            m.group.position.z = focus * 0.95;
            m.group.rotation.y = t * 0.35 + focus * 0.85;
            m.ring.rotation.z = t * (0.6 + focus * 1.1);
          });
        }

        // --------------------------------------------------------------------
        // SCENE 6: PROJECTS 3D MONOLITH CORRIDOR
        // --------------------------------------------------------------------
        setGroupOpacity(projectsGroup, wProj);
        if (projectsGroup.visible) {
          const activeProj = weights.projProgress; // 0 .. 3
          projectMonoliths.forEach((mono, idx) => {
            const delta = idx - activeProj;
            const focus = Math.max(0, 1 - Math.abs(delta));
            const sideSign = idx % 2 === 0 ? -1 : 1;

            const xPos = (currentMobileMode ? sideSign * 0.45 : sideSign * 2.55) + delta * 0.45;
            const yPos = -delta * 2.0 + Math.sin(t * 0.8 + idx) * 0.1;
            const zPos = focus * 1.35 - Math.abs(delta) * 2.1;

            mono.position.set(xPos, yPos, zPos);
            mono.rotation.y =
              sideSign * -0.28 + delta * 0.38 + currentMouseX * 0.22 + Math.sin(t * 0.45 + idx) * 0.12;
            mono.rotation.x = delta * 0.16 + currentMouseY * -0.14;
            const s = (currentMobileMode ? 0.55 : 0.82) * (0.45 + focus * 0.65);
            mono.scale.setScalar(Math.max(0.01, s));
          });
        }

        // --------------------------------------------------------------------
        // SCENE 7: CONTACT FINAL CONVERGENCE
        // --------------------------------------------------------------------
        setGroupOpacity(contactGroup, wContact);
        if (contactGroup.visible) {
          contactGroup.position.set(
            currentMobileMode ? 0 : 2.1,
            currentMobileMode ? 0.4 : -0.15,
            (1 - wContact) * -2.2
          );
          const cScale = (currentMobileMode ? 0.72 : 0.98) * (0.45 + wContact * 0.55);
          contactGroup.scale.setScalar(cScale);
          contactGroup.rotation.y = t * 0.14 + currentMouseX * 0.35;
          contactGroup.rotation.x = Math.sin(t * 0.22) * 0.1 + currentMouseY * 0.22;
          contactCore.rotation.y = -t * 0.35;
          contactRing1.rotation.z = t * 0.22;
          contactRing2.rotation.x = -t * 0.18;
          contactCloud.rotation.y = -t * 0.06;
        }

        renderer.render(scene, camera);
      };

      animate();

      // Refresh ScrollTrigger once fonts / layout settle
      const refreshTimer = window.setTimeout(() => {
        updateHeroAnchorWorld();
        ScrollTrigger.refresh();
      }, 250);

      return () => {
        isMounted = false;
        window.clearTimeout(refreshTimer);
        if (rafId) cancelAnimationFrame(rafId);
        window.removeEventListener('mousemove', onMouseMove);
        window.removeEventListener('resize', onResize);
        gsapCtx?.revert();
        if (scene) disposeObject3D(scene);
        if (renderer) {
          renderer.dispose();
          if (renderer.domElement.parentNode) {
            renderer.domElement.parentNode.removeChild(renderer.domElement);
          }
        }
      };
    } catch {
      queueMicrotask(() => {
        setFallback(true);
        onFallbackChange?.(true);
      });
      return;
    }
  }, [fallback, heroAnchorRef, onFallbackChange]);

  if (fallback) {
    return null;
  }

  return (
    <div
      ref={mountRef}
      className="fixed inset-0 z-[5] pointer-events-none select-none"
      aria-hidden="true"
    />
  );
}
