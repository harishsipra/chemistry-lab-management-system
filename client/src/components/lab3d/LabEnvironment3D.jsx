import React from 'react';
import { Text } from '@react-three/drei';
import * as THREE from 'three';

/* ─────────────────────────────────────────────────────────────────────────────
   1.  LABORATORY FLOOR & BOUNDARY SAFETY MARKINGS
───────────────────────────────────────────────────────────────────────────── */
export const LabFloor3D = () => {
  return (
    <group position={[0, -3.7, 0]}>
      {/* Heavy Epoxy Resin Main Floor Slab */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[26, 22]} />
        <meshStandardMaterial
          color="#0b1329"
          roughness={0.25}
          metalness={0.15}
        />
      </mesh>

      {/* Modern Floor Tile Grid Seams */}
      {[-10, -7, -4, -1, 2, 5, 8, 11].map((x) => (
        <mesh key={`gx-${x}`} position={[x, 0.002, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.03, 22]} />
          <meshBasicMaterial color="#1e293b" />
        </mesh>
      ))}
      {[-9, -6, -3, 0, 3, 6, 9].map((z) => (
        <mesh key={`gz-${z}`} position={[0, 0.002, z]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[26, 0.03]} />
          <meshBasicMaterial color="#1e293b" />
        </mesh>
      ))}

      {/* Safety Chevron Hazard Zone around Fume Hood (Back Wall) */}
      <group position={[0, 0.004, -5.2]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[5.2, 1.8]} />
          <meshStandardMaterial color="#0f172a" roughness={0.4} />
        </mesh>
        {/* Perimeter Safety Stripe (Yellow/Black) */}
        <mesh position={[0, 0.006, 0.9]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[5.2, 0.12]} />
          <meshStandardMaterial color="#eab308" roughness={0.3} />
        </mesh>
        <mesh position={[-2.6, 0.006, 0]} rotation={[-Math.PI / 2, 0, Math.PI / 2]}>
          <planeGeometry args={[1.8, 0.12]} />
          <meshStandardMaterial color="#eab308" roughness={0.3} />
        </mesh>
        <mesh position={[2.6, 0.006, 0]} rotation={[-Math.PI / 2, 0, Math.PI / 2]}>
          <planeGeometry args={[1.8, 0.12]} />
          <meshStandardMaterial color="#eab308" roughness={0.3} />
        </mesh>
      </group>

      {/* Safety Floor Zone for Emergency Station (Left Wall) */}
      <group position={[-7.5, 0.004, 0]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[2.2, 2.2]} />
          <meshStandardMaterial color="#064e3b" roughness={0.4} />
        </mesh>
        <mesh position={[0, 0.006, 1.1]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[2.2, 0.08]} />
          <meshStandardMaterial color="#eab308" />
        </mesh>
        <mesh position={[1.1, 0.006, 0]} rotation={[-Math.PI / 2, 0, Math.PI / 2]}>
          <planeGeometry args={[2.2, 0.08]} />
          <meshStandardMaterial color="#eab308" />
        </mesh>
      </group>

      {/* Sanitary Coved Perimeter Baseboards */}
      <mesh position={[0, 0.15, -7.4]}>
        <boxGeometry args={[26, 0.3, 0.08]} />
        <meshStandardMaterial color="#0f172a" roughness={0.3} />
      </mesh>
      <mesh position={[-9.9, 0.15, 0]} rotation={[0, Math.PI / 2, 0]}>
        <boxGeometry args={[22, 0.3, 0.08]} />
        <meshStandardMaterial color="#0f172a" roughness={0.3} />
      </mesh>
    </group>
  );
};

