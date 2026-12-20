import React, { Suspense, useRef, useEffect } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, ContactShadows } from '@react-three/drei';
import * as THREE from 'three';
import {
  Beaker3D,
  ConicalFlask3D,
  BuretteStand3D,
  BunsenBurner3D,
  TripodGauze3D,
  DigitalScale3D,
  DigitalPHMeter3D,
  TestTubeRack3D,
  ChemicalBottle3D,
  WashBottle3D,
  RoundBottomFlask3D,
  CondenserTube3D,
  Thermometer3D,
  MagneticStirrer3D,
  SeparatingFunnel3D,
  SafetyGoggles3D,
  MicropipetteStand3D,
  MortarPestle3D,
  LabNotebook3D,
  GasTurret3D,
  LabSink3D,
  ReagentRiserShelf3D,
  SolidReagentJar3D,
  IndicatorDropperBottle3D,
  IndicatorDropperStand3D,
  VolumetricFlask3D,
  WatchGlassAndSpatula3D,
  SpillContainmentTray3D,
  PouringAnimation3D,
} from './Apparatus3D';
import {
  LabFloor3D,
  FumeHood3D,
  LabWhiteboard3D,
  PeriodicTableWall3D,
  EmergencySafetyStation3D,
  LabWindowsWall3D,
  LabCeiling3D,
  WorkbenchCabinetry3D,
} from './LabEnvironment3D';

/* ─── Camera Controller for smooth preset transitions without locking OrbitControls ── */
const CameraAnimator = ({ targetPosition, targetLookAt, controlsRef }) => {
  const { camera } = useThree();
  const isAnimating = useRef(false);
  const targetPos = useRef(new THREE.Vector3(...targetPosition));
  const targetLook = useRef(new THREE.Vector3(...targetLookAt));
  const prevKey = useRef(targetPosition.join(',') + '|' + targetLookAt.join(','));

  // Detect when target preset actually changes
  useEffect(() => {
    const key = targetPosition.join(',') + '|' + targetLookAt.join(',');
    if (key !== prevKey.current) {
      prevKey.current = key;
      targetPos.current.set(...targetPosition);
      targetLook.current.set(...targetLookAt);
      isAnimating.current = true;
    }
  }, [targetPosition, targetLookAt]);

  // Give 100% control to OrbitControls immediately when user starts dragging with mouse/touch!
  useEffect(() => {
    const controls = controlsRef?.current;
    if (!controls) return;
    const handleStart = () => {
      isAnimating.current = false;
    };
    controls.addEventListener('start', handleStart);
    return () => {
      controls.removeEventListener('start', handleStart);
    };
  }, [controlsRef]);

  useFrame((_, delta) => {
    if (!isAnimating.current) return;

    camera.position.lerp(targetPos.current, Math.min(1, delta * 3.8));
    if (controlsRef?.current) {
      controlsRef.current.target.lerp(targetLook.current, Math.min(1, delta * 3.8));
      controlsRef.current.update();
    } else {
      camera.lookAt(targetLook.current);
    }

    if (camera.position.distanceTo(targetPos.current) < 0.05) {
      camera.position.copy(targetPos.current);
      if (controlsRef?.current) {
        controlsRef.current.target.copy(targetLook.current);
        controlsRef.current.update();
      }
      isAnimating.current = false;
    }
  });

  return null;
};

