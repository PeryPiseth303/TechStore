"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Box } from "lucide-react";

interface ProductGalleryProps {
  images: string[];
  title: string;
  has3dModel?: boolean;
}

export function ProductGallery({ images, title, has3dModel }: ProductGalleryProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isZoomed, setIsZoomed] = useState(false);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

  const activeImage =
    images[selectedIndex] ||
    "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?q=80&w=1200&auto=format&fit=crop";

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - left) / width) * 100;
    const y = ((e.clientY - top) / height) * 100;
    setMousePosition({ x, y });
  };

  return (
    <div className="space-y-4">
      {/* Main Image Stage with Hover Zoom */}
      <div
        className="relative h-[380px] sm:h-[480px] w-full rounded-2xl bg-void-900 border border-white/10 overflow-hidden cursor-crosshair group flex items-center justify-center"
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
            sizes="(max-width: 768px) 100vw, 50vw"
            className={`object-contain p-6 transition-transform duration-200 ${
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
          <div className="absolute top-4 right-4 flex items-center space-x-1.5 px-3 py-1.5 rounded-full bg-void-950/80 border border-white/10 backdrop-blur-md text-xs text-white">
            <Box className="h-4 w-4 text-primary-400" />
            <span>3D Interactive Asset</span>
          </div>
        )}

        <div className="absolute bottom-3 left-4 text-[11px] text-neutral-500 pointer-events-none group-hover:opacity-0 transition-opacity">
          Hover to zoom with 1.5x magnification
        </div>
      </div>

      {/* Thumbnails Row */}
      {images.length > 1 && (
        <div className="flex items-center space-x-3 overflow-x-auto pb-2">
          {images.map((img, idx) => (
            <button
              key={idx}
              onClick={() => setSelectedIndex(idx)}
              className={`relative h-20 w-20 rounded-xl bg-void-900 border overflow-hidden flex-shrink-0 transition-all ${
                selectedIndex === idx
                  ? "border-primary-500 shadow-glow-sm scale-105"
                  : "border-white/10 hover:border-white/30 opacity-70 hover:opacity-100"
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