/* ─────────────────────────────────────────────────────────────────────────────
   2.  CHEMICAL FUME HOOD (Back Wall Centerpiece)
───────────────────────────────────────────────────────────────────────────── */
export const FumeHood3D = ({ position = [0, -3.7, -6.8] }) => {
  return (
    <group position={position}>
      {/* Base Cabinet Support (Chemical Storage below hood) */}
      <mesh position={[0, 1.4, 0]} castShadow receiveShadow>
        <boxGeometry args={[4.4, 2.8, 1.6]} />
        <meshStandardMaterial color="#1e293b" roughness={0.35} metalness={0.4} />
      </mesh>

      {/* Base Cabinet Double Doors with brushed metal handles */}
      {[-1.1, 1.1].map((x, i) => (
        <group key={`hood-door-${i}`} position={[x, 1.4, 0.81]}>
          <mesh>
            <boxGeometry args={[2.05, 2.5, 0.04]} />
            <meshStandardMaterial color="#0f172a" roughness={0.3} metalness={0.2} />
          </mesh>
          {/* Chrome Handle */}
          <mesh position={[i === 0 ? 0.75 : -0.75, 0.2, 0.04]}>
            <cylinderGeometry args={[0.015, 0.015, 0.5, 12]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.1} />
          </mesh>
        </group>
      ))}

      {/* Lower Spill Containment Aerodynamic Work Surface */}
      <mesh position={[0, 2.85, 0.1]} receiveShadow>
        <boxGeometry args={[4.42, 0.14, 1.7]} />
        <meshStandardMaterial color="#020617" roughness={0.15} metalness={0.1} />
      </mesh>

      {/* Aerodynamic Airfoil Sill (Bottom opening lip) */}
      <mesh position={[0, 2.94, 0.88]}>
        <boxGeometry args={[4.1, 0.06, 0.14]} />
        <meshStandardMaterial color="#64748b" metalness={0.8} roughness={0.2} />
      </mesh>

      {/* Upper Hood Superstructure Outer Frame */}
      <mesh position={[0, 5.3, 0]} castShadow>
        <boxGeometry args={[4.4, 4.8, 1.6]} />
        <meshStandardMaterial color="#334155" roughness={0.3} metalness={0.5} />
      </mesh>

      {/* Interior Working Chamber (Cutout look with white chemical-resistant liner) */}
      <mesh position={[0, 4.7, -0.05]}>
        <boxGeometry args={[4.0, 3.4, 1.4]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.4} metalness={0.05} />
      </mesh>

      {/* Interior Back Aerodynamic Baffle Vents (Horizontal suction slots) */}
      {[-0.8, 0, 0.8].map((y, idx) => (
        <mesh key={`baffle-${idx}`} position={[0, 4.7 + y, -0.72]}>
          <boxGeometry args={[3.6, 0.12, 0.04]} />
          <meshStandardMaterial color="#475569" roughness={0.5} />
        </mesh>
      ))}

      {/* Interior Equipment Shelf with Distillation glassware visible inside */}
      <group position={[0.7, 4.2, -0.4]}>
        <mesh>
          <boxGeometry args={[1.4, 0.04, 0.4]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.8} roughness={0.2} />
        </mesh>
        {/* Interior Round Flask */}
        <mesh position={[-0.3, 0.35, 0]}>
          <sphereGeometry args={[0.22, 20, 20]} />
          <meshPhysicalMaterial color="#cce4ff" transmission={0.9} transparent roughness={0.1} />
        </mesh>
        {/* Amber Chemical Canister */}
        <mesh position={[0.3, 0.28, 0]}>
          <cylinderGeometry args={[0.16, 0.16, 0.5, 20]} />
          <meshStandardMaterial color="#78350f" roughness={0.2} />
        </mesh>
      </group>

      {/* Internal High-CRI Fluorescent Hood Light (Illuminating the chamber) */}
      <mesh position={[0, 6.2, 0]}>
        <boxGeometry args={[3.6, 0.08, 0.3]} />
        <meshStandardMaterial color="#ffffff" emissive="#e0f2fe" emissiveIntensity={1.2} />
      </mesh>
      <pointLight position={[0, 5.8, 0.2]} intensity={2.0} color="#e0f2fe" distance={4.5} decay={2} />

      {/* Sliding Tempered Glass Sash (Slightly raised working height) */}
      <group position={[0, 5.2, 0.82]}>
        {/* Glass Panel */}
        <mesh>
          <boxGeometry args={[4.0, 2.4, 0.03]} />
          <meshPhysicalMaterial
            color="#bae6fd"
            transmission={0.88}
            transparent
            opacity={0.35}
            roughness={0.05}
            reflectivity={0.6}
            ior={1.5}
          />
        </mesh>
        {/* Sash Frame Edge & Handle */}
        <mesh position={[0, -1.2, 0]}>
          <boxGeometry args={[4.02, 0.07, 0.06]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.15} />
        </mesh>
        <mesh position={[0, 1.2, 0]}>
          <boxGeometry args={[4.02, 0.06, 0.05]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.15} />
        </mesh>
      </group>

      {/* Upper Exhaust Plenum Canopy */}
      <mesh position={[0, 7.8, 0]}>
        <boxGeometry args={[4.42, 0.6, 1.62]} />
        <meshStandardMaterial color="#1e293b" metalness={0.6} roughness={0.3} />
      </mesh>

      {/* Heavy Cylindrical Stainless Steel HVAC Exhaust Duct */}
      <mesh position={[0, 9.4, 0]}>
        <cylinderGeometry args={[0.55, 0.55, 2.6, 28]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.9} roughness={0.2} />
      </mesh>
      <mesh position={[0, 8.4, 0]}>
        <cylinderGeometry args={[0.62, 0.55, 0.6, 28]} />
        <meshStandardMaterial color="#64748b" metalness={0.85} roughness={0.25} />
      </mesh>

      {/* Digital Airflow Monitor Panel on Right Side Post */}
      <group position={[2.08, 4.6, 0.82]}>
        <mesh>
          <boxGeometry args={[0.22, 0.55, 0.04]} />
          <meshStandardMaterial color="#0f172a" roughness={0.3} />
        </mesh>
        {/* Green Glowing Velocity Readout */}
        <mesh position={[0, 0.12, 0.025]}>
          <boxGeometry args={[0.18, 0.14, 0.01]} />
          <meshBasicMaterial color="#052e16" />
        </mesh>
        <Text
          position={[0, 0.12, 0.035]}
          fontSize={0.045}
          color="#22c55e"
          anchorX="center"
          anchorY="middle"
        >
          102 FPM
        </Text>
        <Text
          position={[0, -0.08, 0.035]}
          fontSize={0.035}
          color="#38bdf8"
          anchorX="center"
          anchorY="middle"
        >
          NORMAL
        </Text>
        {/* Indicator LEDs */}
        <mesh position={[-0.05, -0.18, 0.03]}>
          <sphereGeometry args={[0.015, 8, 8]} />
          <meshBasicMaterial color="#22c55e" />
        </mesh>
        <mesh position={[0.05, -0.18, 0.03]}>
          <sphereGeometry args={[0.015, 8, 8]} />
          <meshBasicMaterial color="#ef4444" />
        </mesh>
      </group>

      {/* Header Warning Label */}
      <group position={[0, 7.3, 0.82]}>
        <mesh>
          <boxGeometry args={[2.4, 0.28, 0.02]} />
          <meshStandardMaterial color="#0f172a" roughness={0.4} />
        </mesh>
        <Text
          position={[0, 0, 0.02]}
          fontSize={0.085}
          color="#38bdf8"
          anchorX="center"
          anchorY="middle"
          fontWeight="bold"
        >
          EXHAUST FUME HOOD 01
        </Text>
      </group>
    </group>
  );
};

