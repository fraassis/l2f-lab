import React, { useRef, useState } from 'react';

interface VirtualJoystickProps {
  onMove: (vx: number, vy: number) => void;
}

export const VirtualJoystick: React.FC<VirtualJoystickProps> = ({ onMove }) => {
  const baseRef = useRef<HTMLDivElement | null>(null);
  const [knob, setKnob] = useState({ x: 0, y: 0, active: false });
  const maxRadius = 34;

  function updateFromPointer(clientX: number, clientY: number) {
    const base = baseRef.current;
    if (!base) return;
    const rect = base.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;

    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);

    if (dist > maxRadius) {
      dx = (dx / dist) * maxRadius;
      dy = (dy / dist) * maxRadius;
    }

    setKnob({ x: dx, y: dy, active: true });

    const normX = Math.abs(dx) < 6 ? 0 : dx / maxRadius;
    const normY = Math.abs(dy) < 6 ? 0 : dy / maxRadius;
    onMove(normX, normY);
  }

  function reset() {
    setKnob({ x: 0, y: 0, active: false });
    onMove(0, 0);
  }

  return (
    <div
      ref={baseRef}
      className="joystick-base"
      aria-label="Controle Direcional Tátil"
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        updateFromPointer(e.clientX, e.clientY);
      }}
      onPointerMove={(e) => {
        if (knob.active) updateFromPointer(e.clientX, e.clientY);
      }}
      onPointerUp={reset}
      onPointerCancel={reset}
    >
      <div
        className={`joystick-knob ${knob.active ? 'is-active' : ''}`}
        style={{ transform: `translate(${knob.x}px, ${knob.y}px)` }}
      />
    </div>
  );
};
