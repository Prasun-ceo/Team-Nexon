import { useCallback, useRef, useState } from 'react';
import { RotateCcw, ZoomIn, ZoomOut } from 'lucide-react';

interface ZoomablePhotoProps {
  src: string;
  alt: string;
}

const MIN_SCALE = 1;
const MAX_SCALE = 3.5;
const ZOOM_STEP = 0.5;

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function getDistance(a: { x: number; y: number }, b: { x: number; y: number }): number {
  return Math.hypot(b.x - a.x, b.y - a.y);
}

export function ZoomablePhoto({ src, alt }: ZoomablePhotoProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const pointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const dragStartRef = useRef<{ x: number; y: number; originX: number; originY: number } | null>(
    null
  );
  const pinchStartRef = useRef<{ distance: number; startScale: number } | null>(null);

  const [scale, setScale] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);

  const clampOffset = useCallback((nextX: number, nextY: number, nextScale: number) => {
    if (nextScale <= 1) {
      return { x: 0, y: 0 };
    }
    const rect = containerRef.current?.getBoundingClientRect();
    const maxX = rect ? (rect.width * (nextScale - 1)) / 2 : 240;
    const maxY = rect ? (rect.height * (nextScale - 1)) / 2 : 240;
    return {
      x: clamp(nextX, -maxX, maxX),
      y: clamp(nextY, -maxY, maxY),
    };
  }, []);

  const applyScale = useCallback(
    (nextRaw: number) => {
      const nextScale = clamp(Math.round(nextRaw * 100) / 100, MIN_SCALE, MAX_SCALE);
      setScale(nextScale);
      setOffset((prev) => clampOffset(prev.x, prev.y, nextScale));
    },
    [clampOffset]
  );

  const handleZoomIn = () => applyScale(scale + ZOOM_STEP);
  const handleZoomOut = () => applyScale(scale - ZOOM_STEP);
  const handleReset = () => {
    setScale(1);
    setOffset({ x: 0, y: 0 });
  };

  const handleDoubleClick = () => {
    if (scale > 1.05) {
      handleReset();
    } else {
      applyScale(2);
    }
  };

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    pointersRef.current.set(event.pointerId, { x: event.clientX, y: event.clientY });

    if (pointersRef.current.size === 2) {
      const pts = Array.from(pointersRef.current.values());
      pinchStartRef.current = {
        distance: getDistance(pts[0], pts[1]),
        startScale: scale,
      };
      dragStartRef.current = null;
      setIsDragging(false);
      event.currentTarget.setPointerCapture(event.pointerId);
      return;
    }

    if (pointersRef.current.size === 1 && scale > 1) {
      dragStartRef.current = {
        x: event.clientX,
        y: event.clientY,
        originX: offset.x,
        originY: offset.y,
      };
      setIsDragging(true);
      event.currentTarget.setPointerCapture(event.pointerId);
    }
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!pointersRef.current.has(event.pointerId)) return;
    pointersRef.current.set(event.pointerId, { x: event.clientX, y: event.clientY });

    if (pointersRef.current.size === 2 && pinchStartRef.current) {
      const pts = Array.from(pointersRef.current.values());
      const dist = getDistance(pts[0], pts[1]);
      if (pinchStartRef.current.distance > 0) {
        const nextScale = clamp(
          pinchStartRef.current.startScale * (dist / pinchStartRef.current.distance),
          MIN_SCALE,
          MAX_SCALE
        );
        setScale(nextScale);
        setOffset((prev) => clampOffset(prev.x, prev.y, nextScale));
      }
      return;
    }

    if (pointersRef.current.size === 1 && dragStartRef.current && scale > 1) {
      const dx = event.clientX - dragStartRef.current.x;
      const dy = event.clientY - dragStartRef.current.y;
      setOffset(clampOffset(dragStartRef.current.originX + dx, dragStartRef.current.originY + dy, scale));
    }
  };

  const handlePointerUpOrCancel = (event: React.PointerEvent<HTMLDivElement>) => {
    pointersRef.current.delete(event.pointerId);
    if (pointersRef.current.size < 2) {
      pinchStartRef.current = null;
    }
    if (pointersRef.current.size === 0) {
      dragStartRef.current = null;
      setIsDragging(false);
    }
  };

  const handleWheel = (event: React.WheelEvent<HTMLDivElement>) => {
    if (event.ctrlKey || event.metaKey || scale > 1) {
      event.preventDefault();
      const delta = event.deltaY < 0 ? 0.25 : -0.25;
      applyScale(scale + delta);
    }
  };

  const zoomPercent = Math.round(scale * 100);
  const isZoomed = scale > 1.01;

  return (
    <div className="overflow-hidden rounded-2xl border border-[#DFE4E1] bg-white">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EDF0EE] px-4 py-2 sm:px-5">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-lg">
          <span className="font-semibold text-[#17221E]">Original photo</span>
          <span aria-hidden="true" className="hidden text-[#BFC9C4] sm:inline">
            ·
          </span>
          <span className="text-[#3E4A45]">
            {isZoomed ? 'Drag to pan' : 'Zoom to check'}
          </span>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={handleZoomOut}
            disabled={scale <= MIN_SCALE}
            aria-label="Zoom out"
            className="flex min-h-[48px] min-w-[48px] items-center justify-center rounded-xl text-[#17221E] transition-colors hover:bg-[#F7F8F7] disabled:cursor-not-allowed disabled:opacity-35 focus-visible:outline-2 focus-visible:outline-[#0F5C4D] cursor-pointer"
          >
            <ZoomOut className="h-5 w-5" aria-hidden="true" />
          </button>

          <span
            className="min-w-[3.75rem] select-none text-center tabular-nums text-lg font-medium text-[#3E4A45]"
            aria-live="polite"
          >
            {zoomPercent}%
          </span>

          <button
            type="button"
            onClick={handleZoomIn}
            disabled={scale >= MAX_SCALE}
            aria-label="Zoom in"
            className="flex min-h-[48px] min-w-[48px] items-center justify-center rounded-xl text-[#17221E] transition-colors hover:bg-[#F7F8F7] disabled:cursor-not-allowed disabled:opacity-35 focus-visible:outline-2 focus-visible:outline-[#0F5C4D] cursor-pointer"
          >
            <ZoomIn className="h-5 w-5" aria-hidden="true" />
          </button>

          {isZoomed ? (
            <button
              type="button"
              onClick={handleReset}
              aria-label="Reset zoom"
              className="flex min-h-[48px] min-w-[48px] items-center justify-center rounded-xl text-[#0F5C4D] transition-colors hover:bg-[#EAF2F0] focus-visible:outline-2 focus-visible:outline-[#0F5C4D] cursor-pointer"
            >
              <RotateCcw className="h-5 w-5" aria-hidden="true" />
            </button>
          ) : null}
        </div>
      </div>

      <div
        ref={containerRef}
        onDoubleClick={handleDoubleClick}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUpOrCancel}
        onPointerCancel={handlePointerUpOrCancel}
        onWheel={handleWheel}
        className={`relative h-64 w-full select-none overflow-hidden bg-[#EEF1EF] sm:h-80 lg:h-96 ${
          isZoomed
            ? isDragging
              ? 'cursor-grabbing touch-none'
              : 'cursor-grab touch-none'
            : 'cursor-zoom-in touch-pan-y'
        }`}
      >
        <img
          src={src}
          alt={alt}
          draggable={false}
          referrerPolicy="no-referrer"
          className="pointer-events-none h-full w-full object-contain will-change-transform"
          style={{
            transform: `translate3d(${offset.x}px, ${offset.y}px, 0) scale(${scale})`,
            transition: isDragging ? 'none' : 'transform 160ms cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        />
      </div>
    </div>
  );
}