/* ─────────────────────────────────────────────────────────────────────────────
   3.  MAGNETIC LAB WHITEBOARD & SCIENTIFIC FORMULAS (Back Wall Left)
───────────────────────────────────────────────────────────────────────────── */
export const LabWhiteboard3D = ({ position = [-5.2, 0.9, -6.9] }) => {
  return (
    <group position={position}>
      {/* Aluminum Frame */}
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[4.2, 2.6, 0.08]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.85} roughness={0.2} />
      </mesh>

      {/* Glossy Whiteboard Surface */}
      <mesh position={[0, 0, 0.045]}>
        <planeGeometry args={[4.05, 2.45]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.12} metalness={0.05} />
      </mesh>

      {/* Marker Tray at Bottom */}
      <mesh position={[0, -1.26, 0.12]}>
        <boxGeometry args={[3.6, 0.05, 0.18]} />
        <meshStandardMaterial color="#64748b" metalness={0.8} roughness={0.3} />
      </mesh>

      {/* Dry Erase Markers & Eraser on Tray */}
      <mesh position={[-0.8, -1.22, 0.12]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.018, 0.018, 0.26, 12]} />
        <meshStandardMaterial color="#ef4444" roughness={0.4} />
      </mesh>
      <mesh position={[-0.4, -1.22, 0.12]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.018, 0.018, 0.26, 12]} />
        <meshStandardMaterial color="#2563eb" roughness={0.4} />
      </mesh>
      <mesh position={[0, -1.22, 0.12]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.018, 0.018, 0.26, 12]} />
        <meshStandardMaterial color="#0f172a" roughness={0.4} />
      </mesh>
      <mesh position={[0.6, -1.21, 0.12]}>
        <boxGeometry args={[0.25, 0.06, 0.12]} />
        <meshStandardMaterial color="#1e293b" roughness={0.9} />
      </mesh>

      {/* Scientific Formulas & Reaction Notes rendered crisp */}
      <Text
        position={[-1.8, 1.0, 0.06]}
        fontSize={0.11}
        color="#0369a1"
        anchorX="left"
        anchorY="top"
        fontWeight="bold"
      >
        LAB 04: CHEMICAL EQUILIBRIUM & REDOX
      </Text>

      <Text
        position={[-1.8, 0.65, 0.06]}
        fontSize={0.09}
        color="#b91c1c"
        anchorX="left"
        anchorY="top"
      >
        Fe3+(aq) + SCN-(aq) ⇌ [Fe(SCN)]2+(aq)   [Blood-Red]
      </Text>

      <Text
        position={[-1.8, 0.35, 0.06]}
        fontSize={0.085}
        color="#a16207"
        anchorX="left"
        anchorY="top"
      >
        Pb2+(aq) + 2I-(aq)  →  PbI2(s)↓          [Golden Rain]
      </Text>

      <Text
        position={[-1.8, 0.05, 0.06]}
        fontSize={0.085}
        color="#4338ca"
        anchorX="left"
        anchorY="top"
      >
        H+(aq) + OH-(aq)  →  H2O(l)    (pH = 7.00 Equivalence)
      </Text>

      <Text
        position={[-1.8, -0.28, 0.06]}
        fontSize={0.075}
        color="#047857"
        anchorX="left"
        anchorY="top"
      >
        E_cell = E° - (RT / nF) · ln(Q)   [Nernst Equation]
      </Text>

      {/* Hand-drawn Benzene Ring Molecular Structure Graphic */}
      <group position={[1.2, -0.25, 0.06]}>
        {/* Hexagon Ring (6 Bonds) */}
        {[0, 60, 120, 180, 240, 300].map((deg, i) => {
          const rad = (deg * Math.PI) / 180;
          const nextRad = (((deg + 60) % 360) * Math.PI) / 180;
          const r = 0.38;
          const x1 = Math.cos(rad) * r;
          const y1 = Math.sin(rad) * r;
          const x2 = Math.cos(nextRad) * r;
          const y2 = Math.sin(nextRad) * r;
          const mx = (x1 + x2) / 2;
          const my = (y1 + y2) / 2;
          const angle = Math.atan2(y2 - y1, x2 - x1);
          return (
            <mesh key={`ring-${i}`} position={[mx, my, 0]} rotation={[0, 0, angle]}>
              <planeGeometry args={[0.38, 0.018]} />
              <meshBasicMaterial color="#1e293b" />
            </mesh>
          );
        })}
        {/* Inner Delocalized π Electron Circle */}
        <mesh position={[0, 0, 0]}>
          <ringGeometry args={[0.22, 0.24, 24]} />
          <meshBasicMaterial color="#1e293b" side={THREE.DoubleSide} />
        </mesh>
        <Text position={[0, -0.55, 0]} fontSize={0.065} color="#334155" anchorX="center">
          Benzene (C6H6)
        </Text>
      </group>
    </group>
  );
};

