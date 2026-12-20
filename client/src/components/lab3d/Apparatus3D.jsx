import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text } from '@react-three/drei';
import * as THREE from 'three';

/* ─────────────────────────────────────────────────────────────────────────────
   1.  BEAKER  – borosilicate glass with animated liquid, bubbles, steam & ppt
───────────────────────────────────────────────────────────────────────────── */
export const Beaker3D = ({
  position = [0, 0, 0],
  liquidColor = '#38bdf8',
  liquidLevel = 0.5,
  isSelected = false,
  onClick,
  isBubbling = false,
  isSteaming = false,
  isGoldenRain = false,
  isStirrerOn = false,
  precipitateType = null,
}) => {
  const bubblesRef = useRef([]);
  const goldenFlakesRef = useRef([]);
  const steamRef = useRef([]);
  const stirBarRef = useRef();
  const vortexRef = useRef();

  // Generate bubble data with variable sizes & speeds
  const bubbleData = useMemo(
    () =>
      Array.from({ length: 24 }, () => ({
        x: (Math.random() - 0.5) * 0.72,
        z: (Math.random() - 0.5) * 0.72,
        y: 0.05 + Math.random() * 0.6,
        speed: 0.6 + Math.random() * 0.9,
        size: 0.018 + Math.random() * 0.035,
        wobble: Math.random() * Math.PI * 2,
      })),
    []
  );

  // Generate golden rain / precipitate flakes
  const goldenData = useMemo(
    () =>
      Array.from({ length: 28 }, () => ({
        x: (Math.random() - 0.5) * 0.68,
        z: (Math.random() - 0.5) * 0.68,
        y: 0.15 + Math.random() * 0.8,
        fallSpeed: 0.12 + Math.random() * 0.22,
        rotSpeed: 1 + Math.random() * 3,
        size: 0.02 + Math.random() * 0.028,
      })),
    []
  );

  // Generate steam particles
  const steamData = useMemo(
    () =>
      Array.from({ length: 14 }, (_, i) => ({
        x: (Math.random() - 0.5) * 0.38,
        z: (Math.random() - 0.5) * 0.38,
        y: 1.6 + i * 0.1,
        speed: 0.45 + Math.random() * 0.35,
        drift: (Math.random() - 0.5) * 0.2,
      })),
    []
  );

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;

    // Spin magnetic stir bar
    if (stirBarRef.current && isStirrerOn) {
      stirBarRef.current.rotation.y += delta * 28;
    }

    // Spin vortex
    if (vortexRef.current && isStirrerOn) {
      vortexRef.current.rotation.y += delta * 18;
    }

    // Animate bubbles
    if (isBubbling) {
      bubblesRef.current.forEach((b, i) => {
        if (!b) return;
        b.position.y += bubbleData[i].speed * delta;
        b.position.x += Math.sin(t * 8 + bubbleData[i].wobble) * delta * 0.08;
        if (b.position.y > liquidLevel * 1.35 + 0.05) {
          b.position.y = 0.04;
          b.position.x = (Math.random() - 0.5) * 0.65;
          b.position.z = (Math.random() - 0.5) * 0.65;
        }
      });
    }

    // Animate precipitate flakes (golden rain or curds)
    if (isGoldenRain || precipitateType) {
      goldenFlakesRef.current.forEach((g, i) => {
        if (!g) return;
        g.position.y -= goldenData[i].fallSpeed * delta;
        g.rotation.x += goldenData[i].rotSpeed * delta;
        g.rotation.y += goldenData[i].rotSpeed * delta;
        if (g.position.y < 0.04) {
          g.position.y = liquidLevel * 1.35 + 0.02;
          g.position.x = (Math.random() - 0.5) * 0.65;
          g.position.z = (Math.random() - 0.5) * 0.65;
        }
      });
    }

    // Animate steam & reaction vapor
    if (isSteaming) {
      steamRef.current.forEach((s, i) => {
        if (!s) return;
        s.position.y += steamData[i].speed * delta;
        s.position.x += steamData[i].drift * delta;
        const scale = 1.0 + (s.position.y - 1.6) * 0.8;
        s.scale.set(scale, scale, scale);
        if (s.position.y > 3.0) {
          s.position.y = 1.6;
          s.position.x = (Math.random() - 0.5) * 0.35;
        }
      });
    }
  });

  const glowColor = useMemo(() => new THREE.Color(liquidColor), [liquidColor]);

  // Determine precipitate visual style
  const pptColor = precipitateType === 'white' ? '#f8fafc'
    : precipitateType === 'azure' ? '#38bdf8'
    : precipitateType === 'brown' ? '#b45309'
    : precipitateType === 'green' ? '#16a34a'
    : '#fbbf24'; // golden rain default

  return (
    <group
      position={position}
      onClick={onClick}
      onPointerOver={(e) => {
        e.stopPropagation();
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'default';
      }}
    >
      {/* Selection halo */}
      {isSelected && (
        <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.62, 0.78, 48]} />
          <meshBasicMaterial color="#0ea5e9" transparent opacity={0.65} side={THREE.DoubleSide} />
        </mesh>
      )}

      {/* Glass cylinder body (High transparency borosilicate) */}
      <mesh position={[0, 0.8, 0]}>
        <cylinderGeometry args={[0.58, 0.54, 1.6, 40, 1, true]} />
        <meshPhysicalMaterial
          color="#cce4ff"
          transmission={0.96}
          opacity={1}
          transparent
          roughness={0.03}
          ior={1.52}
          thickness={0.08}
          reflectivity={0.5}
          depthWrite={false}
        />
      </mesh>

      {/* Glass bottom */}
      <mesh position={[0, 0.02, 0]}>
        <cylinderGeometry args={[0.54, 0.54, 0.04, 40]} />
        <meshPhysicalMaterial color="#cce4ff" transmission={0.93} transparent roughness={0.05} depthWrite={false} />
      </mesh>

      {/* Top rim */}
      <mesh position={[0, 1.6, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.58, 0.022, 16, 40]} />
        <meshStandardMaterial color="#90b4c8" roughness={0.1} />
      </mesh>

      {/* Pouring spout */}
      <mesh position={[0.52, 1.6, 0]} rotation={[0, 0, 0.4]}>
        <cylinderGeometry args={[0.04, 0.01, 0.1, 12]} />
        <meshStandardMaterial color="#90b4c8" roughness={0.1} />
      </mesh>

      {/* Graduations & Volume Marks */}
      {[0.3, 0.55, 0.8, 1.05, 1.3].map((y, i) => (
        <mesh key={i} position={[0.555, y, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.003, 0.003, i % 2 === 0 ? 0.18 : 0.1, 8]} />
          <meshBasicMaterial color="#88b8d8" />
        </mesh>
      ))}

      {/* Pyrex Lab Brand Label Text */}
      <Text
        position={[0.54, 1.15, 0]}
        rotation={[0, Math.PI / 2, 0]}
        fontSize={0.045}
        color="#bae6fd"
        anchorX="center"
        anchorY="middle"
      >
        PYREX 250mL
      </Text>

      {/* Liquid Body */}
      {liquidLevel > 0.04 && (
        <mesh position={[0, (liquidLevel * 1.4) / 2 + 0.04, 0]}>
          <cylinderGeometry args={[0.52, 0.51, liquidLevel * 1.4, 40]} />
          <meshStandardMaterial
            color={liquidColor}
            transparent
            opacity={0.88}
            roughness={0.08}
            emissive={glowColor}
            emissiveIntensity={0.25}
          />
        </mesh>
      )}

      {/* Liquid Meniscus */}
      {liquidLevel > 0.04 && (
        <mesh position={[0, liquidLevel * 1.4 + 0.04, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.52, 40]} />
          <meshStandardMaterial
            color={liquidColor}
            transparent
            opacity={0.82}
            roughness={0.05}
            emissive={glowColor}
            emissiveIntensity={0.22}
          />
        </mesh>
      )}

      {/* Swirling Liquid Vortex Funnel when Stirrer is Active */}
      {isStirrerOn && liquidLevel > 0.12 && (
        <group position={[0, liquidLevel * 1.4 + 0.038, 0]} ref={vortexRef}>
          <mesh rotation={[Math.PI, 0, 0]}>
            <coneGeometry args={[0.24, Math.min(0.38, liquidLevel * 0.75), 24, 1, true]} />
            <meshStandardMaterial color={liquidColor} transparent opacity={0.65} roughness={0.08} />
          </mesh>
        </group>
      )}

      {/* Magnetic PTFE Stir Bar at Bottom */}
      <group position={[0, 0.045, 0]} ref={stirBarRef}>
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <capsuleGeometry args={[0.024, 0.22, 10, 10]} />
          <meshStandardMaterial color="#ffffff" roughness={0.2} metalness={0.1} />
        </mesh>
      </group>

      {/* Animated Reaction Bubbles */}
      {isBubbling &&
        bubbleData.map((bd, i) => (
          <mesh
            key={i}
            ref={(el) => (bubblesRef.current[i] = el)}
            position={[bd.x, bd.y, bd.z]}
          >
            <sphereGeometry args={[bd.size, 10, 10]} />
            <meshPhysicalMaterial color="#ffffff" transmission={0.85} transparent opacity={0.75} roughness={0} />
          </mesh>
        ))}

      {/* Precipitate Crystals (Golden Rain / Settling Curds) */}
      {(isGoldenRain || precipitateType) &&
        goldenData.map((gd, i) => (
          <mesh
            key={i}
            ref={(el) => (goldenFlakesRef.current[i] = el)}
            position={[gd.x, gd.y, gd.z]}
          >
            <boxGeometry args={[gd.size, gd.size * 0.4, gd.size]} />
            <meshStandardMaterial
              color={pptColor}
              emissive={pptColor}
              emissiveIntensity={0.6}
              metalness={isGoldenRain ? 0.8 : 0.2}
              roughness={0.3}
            />
          </mesh>
        ))}

      {/* Rising Steam & Reaction Vapor */}
      {isSteaming &&
        steamData.map((sd, i) => (
          <mesh
            key={i}
            ref={(el) => (steamRef.current[i] = el)}
            position={[sd.x, sd.y, sd.z]}
          >
            <sphereGeometry args={[0.08 + (i % 3) * 0.025, 8, 8]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={0.25} />
          </mesh>
        ))}
    </group>
  );
};