/* ─── Modern Island Workbench ─────────────────────────────────────────────────── */
const Workbench = () => (
  <group>
    {/* Heavy laboratory slate island (viewable from all 360 degrees!) */}
    <mesh position={[0, -0.22, 0]} receiveShadow>
      <boxGeometry args={[11.8, 0.42, 4.8]} />
      <meshStandardMaterial color="#162032" roughness={0.25} metalness={0.16} />
    </mesh>

    {/* Monolithic Beveled Countertop Marine Drip Lip */}
    <mesh position={[0, 0.005, 0]}>
      <boxGeometry args={[11.86, 0.035, 4.86]} />
      <meshStandardMaterial color="#1f2d45" roughness={0.2} metalness={0.15} />
    </mesh>

    {/* Perimeter glow trims on all 4 sides */}
    <mesh position={[0, -0.22, 2.41]}>
      <boxGeometry args={[11.8, 0.38, 0.04]} />
      <meshStandardMaterial color="#0ea5e9" roughness={0.3} emissive="#0ea5e9" emissiveIntensity={0.28} />
    </mesh>
    <mesh position={[0, -0.22, -2.41]}>
      <boxGeometry args={[11.8, 0.38, 0.04]} />
      <meshStandardMaterial color="#0284c7" roughness={0.3} emissive="#0284c7" emissiveIntensity={0.25} />
    </mesh>
    <mesh position={[5.91, -0.22, 0]} rotation={[0, Math.PI / 2, 0]}>
      <boxGeometry args={[4.8, 0.38, 0.04]} />
      <meshStandardMaterial color="#38bdf8" roughness={0.3} emissive="#38bdf8" emissiveIntensity={0.2} />
    </mesh>
    <mesh position={[-5.91, -0.22, 0]} rotation={[0, Math.PI / 2, 0]}>
      <boxGeometry args={[4.8, 0.38, 0.04]} />
      <meshStandardMaterial color="#38bdf8" roughness={0.3} emissive="#38bdf8" emissiveIntensity={0.2} />
    </mesh>

    {/* Modular Under-Bench Cabinetry, Drawers & Flammables Safety Cabinet */}
    <WorkbenchCabinetry3D />

    {/* 4 Sturdy Steel Structural Corner Columns */}
    {[[-5.4, -1.95, 2.1], [5.4, -1.95, 2.1], [-5.4, -1.95, -2.1], [5.4, -1.95, -2.1]].map(
      ([x, y, z], i) => (
        <mesh key={i} position={[x, y, z]}>
          <boxGeometry args={[0.26, 3.45, 0.26]} />
          <meshStandardMaterial color="#0b1120" metalness={0.85} roughness={0.2} />
        </mesh>
      )
    )}
  </group>
);