/* ─────────────────────────────────────────────────────────────────────────────
   4.  WALL-MOUNTED PERIODIC TABLE MURAL (Back Wall Right)
───────────────────────────────────────────────────────────────────────────── */
export const PeriodicTableWall3D = ({ position = [5.2, 0.9, -6.9] }) => {
  return (
    <group position={position}>
      {/* Aluminum Board Frame */}
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[4.2, 2.6, 0.08]} />
        <meshStandardMaterial color="#0f172a" metalness={0.7} roughness={0.3} />
      </mesh>

      {/* Main Chart Surface */}
      <mesh position={[0, 0, 0.045]}>
        <planeGeometry args={[4.05, 2.45]} />
        <meshStandardMaterial color="#0a0f1d" roughness={0.2} metalness={0.1} />
      </mesh>

      {/* Glowing Header */}
      <Text
        position={[0, 1.02, 0.06]}
        fontSize={0.1}
        color="#38bdf8"
        anchorX="center"
        anchorY="top"
        fontWeight="bold"
      >
        PERIODIC TABLE OF THE ELEMENTS
      </Text>

      {/* Elemental Category Color Legend Blocks */}
      <group position={[0, 0.65, 0.06]}>
        {[
          { label: 'Nonmetals', color: '#38bdf8', x: -1.6 },
          { label: 'Alkali', color: '#ef4444', x: -0.8 },
          { label: 'Transition', color: '#f59e0b', x: 0 },
          { label: 'Halogens', color: '#10b981', x: 0.8 },
          { label: 'Noble Gas', color: '#a855f7', x: 1.6 },
        ].map((item, idx) => (
          <group key={`legend-${idx}`} position={[item.x, 0, 0]}>
            <mesh position={[-0.22, 0, 0]}>
              <planeGeometry args={[0.14, 0.08]} />
              <meshBasicMaterial color={item.color} />
            </mesh>
            <Text position={[-0.1, 0, 0]} fontSize={0.055} color="#e2e8f0" anchorX="left" anchorY="middle">
              {item.label}
            </Text>
          </group>
        ))}
      </group>

      {/* High-Tech Periodic Element Grid Representation (18 columns, 7 periods) */}
      <group position={[-1.75, 0.42, 0.06]}>
        {Array.from({ length: 7 }).map((_, row) =>
          Array.from({ length: 18 }).map((_, col) => {
            // Determine periodic table standard cutout pattern
            const skip =
              (row === 0 && col > 0 && col < 17) ||
              ((row === 1 || row === 2) && col > 1 && col < 12);
            if (skip) return null;

            // Assign color based on element group
            let color = '#38bdf8';
            if (col === 0) color = '#ef4444'; // Alkali
            else if (col === 1) color = '#f97316'; // Alkaline Earth
            else if (col >= 2 && col <= 11) color = '#eab308'; // Transition
            else if (col >= 12 && col <= 15) color = '#0ea5e9'; // Post-transition / metalloids
            else if (col === 16) color = '#10b981'; // Halogens
            else if (col === 17) color = '#a855f7'; // Noble gases

            const x = col * 0.205;
            const y = -row * 0.165;

            return (
              <mesh key={`el-${row}-${col}`} position={[x, y, 0]}>
                <planeGeometry args={[0.18, 0.135]} />
                <meshStandardMaterial color={color} roughness={0.3} />
              </mesh>
            );
          })
        )}
      </group>

      {/* Lanthanides & Actinides F-Block Rows below */}
      <group position={[-1.34, -0.85, 0.06]}>
        {Array.from({ length: 2 }).map((_, row) =>
          Array.from({ length: 14 }).map((_, col) => (
            <mesh key={`f-${row}-${col}`} position={[col * 0.205, -row * 0.16, 0]}>
              <planeGeometry args={[0.18, 0.13]} />
              <meshStandardMaterial color={row === 0 ? '#ec4899' : '#8b5cf6'} roughness={0.3} />
            </mesh>
          ))
        )}
      </group>
    </group>
  );
};