/* ─────────────────────────────────────────────────────────────────────────────
   2.  CONICAL FLASK (ERLENMEYER)
───────────────────────────────────────────────────────────────────────────── */
export const ConicalFlask3D = ({
  position = [0, 0, 0],
  liquidColor = '#e0f2fe',
  liquidLevel = 0.4,
  onClick,
}) => {
  const glowColor = useMemo(() => new THREE.Color(liquidColor), [liquidColor]);
  return (
    <group
      position={position}
      onClick={onClick}
      onPointerOver={(e) => {
        e.stopPropagation();
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'default';
      }}
    >
      <mesh position={[0, 0.55, 0]}>
        <cylinderGeometry args={[0.28, 0.78, 1.1, 40, 1, true]} />
        <meshPhysicalMaterial color="#cce4ff" transmission={0.95} transparent roughness={0.05} ior={1.5} thickness={0.08} depthWrite={false} />
      </mesh>
      <mesh position={[0, 1.3, 0]}>
        <cylinderGeometry args={[0.2, 0.2, 0.5, 32, 1, true]} />
        <meshPhysicalMaterial color="#cce4ff" transmission={0.95} transparent roughness={0.05} depthWrite={false} />
      </mesh>
      <mesh position={[0, 1.56, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.21, 0.02, 16, 32]} />
        <meshStandardMaterial color="#90b4c8" roughness={0.1} />
      </mesh>
      <mesh position={[0, 0.02, 0]}>
        <cylinderGeometry args={[0.78, 0.78, 0.04, 40]} />
        <meshPhysicalMaterial color="#cce4ff" transmission={0.9} transparent depthWrite={false} />
      </mesh>
      {liquidLevel > 0.04 && (
        <mesh position={[0, (liquidLevel * 0.95) / 2 + 0.02, 0]}>
          <cylinderGeometry
            args={[0.78 - (0.78 - 0.28) * liquidLevel, 0.76, liquidLevel * 0.95, 40]}
          />
          <meshStandardMaterial
            color={liquidColor}
            transparent
            opacity={0.88}
            roughness={0.05}
            emissive={glowColor}
            emissiveIntensity={0.25}
          />
        </mesh>
      )}
    </group>
  );
};

/* ─────────────────────────────────────────────────────────────────────────────
   3.  BURETTE + RETORT STAND
───────────────────────────────────────────────────────────────────────────── */
export const BuretteStand3D = ({
  position = [0, 0, 0],
  isDispensing = false,
  buretteLiquidColor = '#0284c7',
  onClick,
}) => {
  const dropRef = useRef();
  useFrame((_, delta) => {
    if (dropRef.current && isDispensing) {
      dropRef.current.position.y -= delta * 4;
      if (dropRef.current.position.y < 1.35) dropRef.current.position.y = 2.05;
    }
  });

  return (
    <group
      position={position}
      onClick={onClick}
      onPointerOver={(e) => {
        e.stopPropagation();
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'default';
      }}
    >
      {/* Base */}
      <mesh position={[0, 0.06, 0]}>
        <boxGeometry args={[1.5, 0.12, 0.9]} />
        <meshStandardMaterial color="#2d3a4a" roughness={0.35} metalness={0.75} />
      </mesh>
      {/* Rod */}
      <mesh position={[-0.48, 2.6, 0]}>
        <cylinderGeometry args={[0.038, 0.038, 5.2, 18]} />
        <meshStandardMaterial color="#94a3b8" roughness={0.15} metalness={0.95} />
      </mesh>
      {/* Clamps */}
      <mesh position={[-0.3, 3.3, 0]}>
        <boxGeometry args={[0.55, 0.12, 0.12]} />
        <meshStandardMaterial color="#475569" metalness={0.7} />
      </mesh>
      <mesh position={[-0.3, 2.2, 0]}>
        <boxGeometry args={[0.55, 0.12, 0.12]} />
        <meshStandardMaterial color="#475569" metalness={0.7} />
      </mesh>

      {/* Burette Tube */}
      <group position={[0.06, 3.05, 0]}>
        <mesh>
          <cylinderGeometry args={[0.072, 0.072, 2.9, 18, 1, true]} />
          <meshPhysicalMaterial color="#cce4ff" transmission={0.97} transparent roughness={0.02} thickness={0.04} />
        </mesh>
        <mesh position={[0, -0.22, 0]}>
          <cylinderGeometry args={[0.063, 0.063, 2.2, 18]} />
          <meshStandardMaterial color={buretteLiquidColor} transparent opacity={0.78} roughness={0.05} />
        </mesh>
        <mesh position={[0, -1.5, 0]}>
          <cylinderGeometry args={[0.055, 0.055, 0.13, 18]} />
          <meshStandardMaterial color="#e2e8f0" roughness={0.2} />
        </mesh>
        <mesh position={[0.1, -1.5, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.028, 0.028, 0.22, 12]} />
          <meshStandardMaterial color="#ef4444" roughness={0.2} metalness={0.3} />
        </mesh>
        <mesh position={[0, -1.62, 0]}>
          <coneGeometry args={[0.042, 0.18, 16]} />
          <meshPhysicalMaterial color="#cce4ff" transmission={0.94} transparent />
        </mesh>
      </group>

      {/* Animated Drop */}
      {isDispensing && (
        <mesh ref={dropRef} position={[0.06, 1.98, 0]}>
          <sphereGeometry args={[0.038, 14, 14]} />
          <meshStandardMaterial color={buretteLiquidColor} roughness={0.05} />
        </mesh>
      )}
    </group>
  );
};

/* ─────────────────────────────────────────────────────────────────────────────
   4.  BUNSEN BURNER
───────────────────────────────────────────────────────────────────────────── */
export const BunsenBurner3D = ({
  position = [0, 0, 0],
  isLit = false,
  flameType = 'roaring',
  onClick,
}) => {
  const flameRef = useRef();
  const innerRef = useRef();
  const lightRef = useRef();

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (flameRef.current && isLit) {
      flameRef.current.scale.y = 1.0 + Math.sin(t * 20) * 0.14;
      flameRef.current.scale.x = 1.0 + Math.cos(t * 16) * 0.09;
      flameRef.current.position.x = Math.sin(t * 8) * 0.01;
    }
    if (innerRef.current && isLit) {
      innerRef.current.scale.y = 1.0 + Math.sin(t * 25 + 1) * 0.18;
    }
    if (lightRef.current && isLit) {
      lightRef.current.intensity = 2.2 + Math.sin(t * 18) * 0.7;
    }
  });

  const flameColor = flameType === 'roaring' ? '#38bdf8' : '#fbbf24';

  return (
    <group
      position={position}
      onClick={onClick}
      onPointerOver={(e) => {
        e.stopPropagation();
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'default';
      }}
    >
      <mesh position={[0, 0.06, 0]}>
        <cylinderGeometry args={[0.44, 0.48, 0.12, 28]} />
        <meshStandardMaterial color="#2a3444" roughness={0.42} metalness={0.82} />
      </mesh>
      <mesh position={[0.32, 0.09, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.033, 0.033, 0.28, 12]} />
        <meshStandardMaterial color="#ca8a04" roughness={0.25} metalness={0.92} />
      </mesh>
      <mesh position={[0, 0.28, 0]}>
        <cylinderGeometry args={[0.135, 0.14, 0.14, 22]} />
        <meshStandardMaterial color="#64748b" metalness={0.75} roughness={0.3} />
      </mesh>
      <mesh position={[0, 0.82, 0]}>
        <cylinderGeometry args={[0.092, 0.092, 0.96, 22]} />
        <meshStandardMaterial color="#94a3b8" roughness={0.2} metalness={0.88} />
      </mesh>
      <mesh position={[0, 1.31, 0]}>
        <cylinderGeometry args={[0.1, 0.1, 0.05, 22]} />
        <meshStandardMaterial color="#475569" metalness={0.92} />
      </mesh>

      {/* Flame */}
      {isLit && (
        <group position={[0, 1.62, 0]}>
          <group ref={flameRef}>
            <mesh>
              <coneGeometry args={[0.19, 0.7, 18]} />
              <meshBasicMaterial color={flameColor} transparent opacity={0.82} />
            </mesh>
            <mesh ref={innerRef} position={[0, -0.06, 0]}>
              <coneGeometry args={[0.095, 0.38, 18]} />
              <meshBasicMaterial color="#e0f9ff" transparent opacity={0.95} />
            </mesh>
            <mesh position={[0, -0.12, 0]}>
              <coneGeometry args={[0.04, 0.18, 14]} />
              <meshBasicMaterial color="#ffffff" transparent opacity={1} />
            </mesh>
          </group>
          <pointLight ref={lightRef} color={flameColor} intensity={2.2} distance={4.5} decay={2} />
        </group>
      )}
    </group>
  );
};

