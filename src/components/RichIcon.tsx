"use client";

import Image from "next/image";

export type RichIconName =
  | "graduation"
  | "briefcase"
  | "camera"
  | "chart"
  | "barchart"
  | "pin"
  | "signal"
  | "envelope"
  | "memo"
  | "laptop"
  | "folder"
  | "disc"
  | "rocket"
  | "sparkles"
  | "globe"
  | "wand"
  | "eyes"
  | "spotify-disco";

interface RichIconProps {
  name: RichIconName;
  alt?: string;
  size?: number;
  className?: string;
}

/**
 * Glossy 3D Fluent Icon (local crisp WebP assets in /images/icons)
 * Replaces flat wireframe icons with rich tactile depth across badges & headings.
 */
export function RichIcon({
  name,
  alt = "",
  size = 24,
  className = "",
}: RichIconProps) {
  return (
    <Image
      src={`/images/icons/${name}.webp`}
      alt={alt}
      width={size}
      height={size}
      unoptimized
      className={`inline-block shrink-0 object-contain drop-shadow-[0_3px_8px_rgba(0,0,0,0.35)] ${className}`}
      style={{ width: size, height: size }}
    />
  );
}

/* Official Multi-Color Tech Brand Icons for Skills Stack */
export function ReactBrandIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className}>
      <circle cx="12" cy="12" r="2.2" fill="#00D8FF" />
      <ellipse
        cx="12"
        cy="12"
        rx="10"
        ry="4.2"
        stroke="#00D8FF"
        strokeWidth="1.5"
      />
      <ellipse
        cx="12"
        cy="12"
        rx="10"
        ry="4.2"
        transform="rotate(60 12 12)"
        stroke="#00D8FF"
        strokeWidth="1.5"
      />
      <ellipse
        cx="12"
        cy="12"
        rx="10"
        ry="4.2"
        transform="rotate(120 12 12)"
        stroke="#00D8FF"
        strokeWidth="1.5"
      />
    </svg>
  );
}

export function Css3BrandIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className}>
      <path d="M3 2l1.64 18.2L12 22.3l7.36-2.1L21 2H3z" fill="#264DE4" />
      <path d="M12 3.5v17.2l5.96-1.7 1.38-15.5H12z" fill="#2965F1" />
      <path
        d="M12 10.2h4.2l.28-3.1H12V4.9h6.9l-.07.75-.67 7.65H12v-3.1z"
        fill="#FFFFFF"
      />
      <path
        d="M12 16.3l-2.5-.68-.16-1.8H7.1l.3 3.4L12 18.6v-2.3zm-.02-6.1H7.6l.2 2.2h4.18v-2.2z"
        fill="#EBEBEB"
      />
      <path
        d="M15.9 13.3l-.27 2.95L12 17.25v2.3l4.6-1.3.42-4.95H15.9z"
        fill="#FFFFFF"
      />
    </svg>
  );
}

export function AnimeJsBrandIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className}>
      <rect x="2" y="2" width="20" height="20" rx="6" fill="#FF4B4B" />
      <path
        d="M7.5 16.5L12 6.8L16.5 16.5M9.2 13.4H14.8"
        stroke="#FFFFFF"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function WebGLBrandIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className}>
      <polygon
        points="12,2 21,7 21,17 12,22 3,17 3,7"
        fill="#990000"
        stroke="#F97316"
        strokeWidth="1.2"
      />
      <polygon points="12,5 18.5,8.7 12,12.5 5.5,8.7" fill="#FBBF24" />
      <polygon points="12,12.5 18.5,8.7 18.5,15.5 12,19.2" fill="#EA580C" />
      <polygon points="12,12.5 5.5,8.7 5.5,15.5 12,19.2" fill="#B91C1C" />
    </svg>
  );
}
