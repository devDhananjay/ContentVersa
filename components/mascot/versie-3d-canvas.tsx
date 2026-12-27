"use client";

import * as React from "react";
import * as THREE from "three";
import { buildVersieRig, applyHeadphoneStyle, updateVersieRigPose, type VersieLook, type VersieRig } from "@/lib/mascot/build-versie-rig";
import type { MascotEngine } from "@/lib/mascot/engine";
import type { BackdropTheme, CameraPreset, HeadphoneStyle, RenderQuality } from "@/lib/mascot/types";
import { cn } from "@/lib/utils";

const CAMERA_PRESETS: Record<CameraPreset, { pos: [number, number, number]; look: [number, number, number] }> = {
  front: { pos: [0, 1.18, 3.35], look: [0, 1.05, 0] },
  threeQuarter: { pos: [1.35, 1.38, 3.05], look: [0, 1.04, 0] },
  closeUp: { pos: [0, 1.35, 2.05], look: [0, 1.28, 0.15] },
  side: { pos: [2.7, 1.22, 1.5], look: [0, 1.05, 0] },
  fullBody: { pos: [0, 1.08, 3.55], look: [0, 0.95, 0] },
};

const MUSE_CAMERA_PRESETS: Partial<typeof CAMERA_PRESETS> = {
  front: { pos: [0, 1.15, 5.05], look: [0, 1.13, 0] },
  fullBody: { pos: [0, 1.18, 5.2], look: [0, 1.13, 0] },
  threeQuarter: { pos: [1.35, 1.43, 3.65], look: [0, 1.13, 0] },
  side: { pos: [3.45, 1.42, 1.95], look: [0, 1.13, 0] },
  closeUp: { pos: [0, 1.51, 2.35], look: [0, 1.51, 0.2] },
};

function cameraPresetFor(preset: CameraPreset, look: VersieLook) {
  return (look === "muse" ? MUSE_CAMERA_PRESETS[preset] : undefined) ?? CAMERA_PRESETS[preset];
}

const BACKDROP_CLASSES: Record<BackdropTheme, string> = {
  ivory: "bg-gradient-to-br from-[#FAF7F1] via-[#F4EFE4] to-[#EAE2D3] dark:from-[#1A1B24] dark:via-[#14151D] dark:to-[#0F1016]",
  studioDark: "bg-gradient-to-br from-[#1B1E2E] via-[#131522] to-[#0B0D14]",
  saffron: "bg-gradient-to-br from-[#FFF7ED] via-[#FFEDD5] to-[#FED7AA] dark:from-[#291A0D] dark:via-[#1C120B] dark:to-[#120D09]",
  transparent: "bg-transparent",
};