/* ─────────────────────────────────────────────────────────────────────────────
   5.  EMERGENCY SAFETY & FIRST AID STATION (Left Wall)
───────────────────────────────────────────────────────────────────────────── */
export const EmergencySafetyStation3D = ({ position = [-9.8, -3.7, 0] }) => {
  return (
    <group position={position} rotation={[0, Math.PI / 2, 0]}>
      {/* ── 1. Overhead Emergency Drench Shower ── */}
      <group position={[0, 0, 0]}>
        {/* Yellow Supply Pipe descending from ceiling */}
        <mesh position={[0, 7.0, 0.6]}>
          <cylinderGeometry args={[0.04, 0.04, 2.2, 16]} />
          <meshStandardMaterial color="#eab308" metalness={0.7} roughness={0.3} />
        </mesh>
        {/* Horizontal Pipe Extension */}
        <mesh position={[0, 6.0, 1.2]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.04, 0.04, 1.2, 16]} />
          <meshStandardMaterial color="#eab308" metalness={0.7} roughness={0.3} />
        </mesh>
        {/* Drench Bell Showerhead (Safety Green) */}
        <mesh position={[0, 5.8, 1.8]}>
          <cylinderGeometry args={[0.06, 0.28, 0.25, 24]} />
          <meshStandardMaterial color="#15803d" metalness={0.6} roughness={0.3} />
        </mesh>
        {/* Stainless Steel Triangle Pull Handle Rod */}
        <mesh position={[0.22, 4.9, 1.8]}>
          <cylinderGeometry args={[0.008, 0.008, 1.6, 8]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.1} />
        </mesh>
        <mesh position={[0.22, 4.0, 1.8]} rotation={[0, 0, Math.PI / 6]}>
          <torusGeometry args={[0.09, 0.012, 12, 24]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.1} />
        </mesh>
      </group>

      {/* ── 2. Eye/Face Wash Fountain ── */}
      <group position={[0, 3.4, 0.8]}>
        {/* Stainless Basin */}
        <mesh position={[0, 0, 0]}>
          <cylinderGeometry args={[0.32, 0.25, 0.16, 24]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.9} roughness={0.15} />
        </mesh>
        {/* Dual Aerated Spray Heads */}
        {[-0.09, 0.09].map((x, idx) => (
          <group key={`eye-head-${idx}`} position={[x, 0.12, 0]}>
            <mesh>
              <cylinderGeometry args={[0.035, 0.035, 0.08, 16]} />
              <meshStandardMaterial color="#eab308" roughness={0.3} />
            </mesh>
            {/* Flip-top dust cap */}
            <mesh position={[0, 0.045, 0]}>
              <cylinderGeometry args={[0.04, 0.04, 0.015, 16]} />
              <meshStandardMaterial color="#ef4444" roughness={0.4} />
            </mesh>
          </group>
        ))}
        {/* Yellow Push-Flag Activator Handle */}
        <group position={[0.34, 0.05, 0]}>
          <mesh position={[0, 0, 0]}>
            <boxGeometry args={[0.04, 0.18, 0.12]} />
            <meshStandardMaterial color="#eab308" roughness={0.3} />
          </mesh>
          <Text position={[0.025, 0, 0]} rotation={[0, Math.PI / 2, 0]} fontSize={0.04} color="#000000" anchorX="center">
            PUSH
          </Text>
        </group>
        {/* Drain Pipe */}
        <mesh position={[0, -0.65, 0]}>
          <cylinderGeometry args={[0.035, 0.035, 1.2, 16]} />
          <meshStandardMaterial color="#64748b" metalness={0.8} roughness={0.2} />
        </mesh>
      </group>

      {/* ── 3. High-Visibility Safety Identification Sign ── */}
      <group position={[0, 5.0, 0.05]}>
        <mesh>
          <boxGeometry args={[1.4, 0.75, 0.04]} />
          <meshStandardMaterial color="#15803d" roughness={0.3} />
        </mesh>
        <Text position={[0, 0.18, 0.025]} fontSize={0.09} color="#ffffff" anchorX="center" fontWeight="bold">
          EMERGENCY
        </Text>
        <Text position={[0, 0.02, 0.025]} fontSize={0.07} color="#ffffff" anchorX="center">
          EYE WASH & SHOWER
        </Text>
        <Text position={[0, -0.18, 0.025]} fontSize={0.05} color="#fef08a" anchorX="center">
          KEEP AREA CLEAR AT ALL TIMES
        </Text>
      </group>

      {/* ── 4. Industrial Red Fire Extinguisher ── */}
      <group position={[1.4, 3.6, 0.2]}>
        {/* Wall Bracket */}
        <mesh position={[0, 0, -0.15]}>
          <boxGeometry args={[0.2, 0.5, 0.06]} />
          <meshStandardMaterial color="#334155" />
        </mesh>
        {/* Cylinder Body */}
        <mesh position={[0, 0, 0]}>
          <cylinderGeometry args={[0.16, 0.16, 0.75, 24]} />
          <meshStandardMaterial color="#dc2626" metalness={0.7} roughness={0.25} />
        </mesh>
        {/* Dome Top & Base */}
        <mesh position={[0, 0.38, 0]}>
          <sphereGeometry args={[0.16, 20, 20, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#dc2626" metalness={0.7} roughness={0.25} />
        </mesh>
        {/* Chrome Valve Assembly */}
        <mesh position={[0, 0.52, 0]}>
          <cylinderGeometry args={[0.04, 0.05, 0.16, 16]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.9} roughness={0.1} />
        </mesh>
        {/* Dial Pressure Gauge */}
        <mesh position={[0.08, 0.55, 0.02]} rotation={[0, 0, -Math.PI / 4]}>
          <cylinderGeometry args={[0.035, 0.035, 0.025, 16]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.2} />
        </mesh>
        {/* Black Flexible Discharge Hose & Horn */}
        <mesh position={[-0.14, 0.2, 0.06]}>
          <cylinderGeometry args={[0.022, 0.022, 0.6, 12]} />
          <meshStandardMaterial color="#0f172a" roughness={0.8} />
        </mesh>
        <mesh position={[-0.14, -0.18, 0.06]}>
          <cylinderGeometry args={[0.045, 0.025, 0.22, 16]} />
          <meshStandardMaterial color="#0f172a" roughness={0.7} />
        </mesh>
        {/* Extinguisher Decal */}
        <Text position={[0, 0, 0.165]} fontSize={0.065} color="#ffffff" anchorX="center" fontWeight="bold">
          ABC DRY CHEM
        </Text>
      </group>

      {/* ── 5. Wall First Aid Kit ── */}
      <group position={[-1.4, 4.2, 0.1]}>
        <mesh>
          <boxGeometry args={[0.7, 0.7, 0.2]} />
          <meshStandardMaterial color="#ffffff" roughness={0.3} />
        </mesh>
        {/* Green Cross */}
        <mesh position={[0, 0, 0.105]}>
          <planeGeometry args={[0.35, 0.1]} />
          <meshBasicMaterial color="#16a34a" />
        </mesh>
        <mesh position={[0, 0, 0.106]}>
          <planeGeometry args={[0.1, 0.35]} />
          <meshBasicMaterial color="#16a34a" />
        </mesh>
        <Text position={[0, -0.24, 0.105]} fontSize={0.045} color="#15803d" anchorX="center" fontWeight="bold">
          FIRST AID KIT
        </Text>
      </group>
    </group>
  );
};

/* ─────────────────────────────────────────────────────────────────────────────
   6.  LABORATORY WINDOWS & CAMPUS HORIZON VIEW (Right Wall)
───────────────────────────────────────────────────────────────────────────── */
export const LabWindowsWall3D = ({ position = [9.9, -3.7, 0] }) => {
  return (
    <group position={position} rotation={[0, -Math.PI / 2, 0]}>
      {/* Wall Cutout Structure (Sill & Header) */}
      <mesh position={[0, 1.2, 0]}>
        <boxGeometry args={[18, 2.4, 0.3]} />
        <meshStandardMaterial color="#0f172a" roughness={0.4} />
      </mesh>
      <mesh position={[0, 6.8, 0]}>
        <boxGeometry args={[18, 1.6, 0.3]} />
        <meshStandardMaterial color="#0f172a" roughness={0.4} />
      </mesh>

      {/* Large Window Glazing Ribbon (Soft blue tint with exterior light glow) */}
      <mesh position={[0, 4.0, 0]}>
        <boxGeometry args={[17.6, 4.2, 0.04]} />
        <meshPhysicalMaterial
          color="#bae6fd"
          transmission={0.85}
          transparent
          opacity={0.4}
          roughness={0.05}
          reflectivity={0.6}
        />
      </mesh>

      {/* Modern Charcoal Aluminum Window Mullions */}
      {[-6, -2, 2, 6].map((x, idx) => (
        <mesh key={`mullion-v-${idx}`} position={[x, 4.0, 0.05]}>
          <boxGeometry args={[0.12, 4.2, 0.14]} />
          <meshStandardMaterial color="#1e293b" metalness={0.8} roughness={0.2} />
        </mesh>
      ))}
      <mesh position={[0, 4.0, 0.05]}>
        <boxGeometry args={[17.6, 0.1, 0.14]} />
        <meshStandardMaterial color="#1e293b" metalness={0.8} roughness={0.2} />
      </mesh>

      {/* Distant Campus / Skyline Sky Backdrop Plane */}
      <mesh position={[0, 4.0, 2.2]}>
        <planeGeometry args={[22, 6.5]} />
        <meshBasicMaterial color="#0c2d48" />
      </mesh>

      {/* Wall Coat Hooks with Lab Coats hanging */}
      <group position={[-7.5, 3.8, 0.2]}>
        <mesh>
          <boxGeometry args={[1.4, 0.12, 0.04]} />
          <meshStandardMaterial color="#64748b" metalness={0.8} />
        </mesh>
        {[-0.4, 0.4].map((hx, idx) => (
          <group key={`coat-${idx}`} position={[hx, 0, 0]}>
            {/* Hook */}
            <mesh position={[0, 0, 0.06]}>
              <cylinderGeometry args={[0.015, 0.015, 0.12, 8]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.9} />
            </mesh>
            {/* Hanging White Lab Coat */}
            <mesh position={[0, -0.75, 0.08]}>
              <cylinderGeometry args={[0.18, 0.28, 1.4, 16]} />
              <meshStandardMaterial color="#f1f5f9" roughness={0.7} />
            </mesh>
            {/* Blue Collar / Stethoscope Accent */}
            <mesh position={[0, -0.1, 0.1]}>
              <torusGeometry args={[0.16, 0.02, 8, 16]} />
              <meshStandardMaterial color="#0284c7" />
            </mesh>
          </group>
        ))}
      </group>

      {/* Chemical Waste Collection Station (Yellow Flammables & Red Biohazard Carboys) */}
      <group position={[7.5, 0.5, 0.6]}>
        {/* Secondary Containment Spill Basin */}
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[1.6, 0.18, 0.9]} />
          <meshStandardMaterial color="#1e293b" roughness={0.4} />
        </mesh>
        {/* Yellow High-Density Polyethylene Solvent Carboy */}
        <group position={[-0.4, 0.45, 0]}>
          <mesh>
            <cylinderGeometry args={[0.22, 0.24, 0.75, 20]} />
            <meshStandardMaterial color="#eab308" roughness={0.4} />
          </mesh>
          <mesh position={[0, 0.45, 0]}>
            <cylinderGeometry args={[0.08, 0.08, 0.15, 16]} />
            <meshStandardMaterial color="#ca8a04" roughness={0.3} />
          </mesh>
          <Text position={[0, 0.05, 0.25]} fontSize={0.06} color="#000000" anchorX="center" fontWeight="bold">
            SOLVENT WASTE
          </Text>
        </group>
        {/* Red Aqueous Acid / Base Neutralized Waste Carboy */}
        <group position={[0.4, 0.45, 0]}>
          <mesh>
            <cylinderGeometry args={[0.22, 0.24, 0.75, 20]} />
            <meshStandardMaterial color="#dc2626" roughness={0.4} />
          </mesh>
          <mesh position={[0, 0.45, 0]}>
            <cylinderGeometry args={[0.08, 0.08, 0.15, 16]} />
            <meshStandardMaterial color="#b91c1c" roughness={0.3} />
          </mesh>
          <Text position={[0, 0.05, 0.25]} fontSize={0.06} color="#ffffff" anchorX="center" fontWeight="bold">
            AQUEOUS WASTE
          </Text>
        </group>
      </group>
    </group>
  );
};

