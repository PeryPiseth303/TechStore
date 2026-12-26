"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Box } from "lucide-react";

interface ProductGalleryProps {
  images: string[];
  title: string;
  has3dModel?: boolean;
}

const FALLBACK_GALLERY_IMAGE =
  "https://images.unsplash.com/photo-1592750475338-74b7b21085ab?q=80&w=1200&auto=format&fit=crop";

export function ProductGallery({ images, title, has3dModel }: ProductGalleryProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isZoomed, setIsZoomed] = useState(false);
  const [mousePosition, setMousePosition] = useState({ x: 50, y: 50 });
  const [failedUrls, setFailedUrls] = useState<Record<string, boolean>>({});

  const rawActiveImage = images[selectedIndex] || FALLBACK_GALLERY_IMAGE;
  const activeImage = failedUrls[rawActiveImage]
    ? FALLBACK_GALLERY_IMAGE
    : rawActiveImage;

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - left) / width) * 100;
    const y = ((e.clientY - top) / height) * 100;
    setMousePosition({ x, y });
  };

  return (
    <div className="space-y-3">
      {/* Main Studio Stage */}
      <div
        className="relative h-[380px] sm:h-[520px] w-full rounded-lg bg-studio-subtle border border-studio-border overflow-hidden cursor-zoom-in group flex items-center justify-center"
        onMouseEnter={() => setIsZoomed(true)}
        onMouseLeave={() => setIsZoomed(false)}
        onMouseMove={handleMouseMove}
      >
        <div className="relative h-full w-full">
          <Image
            src={activeImage}
            alt={title}
            fill
            priority
            sizes="(max-width: 768px) 100vw, 55vw"
            onError={() =>
              setFailedUrls((prev) => ({ ...prev, [rawActiveImage]: true }))
            }
            className={`object-cover transition-transform duration-200 ${
              isZoomed ? "scale-150" : "scale-100"
            }`}
            style={
              isZoomed
                ? {
                    transformOrigin: `${mousePosition.x}% ${mousePosition.y}%`,
                  }
                : undefined
            }
          />
        </div>

        {has3dModel && (
          <div className="absolute top-3.5 right-3.5 flex items-center gap-1.5 px-2.5 py-1 rounded-sm bg-white/95 border border-studio-border text-[11px] font-mono text-studio-ink">
            <Box className="h-3.5 w-3.5" />
            <span>3D View</span>
          </div>
        )}

        <div className="absolute bottom-3 left-3.5 px-2 py-0.5 rounded-sm bg-white/85 border border-studio-border font-mono text-[10px] text-studio-ink-secondary pointer-events-none group-hover:opacity-0 transition-opacity">
          Hover to inspect
        </div>
      </div>

      {/* Thumbnail Strip */}
      {images.length > 1 && (
        <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
          {images.map((img, idx) => (
            <button
              key={idx}
              onClick={() => setSelectedIndex(idx)}
              className={`relative h-20 w-20 rounded-md bg-studio-subtle border overflow-hidden flex-shrink-0 transition-all ${
                selectedIndex === idx
                  ? "border-studio-ink ring-1 ring-studio-ink"
                  : "border-studio-border hover:border-studio-border-strong opacity-75 hover:opacity-100"
              }`}
            >
              <Image
                src={img}
                alt={`${title} - view ${idx + 1}`}
                fill
                sizes="80px"
                className="object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