export function Versie3DCanvas({
  engine,
  cameraPreset = "threeQuarter",
  characterYaw = 0,
  headphoneStyle = "pearl",
  backdrop = "ivory",
  quality = "balanced",
  interactiveOrbit = true,
  look = "muse",
  maxFps,
  className,
}: {
  engine: MascotEngine;
  cameraPreset?: CameraPreset;
  characterYaw?: number;
  headphoneStyle?: HeadphoneStyle;
  backdrop?: BackdropTheme;
  quality?: RenderQuality;
  interactiveOrbit?: boolean;
  look?: VersieLook;
  maxFps?: number;
  className?: string;
}) {
  const hostRef = React.useRef<HTMLDivElement>(null);
  const rigRef = React.useRef<VersieRig | null>(null);
  const cameraRef = React.useRef<THREE.PerspectiveCamera | null>(null);
  const [webglFailed, setWebglFailed] = React.useState(false);
  const dragRef = React.useRef<{ active: boolean; lastX: number; yawOffset: number }>({
    active: false,
    lastX: 0,
    yawOffset: 0,
  });
  const yawPropRef = React.useRef(characterYaw);
  const presetRef = React.useRef(cameraPreset);

  React.useEffect(() => {
    yawPropRef.current = characterYaw;
  }, [characterYaw]);

  React.useEffect(() => {
    presetRef.current = cameraPreset;
  }, [cameraPreset]);

  React.useEffect(() => {
    if (rigRef.current) {
      applyHeadphoneStyle(rigRef.current, headphoneStyle);
    }
  }, [headphoneStyle]);

  React.useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: quality !== "low",
        alpha: true,
        powerPreference: quality === "high" ? "high-performance" : "default",
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    const dprCap = quality === "high" ? 2 : quality === "balanced" ? 1.5 : 1;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, dprCap));
    renderer.shadowMap.enabled = quality !== "low";
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const baseFov = look === "muse" ? 38 : 36;
    const camera = new THREE.PerspectiveCamera(baseFov, 1, 0.1, 30);
    const initial = cameraPresetFor(presetRef.current, look);
    camera.position.set(...initial.pos);
    camera.lookAt(...initial.look);
    cameraRef.current = camera;

    // 3-point soft studio lighting
    const museLook = look === "muse";
    const hemi = new THREE.HemisphereLight(museLook ? "#FFF6E8" : "#FFF9EE", museLook ? "#C9B8A4" : "#9AA5CE", museLook ? 1.22 : 1.15);
    scene.add(hemi);

    const key = new THREE.DirectionalLight("#FFF5E6", museLook ? 1.72 : 1.85);
    key.position.set(2.4, 4.2, 3.2);
    key.castShadow = quality !== "low";
    key.shadow.bias = -0.0005;
    key.shadow.normalBias = 0.03;
    key.shadow.mapSize.set(quality === "high" ? 1024 : 512, quality === "high" ? 1024 : 512);
    scene.add(key);

    const rim = new THREE.DirectionalLight(museLook ? "#F3D7B8" : "#818CF8", museLook ? 0.55 : 0.9);
    rim.position.set(-2.5, 2.2, -2.5);
    scene.add(rim);

    // Soft contact shadow plane
    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(5, 5),
      new THREE.ShadowMaterial({ opacity: 0.18 })
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.receiveShadow = true;
    scene.add(shadowPlane);

    const rig = buildVersieRig(look);
    applyHeadphoneStyle(rig, headphoneStyle);
    scene.add(rig.root);
    rigRef.current = rig;

    const resize = () => {
      const w = host.clientWidth || 300;
      const h = host.clientHeight || 300;
      camera.aspect = w / h;
      if (museLook) {
        const halfFov = THREE.MathUtils.degToRad(baseFov / 2);
        const portraitScale = Math.max(1, 0.65 / camera.aspect);
        camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(halfFov) * portraitScale));
      }
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(host);

    let visible = true;
    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    io.observe(host);

    const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    let rafId = 0;
    let lastMs = performance.now();
    let elapsed = 0;
    const minFrameMs = maxFps ? 1000 / maxFps : 0;

    const frame = (now: number) => {
      rafId = requestAnimationFrame(frame);
      if (!visible || document.hidden) {
        lastMs = now;
        return;
      }
      if (now - lastMs < minFrameMs) return;
      const dt = Math.min((now - lastMs) / 1000, 0.08);
      lastMs = now;
      elapsed += dt;

      engine.tick(dt);
      const snap = engine.getSnapshot();
      updateVersieRigPose(rig, snap, elapsed, dt, reducedMotion);

      const targetYaw = yawPropRef.current + dragRef.current.yawOffset;
      rig.root.rotation.y = THREE.MathUtils.damp(rig.root.rotation.y, targetYaw, 10, dt);

      const camTarget = cameraPresetFor(presetRef.current, look);
      camera.position.x = THREE.MathUtils.damp(camera.position.x, camTarget.pos[0], 7, dt);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, camTarget.pos[1], 7, dt);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, camTarget.pos[2], 7, dt);
      camera.lookAt(...camTarget.look);

      renderer.render(scene, camera);
    };
    rafId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(rafId);
      io.disconnect();
      ro.disconnect();
      rig.dispose();
      shadowPlane.geometry.dispose();
      (shadowPlane.material as THREE.Material).dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
      rigRef.current = null;
      cameraRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [engine, quality, look, maxFps]);

  if (webglFailed) {
    return (
      <div className={cn("flex items-center justify-center rounded-2xl", BACKDROP_CLASSES[backdrop], className)}>
        {backdrop !== "transparent" && (
          <p className="px-3 text-center text-xs text-muted-foreground">3D preview unavailable</p>
        )}
      </div>
    );
  }

  return (
    <div
      ref={hostRef}
      role="img"
      aria-label="Interactive 3D Versie AI mascot"
      onPointerMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
        engine.setCursorTarget(nx, ny);
        if (interactiveOrbit && dragRef.current.active) {
          const dx = e.clientX - dragRef.current.lastX;
          dragRef.current.lastX = e.clientX;
          dragRef.current.yawOffset += dx * 0.01;
        }
      }}
      onPointerDown={(e) => {
        if (!interactiveOrbit) return;
        dragRef.current.active = true;
        dragRef.current.lastX = e.clientX;
      }}
      onPointerUp={() => {
        dragRef.current.active = false;
      }}
      onPointerLeave={() => {
        dragRef.current.active = false;
        engine.setCursorTarget(0, 0);
      }}
      onClick={() => engine.onTap()}
      className={cn(
        "relative select-none overflow-hidden rounded-2xl",
        BACKDROP_CLASSES[backdrop],
        className
      )}
    />
  );
}
