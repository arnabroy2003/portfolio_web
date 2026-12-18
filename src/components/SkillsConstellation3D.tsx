import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { SkillCategory, SkillId } from '../types/portfolio';

gsap.registerPlugin(ScrollTrigger);

interface SkillsConstellation3DProps {
  categories: SkillCategory[];
  selectedSkillId: SkillId;
  onSelectSkill: (id: SkillId) => void;
}

interface EdgeInfo {
  aId: SkillId;
  bId: SkillId;
  curve: THREE.CatmullRomCurve3;
  mesh: THREE.Mesh<THREE.TubeGeometry, THREE.MeshBasicMaterial>;
  pulse: THREE.Mesh<THREE.SphereGeometry, THREE.MeshBasicMaterial>;
  pulseOffset: number;
}

function disposeScene(root: THREE.Object3D) {
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry) mesh.geometry.dispose();
    const mat = (mesh as { material?: THREE.Material | THREE.Material[] }).material;
    if (mat) {
      if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
      else mat.dispose();
    }
  });
}

export function SkillsConstellation3D({
  categories,
  selectedSkillId,
  onSelectSkill,
}: SkillsConstellation3DProps) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const labelRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const selectedIdRef = useRef<SkillId>(selectedSkillId);
  const onSelectRef = useRef(onSelectSkill);
  const [fallbackMode, setFallbackMode] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    selectedIdRef.current = selectedSkillId;
    onSelectRef.current = onSelectSkill;
  }, [selectedSkillId, onSelectSkill]);

  useEffect(() => {
    if (fallbackMode) return;

    const mount = canvasMountRef.current;
    const wrap = wrapRef.current;
    if (!mount || !wrap) return;

    let renderer: THREE.WebGLRenderer | null = null;
    let scene: THREE.Scene | null = null;
    let rafId = 0;
    let isMounted = true;
    let gsapCtx: gsap.Context | null = null;

    try {
      const width = mount.clientWidth || 560;
      const height = mount.clientHeight || 380;
      const isMobile = window.innerWidth < 768;

      scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
      camera.position.set(0, 0.35, isMobile ? 7.6 : 6.4);

      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
      renderer.setSize(width, height);
      renderer.setClearColor(0x000000, 0);

      mount.innerHTML = '';
      mount.appendChild(renderer.domElement);

      // Lighting
      const ambient = new THREE.AmbientLight(0xf5f3ee, 1.45);
      const dirLight = new THREE.DirectionalLight(0xffffff, 2.0);
      dirLight.position.set(5, 7, 6);
      const cobaltLight = new THREE.PointLight(0x3457e8, 3.0, 18);
      cobaltLight.position.set(-4, 2, 4);
      const orangeLight = new THREE.PointLight(0xf36b3f, 2.2, 16);
      orangeLight.position.set(4, -2, 3);
      scene.add(ambient, dirLight, cobaltLight, orangeLight);

      const rootGroup = new THREE.Group();
      scene.add(rootGroup);

      // Subtle architectural base grid plane
      const gridHelper = new THREE.GridHelper(7.5, 12, 0x171717, 0x171717);
      gridHelper.position.y = -2.25;
      const gridMat = gridHelper.material as THREE.Material;
      gridMat.transparent = true;
      gridMat.opacity = 0.08;
      rootGroup.add(gridHelper);

      // Create 3D Nodes for each category
      const nodeMap = new Map<
        SkillId,
        {
          cat: SkillCategory;
          group: THREE.Group;
          coreMat: THREE.MeshStandardMaterial;
          ring: THREE.Mesh<THREE.TorusGeometry, THREE.MeshBasicMaterial>;
          satellites: THREE.Mesh[];
          hitMesh: THREE.Mesh;
        }
      >();
      const hitTargets: THREE.Object3D[] = [];

      const createCategoryMesh = (cat: SkillCategory): { mesh: THREE.Object3D; mat: THREE.MeshStandardMaterial } => {
        const accentHex = new THREE.Color(cat.accent);
        const mat = new THREE.MeshStandardMaterial({
          color: accentHex,
          metalness: 0.55,
          roughness: 0.24,
          flatShading: true,
        });

        switch (cat.id) {
          case 'frontend': {
            const g = new THREE.Group();
            const back = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.46, 0.06), mat);
            const front = new THREE.Mesh(
              new THREE.BoxGeometry(0.5, 0.32, 0.06),
              new THREE.MeshStandardMaterial({ color: 0xf5f3ee, metalness: 0.2, roughness: 0.35 })
            );
            front.position.set(0.1, 0.08, 0.1);
            g.add(back, front);
            return { mesh: g, mat };
          }
          case 'backend': {
            const g = new THREE.Group();
            for (let i = 0; i < 3; i++) {
              const tier = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.13, 0.42), mat);
              tier.position.y = (i - 1) * 0.19;
              g.add(tier);
            }
            return { mesh: g, mat };
          }
          case 'database': {
            const g = new THREE.Group();
            for (let i = 0; i < 3; i++) {
              const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.12, 24), mat);
              disc.position.y = (i - 1) * 0.18;
              g.add(disc);
            }
            return { mesh: g, mat };
          }
          case 'api': {
            const g = new THREE.Group();
            g.add(new THREE.Mesh(new THREE.OctahedronGeometry(0.38, 0), mat));
            return { mesh: g, mat };
          }
          case 'tools':
          default: {
            const g = new THREE.Group();
            g.add(new THREE.Mesh(new THREE.IcosahedronGeometry(0.34, 0), mat));
            return { mesh: g, mat };
          }
        }
      };

      const satGeo = new THREE.SphereGeometry(0.055, 10, 10);
      const satMatDefault = new THREE.MeshBasicMaterial({ color: 0x171717, transparent: true, opacity: 0.55 });
      const hitGeo = new THREE.SphereGeometry(0.68, 12, 12);
      const hitMat = new THREE.MeshBasicMaterial({ visible: false });

      categories.forEach((cat) => {
        const g = new THREE.Group();
        g.position.set(cat.position3D[0], cat.position3D[1], cat.position3D[2]);

        const { mesh, mat } = createCategoryMesh(cat);
        g.add(mesh);

        const ring = new THREE.Mesh(
          new THREE.TorusGeometry(0.55, 0.022, 10, 44),
          new THREE.MeshBasicMaterial({
            color: new THREE.Color(cat.accent),
            transparent: true,
            opacity: 0.45,
          })
        );
        ring.rotation.x = Math.PI / 2.3;
        g.add(ring);

        // Orbiting sub-skill satellite spheres
        const satellites: THREE.Mesh[] = [];
        const count = Math.min(cat.skills.length, 5);
        for (let i = 0; i < count; i++) {
          const sat = new THREE.Mesh(satGeo, satMatDefault);
          const angle = (i / count) * Math.PI * 2;
          sat.position.set(Math.cos(angle) * 0.72, Math.sin(angle) * 0.28, Math.sin(angle) * 0.72);
          g.add(sat);
          satellites.push(sat);
        }

        const hitMesh = new THREE.Mesh(hitGeo, hitMat);
        hitMesh.userData.skillId = cat.id;
        g.add(hitMesh);
        hitTargets.push(hitMesh);

        rootGroup.add(g);
        nodeMap.set(cat.id, { cat, group: g, coreMat: mat, ring, satellites, hitMesh });
      });

      // Deduplicated 3D Connection Tubes & Flowing Pulses
      const edges: EdgeInfo[] = [];
      const seenPairs = new Set<string>();
      const pulseGeo = new THREE.SphereGeometry(0.065, 12, 12);

      categories.forEach((cat) => {
        cat.connections.forEach((targetId) => {
          const pairKey = [cat.id, targetId].sort().join('::');
          if (seenPairs.has(pairKey)) return;
          seenPairs.add(pairKey);

          const target = categories.find((c) => c.id === targetId);
          if (!target) return;

          const pA = new THREE.Vector3(...cat.position3D);
          const pB = new THREE.Vector3(...target.position3D);
          const mid = pA.clone().add(pB).multiplyScalar(0.5);
          mid.z += 0.35;
          mid.y += 0.14;

          const curve = new THREE.CatmullRomCurve3([pA, mid, pB]);
          const tubeGeo = new THREE.TubeGeometry(curve, 32, 0.02, 8, false);
          const tubeMat = new THREE.MeshBasicMaterial({
            color: 0x171717,
            transparent: true,
            opacity: 0.2,
          });
          const tubeMesh = new THREE.Mesh(tubeGeo, tubeMat);
          rootGroup.add(tubeMesh);

          const pulseMat = new THREE.MeshBasicMaterial({
            color: 0xf36b3f,
            transparent: true,
            opacity: 0.9,
          });
          const pulse = new THREE.Mesh(pulseGeo, pulseMat);
          rootGroup.add(pulse);

          edges.push({
            aId: cat.id,
            bId: targetId,
            curve,
            mesh: tubeMesh,
            pulse,
            pulseOffset: edges.length * 0.19,
          });
        });
      });

      // GSAP ScrollTrigger unfolding on scroll
      const scrollState = { unfold: 0.35, spin: -0.35 };
      gsapCtx = gsap.context(() => {
        gsap.to(scrollState, {
          unfold: 1,
          spin: 0.25,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: wrap,
            start: 'top 88%',
            end: 'center 55%',
            scrub: 0.8,
          },
        });
      });

      // Pointer drag-orbit + raycasting click/hover
      const raycaster = new THREE.Raycaster();
      const pointer = new THREE.Vector2(-99, -99);
      let hoveredId: SkillId | null = null;
      let isDragging = false;
      let dragMoved = false;
      let prevX = 0;
      let prevY = 0;
      let userRotY = 0;
      let userRotX = 0.08;
      let targetUserRotY = 0;
      let targetUserRotX = 0.08;

      const updatePointer = (clientX: number, clientY: number) => {
        const rect = mount.getBoundingClientRect();
        pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
        pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      };

      const onPointerDown = (e: PointerEvent) => {
        isDragging = true;
        dragMoved = false;
        prevX = e.clientX;
        prevY = e.clientY;
      };

      const onPointerMove = (e: PointerEvent) => {
        updatePointer(e.clientX, e.clientY);
        if (isDragging) {
          const dx = e.clientX - prevX;
          const dy = e.clientY - prevY;
          if (Math.abs(dx) + Math.abs(dy) > 4) dragMoved = true;
          targetUserRotY += dx * 0.008;
          targetUserRotX = THREE.MathUtils.clamp(targetUserRotX + dy * 0.006, -0.55, 0.55);
          prevX = e.clientX;
          prevY = e.clientY;
        }
      };

      const onPointerUp = (e: PointerEvent) => {
        if (!dragMoved) {
          updatePointer(e.clientX, e.clientY);
          raycaster.setFromCamera(pointer, camera);
          const hits = raycaster.intersectObjects(hitTargets, false);
          if (hits.length > 0) {
            const hitSkill = hits[0].object.userData.skillId as SkillId | undefined;
            if (hitSkill) {
              onSelectRef.current(hitSkill);
            }
          }
        }
        isDragging = false;
      };

      const onPointerLeave = () => {
        isDragging = false;
        hoveredId = null;
        mount.style.cursor = 'grab';
      };

      const dom = renderer.domElement;
      dom.addEventListener('pointerdown', onPointerDown);
      dom.addEventListener('pointermove', onPointerMove);
      window.addEventListener('pointerup', onPointerUp);
      dom.addEventListener('pointerleave', onPointerLeave);

      const onResize = () => {
        if (!renderer || !mount) return;
        const w = mount.clientWidth || 320;
        const h = mount.clientHeight || 320;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
        ScrollTrigger.refresh();
      };
      const ro = new ResizeObserver(onResize);
      ro.observe(mount);

      const clock = new THREE.Clock();
      const projVec = new THREE.Vector3();
      const pulsePt = new THREE.Vector3();

      const animate = () => {
        if (!isMounted || !renderer || !scene) return;
        rafId = requestAnimationFrame(animate);

        const t = clock.getElapsedTime();
        const activeId = selectedIdRef.current;
        const activeCat = categories.find((c) => c.id === activeId) || categories[0];

        // Hover hit-testing
        if (!isDragging) {
          raycaster.setFromCamera(pointer, camera);
          const hits = raycaster.intersectObjects(hitTargets, false);
          hoveredId =
            hits.length > 0 ? ((hits[0].object.userData.skillId as SkillId) ?? null) : null;
          mount.style.cursor = hoveredId ? 'pointer' : 'grab';
        } else {
          mount.style.cursor = 'grabbing';
        }

        // Smooth camera focus gently toward selected node + user orbit
        userRotY += (targetUserRotY - userRotY) * 0.08;
        userRotX += (targetUserRotX - userRotX) * 0.08;
        rootGroup.rotation.y = userRotY + scrollState.spin + Math.sin(t * 0.25) * 0.12;
        rootGroup.rotation.x = userRotX + Math.cos(t * 0.22) * 0.04;
        rootGroup.scale.setScalar(scrollState.unfold);

        const focusTargetX = activeCat.position3D[0] * 0.18;
        const focusTargetY = activeCat.position3D[1] * 0.18 + 0.25;
        camera.position.x += (focusTargetX - camera.position.x) * 0.05;
        camera.position.y += (focusTargetY - camera.position.y) * 0.05;
        camera.lookAt(focusTargetX * 0.4, focusTargetY * 0.3, 0);

        const curW = mount.clientWidth || 560;
        const curH = mount.clientHeight || 380;

        // Update nodes & project screen labels without React re-renders
        nodeMap.forEach((node, id) => {
          const isSelected = id === activeId;
          const isConnected = activeCat.connections.includes(id);
          const isHover = hoveredId === id;

          const base = node.cat.position3D;
          node.group.position.set(
            base[0],
            base[1] + Math.sin(t * 1.1 + base[0]) * 0.07,
            base[2]
          );

          const targetScale = isSelected ? 1.32 : isHover ? 1.18 : isConnected ? 1.06 : 0.84;
          const curScale = node.group.scale.x;
          node.group.scale.setScalar(curScale + (targetScale - curScale) * 0.12);

          node.group.children[0].rotation.y = t * (isSelected ? 0.9 : 0.35);
          node.ring.rotation.z = t * (isSelected ? 1.4 : 0.45);
          node.ring.material.opacity = isSelected ? 0.95 : isConnected ? 0.55 : 0.18;
          node.coreMat.emissive.setHex(isSelected ? 0x3457e8 : 0x000000);
          node.coreMat.emissiveIntensity = isSelected ? 0.38 : 0;

          node.satellites.forEach((sat, sIdx) => {
            const ang = t * (isSelected ? 1.1 : 0.45) + (sIdx / node.satellites.length) * Math.PI * 2;
            sat.position.set(Math.cos(ang) * 0.72, Math.sin(ang * 1.5) * 0.25, Math.sin(ang) * 0.72);
            sat.scale.setScalar(isSelected ? 1.2 : isConnected ? 0.95 : 0.65);
          });

          // Project 3D position to HTML label overlay
          const labelEl = labelRefs.current[id];
          if (labelEl) {
            node.group.getWorldPosition(projVec);
            projVec.y -= 0.72;
            projVec.project(camera);
            const xPx = (projVec.x * 0.5 + 0.5) * curW;
            const yPx = (-projVec.y * 0.5 + 0.5) * curH;
            labelEl.style.transform = `translate3d(${xPx.toFixed(1)}px, ${yPx.toFixed(1)}px, 0) translate(-50%, -50%)`;
            labelEl.style.opacity = projVec.z < 1 ? (isSelected || isConnected ? '1' : '0.68') : '0';
          }
        });

        // Update 3D connection tubes & travelling energy pulses
        edges.forEach((edge) => {
          const active = edge.aId === activeId || edge.bId === activeId;
          edge.mesh.material.color.setHex(active ? 0x3457e8 : 0x171717);
          edge.mesh.material.opacity = active ? 0.85 : 0.14;

          edge.pulse.visible = active;
          if (active) {
            const u = (edge.pulseOffset + t * 0.45) % 1;
            edge.curve.getPointAt(u, pulsePt);
            edge.pulse.position.copy(pulsePt);
            edge.pulse.scale.setScalar(0.9 + Math.sin(t * 6 + edge.pulseOffset * 8) * 0.25);
          }
        });

        renderer.render(scene, camera);
      };

      animate();

      return () => {
        isMounted = false;
        if (rafId) cancelAnimationFrame(rafId);
        ro.disconnect();
        dom.removeEventListener('pointerdown', onPointerDown);
        dom.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('pointerup', onPointerUp);
        dom.removeEventListener('pointerleave', onPointerLeave);
        gsapCtx?.revert();
        if (scene) disposeScene(scene);
        if (renderer) {
          renderer.dispose();
          if (renderer.domElement.parentNode) {
            renderer.domElement.parentNode.removeChild(renderer.domElement);
          }
        }
      };
    } catch {
      queueMicrotask(() => setFallbackMode(true));
      return;
    }
  }, [categories, fallbackMode]);

  const selectedCategory =
    categories.find((c) => c.id === selectedSkillId) || categories[0];

  if (fallbackMode) {
    return (
      <div className="w-full h-full min-h-[360px] flex items-center justify-center p-6">
        <svg viewBox="0 0 100 100" className="w-full h-full max-h-[360px] overflow-visible">
          {categories.map((cat) =>
            cat.connections.map((targetId) => {
              const target = categories.find((c) => c.id === targetId);
              if (!target) return null;
              const isHighlighted = selectedSkillId === cat.id || selectedSkillId === target.id;
              return (
                <line
                  key={`${cat.id}-${target.id}`}
                  x1={cat.position.x}
                  y1={cat.position.y}
                  x2={target.position.x}
                  y2={target.position.y}
                  stroke={isHighlighted ? '#3457E8' : '#171717'}
                  strokeOpacity={isHighlighted ? 0.75 : 0.14}
                  strokeWidth={isHighlighted ? 0.65 : 0.35}
                  strokeDasharray={isHighlighted ? 'none' : '1.5 1.5'}
                />
              );
            })
          )}
          {categories.map((cat) => {
            const isActive = selectedSkillId === cat.id;
            const isConnected = selectedCategory.connections.includes(cat.id);
            return (
              <g key={cat.id} onClick={() => onSelectSkill(cat.id)} className="cursor-pointer">
                <circle
                  cx={cat.position.x}
                  cy={cat.position.y}
                  r={isActive ? 6.2 : 4.6}
                  fill={isActive ? cat.accent : isConnected ? '#171717' : '#F5F3EE'}
                  stroke={isActive ? cat.accent : '#171717'}
                  strokeWidth={isActive ? 0.8 : 0.5}
                />
                <text
                  x={cat.position.x}
                  y={cat.position.y + (cat.position.y > 60 ? 11 : -8)}
                  textAnchor="middle"
                  fontSize="3.4"
                  fontFamily="Space Grotesk, sans-serif"
                  fontWeight={isActive ? '700' : '500'}
                  fill={isActive ? '#3457E8' : '#171717'}
                >
                  {cat.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    );
  }

  return (
    <div ref={wrapRef} className="relative w-full h-full min-h-[380px] sm:min-h-[420px] select-none overflow-hidden">
      {/* Interactive 3D HUD corner indicator */}
      <div className="absolute top-4 left-4 z-10 pointer-events-none flex items-center gap-2">
        <span className="w-2 h-2 bg-[#3457E8]" />
        <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#777777]">
          Interactive 3D Architecture · Drag to Orbit / Click Nodes
        </span>
      </div>

      {/* WebGL Canvas Mount */}
      <div ref={canvasMountRef} className="w-full h-full min-h-[380px] sm:min-h-[420px]" />

      {/* Projected Crisp HTML Labels Synchronized with 3D Nodes */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {categories.map((cat) => {
          const isSelected = cat.id === selectedSkillId;
          const isConnected = selectedCategory.connections.includes(cat.id);
          return (
            <button
              key={cat.id}
              ref={(el) => {
                labelRefs.current[cat.id] = el;
              }}
              type="button"
              onClick={() => onSelectSkill(cat.id)}
              className={`pointer-events-auto absolute top-0 left-0 px-2.5 py-1 text-[11px] font-mono uppercase tracking-wider border transition-colors ${
                isSelected
                  ? 'bg-[#3457E8] text-[#F5F3EE] border-[#3457E8] shadow-sm'
                  : isConnected
                  ? 'bg-[#171717] text-[#F5F3EE] border-[#171717]'
                  : 'bg-[#F5F3EE]/95 text-[#171717] border-[#171717]/25 hover:border-[#3457E8]'
              }`}
              style={{ willChange: 'transform, opacity' }}
            >
              {cat.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
