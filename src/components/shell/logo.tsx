import React from "react";

interface LogoMarkProps {
  size?: number;
  className?: string;
}

/**
 * LeadFlow Brand Logo Mark
 * Aerodynamic 'LF' monogram representing automotive pipeline and conversion flow.
 */
export function LogoMark({ size = 32, className = "" }: LogoMarkProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 512 512"
      width={size}
      height={size}
      className={`shrink-0 ${className}`}
      aria-label="LeadFlow CRM Logo"
      role="img"
    >
      <defs>
        <linearGradient id="lfBgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#090D1A" />
          <stop offset="50%" stop-color="#111827" />
          <stop offset="100%" stop-color="#1E293B" />
        </linearGradient>
        <radialGradient id="lfAmbient" cx="45%" cy="30%" r="65%">
          <stop offset="0%" stop-color="#2563EB" stop-opacity="0.35" />
          <stop offset="60%" stop-color="#06B6D4" stop-opacity="0.1" />
          <stop offset="100%" stop-color="#090D1A" stop-opacity="0" />
        </radialGradient>
        <linearGradient id="lfBorder" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#38BDF8" stop-opacity="0.7" />
          <stop offset="40%" stop-color="#818CF8" stop-opacity="0.3" />
          <stop offset="100%" stop-color="#22C55E" stop-opacity="0.5" />
        </linearGradient>

        <linearGradient id="lfFlowL" x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#1D4ED8" />
          <stop offset="45%" stop-color="#2563EB" />
          <stop offset="85%" stop-color="#38BDF8" />
          <stop offset="100%" stop-color="#E0F2FE" />
        </linearGradient>

        <linearGradient id="lfFlowFTop" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#4F46E5" />
          <stop offset="50%" stop-color="#06B6D4" />
          <stop offset="100%" stop-color="#10B981" />
        </linearGradient>

        <linearGradient id="lfFlowFMid" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#2563EB" />
          <stop offset="50%" stop-color="#0284C7" />
          <stop offset="100%" stop-color="#06B6D4" />
        </linearGradient>

        <linearGradient id="lfSpark" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#38BDF8" />
          <stop offset="100%" stop-color="#FFFFFF" />
        </linearGradient>
      </defs>

      {/* Squircle Shell */}
      <rect x="24" y="24" width="464" height="464" rx="108" fill="url(#lfBgGrad)" />
      <rect x="24" y="24" width="464" height="464" rx="108" fill="url(#lfAmbient)" />
      <rect x="24" y="24" width="464" height="464" rx="108" fill="none" stroke="url(#lfBorder)" stroke-width="6" />

      {/* Monogram Graphics */}
      <g>
        {/* Upper Wing of 'F' */}
        <path
          d="M 198 126 C 198 116 206 108 216 108 L 362 108 C 376 108 386 120 382 134 L 370 166 C 367 174 359 180 350 180 L 216 180 C 206 180 198 172 198 162 Z"
          fill="url(#lfFlowFTop)"
        />

        {/* Middle Wing of 'F' */}
        <path
          d="M 198 214 C 198 204 206 196 216 196 L 326 196 C 338 196 348 206 344 218 L 334 246 C 331 254 323 260 314 260 L 216 260 C 206 260 198 252 198 242 Z"
          fill="url(#lfFlowFMid)"
        />

        {/* Base 'L' Flow Track */}
        <path
          d="M 126 126 C 126 116 134 108 144 108 L 174 108 C 184 108 192 116 192 126 L 192 286 C 192 316 216 340 246 340 L 364 340 C 376 340 386 350 384 362 L 380 376 C 378 388 368 396 356 396 L 226 396 C 171 396 126 351 126 296 Z"
          fill="url(#lfFlowL)"
        />

        {/* Conversion Node Spark */}
        <circle cx="366" cy="286" r="15" fill="url(#lfSpark)" />
        <circle cx="366" cy="286" r="7" fill="#FFFFFF" />
      </g>
    </svg>
  );
}

interface LogoProps {
  size?: number;
  showBadge?: boolean;
  className?: string;
  theme?: "light" | "dark";
}

export function Logo({
  size = 32,
  showBadge = true,
  className = "",
  theme = "light",
}: LogoProps) {
  const isDark = theme === "dark";

  return (
    <div className={`flex items-center gap-2.5 select-none ${className}`}>
      <LogoMark size={size} />
      <div className="flex items-center gap-2">
        <span
          className={`font-bold tracking-tight text-base ${
            isDark ? "text-white" : "text-slate-900"
          }`}
        >
          Lead<span className="text-blue-600">Flow</span>
        </span>
        {showBadge && (
          <span className="bg-blue-600 text-white text-[10px] font-bold px-1.5 py-0.5 rounded tracking-wide shadow-2xs">
            CRM
          </span>
        )}
      </div>
    </div>
  );
}