/* ─── Main 3D Lab Scene ─────────────────────────────────────────────────────── */
const Lab3DScene = ({
  beakerColor = '#38bdf8',
  beakerLevel = 0.35,
  flaskColor = '#e0f2fe',
  flaskLevel = 0.4,
  isBurnerLit = false,
  isDispensing = false,
  isBubbling = false,
  isSteaming = false,
  isGoldenRain = false,
  isStirrerOn = false,
  precipitateType = null,
  pouringState = null,
  onPourFinish,
  phReading = '7.00',
  temperature = 25,
  scaleReading = '142.350 g',
  autoRotate = false,
  cameraPreset = 'front', // 'front' | 'right' | 'back' | 'left' | 'beaker' | 'titration' | 'burner' | 'shelf' | 'solids' | 'droppers' | 'top'
  onSelectEquipment,
  onToggleBurner,
  onDispense,
  onSwirlFlask,
  onToggleStirrer,
  onSwirlBeaker,
  onSeparateFunnel,
  onDipPH,
  onTareScale,
  onMeasureTemp,
  onRinse,
  onAddChemical,
}) => {
  const controlsRef = useRef();

  // Preset camera configurations
  const cameraConfigs = {
    front:     { pos: [0, 3.8, 7.2],     look: [0, 0.9, 0] },
    right:     { pos: [7.2, 3.6, 0.1],   look: [0, 0.9, 0] },
    back:      { pos: [0, 3.8, -7.2],    look: [0, 0.9, 0] },
    left:      { pos: [-7.2, 3.6, 0.1],  look: [0, 0.9, 0] },
    beaker:    { pos: [0.4, 2.0, 2.5],   look: [0.4, 0.9, 0.55] },
    titration: { pos: [-2.0, 2.8, 3.2],  look: [-2.1, 1.8, 0.2] },
    burner:    { pos: [2.4, 2.6, 2.8],   look: [2.4, 1.4, -0.3] },
    shelf:     { pos: [0.5, 2.4, 2.2],   look: [0.5, 0.9, -1.25] },
    solids:    { pos: [2.7, 2.1, 1.1],   look: [2.7, 0.6, -1.35] },
    droppers:  { pos: [-1.5, 1.8, 0.9],  look: [-1.5, 0.5, -1.2] },
    fumeHood:  { pos: [0, 2.2, -3.2],    look: [0, 1.5, -6.8] },
    safety:    { pos: [-5.2, 2.0, 1.2],  look: [-9.8, 1.5, 0] },
    top:       { pos: [0, 8.8, 0.2],     look: [0, 0, 0] },
  };

  const target = cameraConfigs[cameraPreset] || cameraConfigs.front;

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative' }}>
      <Canvas
        shadows
        camera={{ position: [0, 3.8, 7.2], fov: 45 }}
        gl={{
          antialias: true,
          alpha: false,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.15,
        }}
        onCreated={({ gl }) => {
          gl.setClearColor(new THREE.Color('#080d1a'));
        }}
      >
        <Suspense fallback={null}>
          <CameraAnimator
            targetPosition={target.pos}
            targetLookAt={target.look}
            controlsRef={controlsRef}
          />

          {/* ── 360 Balanced Studio Lighting & Focused Spots ─────────── */}
          <ambientLight intensity={0.7} />
          <directionalLight
            position={[5, 9, 6]}
            intensity={1.5}
            castShadow
            shadow-mapSize-width={1024}
            shadow-mapSize-height={1024}
            shadow-bias={-0.0006}
          />
          <directionalLight position={[-6, 8, -5]} intensity={0.8} />
          <directionalLight position={[0, 7, -6]} intensity={0.7} />
          {/* Cyan-tinted rim light for glass edge definition */}
          <directionalLight position={[-4, 7, -6]} intensity={1.1} color="#38bdf8" />

          {/* Reaction Stage Focus Spot Light */}
          <spotLight
            position={[0.4, 4.6, 0.6]}
            angle={0.6}
            penumbra={0.7}
            intensity={1.5}
            color="#ffffff"
            distance={10}
          />
          <pointLight position={[0, 4.2, 0]} intensity={0.8} color="#e0f2fe" distance={12} />

          {/* ── Architectural 3D Laboratory Environment ─────────────────── */}
          <LabFloor3D />
          <FumeHood3D />
          <LabWhiteboard3D />
          <PeriodicTableWall3D />
          <EmergencySafetyStation3D />
          <LabWindowsWall3D />
          <LabCeiling3D />
          <Workbench />

          {/* ── Built-In Workbench Utilities & Sink ─────────────────────── */}
          <LabSink3D position={[-4.9, 0, 1.4]} />
          <GasTurret3D position={[3.3, 0, -0.3]} />
          <GasTurret3D position={[-1.2, 0, -0.2]} />

          {/* ── 1. CENTER DOUBLE-TIER REAGENT RISER SHELF (14 Bottles) ── */}
          <group position={[0.5, 0, -1.25]}>
            <ReagentRiserShelf3D position={[0, 0, 0]} />

            {/* Lower Tier (y = 0.40): Essential Mineral Acids, Bases & Solutions */}
            <ChemicalBottle3D position={[-1.5, 0.40, 0]} label="HCl" isAmber={false} liquidColor="#ffe4e6" onClick={() => onAddChemical && onAddChemical('hcl')} />
            <ChemicalBottle3D position={[-1.0, 0.40, 0]} label="HNO₃" isAmber={true} liquidColor="#fef08a" onClick={() => onAddChemical && onAddChemical('hno3')} />
            <ChemicalBottle3D position={[-0.5, 0.40, 0]} label="H₂SO₄" isAmber={true} liquidColor="#fef9c3" onClick={() => onAddChemical && onAddChemical('h2so4')} />
            <ChemicalBottle3D position={[0.0,  0.40, 0]} label="NaOH" isAmber={false} liquidColor="#e0e7ff" onClick={() => onAddChemical && onAddChemical('naoh')} />
            <ChemicalBottle3D position={[0.5,  0.40, 0]} label="NH₄OH" isAmber={false} liquidColor="#f0fdf4" onClick={() => onAddChemical && onAddChemical('ammonia')} />
            <ChemicalBottle3D position={[1.0,  0.40, 0]} label="CH₃COOH" isAmber={false} liquidColor="#f8fafc" onClick={() => onAddChemical && onAddChemical('acetic_acid')} />
            <ChemicalBottle3D position={[1.5,  0.40, 0]} label="CuSO₄" isAmber={false} liquidColor="#0284c7" onClick={() => onAddChemical && onAddChemical('cu_sulfate')} />

            {/* Upper Tier (y = 0.84): Transition Metal Salts & Precipitant Reagents */}
            <ChemicalBottle3D position={[-1.5, 0.84, 0]} label="FeCl₃" isAmber={true} liquidColor="#ca8a04" onClick={() => onAddChemical && onAddChemical('fe_chloride')} />
            <ChemicalBottle3D position={[-1.0, 0.84, 0]} label="KSCN" isAmber={false} liquidColor="#ffffff" onClick={() => onAddChemical && onAddChemical('kscn')} />
            <ChemicalBottle3D position={[-0.5, 0.84, 0]} label="BaCl₂" isAmber={false} liquidColor="#f1f5f9" onClick={() => onAddChemical && onAddChemical('barium_chloride')} />
            <ChemicalBottle3D position={[0.0,  0.84, 0]} label="AgNO₃" isAmber={true} liquidColor="#f8fafc" onClick={() => onAddChemical && onAddChemical('silver_nitrate')} />
            <ChemicalBottle3D position={[0.5,  0.84, 0]} label="Pb(NO₃)₂" isAmber={false} liquidColor="#f8fafc" onClick={() => onAddChemical && onAddChemical('lead_nitrate')} />
            <ChemicalBottle3D position={[1.0,  0.84, 0]} label="KI" isAmber={false} liquidColor="#fef08a" onClick={() => onAddChemical && onAddChemical('potassium_iodide')} />
            <ChemicalBottle3D position={[1.5,  0.84, 0]} label="NiSO₄" isAmber={false} liquidColor="#16a34a" onClick={() => onAddChemical && onAddChemical('nickel_sulfate')} />
          </group>

          {/* ── 2. pH INDICATOR DROPPER STAND (4 Indicator Pipettes) ─── */}
          <IndicatorDropperStand3D
            position={[-1.5, 0, -1.2]}
            onAddChemical={onAddChemical}
          />

          {/* ── 3. SOLID CHEMICAL REAGENT JARS (7 Visible Crystal Jars) ─── */}
          <group position={[2.7, 0, -1.35]}>
            {/* Back Row */}
            <SolidReagentJar3D position={[-0.8, 0, -0.2]} label="Zn" full="Zinc Granules" crystalColor="#94a3b8" stripeColor="#0ea5e9" onClick={() => onAddChemical && onAddChemical('zinc')} />
            <SolidReagentJar3D position={[-0.28, 0, -0.2]} label="CaCO₃" full="Calcium Carbonate" crystalColor="#f8fafc" stripeColor="#3b82f6" onClick={() => onAddChemical && onAddChemical('caco3')} />
            <SolidReagentJar3D position={[0.28, 0, -0.2]} label="MnO₂" full="Manganese Dioxide" crystalColor="#1e293b" stripeColor="#64748b" onClick={() => onAddChemical && onAddChemical('mno2')} />
            <SolidReagentJar3D position={[0.8, 0, -0.2]} label="KMnO₄" full="Potassium Permanganate" crystalColor="#581c87" stripeColor="#9333ea" onClick={() => onAddChemical && onAddChemical('kmno4')} />

            {/* Front Row */}
            <SolidReagentJar3D position={[-0.55, 0, 0.35]} label="K₂Cr₂O₇" full="Potassium Dichromate" crystalColor="#c2410c" stripeColor="#ea580c" onClick={() => onAddChemical && onAddChemical('k2cr2o7')} />
            <SolidReagentJar3D position={[0.0, 0, 0.35]} label="CoCl₂" full="Cobalt Chloride" crystalColor="#e11d48" stripeColor="#ec4899" onClick={() => onAddChemical && onAddChemical('co_chloride')} />
            <SolidReagentJar3D position={[0.55, 0, 0.35]} label="Na₂CO₃" full="Sodium Carbonate" crystalColor="#f1f5f9" stripeColor="#0284c7" onClick={() => onAddChemical && onAddChemical('sodium_carbonate')} />
          </group>

          {/* Watch Glass with Chemical Powder and Micro-Spatula */}
          <WatchGlassAndSpatula3D
            position={[2.7, 0, -0.6]}
            powderColor="#f8fafc"
            label="CaCO₃"
            onClick={() => onAddChemical && onAddChemical('caco3')}
          />

          {/* ── 4. SOLVENT WASH BOTTLES & HYDROGEN PEROXIDE (Near Sink) ── */}
          <WashBottle3D
            position={[-3.6, 0, 1.4]}
            onClick={() => {
              if (onRinse) onRinse();
            }}
          />
          <ChemicalBottle3D position={[-3.0, 0, 1.4]} label="EtOH" isAmber={false} liquidColor="#f1f5f9" scale={0.78} onClick={() => onAddChemical && onAddChemical('ethanol')} />
          <ChemicalBottle3D position={[-2.4, 0, 1.4]} label="Acetone" isAmber={false} liquidColor="#f1f5f9" scale={0.78} onClick={() => onAddChemical && onAddChemical('acetone')} />
          <ChemicalBottle3D position={[-4.2, 0, 1.4]} label="H₂O₂" isAmber={true} liquidColor="#e0f2fe" scale={0.78} onClick={() => onAddChemical && onAddChemical('h2o2')} />

          {/* ── 5. TITRATION STATION (Left) ───────────────────────────── */}
          <group position={[-2.2, 0, 0.2]}>
            <BuretteStand3D
              isDispensing={isDispensing}
              buretteLiquidColor="#0284c7"
              onClick={() => {
                if (onDispense) onDispense();
              }}
            />
            <ConicalFlask3D
              position={[0.06, 0, 0.15]}
              liquidColor={flaskColor}
              liquidLevel={flaskLevel}
              onClick={() => {
                if (onSwirlFlask) onSwirlFlask();
                else if (onDispense) onDispense();
              }}
            />
          </group>

          {/* Volumetric Flask (Class A 250 mL Calibrated Glassware) */}
          <VolumetricFlask3D
            position={[-0.9, 0, 0.35]}
            liquidColor="#06b6d4"
            onClick={() => {
              if (onSelectEquipment) onSelectEquipment('250 mL Volumetric Flask (Class A)');
            }}
          />

          {/* ── 6. REACTION STAGE + SPILL TRAY + STIRRER + BEAKER ──────── */}
          <group position={[0.4, 0, 0.55]}>
            {/* Chemical Spill Containment Tray */}
            <SpillContainmentTray3D position={[0, 0, 0]} />

            {/* Magnetic Stirrer */}
            <MagneticStirrer3D
              position={[0, 0, 0]}
              isRunning={isStirrerOn || isBubbling}
              onClick={() => {
                if (onToggleStirrer) onToggleStirrer();
              }}
            />

            {/* Borosilicate Reaction Beaker with Stir Bar, Vortex & Precipitates */}
            <Beaker3D
              position={[0, 0.26, 0]}
              liquidColor={beakerColor}
              liquidLevel={beakerLevel}
              isBubbling={isBubbling}
              isSteaming={isSteaming || temperature > 55}
              isGoldenRain={isGoldenRain}
              isStirrerOn={isStirrerOn}
              precipitateType={precipitateType}
              isSelected={true}
              onClick={() => {
                if (onSwirlBeaker) onSwirlBeaker();
              }}
            />
          </group>

          {/* Dynamic 3D Pouring Vessel & Flow Stream */}
          <PouringAnimation3D
            pouringState={pouringState}
            targetPosition={[0.4, 0.26, 0.55]}
            liquidLevel={beakerLevel}
            onFinish={onPourFinish}
          />

          {/* ── 7. HEATING STATION WITH GLOWING WIRE GAUZE (Right) ────── */}
          <group position={[2.4, 0, -0.3]}>
            <TripodGauze3D isHot={isBurnerLit} />
            <BunsenBurner3D
              isLit={isBurnerLit}
              flameType="roaring"
              onClick={() => {
                if (onToggleBurner) onToggleBurner();
              }}
            />
            <RoundBottomFlask3D
              position={[0, 1.48, 0]}
              liquidColor="#a3e635"
              liquidLevel={0.45}
              onClick={() => {
                if (onToggleBurner) onToggleBurner();
              }}
            />
          </group>

          {/* ── 8. DISTILLATION APPARATUS (Far Right) ─────────────────── */}
          <group position={[4.2, 0, -0.8]}>
            <mesh position={[-0.5, 2.4, 0]}>
              <cylinderGeometry args={[0.035, 0.035, 4.8, 14]} />
              <meshStandardMaterial color="#94a3b8" metalness={0.9} roughness={0.15} />
            </mesh>
            <mesh position={[-0.3, 0.07, 0]}>
              <boxGeometry args={[0.9, 0.1, 0.6]} />
              <meshStandardMaterial color="#2d3a4a" metalness={0.7} roughness={0.35} />
            </mesh>
            <CondenserTube3D position={[0, 0, 0]} />
            <SeparatingFunnel3D
              position={[0.85, 0, -0.2]}
              topColor="#3b82f6"
              bottomColor="#fbbf24"
              onClick={() => {
                if (onSeparateFunnel) onSeparateFunnel();
              }}
            />
          </group>

          {/* ── 9. ANALYTICAL SENSORS & INSTRUMENTS (Left Wing) ────────── */}
          <DigitalPHMeter3D
            position={[-4.3, 0, 0.5]}
            phReading={phReading}
            onClick={() => {
              if (onDipPH) onDipPH();
            }}
          />
          <DigitalScale3D
            position={[-4.3, 0, -1.1]}
            displayedWeight={scaleReading}
            onClick={() => {
              if (onTareScale) onTareScale();
            }}
          />
          <Thermometer3D
            position={[-3.3, 0, 1.1]}
            tempValue={temperature}
            onClick={() => {
              if (onMeasureTemp) onMeasureTemp();
            }}
          />

          {/* ── 10. TEST TUBE RACK (Front Right) ───────────────────────── */}
          <TestTubeRack3D
            position={[2.9, 0, 1.3]}
            onSelectTube={(chemKey) => {
              if (onAddChemical) onAddChemical(chemKey);
            }}
            onClick={() => {
              if (onSelectEquipment) onSelectEquipment('Test Tube Rack (8-hole)');
            }}
          />

          {/* ── 11. PRECISION ACCESSORIES & SAFETY GEAR ───────────────── */}
          <MicropipetteStand3D
            position={[-3.1, 0, -0.3]}
            onClick={() => {
              if (onSelectEquipment) onSelectEquipment('Precision Micropipettes (P1000/P200/P20)');
            }}
          />
          <MortarPestle3D
            position={[1.7, 0, 1.4]}
            onClick={() => {
              if (onSelectEquipment) onSelectEquipment('Porcelain Mortar and Pestle');
            }}
          />
          <LabNotebook3D
            position={[-0.25, 0, 1.6]}
            rotation={[0, 0.08, 0]}
            onClick={() => {
              if (onSelectEquipment) onSelectEquipment('Laboratory Research Notebook & Log');
            }}
          />
          <SafetyGoggles3D
            position={[-1.7, 0, 1.6]}
            rotation={[0, -0.15, 0]}
            onClick={() => {
              if (onSelectEquipment) onSelectEquipment('Laboratory Splash Safety Goggles');
            }}
          />

          {/* Ground Contact Shadows */}
          <ContactShadows
            position={[0, 0.01, 0]}
            opacity={0.65}
            scale={14}
            blur={2.0}
            far={3.5}
          />

          {/* ── 360 Full Free Orbit Controls ─────────────────────────── */}
          <OrbitControls
            ref={controlsRef}
            enablePan={true}
            enableZoom={true}
            enableRotate={true}
            autoRotate={autoRotate}
            autoRotateSpeed={2.0}
            minDistance={1.2}
            maxDistance={18.0}
            maxPolarAngle={Math.PI / 2 + 0.18}
            minPolarAngle={0.02}
            enableDamping={true}
            dampingFactor={0.06}
            target={[0, 0.9, 0]}
            makeDefault
          />
        </Suspense>
      </Canvas>
    </div>
  );
};

export default Lab3DScene;