/* ─────────────────────────────────────────────────────────────────────────────
   7.  ACOUSTIC SUSPENDED CEILING & CLEANROOM LED TROFFERS
───────────────────────────────────────────────────────────────────────────── */
export const LabCeiling3D = ({ position = [0, 7.5, 0] }) => {
  return (
    <group position={position}>
      {/* Ceiling Plane */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[26, 22]} />
        <meshStandardMaterial color="#090e1a" roughness={0.8} />
      </mesh>

      {/* Recessed Cleanroom LED Troffer Light Fixtures */}
      {[-6, 0, 6].map((x) =>
        [-3, 0, 3].map((z) => (
          <group key={`troffer-${x}-${z}`} position={[x, -0.05, z]}>
            {/* Aluminum Troffer Housing */}
            <mesh>
              <boxGeometry args={[2.4, 0.1, 1.2]} />
              <meshStandardMaterial color="#334155" metalness={0.7} roughness={0.3} />
            </mesh>
            {/* Diffused High-CRI LED Diffuser Lens */}
            <mesh position={[0, -0.04, 0]}>
              <planeGeometry args={[2.2, 1.0]} />
              <meshStandardMaterial
                color="#f8fafc"
                emissive="#e0f2fe"
                emissiveIntensity={1.4}
                roughness={0.1}
              />
            </mesh>
            {/* Light Source */}
            <pointLight position={[0, -0.4, 0]} intensity={1.1} distance={9} color="#f0f9ff" decay={2} />
          </group>
        ))
      )}

      {/* Galvanized HVAC Air Exhaust Duct Trunk running across ceiling */}
      <mesh position={[0, -0.4, -4.5]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.38, 0.38, 24, 24]} />
        <meshStandardMaterial color="#64748b" metalness={0.85} roughness={0.25} />
      </mesh>
      {/* Ceiling Diffusers */}
      {[-5, 5].map((dx, idx) => (
        <mesh key={`diffuser-${idx}`} position={[dx, -0.1, -4.5]}>
          <cylinderGeometry args={[0.45, 0.45, 0.14, 16]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.8} roughness={0.3} />
        </mesh>
      ))}
    </group>
  );
};

