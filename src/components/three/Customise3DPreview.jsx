import { useWebGL } from '../../hooks/useWebGL';
import React, { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { useReducedMotion } from '../../hooks/useReducedMotion';

function buildCustomFabricTexture({
  fabricHex,
  borderStyle,
  mekhelaPattern,
  motifName,
}) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = fabricHex || '#FFF9F0';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle woven silk cross-hatch
  ctx.strokeStyle = 'rgba(198,161,91,0.12)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 512; i += 5) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 512);
    ctx.stroke();
  }

  // Border style
  const borderHeight =
    borderStyle === 'Heavy Woven'
      ? 96
      : borderStyle === 'Premium Designer'
      ? 82
      : borderStyle === 'Minimal'
      ? 34
      : 64;

  const isLightBody =
    fabricHex?.toLowerCase() === '#fff9f0' ||
    fabricHex?.toLowerCase() === '#e8c56b' ||
    fabricHex?.toLowerCase() === '#f3ebdd';

  const primaryAccent = isLightBody ? '#651D32' : '#C6A15B';
  const secondaryAccent = isLightBody ? '#C6A15B' : '#FFF9F0';

  ctx.fillStyle = primaryAccent;
  ctx.fillRect(0, 512 - borderHeight, 512, borderHeight);
  ctx.fillStyle = secondaryAccent;
  ctx.fillRect(0, 512 - borderHeight - 8, 512, 8);

  // Temple / Gamusa triangles
  ctx.fillStyle = secondaryAccent;
  for (let x = 0; x < 512; x += 28) {
    ctx.beginPath();
    ctx.moveTo(x, 512 - borderHeight);
    ctx.lineTo(x + 14, 512 - borderHeight + 18);
    ctx.lineTo(x + 28, 512 - borderHeight);
    ctx.closePath();
    ctx.fill();
  }

  // Mekhela Body Pattern
  const density =
    mekhelaPattern === 'Traditional'
      ? 88
      : mekhelaPattern === 'Floral'
      ? 68
      : mekhelaPattern === 'Custom'
      ? 62
      : 112;

  ctx.strokeStyle = primaryAccent;
  ctx.fillStyle = secondaryAccent;
  ctx.lineWidth = 2;

  for (let y = 52; y < 512 - borderHeight - 30; y += density) {
    for (let x = 48; x < 480; x += density) {
      const cx = x + ((y / density) % 2 === 0 ? 18 : 0);
      if (motifName === 'Jaapi') {
        ctx.beginPath();
        ctx.moveTo(cx, y - 12);
        ctx.lineTo(cx - 16, y + 8);
        ctx.lineTo(cx + 16, y + 8);
        ctx.closePath();
        ctx.stroke();
      } else if (motifName === 'Kolka') {
        ctx.beginPath();
        ctx.ellipse(cx, y, 8, 15, 0.3, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(cx, y - 4, 2.5, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Phool / Traditional Floral
        for (let a = 0; a < 4; a++) {
          const ang = (a * Math.PI) / 2;
          ctx.beginPath();
          ctx.arc(cx + Math.cos(ang) * 7, y + Math.sin(ang) * 7, 4, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.beginPath();
        ctx.arc(cx, y, 3, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function DrapedSadorPanel({ fabricType, fabricHex, borderStyle, mekhelaPattern, motifName }) {
  const groupRef = useRef();
  const texture = useMemo(
    () => buildCustomFabricTexture({ fabricHex, borderStyle, mekhelaPattern, motifName }),
    [fabricHex, borderStyle, mekhelaPattern, motifName]
  );

  React.useEffect(() => () => texture.dispose(), [texture]);

  const roughness =
    fabricType === 'Muga Silk'
      ? 0.24
      : fabricType === 'Pat Silk'
      ? 0.3
      : fabricType === 'Eri Silk'
      ? 0.68
      : 0.82;

  const metalness = fabricType === 'Muga Silk' ? 0.34 : fabricType === 'Pat Silk' ? 0.2 : 0.05;

  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(2.6, 3.3, 28, 28);
    const pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      // Graceful pleated sador curve
      const z = Math.sin(x * 3.1) * 0.12 + Math.cos(y * 1.4) * 0.08;
      pos.setZ(i, z);
    }
    g.computeVertexNormals();
    return g;
  }, []);

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    groupRef.current.rotation.y = Math.sin(clock.getElapsedTime() * 0.35) * 0.12;
  });

  return (
    <group ref={groupRef}>
      <mesh geometry={geo}>
        <meshStandardMaterial
          map={texture}
          roughness={roughness}
          metalness={metalness}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
}

export default function Customise3DPreview({
  fabricType = 'Muga Silk',
  fabricHex = '#E8C56B',
  borderStyle = 'Traditional',
  mekhelaPattern = 'Traditional',
  motifName = 'Kolka',
}) {
  const reduced = useReducedMotion();

  const supported = useWebGL();
  if (reduced || !supported) {
    return (
      <div
        className="w-full h-80 border border-gold/40 flex flex-col items-center justify-center p-6 text-center transition-colors"
        style={{ backgroundColor: fabricHex, backgroundImage: "url(/images/woven-diamond.svg)", backgroundSize: "52px 68px" }}
      >
        <p className="font-display text-xl text-burgundy bg-ivory/90 px-4 py-2">
          {fabricType} • {motifName} • {borderStyle}
        </p>
      </div>
    );
  }

  return (
    <div className="relative w-full h-80 sm:h-96 border border-gold/40 bg-gradient-to-b from-[#2A1018] via-[#1B0B10] to-[#12080B] overflow-hidden">
      <Canvas dpr={[1, 1.5]} camera={{ position: [0, 0, 4.1], fov: 42 }}>
        <ambientLight intensity={0.8} />
        <directionalLight position={[4, 5, 4]} intensity={1.35} color="#FFF9F0" />
        <pointLight position={[-3, -2, 3]} intensity={0.75} color="#C6A15B" />
        <DrapedSadorPanel
          fabricType={fabricType}
          fabricHex={fabricHex}
          borderStyle={borderStyle}
          mekhelaPattern={mekhelaPattern}
          motifName={motifName}
        />
        <OrbitControls enablePan={false} minDistance={2.8} maxDistance={5.5} />
      </Canvas>
      <div className="absolute top-3 left-3 bg-charcoal/90 backdrop-blur-sm border border-gold/30 px-3 py-1 text-[10px] uppercase tracking-widest text-champagne pointer-events-none">
        3D Drape Preview • Drag to Rotate
      </div>
      <div className="absolute bottom-3 right-3 bg-charcoal/60 backdrop-blur-sm border border-gold/30 px-3 py-1 text-[10px] uppercase tracking-widest text-gold pointer-events-none">
        {fabricType}
      </div>
    </div>
  );
}
