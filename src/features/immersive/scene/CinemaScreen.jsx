import React, { useEffect, useMemo, useState } from "react";
import * as THREE from "three";

/**
 * Curved cinema screen displaying /movie-frame.jpg with matte black masking frame,
 * velvet proscenium curtains, and screen bounce light illuminating the auditorium.
 */
export function CinemaScreen({ screen, walls, palette }) {
  const [texture, setTexture] = useState(null);

  useEffect(() => {
    let active = true;
    const loader = new THREE.TextureLoader();

    loader.load(
      "/movie-frame.jpg",
      (loaded) => {
        if (!active) {
          loaded.dispose();
          return;
        }
        loaded.colorSpace = THREE.SRGBColorSpace;
        loaded.minFilter = THREE.LinearFilter;
        loaded.magFilter = THREE.LinearFilter;
        loaded.needsUpdate = true;
        setTexture(loaded);
      },
      undefined,
      () => {
        // Silently fall back to dark screen surface if texture fails to load
      }
    );

    return () => {
      active = false;
      setTexture((prev) => {
        if (prev) prev.dispose();
        return null;
      });
    };
  }, []);

  // Curved concave screen geometry facing +Z toward the seats
  const screenGeometry = useMemo(() => {
    const geo = new THREE.PlaneGeometry(screen.width, screen.height, 28, 1);
    const pos = geo.attributes.position;
    const halfW = screen.width / 2 || 1;

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const normalized = x / halfW; // -1 to 1
      const zCurve = screen.curveDepth * (normalized * normalized);
      pos.setZ(i, zCurve);
    }

    pos.needsUpdate = true;
    geo.computeVertexNormals();
    return geo;
  }, [screen.width, screen.height, screen.curveDepth]);

  const frameGeometry = useMemo(() => {
    const geo = new THREE.PlaneGeometry(
      screen.width + 0.55,
      screen.height + 0.55,
      28,
      1
    );
    const pos = geo.attributes.position;
    const halfW = (screen.width + 0.55) / 2 || 1;

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const normalized = x / halfW;
      const zCurve = screen.curveDepth * (normalized * normalized);
      pos.setZ(i, zCurve - 0.04);
    }

    pos.needsUpdate = true;
    geo.computeVertexNormals();
    return geo;
  }, [screen.width, screen.height, screen.curveDepth]);

  const curtainGeometry = useMemo(
    () => new THREE.BoxGeometry(1.1, walls.ceilingY, 0.25),
    [walls.ceilingY]
  );

  useEffect(() => {
    return () => {
      screenGeometry.dispose();
      frameGeometry.dispose();
      curtainGeometry.dispose();
    };
  }, [screenGeometry, frameGeometry, curtainGeometry]);

  return (
    <group>
      {/* Black masking frame */}
      <mesh
        geometry={frameGeometry}
        position={[0, screen.centerY, screen.z]}
      >
        <meshStandardMaterial color={palette.canvas} roughness={0.95} />
      </mesh>

      {/* Main illuminated cinema screen */}
      <mesh
        geometry={screenGeometry}
        position={[0, screen.centerY, screen.z]}
      >
        <meshStandardMaterial
          map={texture}
          emissiveMap={texture}
          emissive={texture ? palette.fg : palette.surface}
          emissiveIntensity={texture ? 0.55 : 0.15}
          color={texture ? palette.fg : palette.surface2}
          roughness={0.85}
          metalness={0.02}
        />
      </mesh>

      {/* Proscenium side curtains */}
      <mesh
        geometry={curtainGeometry}
        position={[-(screen.width / 2 + 0.65), walls.ceilingY / 2, screen.z + 0.25]}
        rotation={[0, 0.18, 0]}
      >
        <meshStandardMaterial color={palette.canvas} roughness={0.95} />
      </mesh>
      <mesh
        geometry={curtainGeometry}
        position={[screen.width / 2 + 0.65, walls.ceilingY / 2, screen.z + 0.25]}
        rotation={[0, -0.18, 0]}
      >
        <meshStandardMaterial color={palette.canvas} roughness={0.95} />
      </mesh>

      {/* Soft screen bounce lighting casting onto seats & floor */}
      <pointLight
        position={[0, screen.centerY, screen.z + 3.4]}
        intensity={Math.max(18, screen.width * 2.2)}
        distance={Math.max(22, screen.width * 2.4)}
        decay={1.5}
        color={palette.accent}
      />
      <pointLight
        position={[-screen.width * 0.28, screen.centerY - 0.3, screen.z + 3.0]}
        intensity={Math.max(7, screen.width * 0.9)}
        distance={Math.max(16, screen.width * 1.9)}
        decay={1.6}
        color={palette.fg}
      />
      <pointLight
        position={[screen.width * 0.28, screen.centerY - 0.3, screen.z + 3.0]}
        intensity={Math.max(7, screen.width * 0.9)}
        distance={Math.max(16, screen.width * 1.9)}
        decay={1.6}
        color={palette.fg}
      />
    </group>
  );
}

export default CinemaScreen;