/* ─────────────────────────────────────────────────────────────────────────────
   8.  MODULAR UNDER-BENCH LABORATORY CABINETRY & FLAMMABLE STORAGE
───────────────────────────────────────────────────────────────────────────── */
export const WorkbenchCabinetry3D = ({ position = [0, -1.95, 0] }) => {
  return (
    <group position={position}>
      {/* Recessed Continuous Toe-Kick Plinth Base */}
      <mesh position={[0, -1.55, 0]}>
        <boxGeometry args={[11.2, 0.35, 4.1]} />
        <meshStandardMaterial color="#020617" roughness={0.6} />
      </mesh>

      {/* Cabinet Modules Bank (Left to Right) */}

      {/* Module 1: Left 4-Drawer Unit */}
      <group position={[-4.0, 0, 1.45]}>
        <mesh>
          <boxGeometry args={[2.5, 2.7, 1.2]} />
          <meshStandardMaterial color="#0f172a" roughness={0.35} metalness={0.3} />
        </mesh>
        {/* 4 Inset Drawers with Aluminum Bar Handles */}
        {[-0.9, -0.3, 0.3, 0.9].map((dy, i) => (
          <group key={`dr-l-${i}`} position={[0, dy, 0.61]}>
            <mesh>
              <boxGeometry args={[2.35, 0.52, 0.03]} />
              <meshStandardMaterial color="#1e293b" roughness={0.3} metalness={0.2} />
            </mesh>
            <mesh position={[0, 0, 0.03]}>
              <boxGeometry args={[0.8, 0.04, 0.03]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.1} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Module 2: Dedicated Safety FLAMMABLE STORAGE CABINET (Yellow Hazmat) */}
      <group position={[-1.2, 0, 1.45]}>
        <mesh>
          <boxGeometry args={[2.7, 2.7, 1.2]} />
          <meshStandardMaterial color="#ca8a04" roughness={0.3} metalness={0.35} />
        </mesh>
        {/* Double Doors with Red Bold Hazmat Warning */}
        {[-0.65, 0.65].map((dx, i) => (
          <mesh key={`flam-door-${i}`} position={[dx, 0, 0.61]}>
            <boxGeometry args={[1.25, 2.55, 0.03]} />
            <meshStandardMaterial color="#eab308" roughness={0.35} metalness={0.2} />
          </mesh>
        ))}
        {/* Heavy Locking T-Handle */}
        <mesh position={[0, 0.2, 0.65]} rotation={[0, 0, Math.PI / 4]}>
          <boxGeometry args={[0.06, 0.22, 0.06]} />
          <meshStandardMaterial color="#0f172a" metalness={0.8} />
        </mesh>
        {/* Hazmat Warning Text */}
        <Text
          position={[0, 0.75, 0.63]}
          fontSize={0.095}
          color="#991b1b"
          anchorX="center"
          fontWeight="bold"
        >
          FLAMMABLE
        </Text>
        <Text
          position={[0, 0.58, 0.63]}
          fontSize={0.07}
          color="#991b1b"
          anchorX="center"
        >
          KEEP FIRE AWAY
        </Text>
        {/* Louvered Ventilation Vents */}
        {[-0.5, -0.65, -0.8].map((vy, i) => (
          <mesh key={`vent-${i}`} position={[0, vy, 0.62]}>
            <boxGeometry args={[1.6, 0.04, 0.01]} />
            <meshBasicMaterial color="#78350f" />
          </mesh>
        ))}
      </group>

      {/* Module 3: Center Equipment Double-Door Cabinet */}
      <group position={[1.6, 0, 1.45]}>
        <mesh>
          <boxGeometry args={[2.5, 2.7, 1.2]} />
          <meshStandardMaterial color="#0f172a" roughness={0.35} metalness={0.3} />
        </mesh>
        {[-0.6, 0.6].map((dx, i) => (
          <group key={`center-door-${i}`} position={[dx, 0, 0.61]}>
            <mesh>
              <boxGeometry args={[1.15, 2.55, 0.03]} />
              <meshStandardMaterial color="#1e293b" roughness={0.3} metalness={0.2} />
            </mesh>
            <mesh position={[i === 0 ? 0.42 : -0.42, 0.2, 0.03]}>
              <cylinderGeometry args={[0.015, 0.015, 0.45, 12]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.1} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Module 4: Right 4-Drawer Unit */}
      <group position={[4.2, 0, 1.45]}>
        <mesh>
          <boxGeometry args={[2.3, 2.7, 1.2]} />
          <meshStandardMaterial color="#0f172a" roughness={0.35} metalness={0.3} />
        </mesh>
        {[-0.9, -0.3, 0.3, 0.9].map((dy, i) => (
          <group key={`dr-r-${i}`} position={[0, dy, 0.61]}>
            <mesh>
              <boxGeometry args={[2.15, 0.52, 0.03]} />
              <meshStandardMaterial color="#1e293b" roughness={0.3} metalness={0.2} />
            </mesh>
            <mesh position={[0, 0, 0.03]}>
              <boxGeometry args={[0.7, 0.04, 0.03]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.1} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Matching Back-Side Cabinet Modules (for full 360 degree fidelity!) */}
      {[-4.0, -1.2, 1.6, 4.2].map((x, idx) => (
        <group key={`back-cab-${idx}`} position={[x, 0, -1.45]}>
          <mesh>
            <boxGeometry args={[idx === 3 ? 2.3 : 2.5, 2.7, 1.2]} />
            <meshStandardMaterial color="#0f172a" roughness={0.35} metalness={0.3} />
          </mesh>
          {[-0.55, 0.55].map((dx, di) => (
            <mesh key={`b-door-${di}`} position={[dx, 0, -0.61]}>
              <boxGeometry args={[1.1, 2.55, 0.03]} />
              <meshStandardMaterial color="#1e293b" roughness={0.3} metalness={0.2} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
};