/* ─────────────────────────────────────────────────────────────────────────────
   5.  TRIPOD + WIRE GAUZE
───────────────────────────────────────────────────────────────────────────── */
export const TripodGauze3D = ({ position = [0, 0, 0], isHot = false }) => (
  <group position={position}>
    {[0, (2 * Math.PI) / 3, (4 * Math.PI) / 3].map((angle, i) => (
      <mesh
        key={i}
        position={[Math.cos(angle) * 0.47, 0.72, Math.sin(angle) * 0.47]}
        rotation={[0.12 * Math.sin(angle), 0, -0.12 * Math.cos(angle)]}
      >
        <cylinderGeometry args={[0.028, 0.028, 1.44, 12]} />
        <meshStandardMaterial color="#1e293b" metalness={0.82} roughness={0.38} />
      </mesh>
    ))}
    <mesh position={[0, 1.44, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[0.49, 0.04, 16, 26]} />
      <meshStandardMaterial color="#334155" metalness={0.82} />
    </mesh>
    <mesh position={[0, 1.49, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[1.05, 1.05]} />
      <meshStandardMaterial color={isHot ? "#f97316" : "#94a3b8"} wireframe roughness={0.3} />
    </mesh>
    {/* Ceramic Center Disc (Incandescent glow when heating) */}
    <mesh position={[0, 1.492, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <circleGeometry args={[0.36, 26]} />
      <meshStandardMaterial
        color={isHot ? "#ef4444" : "#f1f5f9"}
        emissive={isHot ? "#ea580c" : "#000000"}
        emissiveIntensity={isHot ? 0.95 : 0}
        roughness={0.85}
      />
    </mesh>
  </group>
);

/* ─────────────────────────────────────────────────────────────────────────────
   6.  DIGITAL WEIGHING BALANCE
───────────────────────────────────────────────────────────────────────────── */
export const DigitalScale3D = ({
  position = [0, 0, 0],
  displayedWeight = '0.000 g',
  onClick,
}) => (
  <group
    position={position}
    onClick={onClick}
    onPointerOver={(e) => {
      e.stopPropagation();
      document.body.style.cursor = 'pointer';
    }}
    onPointerOut={() => {
      document.body.style.cursor = 'default';
    }}
  >
    <mesh position={[0, 0.16, 0]}>
      <boxGeometry args={[1.35, 0.3, 1.25]} />
      <meshStandardMaterial color="#ecf0f6" roughness={0.18} />
    </mesh>
    <mesh position={[0, 0.33, 0]}>
      <cylinderGeometry args={[0.48, 0.48, 0.028, 36]} />
      <meshStandardMaterial color="#dde4ed" metalness={0.92} roughness={0.12} />
    </mesh>
    <mesh position={[0, 0.24, 0.56]} rotation={[-0.28, 0, 0]}>
      <boxGeometry args={[0.78, 0.22, 0.04]} />
      <meshStandardMaterial color="#0f172a" roughness={0.3} />
    </mesh>
    <mesh position={[0, 0.24, 0.58]} rotation={[-0.28, 0, 0]}>
      <boxGeometry args={[0.72, 0.16, 0.01]} />
      <meshStandardMaterial color="#0d2a1a" emissive="#0d2a1a" emissiveIntensity={1} roughness={0} />
    </mesh>
    <Text
      position={[0, 0.25, 0.6]}
      rotation={[-0.28, 0, 0]}
      fontSize={0.085}
      color="#10b981"
      anchorX="center"
      anchorY="middle"
    >
      {displayedWeight}
    </Text>
  </group>
);

/* ─────────────────────────────────────────────────────────────────────────────
   7.  DIGITAL pH METER
───────────────────────────────────────────────────────────────────────────── */
export const DigitalPHMeter3D = ({
  position = [0, 0, 0],
  phReading = '7.00',
  onClick,
}) => {
  const phNum = parseFloat(phReading);
  const screenColor = phNum < 6 ? '#ef4444' : phNum > 8 ? '#3b82f6' : '#10b981';

  return (
    <group
      position={position}
      onClick={onClick}
      onPointerOver={(e) => {
        e.stopPropagation();
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'default';
      }}
    >
      <mesh position={[0, 0.22, 0]} rotation={[-0.22, 0, 0]}>
        <boxGeometry args={[0.95, 0.28, 0.78]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.28} />
      </mesh>
      <mesh position={[0, 0.3, 0.14]} rotation={[-0.22, 0, 0]}>
        <boxGeometry args={[0.65, 0.26, 0.03]} />
        <meshStandardMaterial color="#0f172a" roughness={0.3} />
      </mesh>
      <mesh position={[0, 0.3, 0.165]} rotation={[-0.22, 0, 0]}>
        <boxGeometry args={[0.6, 0.2, 0.01]} />
        <meshStandardMaterial color="#061020" emissive="#061020" emissiveIntensity={1} roughness={0} />
      </mesh>
      <Text position={[0, 0.32, 0.18]} rotation={[-0.22, 0, 0]} fontSize={0.1} color={screenColor} anchorX="center" anchorY="middle">
        {`pH ${phReading}`}
      </Text>
      <mesh position={[0.46, 0.65, 0]}>
        <cylinderGeometry args={[0.022, 0.022, 0.85, 12]} />
        <meshStandardMaterial color="#64748b" metalness={0.82} />
      </mesh>
      <mesh position={[0.66, 0.85, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.022, 0.022, 0.42, 12]} />
        <meshStandardMaterial color="#64748b" metalness={0.82} />
      </mesh>
      <mesh position={[0.86, 0.56, 0]}>
        <cylinderGeometry args={[0.026, 0.026, 0.65, 14]} />
        <meshPhysicalMaterial color="#bae6fd" transmission={0.9} transparent roughness={0.05} />
      </mesh>
      <mesh position={[0.86, 0.22, 0]}>
        <sphereGeometry args={[0.04, 14, 14]} />
        <meshPhysicalMaterial color="#38bdf8" transmission={0.85} transparent roughness={0.05} />
      </mesh>
    </group>
  );
};

/* ─────────────────────────────────────────────────────────────────────────────
   8.  TEST TUBE RACK
───────────────────────────────────────────────────────────────────────────── */
export const TestTubeRack3D = ({ position = [0, 0, 0], onSelectTube, onClick }) => {
  const tubes = [
    { key: 'hcl', color: '#ef4444', label: 'HCl' },
    { key: 'fe_chloride', color: '#ca8a04', label: 'Fe³⁺' },
    { key: 'kscn', color: '#dc2626', label: 'KSCN' },
    { key: 'nickel_sulfate', color: '#16a34a', label: 'Ni²⁺' },
    { key: 'cu_sulfate', color: '#0284c7', label: 'Cu²⁺' },
    { key: 'kmno4', color: '#7e22ce', label: 'KMnO₄' },
    { key: 'phenolphthalein', color: '#ec4899', label: 'Ind.' },
    { key: 'potassium_iodide', color: '#eab308', label: 'KI' },
  ];

  return (
    <group position={position} onClick={onClick}>
      <mesh position={[0, 0.62, 0]}>
        <boxGeometry args={[1.9, 0.05, 0.38]} />
        <meshStandardMaterial color="#d97706" roughness={0.65} />
      </mesh>
      <mesh position={[0, 0.06, 0]}>
        <boxGeometry args={[1.9, 0.07, 0.38]} />
        <meshStandardMaterial color="#b45309" roughness={0.65} />
      </mesh>
      {[-0.9, 0.9].map((x, i) => (
        <mesh key={i} position={[x, 0.34, 0]}>
          <boxGeometry args={[0.055, 0.62, 0.38]} />
          <meshStandardMaterial color="#b45309" roughness={0.65} />
        </mesh>
      ))}

      {tubes.map((t, i) => {
        const x = -0.78 + i * 0.22;
        return (
          <group
            key={i}
            position={[x, 0.5, 0]}
            onClick={(e) => {
              if (onSelectTube) {
                e.stopPropagation();
                onSelectTube(t.key);
              }
            }}
            onPointerOver={(e) => {
              e.stopPropagation();
              document.body.style.cursor = 'pointer';
            }}
            onPointerOut={() => {
              document.body.style.cursor = 'default';
            }}
          >
            <mesh>
              <cylinderGeometry args={[0.056, 0.056, 0.82, 18, 1, true]} />
              <meshPhysicalMaterial color="#cce4ff" transmission={0.93} transparent roughness={0.06} />
            </mesh>
            <mesh position={[0, -0.41, 0]}>
              <sphereGeometry args={[0.055, 18, 9, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} />
              <meshPhysicalMaterial color="#cce4ff" transmission={0.93} transparent />
            </mesh>
            <mesh position={[0, -0.18, 0]}>
              <cylinderGeometry args={[0.049, 0.049, 0.38, 18]} />
              <meshStandardMaterial color={t.color} transparent opacity={0.87} roughness={0.08} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};

/* ─────────────────────────────────────────────────────────────────────────────
   9.  REAGENT BOTTLE
───────────────────────────────────────────────────────────────────────────── */
export const ChemicalBottle3D = ({
  position = [0, 0, 0],
  label = 'HCl',
  isAmber = true,
  liquidColor,
  onClick,
}) => {
  const bodyColor = isAmber ? '#78350f' : (liquidColor || '#cce4ff');
  const transmission = isAmber ? 0.45 : 0.88;

  // Determine hazard stripe color based on chemical type
  const stripeColor = label.includes('HCl') ? '#ef4444'
    : label.includes('NaOH') ? '#3b82f6'
    : label.includes('FeCl') ? '#f59e0b'
    : label.includes('KSCN') ? '#dc2626'
    : label.includes('CuSO') ? '#0284c7'
    : label.includes('KI') ? '#eab308'
    : '#0ea5e9';

  return (
    <group
      position={position}
      onClick={onClick}
      onPointerOver={(e) => {
        e.stopPropagation();
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'default';
      }}
    >
      <mesh position={[0, 0.47, 0]}>
        <cylinderGeometry args={[0.27, 0.27, 0.9, 22]} />
        <meshPhysicalMaterial color={bodyColor} transmission={transmission} transparent roughness={0.14} />
      </mesh>
      <mesh position={[0, 0.97, 0]}>
        <cylinderGeometry args={[0.15, 0.26, 0.2, 22]} />
        <meshPhysicalMaterial color={bodyColor} transmission={transmission * 0.8} transparent />
      </mesh>
      <mesh position={[0, 1.1, 0]}>
        <cylinderGeometry args={[0.13, 0.13, 0.12, 22, 1, true]} />
        <meshPhysicalMaterial color={bodyColor} transmission={0.85} transparent />
      </mesh>
      <mesh position={[0, 1.22, 0]}>
        <cylinderGeometry args={[0.15, 0.15, 0.12, 22]} />
        <meshStandardMaterial color="#0f172a" roughness={0.28} />
      </mesh>

      {/* Front Label Plate (High Contrast Lab Label) */}
      <group position={[0, 0.47, 0.275]}>
        <mesh position={[0, 0, 0]}>
          <planeGeometry args={[0.42, 0.46]} />
          <meshStandardMaterial color="#ffffff" roughness={0.35} />
        </mesh>
        <mesh position={[0, 0.18, 0.002]}>
          <planeGeometry args={[0.42, 0.07]} />
          <meshBasicMaterial color={stripeColor} />
        </mesh>
        <Text
          position={[0, -0.015, 0.004]}
          fontSize={0.082}
          color="#090d16"
          anchorX="center"
          anchorY="middle"
          fontWeight={800}
        >
          {label}
        </Text>
        <Text
          position={[0, -0.14, 0.004]}
          fontSize={0.038}
          color="#475569"
          anchorX="center"
          anchorY="middle"
          fontWeight={600}
        >
          ANALYTICAL GRADE
        </Text>
      </group>

      {/* Back Label Plate for 360 degree visibility */}
      <group position={[0, 0.47, -0.275]} rotation={[0, Math.PI, 0]}>
        <mesh position={[0, 0, 0]}>
          <planeGeometry args={[0.42, 0.46]} />
          <meshStandardMaterial color="#ffffff" roughness={0.35} />
        </mesh>
        <mesh position={[0, 0.18, 0.002]}>
          <planeGeometry args={[0.42, 0.07]} />
          <meshBasicMaterial color={stripeColor} />
        </mesh>
        <Text
          position={[0, -0.015, 0.004]}
          fontSize={0.082}
          color="#090d16"
          anchorX="center"
          anchorY="middle"
          fontWeight={800}
        >
          {label}
        </Text>
        <Text
          position={[0, -0.14, 0.004]}
          fontSize={0.038}
          color="#475569"
          anchorX="center"
          anchorY="middle"
          fontWeight={600}
        >
          ANALYTICAL GRADE
        </Text>
      </group>
    </group>
  );
};

/* ─────────────────────────────────────────────────────────────────────────────
   10. WASH BOTTLE
───────────────────────────────────────────────────────────────────────────── */
export const WashBottle3D = ({ position = [0, 0, 0], onClick }) => (
  <group
    position={position}
    onClick={onClick}
    onPointerOver={(e) => {
      e.stopPropagation();
      document.body.style.cursor = 'pointer';
    }}
    onPointerOut={() => {
      document.body.style.cursor = 'default';
    }}
  >
    <mesh position={[0, 0.52, 0]}>
      <cylinderGeometry args={[0.29, 0.29, 1.0, 22]} />
      <meshPhysicalMaterial color="#e0f2fe" transmission={0.75} transparent roughness={0.18} />
    </mesh>
    <mesh position={[0, 1.07, 0]}>
      <cylinderGeometry args={[0.18, 0.28, 0.15, 22]} />
      <meshPhysicalMaterial color="#e0f2fe" transmission={0.75} transparent />
    </mesh>
    <mesh position={[0, 1.2, 0]}>
      <cylinderGeometry args={[0.19, 0.19, 0.18, 22]} />
      <meshStandardMaterial color="#0284c7" roughness={0.28} />
    </mesh>
    <mesh position={[0.14, 1.42, 0]} rotation={[0, 0, -0.38]}>
      <cylinderGeometry args={[0.022, 0.022, 0.46, 12]} />
      <meshStandardMaterial color="#0ea5e9" roughness={0.18} />
    </mesh>
    <Text position={[0, 0.52, 0.294]} fontSize={0.065} color="#0284c7" anchorX="center" anchorY="middle">
      {'H₂O\nPure'}
    </Text>
  </group>
);

/* ─────────────────────────────────────────────────────────────────────────────
   11.  ROUND-BOTTOM FLASK
───────────────────────────────────────────────────────────────────────────── */
export const RoundBottomFlask3D = ({
  position = [0, 0, 0],
  liquidColor = '#a3e635',
  liquidLevel = 0.4,
  onClick,
}) => (
  <group
    position={position}
    onClick={onClick}
    onPointerOver={(e) => {
      e.stopPropagation();
      document.body.style.cursor = 'pointer';
    }}
    onPointerOut={() => {
      document.body.style.cursor = 'default';
    }}
  >
    <mesh position={[0, 0.65, 0]}>
      <sphereGeometry args={[0.62, 36, 36]} />
      <meshPhysicalMaterial color="#cce4ff" transmission={0.95} transparent roughness={0.04} ior={1.5} thickness={0.08} depthWrite={false} />
    </mesh>
    <mesh position={[0, 1.42, 0]}>
      <cylinderGeometry args={[0.18, 0.18, 0.56, 28, 1, true]} />
      <meshPhysicalMaterial color="#cce4ff" transmission={0.95} transparent roughness={0.04} depthWrite={false} />
    </mesh>
    <mesh position={[0, 1.7, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[0.19, 0.02, 16, 28]} />
      <meshStandardMaterial color="#90b4c8" roughness={0.1} />
    </mesh>
    {liquidLevel > 0.04 && (
      <mesh position={[0, liquidLevel * 0.82 - 0.08, 0]}>
        <sphereGeometry args={[0.59 * liquidLevel, 36, 18, 0, Math.PI * 2, 0, Math.PI / 2 + 0.5]} />
        <meshStandardMaterial color={liquidColor} transparent opacity={0.88} roughness={0.05} emissive={liquidColor} emissiveIntensity={0.25} />
      </mesh>
    )}
  </group>
);

/* ─────────────────────────────────────────────────────────────────────────────
   12.  REFLUX CONDENSER
───────────────────────────────────────────────────────────────────────────── */
export const CondenserTube3D = ({ position = [0, 0, 0] }) => (
  <group position={position}>
    <mesh position={[0, 1.0, 0]}>
      <cylinderGeometry args={[0.15, 0.15, 1.95, 20, 1, true]} />
      <meshPhysicalMaterial color="#cce4ff" transmission={0.92} transparent roughness={0.05} />
    </mesh>
    <mesh position={[0, 1.0, 0]}>
      <cylinderGeometry args={[0.07, 0.07, 2.0, 20, 1, true]} />
      <meshPhysicalMaterial color="#cce4ff" transmission={0.95} transparent roughness={0.03} />
    </mesh>
    {[0.3, 1.6].map((y, i) => (
      <mesh key={i} position={[0.17, y, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.03, 0.03, 0.18, 10]} />
        <meshStandardMaterial color="#64748b" metalness={0.7} />
      </mesh>
    ))}
    {[0.02, 1.98].map((y, i) => (
      <mesh key={i} position={[0, y, 0]}>
        <cylinderGeometry args={[0.18, 0.18, 0.06, 20]} />
        <meshStandardMaterial color="#90b4c8" roughness={0.1} />
      </mesh>
    ))}
  </group>
);

/* ─────────────────────────────────────────────────────────────────────────────
   13.  THERMOMETER
───────────────────────────────────────────────────────────────────────────── */
export const Thermometer3D = ({ position = [0, 0, 0], tempValue = 25, onClick }) => {
  const fillHeight = Math.min(1.0, Math.max(0.05, tempValue / 120));
  return (
    <group
      position={position}
      onClick={onClick}
      onPointerOver={(e) => {
        e.stopPropagation();
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'default';
      }}
    >
      <mesh position={[0, 0.85, 0]}>
        <cylinderGeometry args={[0.04, 0.04, 1.7, 14, 1, true]} />
        <meshPhysicalMaterial color="#cce4ff" transmission={0.95} transparent roughness={0.04} />
      </mesh>
      <mesh position={[0, 0.0, 0]}>
        <sphereGeometry args={[0.09, 18, 18]} />
        <meshPhysicalMaterial color="#cce4ff" transmission={0.9} transparent roughness={0.05} />
      </mesh>
      <mesh position={[0, fillHeight * 0.88, 0]}>
        <cylinderGeometry args={[0.028, 0.028, fillHeight * 1.6, 14]} />
        <meshStandardMaterial color="#ef4444" roughness={0.05} />
      </mesh>
      <mesh position={[0, 0.0, 0]}>
        <sphereGeometry args={[0.07, 14, 14]} />
        <meshStandardMaterial color="#ef4444" roughness={0.05} />
      </mesh>
      <Text position={[0.12, 0.9, 0]} fontSize={0.08} color="#e2e8f0" anchorX="left" anchorY="middle">
        {`${Math.round(tempValue)}°C`}
      </Text>
    </group>
  );
};

/* ─────────────────────────────────────────────────────────────────────────────
   14.  MAGNETIC STIRRER
───────────────────────────────────────────────────────────────────────────── */
export const MagneticStirrer3D = ({ position = [0, 0, 0], isRunning = false, onClick }) => {
  const barRef = useRef();
  useFrame((_, delta) => {
    if (barRef.current && isRunning) {
      barRef.current.rotation.y += delta * 12;
    }
  });
  return (
    <group
      position={position}
      onClick={onClick}
      onPointerOver={(e) => {
        e.stopPropagation();
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'default';
      }}
    >
      <mesh position={[0, 0.12, 0]}>
        <boxGeometry args={[1.1, 0.22, 0.95]} />
        <meshStandardMaterial color="#1e293b" roughness={0.28} />
      </mesh>
      <mesh position={[0, 0.24, 0]}>
        <cylinderGeometry args={[0.44, 0.44, 0.04, 32]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.3} />
      </mesh>
      <mesh position={[0.35, 0.18, 0.4]}>
        <cylinderGeometry args={[0.07, 0.07, 0.06, 16]} />
        <meshStandardMaterial color="#0284c7" roughness={0.2} />
      </mesh>
      <mesh ref={barRef} position={[0, 0.27, 0]}>
        <capsuleGeometry args={[0.04, 0.28, 8, 14]} />
        <meshStandardMaterial color="#64748b" metalness={0.95} roughness={0.12} />
      </mesh>
    </group>
  );
};

/* ─────────────────────────────────────────────────────────────────────────────
   15.  SEPARATING FUNNEL
───────────────────────────────────────────────────────────────────────────── */
export const SeparatingFunnel3D = ({ position = [0, 0, 0], topColor = '#3b82f6', bottomColor = '#fbbf24', onClick }) => (
  <group
    position={position}
    onClick={onClick}
    onPointerOver={(e) => {
      e.stopPropagation();
      document.body.style.cursor = 'pointer';
    }}
    onPointerOut={() => {
      document.body.style.cursor = 'default';
    }}
  >
    <mesh position={[0, 1.0, 0]}>
      <sphereGeometry args={[0.52, 32, 32]} />
      <meshPhysicalMaterial color="#cce4ff" transmission={0.94} transparent roughness={0.05} ior={1.5} />
    </mesh>
    <mesh position={[0, 1.12, 0]}>
      <cylinderGeometry args={[0.48, 0.48, 0.22, 32]} />
      <meshStandardMaterial color={topColor} transparent opacity={0.75} roughness={0.08} />
    </mesh>
    <mesh position={[0, 0.72, 0]}>
      <cylinderGeometry args={[0.44, 0.1, 0.4, 32]} />
      <meshStandardMaterial color={bottomColor} transparent opacity={0.8} roughness={0.08} />
    </mesh>
    <mesh position={[0, 1.56, 0]}>
      <cylinderGeometry args={[0.14, 0.14, 0.32, 20, 1, true]} />
      <meshPhysicalMaterial color="#cce4ff" transmission={0.95} transparent roughness={0.04} />
    </mesh>
    <mesh position={[0, 0.42, 0]}>
      <cylinderGeometry args={[0.06, 0.06, 0.16, 16]} />
      <meshStandardMaterial color="#e2e8f0" roughness={0.2} />
    </mesh>
    <mesh position={[0.1, 0.42, 0]} rotation={[0, 0, Math.PI / 2]}>
      <cylinderGeometry args={[0.03, 0.03, 0.22, 10]} />
      <meshStandardMaterial color="#ef4444" roughness={0.2} />
    </mesh>
    <mesh position={[0, 0.22, 0]}>
      <cylinderGeometry args={[0.04, 0.04, 0.28, 14]} />
      <meshPhysicalMaterial color="#cce4ff" transmission={0.95} transparent roughness={0.04} />
    </mesh>
  </group>
);

/* ─────────────────────────────────────────────────────────────────────────────
   16.  LAB SAFETY GOGGLES (Polycarbonate Splash Goggles)
───────────────────────────────────────────────────────────────────────────── */
export const SafetyGoggles3D = ({ position = [0, 0, 0], rotation = [0, 0, 0], onClick }) => (
  <group
    position={position}
    rotation={rotation}
    onClick={onClick}
    onPointerOver={(e) => {
      e.stopPropagation();
      document.body.style.cursor = 'pointer';
    }}
    onPointerOut={() => {
      document.body.style.cursor = 'default';
    }}
  >
    {/* Blue Flexible Silicone/PVC Frame */}
    <mesh position={[0, 0.08, 0]}>
      <boxGeometry args={[0.65, 0.22, 0.26]} />
      <meshStandardMaterial color="#0284c7" roughness={0.4} />
    </mesh>
    {/* Inner Cutout (Mask shape) */}
    <mesh position={[0, 0.08, -0.04]}>
      <boxGeometry args={[0.54, 0.18, 0.22]} />
      <meshStandardMaterial color="#0369a1" roughness={0.5} />
    </mesh>
    {/* Clear Polycarbonate Panoramic Front Lens */}
    <mesh position={[0, 0.08, 0.13]}>
      <boxGeometry args={[0.6, 0.2, 0.02]} />
      <meshPhysicalMaterial
        color="#cce4ff"
        transmission={0.96}
        transparent
        opacity={0.4}
        roughness={0.02}
        reflectivity={0.6}
        ior={1.54}
      />
    </mesh>
    {/* Elastic Head Strap */}
    <mesh position={[0, 0.08, -0.22]} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[0.26, 0.015, 12, 32]} />
      <meshStandardMaterial color="#0f172a" roughness={0.9} />
    </mesh>
  </group>
);

/* ─────────────────────────────────────────────────────────────────────────────
   17.  MICROPIPETTE CAROUSEL STAND (With P1000, P200, P20)
───────────────────────────────────────────────────────────────────────────── */
export const MicropipetteStand3D = ({ position = [0, 0, 0], onClick }) => {
  const pipettes = [
    { label: 'P1000', color: '#2563eb', angle: 0 },
    { label: 'P200',  color: '#eab308', angle: (2 * Math.PI) / 3 },
    { label: 'P20',   color: '#64748b', angle: (4 * Math.PI) / 3 },
  ];

  return (
    <group
      position={position}
      onClick={onClick}
      onPointerOver={(e) => {
        e.stopPropagation();
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'default';
      }}
    >
      {/* Weighted Heavy Circular Base */}
      <mesh position={[0, 0.03, 0]}>
        <cylinderGeometry args={[0.42, 0.45, 0.06, 32]} />
        <meshStandardMaterial color="#1e293b" metalness={0.8} roughness={0.2} />
      </mesh>
      {/* Chrome Vertical Support Pole */}
      <mesh position={[0, 0.85, 0]}>
        <cylinderGeometry args={[0.03, 0.03, 1.6, 20]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.95} roughness={0.1} />
      </mesh>
      {/* Rotating Carousel Head */}
      <mesh position={[0, 1.62, 0]}>
        <cylinderGeometry args={[0.34, 0.34, 0.06, 32]} />
        <meshStandardMaterial color="#0f172a" metalness={0.7} roughness={0.3} />
      </mesh>

      {/* 3 Suspended Precision Micropipettes */}
      {pipettes.map((p, i) => {
        const radius = 0.28;
        const px = Math.cos(p.angle) * radius;
        const pz = Math.sin(p.angle) * radius;

        return (
          <group key={`pipette-${i}`} position={[px, 1.05, pz]}>
            {/* Upper Ergonomic Pipette Body */}
            <mesh position={[0, 0.35, 0]}>
              <cylinderGeometry args={[0.045, 0.035, 0.55, 16]} />
              <meshStandardMaterial color="#f8fafc" roughness={0.3} />
            </mesh>
            {/* Color-Coded Volume Ring / Plunger */}
            <mesh position={[0, 0.65, 0]}>
              <cylinderGeometry args={[0.048, 0.048, 0.08, 16]} />
              <meshStandardMaterial color={p.color} roughness={0.2} />
            </mesh>
            <mesh position={[0, 0.72, 0]}>
              <cylinderGeometry args={[0.03, 0.03, 0.06, 16]} />
              <meshStandardMaterial color={p.color} roughness={0.2} />
            </mesh>
            {/* Digital Volume Display Window */}
            <mesh position={[0, 0.38, 0.046]}>
              <boxGeometry args={[0.04, 0.1, 0.01]} />
              <meshBasicMaterial color="#020617" />
            </mesh>
            {/* Shaft & Disposable Tip Cone */}
            <mesh position={[0, -0.15, 0]}>
              <cylinderGeometry args={[0.02, 0.012, 0.5, 14]} />
              <meshStandardMaterial color="#334155" metalness={0.8} roughness={0.2} />
            </mesh>
            <mesh position={[0, -0.42, 0]}>
              <cylinderGeometry args={[0.012, 0.003, 0.18, 12]} />
              <meshPhysicalMaterial color="#bae6fd" transmission={0.9} transparent roughness={0.1} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};

/* ─────────────────────────────────────────────────────────────────────────────
   18.  PORCELAIN MORTAR AND PESTLE
───────────────────────────────────────────────────────────────────────────── */
export const MortarPestle3D = ({ position = [0, 0, 0], onClick }) => (
  <group
    position={position}
    onClick={onClick}
    onPointerOver={(e) => {
      e.stopPropagation();
      document.body.style.cursor = 'pointer';
    }}
    onPointerOut={() => {
      document.body.style.cursor = 'default';
    }}
  >
    {/* Heavy Porcelain Mortar Bowl */}
    <mesh position={[0, 0.15, 0]}>
      <cylinderGeometry args={[0.38, 0.28, 0.28, 32]} />
      <meshStandardMaterial color="#f8fafc" roughness={0.18} />
    </mesh>
    {/* Inner Grinding Cavity */}
    <mesh position={[0, 0.18, 0]}>
      <cylinderGeometry args={[0.32, 0.22, 0.22, 28]} />
      <meshStandardMaterial color="#e2e8f0" roughness={0.4} />
    </mesh>
    {/* Pouring Lip */}
    <mesh position={[0.36, 0.27, 0]} rotation={[0, 0, -0.4]}>
      <cylinderGeometry args={[0.03, 0.01, 0.08, 10]} />
      <meshStandardMaterial color="#f8fafc" roughness={0.18} />
    </mesh>
    {/* Porcelain Pestle Angled Inside */}
    <group position={[0.06, 0.32, 0.04]} rotation={[0.35, 0, 0.4]}>
      <mesh position={[0, 0, 0]}>
        <cylinderGeometry args={[0.038, 0.06, 0.52, 16]} />
        <meshStandardMaterial color="#f1f5f9" roughness={0.25} />
      </mesh>
      <mesh position={[0, -0.26, 0]}>
        <sphereGeometry args={[0.06, 16, 16]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.4} />
      </mesh>
    </group>
  </group>
);

/* ─────────────────────────────────────────────────────────────────────────────
   19.  LABORATORY NOTEBOOK & PEN
───────────────────────────────────────────────────────────────────────────── */
export const LabNotebook3D = ({ position = [0, 0, 0], rotation = [0, 0, 0], onClick }) => (
  <group
    position={position}
    rotation={rotation}
    onClick={onClick}
    onPointerOver={(e) => {
      e.stopPropagation();
      document.body.style.cursor = 'pointer';
    }}
    onPointerOut={() => {
      document.body.style.cursor = 'default';
    }}
  >
    {/* Hardcover Open Notebook Base */}
    <mesh position={[0, 0.012, 0]}>
      <boxGeometry args={[0.82, 0.024, 0.62]} />
      <meshStandardMaterial color="#0369a1" roughness={0.4} />
    </mesh>
    {/* Left Page (Grid lined) */}
    <mesh position={[-0.19, 0.026, 0]}>
      <boxGeometry args={[0.36, 0.006, 0.56]} />
      <meshStandardMaterial color="#fefefe" roughness={0.8} />
    </mesh>
    {/* Right Page */}
    <mesh position={[0.19, 0.026, 0]}>
      <boxGeometry args={[0.36, 0.006, 0.56]} />
      <meshStandardMaterial color="#fefefe" roughness={0.8} />
    </mesh>
    {/* Center Spiral Binding */}
    <mesh position={[0, 0.032, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <cylinderGeometry args={[0.022, 0.022, 0.58, 16]} />
      <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.15} />
    </mesh>
    {/* Chemical Sketch on Page */}
    <mesh position={[-0.19, 0.03, 0.05]} rotation={[-Math.PI / 2, 0, 0]}>
      <ringGeometry args={[0.05, 0.058, 6]} />
      <meshBasicMaterial color="#1e3a8a" />
    </mesh>
    {/* Sleek Ballpoint Laboratory Pen resting beside */}
    <group position={[0.48, 0.02, 0.05]} rotation={[0, 0.15, 0]}>
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.014, 0.014, 0.5, 12]} />
        <meshStandardMaterial color="#0f172a" metalness={0.8} roughness={0.2} />
      </mesh>
      {/* Pen Tip */}
      <mesh position={[-0.27, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.014, 0.003, 0.06, 12]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.9} />
      </mesh>
      {/* Pocket Clip */}
      <mesh position={[0.18, 0.02, 0]}>
        <boxGeometry args={[0.12, 0.01, 0.02]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.95} />
      </mesh>
    </group>
  </group>
);

/* ─────────────────────────────────────────────────────────────────────────────
   20.  LABORATORY DUAL GAS/VACUUM SERVICE TURRET
───────────────────────────────────────────────────────────────────────────── */
export const GasTurret3D = ({ position = [0, 0, 0] }) => (
  <group position={position}>
    {/* Turret Base Mount Flange */}
    <mesh position={[0, 0.03, 0]}>
      <cylinderGeometry args={[0.12, 0.14, 0.06, 20]} />
      <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.15} />
    </mesh>
    {/* Vertical Column */}
    <mesh position={[0, 0.28, 0]}>
      <cylinderGeometry args={[0.05, 0.05, 0.45, 16]} />
      <meshStandardMaterial color="#cbd5e1" metalness={0.92} roughness={0.12} />
    </mesh>
    {/* Left Gas Nozzle (Natural Gas - Yellow Knob) */}
    <group position={[-0.14, 0.42, 0]} rotation={[0, 0, Math.PI / 2]}>
      <mesh>
        <cylinderGeometry args={[0.025, 0.018, 0.18, 14]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.15} />
      </mesh>
      {/* Serrated Hose Barb */}
      <mesh position={[0, 0.12, 0]}>
        <cylinderGeometry args={[0.016, 0.012, 0.08, 12]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.8} />
      </mesh>
      {/* Yellow Gas Control Knob */}
      <mesh position={[0, -0.06, 0]}>
        <cylinderGeometry args={[0.04, 0.04, 0.03, 14]} />
        <meshStandardMaterial color="#eab308" roughness={0.3} />
      </mesh>
    </group>
    {/* Right Vacuum/Air Nozzle (Blue Knob) */}
    <group position={[0.14, 0.42, 0]} rotation={[0, 0, -Math.PI / 2]}>
      <mesh>
        <cylinderGeometry args={[0.025, 0.018, 0.18, 14]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.15} />
      </mesh>
      <mesh position={[0, 0.12, 0]}>
        <cylinderGeometry args={[0.016, 0.012, 0.08, 12]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.8} />
      </mesh>
      {/* Blue Air/Vac Knob */}
      <mesh position={[0, -0.06, 0]}>
        <cylinderGeometry args={[0.04, 0.04, 0.03, 14]} />
        <meshStandardMaterial color="#0284c7" roughness={0.3} />
      </mesh>
    </group>
  </group>
);

/* ─────────────────────────────────────────────────────────────────────────────
   21.  LABORATORY CERAMIC SINK & GOOSENECK FAUCET
───────────────────────────────────────────────────────────────────────────── */
export const LabSink3D = ({ position = [0, 0, 0] }) => (
  <group position={position}>
    {/* Recessed Chemical-Resistant Sink Basin Rim */}
    <mesh position={[0, -0.01, 0]}>
      <boxGeometry args={[1.5, 0.04, 1.2]} />
      <meshStandardMaterial color="#020617" roughness={0.3} />
    </mesh>
    {/* Deep Inner Basin */}
    <mesh position={[0, -0.28, 0]}>
      <boxGeometry args={[1.3, 0.52, 1.0]} />
      <meshStandardMaterial color="#090e17" roughness={0.2} />
    </mesh>
    {/* Chrome Strainer Drain */}
    <mesh position={[0, -0.53, 0]}>
      <cylinderGeometry args={[0.08, 0.08, 0.02, 16]} />
      <meshStandardMaterial color="#cbd5e1" metalness={0.95} roughness={0.1} />
    </mesh>

    {/* Tall Chrome Swan-Neck / Gooseneck Swivel Faucet */}
    <group position={[0, 0, -0.44]}>
      {/* Base Flange */}
      <mesh position={[0, 0.04, 0]}>
        <cylinderGeometry args={[0.06, 0.07, 0.08, 16]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.95} roughness={0.1} />
      </mesh>
      {/* Vertical Pipe */}
      <mesh position={[0, 0.45, 0]}>
        <cylinderGeometry args={[0.03, 0.03, 0.75, 16]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.95} roughness={0.1} />
      </mesh>
      {/* Curved Gooseneck Spout */}
      <mesh position={[0, 0.85, 0.12]} rotation={[Math.PI / 4, 0, 0]}>
        <torusGeometry args={[0.16, 0.028, 14, 24, Math.PI]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.95} roughness={0.1} />
      </mesh>
      {/* Aerator Nozzle */}
      <mesh position={[0, 0.72, 0.28]}>
        <cylinderGeometry args={[0.032, 0.026, 0.08, 14]} />
        <meshStandardMaterial color="#e2e8f0" metalness={0.9} roughness={0.1} />
      </mesh>
      {/* Dual Hot & Cold Wrist-Blade Control Valves */}
      {[-0.12, 0.12].map((vx, i) => (
        <group key={`valve-${i}`} position={[vx, 0.15, 0]} rotation={[0, 0, i === 0 ? 0.3 : -0.3]}>
          <mesh>
            <cylinderGeometry args={[0.02, 0.02, 0.12, 12]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.9} />
          </mesh>
          <mesh position={[0, 0.07, 0]}>
            <boxGeometry args={[0.08, 0.02, 0.025]} />
            <meshStandardMaterial color={i === 0 ? '#ef4444' : '#0284c7'} roughness={0.3} />
          </mesh>
        </group>
      ))}
    </group>
  </group>
);

/* ─────────────────────────────────────────────────────────────────────────────
   22.  CENTER REAGENT RISER SHELF (Elevated Reagent Organizer)
───────────────────────────────────────────────────────────────────────────── */
export const ReagentRiserShelf3D = ({ position = [0, 0, 0] }) => (
  <group position={position}>
    {/* 4 Stainless Steel Upright Support Columns */}
    {[-1.8, 1.8].map((x) =>
      [-0.2, 0.2].map((z, zi) => (
        <mesh key={`post-${x}-${zi}`} position={[x, 0.52, z]}>
          <cylinderGeometry args={[0.028, 0.028, 1.04, 16]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.95} roughness={0.1} />
        </mesh>
      ))
    )}
    {/* Lower Reagent Shelf (Tempered Glass / Phenolic) */}
    <mesh position={[0, 0.38, 0]}>
      <boxGeometry args={[3.8, 0.035, 0.52]} />
      <meshPhysicalMaterial
        color="#cce4ff"
        transmission={0.88}
        transparent
        opacity={0.7}
        roughness={0.05}
        ior={1.5}
      />
    </mesh>
    {/* Lower Shelf Chrome Guardrails */}
    <mesh position={[0, 0.42, 0.25]}>
      <boxGeometry args={[3.78, 0.02, 0.015]} />
      <meshStandardMaterial color="#cbd5e1" metalness={0.9} />
    </mesh>
    <mesh position={[0, 0.42, -0.25]}>
      <boxGeometry args={[3.78, 0.02, 0.015]} />
      <meshStandardMaterial color="#cbd5e1" metalness={0.9} />
    </mesh>

    {/* Upper Reagent Shelf */}
    <mesh position={[0, 0.82, 0]}>
      <boxGeometry args={[3.8, 0.035, 0.52]} />
      <meshPhysicalMaterial
        color="#cce4ff"
        transmission={0.88}
        transparent
        opacity={0.7}
        roughness={0.05}
        ior={1.5}
      />
    </mesh>
    {/* Upper Shelf Chrome Guardrails */}
    <mesh position={[0, 0.86, 0.25]}>
      <boxGeometry args={[3.78, 0.02, 0.015]} />
      <meshStandardMaterial color="#cbd5e1" metalness={0.9} />
    </mesh>
    <mesh position={[0, 0.86, -0.25]}>
      <boxGeometry args={[3.78, 0.02, 0.015]} />
      <meshStandardMaterial color="#cbd5e1" metalness={0.9} />
    </mesh>

    {/* Shelf Header Plaque */}
    <mesh position={[0, 1.04, 0]}>
      <boxGeometry args={[2.2, 0.12, 0.02]} />
      <meshStandardMaterial color="#0f172a" metalness={0.8} roughness={0.3} />
    </mesh>
    <Text position={[0, 1.04, 0.015]} fontSize={0.055} color="#38bdf8" anchorX="center" anchorY="middle" fontWeight={800}>
      ANALYTICAL REAGENT RACK
    </Text>
  </group>
);

/* ─────────────────────────────────────────────────────────────────────────────
   23.  SOLID REAGENT JAR (Amber Glass with Visible Granules / Crystals)
───────────────────────────────────────────────────────────────────────────── */
export const SolidReagentJar3D = ({
  position = [0, 0, 0],
  label = 'Zn',
  full = 'Zinc Granules',
  crystalColor = '#94a3b8',
  stripeColor = '#3b82f6',
  scale = 0.85,
  onClick,
}) => {
  return (
    <group
      position={position}
      scale={scale}
      onClick={onClick}
      onPointerOver={(e) => {
        e.stopPropagation();
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'default';
      }}
    >
      {/* Amber pharmaceutical jar body */}
      <mesh position={[0, 0.35, 0]}>
        <cylinderGeometry args={[0.26, 0.26, 0.7, 24]} />
        <meshPhysicalMaterial color="#78350f" transmission={0.35} transparent roughness={0.18} />
      </mesh>
      {/* Jar shoulder & neck */}
      <mesh position={[0, 0.74, 0]}>
        <cylinderGeometry args={[0.22, 0.26, 0.08, 24]} />
        <meshPhysicalMaterial color="#78350f" transmission={0.35} transparent roughness={0.18} />
      </mesh>
      {/* Black fluted screw cap */}
      <mesh position={[0, 0.82, 0]}>
        <cylinderGeometry args={[0.23, 0.23, 0.12, 24]} />
        <meshStandardMaterial color="#0f172a" roughness={0.3} metalness={0.2} />
      </mesh>
      {/* Visible solid crystal granules inside */}
      <mesh position={[0, 0.24, 0]}>
        <cylinderGeometry args={[0.23, 0.23, 0.42, 20]} />
        <meshStandardMaterial color={crystalColor} roughness={0.85} metalness={0.2} />
      </mesh>
      {/* Front Label */}
      <group position={[0, 0.35, 0.265]}>
        <mesh>
          <planeGeometry args={[0.4, 0.42]} />
          <meshStandardMaterial color="#ffffff" roughness={0.35} />
        </mesh>
        <mesh position={[0, 0.16, 0.002]}>
          <planeGeometry args={[0.4, 0.06]} />
          <meshBasicMaterial color={stripeColor} />
        </mesh>
        <Text position={[0, 0.02, 0.004]} fontSize={0.075} color="#090d16" anchorX="center" anchorY="middle" fontWeight={800}>
          {label}
        </Text>
        <Text position={[0, -0.09, 0.004]} fontSize={0.03} color="#334155" anchorX="center" anchorY="middle" maxWidth={0.36}>
          {full}
        </Text>
        <Text position={[0, -0.16, 0.004]} fontSize={0.024} color="#64748b" anchorX="center" anchorY="middle">
          SOLID REAGENT
        </Text>
      </group>
      {/* Back Label for 360 degree view */}
      <group position={[0, 0.35, -0.265]} rotation={[0, Math.PI, 0]}>
        <mesh>
          <planeGeometry args={[0.4, 0.42]} />
          <meshStandardMaterial color="#ffffff" roughness={0.35} />
        </mesh>
        <mesh position={[0, 0.16, 0.002]}>
          <planeGeometry args={[0.4, 0.06]} />
          <meshBasicMaterial color={stripeColor} />
        </mesh>
        <Text position={[0, 0.02, 0.004]} fontSize={0.075} color="#090d16" anchorX="center" anchorY="middle" fontWeight={800}>
          {label}
        </Text>
        <Text position={[0, -0.09, 0.004]} fontSize={0.03} color="#334155" anchorX="center" anchorY="middle" maxWidth={0.36}>
          {full}
        </Text>
      </group>
    </group>
  );
};

/* ─────────────────────────────────────────────────────────────────────────────
   24.  INDICATOR DROPPER BOTTLE (With Glass Pipette & Squeeze Bulb)
───────────────────────────────────────────────────────────────────────────── */
export const IndicatorDropperBottle3D = ({
  position = [0, 0, 0],
  label = 'Phenolph.',
  full = 'Phenolphthalein',
  liquidColor = '#ec4899',
  scale = 0.85,
  onClick,
}) => {
  return (
    <group
      position={position}
      scale={scale}
      onClick={onClick}
      onPointerOver={(e) => {
        e.stopPropagation();
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'default';
      }}
    >
      {/* Amber glass bottle body */}
      <mesh position={[0, 0.32, 0]}>
        <cylinderGeometry args={[0.18, 0.18, 0.62, 20]} />
        <meshPhysicalMaterial color="#78350f" transmission={0.5} transparent roughness={0.12} />
      </mesh>
      {/* Liquid inside bottle */}
      <mesh position={[0, 0.22, 0]}>
        <cylinderGeometry args={[0.16, 0.16, 0.4, 18]} />
        <meshStandardMaterial color={liquidColor} transparent opacity={0.8} />
      </mesh>
      {/* Neck & screw collar */}
      <mesh position={[0, 0.66, 0]}>
        <cylinderGeometry args={[0.11, 0.16, 0.1, 20]} />
        <meshStandardMaterial color="#1e293b" roughness={0.3} />
      </mesh>
      {/* Glass pipette dropper stem */}
      <mesh position={[0, 0.88, 0]}>
        <cylinderGeometry args={[0.022, 0.022, 0.36, 12]} />
        <meshPhysicalMaterial color="#cce4ff" transmission={0.9} transparent roughness={0.05} />
      </mesh>
      {/* Colored fluid inside dropper tube */}
      <mesh position={[0, 0.84, 0]}>
        <cylinderGeometry args={[0.016, 0.016, 0.26, 12]} />
        <meshStandardMaterial color={liquidColor} transparent opacity={0.85} />
      </mesh>
      {/* Rubber squeeze bulb */}
      <mesh position={[0, 1.1, 0]}>
        <sphereGeometry args={[0.08, 16, 14]} />
        <meshStandardMaterial color="#0f172a" roughness={0.7} />
      </mesh>
      {/* Front Label Plate */}
      <group position={[0, 0.32, 0.185]}>
        <mesh>
          <planeGeometry args={[0.26, 0.32]} />
          <meshStandardMaterial color="#ffffff" roughness={0.3} />
        </mesh>
        <mesh position={[0, 0.12, 0.001]}>
          <planeGeometry args={[0.26, 0.04]} />
          <meshBasicMaterial color={liquidColor} />
        </mesh>
        <Text position={[0, 0.01, 0.002]} fontSize={0.046} color="#090d16" anchorX="center" anchorY="middle" fontWeight={800}>
          {label}
        </Text>
        <Text position={[0, -0.09, 0.002]} fontSize={0.022} color="#475569" anchorX="center" anchorY="middle">
          INDICATOR
        </Text>
      </group>
    </group>
  );
};

/* ─────────────────────────────────────────────────────────────────────────────
   25.  INDICATOR DROPPER STAND (Dedicated 4-Bay Rack)
───────────────────────────────────────────────────────────────────────────── */
export const IndicatorDropperStand3D = ({
  position = [0, 0, 0],
  onAddChemical,
}) => {
  const droppers = [
    { key: 'phenolphthalein', label: 'Phenolph.', full: 'Phenolphthalein', color: '#ec4899' },
    { key: 'methyl_orange', label: 'M. Orange', full: 'Methyl Orange', color: '#f97316' },
    { key: 'btb', label: 'BTB', full: 'Bromothymol Blue', color: '#0284c7' },
    { key: 'litmus', label: 'Litmus', full: 'Litmus Indicator', color: '#8b5cf6' },
  ];

  return (
    <group position={position}>
      {/* Polished Teak/Acrylic Rack Base */}
      <mesh position={[0, 0.05, 0]}>
        <boxGeometry args={[1.5, 0.1, 0.44]} />
        <meshStandardMaterial color="#2d3748" roughness={0.3} metalness={0.4} />
      </mesh>
      {/* Top stabilizing plate */}
      <mesh position={[0, 0.28, 0]}>
        <boxGeometry args={[1.5, 0.03, 0.44]} />
        <meshStandardMaterial color="#334155" roughness={0.3} metalness={0.5} />
      </mesh>
      {/* Support posts */}
      {[-0.7, 0.7].map((x, i) => (
        <mesh key={i} position={[x, 0.18, 0]}>
          <cylinderGeometry args={[0.02, 0.02, 0.24, 12]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.9} />
        </mesh>
      ))}
      {/* Title Plaque */}
      <Text position={[0, 0.05, 0.225]} fontSize={0.045} color="#38bdf8" anchorX="center" anchorY="middle" fontWeight={700}>
        pH INDICATOR DROPPER STAND
      </Text>
      {/* Dropper Bottles */}
      {droppers.map((d, i) => {
        const x = -0.52 + i * 0.35;
        return (
          <IndicatorDropperBottle3D
            key={d.key}
            position={[x, 0.09, 0]}
            label={d.label}
            full={d.full}
            liquidColor={d.color}
            onClick={() => onAddChemical && onAddChemical(d.key)}
          />
        );
      })}
    </group>
  );
};

/* ─────────────────────────────────────────────────────────────────────────────
   26.  VOLUMETRIC FLASK 250 mL (Calibrated Class A Glassware)
───────────────────────────────────────────────────────────────────────────── */
export const VolumetricFlask3D = ({
  position = [0, 0, 0],
  liquidColor = '#06b6d4',
  onClick,
}) => {
  return (
    <group
      position={position}
      onClick={onClick}
      onPointerOver={(e) => {
        e.stopPropagation();
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'default';
      }}
    >
      {/* Pear-shaped lower bulb */}
      <mesh position={[0, 0.42, 0]}>
        <sphereGeometry args={[0.42, 32, 24]} />
        <meshPhysicalMaterial color="#cce4ff" transmission={0.95} transparent roughness={0.03} ior={1.5} depthWrite={false} />
      </mesh>
      {/* Liquid inside bulb */}
      <mesh position={[0, 0.35, 0]}>
        <sphereGeometry args={[0.39, 28, 20]} />
        <meshStandardMaterial color={liquidColor} transparent opacity={0.82} roughness={0.1} />
      </mesh>
      {/* Flat bottom ring */}
      <mesh position={[0, 0.03, 0]}>
        <cylinderGeometry args={[0.26, 0.26, 0.06, 24]} />
        <meshPhysicalMaterial color="#cce4ff" transmission={0.92} transparent roughness={0.05} />
      </mesh>
      {/* Tall slender calibrated neck */}
      <mesh position={[0, 1.05, 0]}>
        <cylinderGeometry args={[0.075, 0.075, 0.9, 24, 1, true]} />
        <meshPhysicalMaterial color="#cce4ff" transmission={0.95} transparent roughness={0.03} ior={1.5} depthWrite={false} />
      </mesh>
      {/* Meniscus Calibration Line Ring (Etched graduation mark) */}
      <mesh position={[0, 1.15, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.076, 0.003, 12, 32]} />
        <meshBasicMaterial color="#38bdf8" />
      </mesh>
      {/* Ground-glass hexagonal stopper */}
      <mesh position={[0, 1.55, 0]}>
        <cylinderGeometry args={[0.09, 0.065, 0.16, 6]} />
        <meshPhysicalMaterial color="#e0f2fe" transmission={0.88} transparent roughness={0.2} />
      </mesh>
      {/* Class A Label */}
      <Text position={[0, 0.42, 0.43]} fontSize={0.038} color="#0284c7" anchorX="center" anchorY="middle" fontWeight={700}>
        250 mL ±0.15mL
      </Text>
    </group>
  );
};

/* ─────────────────────────────────────────────────────────────────────────────
   27.  WATCH GLASS WITH CHEMICAL POWDER & MICRO-SPATULA
───────────────────────────────────────────────────────────────────────────── */
export const WatchGlassAndSpatula3D = ({
  position = [0, 0, 0],
  powderColor = '#f1f5f9',
  label = 'CaCO₃',
  onClick,
}) => (
  <group
    position={position}
    onClick={onClick}
    onPointerOver={(e) => {
      e.stopPropagation();
      document.body.style.cursor = 'pointer';
    }}
    onPointerOut={() => {
      document.body.style.cursor = 'default';
    }}
  >
    {/* Concave Borosilicate Watch Glass Dish */}
    <mesh position={[0, 0.04, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <sphereGeometry args={[0.35, 24, 12, 0, Math.PI * 2, 0, 0.5]} />
      <meshPhysicalMaterial color="#cce4ff" transmission={0.93} transparent roughness={0.06} side={THREE.DoubleSide} />
    </mesh>
    {/* Powder pile on watch glass */}
    <mesh position={[0, 0.05, 0]}>
      <coneGeometry args={[0.18, 0.08, 18]} />
      <meshStandardMaterial color={powderColor} roughness={0.95} />
    </mesh>
    {/* Stainless steel laboratory micro-spatula */}
    <group position={[0.12, 0.08, 0.08]} rotation={[0.05, 0.4, 0.08]}>
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[0.025, 0.005, 0.55]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.95} roughness={0.12} />
      </mesh>
      {/* Flat scoop blade */}
      <mesh position={[0, 0.002, 0.28]}>
        <boxGeometry args={[0.05, 0.004, 0.09]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.95} roughness={0.12} />
      </mesh>
    </group>
    <Text position={[0, 0.01, 0.36]} fontSize={0.045} color="#94a3b8" anchorX="center" anchorY="middle">
      {label}
    </Text>
  </group>
);

/* ─────────────────────────────────────────────────────────────────────────────
   28.  SPILL CONTAINMENT TRAY (Safety Drip Tray for Reaction Stage)
───────────────────────────────────────────────────────────────────────────── */
export const SpillContainmentTray3D = ({ position = [0, 0, 0] }) => (
  <group position={position}>
    {/* Heavy chemical-resistant polypropylene tray base */}
    <mesh position={[0, 0.015, 0]}>
      <boxGeometry args={[2.2, 0.03, 1.8]} />
      <meshStandardMaterial color="#0b1324" roughness={0.35} metalness={0.3} />
    </mesh>
    {/* Raised containment rims */}
    {[
      [0, 0.05, 0.9, 2.2, 0.06, 0.04],
      [0, 0.05, -0.9, 2.2, 0.06, 0.04],
      [1.1, 0.05, 0, 0.04, 0.06, 1.8],
      [-1.1, 0.05, 0, 0.04, 0.06, 1.8],
    ].map(([x, y, z, w, h, d], i) => (
      <mesh key={i} position={[x, y, z]}>
        <boxGeometry args={[w, h, d]} />
        <meshStandardMaterial color="#0284c7" roughness={0.3} emissive="#0284c7" emissiveIntensity={0.2} />
      </mesh>
    ))}
    {/* Non-slip grid texture ribs */}
    {[-0.6, 0, 0.6].map((x, i) => (
      <mesh key={i} position={[x, 0.032, 0]}>
        <boxGeometry args={[0.02, 0.005, 1.6]} />
        <meshStandardMaterial color="#1e293b" />
      </mesh>
    ))}
  </group>
);

/* ─────────────────────────────────────────────────────────────────────────────
   29.  DYNAMIC POURING ANIMATION (Vessel Motion, Liquid Stream & Splash Ripples)
───────────────────────────────────────────────────────────────────────────── */
export const PouringAnimation3D = ({
  pouringState,
  targetPosition = [0.4, 0.26, 0.55],
  liquidLevel = 0.5,
  onFinish,
}) => {
  const containerRef = useRef();
  const streamRef = useRef();
  const progressRef = useRef(0);
  const ripplesRef = useRef([]);

  useFrame((_, delta) => {
    if (!pouringState?.active) {
      progressRef.current = 0;
      return;
    }

    progressRef.current += delta * 0.95; // ~1.05s duration
    const p = Math.min(1.0, progressRef.current);

    if (containerRef.current) {
      const startPos = [targetPosition[0] + 0.65, targetPosition[1] + 1.85, targetPosition[2] + 0.2];
      const pourPos = [targetPosition[0] + 0.42, targetPosition[1] + 1.52, targetPosition[2]];

      if (p < 0.25) {
        // Smoothly glide in & tilt
        const sub = p / 0.25;
        containerRef.current.position.x = startPos[0] + (pourPos[0] - startPos[0]) * sub;
        containerRef.current.position.y = startPos[1] + (pourPos[1] - startPos[1]) * sub;
        containerRef.current.position.z = startPos[2] + (pourPos[2] - startPos[2]) * sub;
        containerRef.current.rotation.z = sub * 0.98; // ~56 degrees
      } else if (p < 0.8) {
        // Hold pouring angle
        containerRef.current.position.set(...pourPos);
        containerRef.current.rotation.z = 0.98;
      } else {
        // Tilt back upright & lift away
        const sub = (p - 0.8) / 0.2;
        containerRef.current.position.x = pourPos[0] + (startPos[0] - pourPos[0]) * sub;
        containerRef.current.position.y = pourPos[1] + sub * 0.4;
        containerRef.current.position.z = pourPos[2];
        containerRef.current.rotation.z = 0.98 * (1 - sub);
      }
    }

    // Dynamic stream visibility
    if (streamRef.current) {
      const isPouring = p >= 0.22 && p <= 0.82;
      streamRef.current.visible = isPouring;
    }

    // Expanding surface ripples
    ripplesRef.current.forEach((r, idx) => {
      if (!r) return;
      const rippleTime = (progressRef.current * 3 + idx * 0.3) % 1;
      r.scale.set(1 + rippleTime * 2.5, 1 + rippleTime * 2.5, 1);
      if (r.material) r.material.opacity = Math.max(0, 0.7 * (1 - rippleTime));
    });

    if (p >= 1.0) {
      if (onFinish) onFinish();
    }
  });

  if (!pouringState?.active) return null;

  const color = pouringState.color || '#38bdf8';
  const isSolid = Boolean(pouringState.isSolid);
  const streamTop = [targetPosition[0] + 0.31, targetPosition[1] + 1.45, targetPosition[2]];
  const streamBottomY = targetPosition[1] + liquidLevel * 1.4 + 0.04;
  const streamHeight = Math.max(0.1, streamTop[1] - streamBottomY);

  return (
    <group>
      {/* Pouring Vessel */}
      <group ref={containerRef} position={[targetPosition[0] + 0.65, targetPosition[1] + 1.85, targetPosition[2] + 0.2]}>
        {/* Animated Reagent Vessel Mesh */}
        <mesh position={[0, 0, 0]}>
          <cylinderGeometry args={[0.22, 0.22, 0.75, 20]} />
          <meshPhysicalMaterial color={color} transmission={0.7} transparent roughness={0.15} />
        </mesh>
        <mesh position={[0, 0.43, 0]}>
          <cylinderGeometry args={[0.11, 0.21, 0.15, 20]} />
          <meshPhysicalMaterial color={color} transmission={0.7} transparent roughness={0.15} />
        </mesh>
        <mesh position={[0, 0.54, 0]}>
          <cylinderGeometry args={[0.09, 0.09, 0.12, 20]} />
          <meshStandardMaterial color="#0f172a" roughness={0.3} />
        </mesh>
        {/* Vessel Label */}
        <Text position={[0, 0, 0.23]} fontSize={0.065} color="#ffffff" anchorX="center" anchorY="middle" fontWeight={800}>
          {pouringState.formula || pouringState.name || 'Reagent'}
        </Text>
      </group>

      {/* Dynamic Fluid Flow Stream */}
      <group ref={streamRef}>
        {!isSolid ? (
          <mesh position={[targetPosition[0] + 0.16, streamBottomY + streamHeight / 2, targetPosition[2]]}>
            <cylinderGeometry args={[0.024, 0.016, streamHeight, 14]} />
            <meshStandardMaterial color={color} transparent opacity={0.88} emissive={color} emissiveIntensity={0.3} roughness={0.05} />
          </mesh>
        ) : (
          // Solid powder / granules falling
          [-0.1, 0, 0.1, 0.2].map((off, i) => (
            <mesh key={i} position={[targetPosition[0] + 0.18 + off * 0.1, streamBottomY + streamHeight * (0.3 + i * 0.2), targetPosition[2]]}>
              <boxGeometry args={[0.028, 0.028, 0.028]} />
              <meshStandardMaterial color={color} roughness={0.8} />
            </mesh>
          ))
        )}

        {/* Liquid Surface Splash Ripple Rings */}
        {[0, 1, 2].map((idx) => (
          <mesh
            key={idx}
            ref={(el) => (ripplesRef.current[idx] = el)}
            position={[targetPosition[0] + 0.12, streamBottomY + 0.005, targetPosition[2]]}
            rotation={[-Math.PI / 2, 0, 0]}
          >
            <ringGeometry args={[0.03, 0.07, 24]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={0.6} side={THREE.DoubleSide} />
          </mesh>
        ))}
      </group>
    </group>
  );
};


