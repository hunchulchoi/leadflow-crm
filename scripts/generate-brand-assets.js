const fs = require("fs");
const path = require("path");
const sharp = require("sharp");

// 1. Standalone Icon SVG (Squircle background, vibrant glow - for Favicon, App Icon, PWA)
const appIconSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
  <defs>
    <!-- Background Gradients -->
    <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#090D1A" />
      <stop offset="50%" stop-color="#111827" />
      <stop offset="100%" stop-color="#1E293B" />
    </linearGradient>
    <radialGradient id="ambientLight" cx="45%" cy="30%" r="65%">
      <stop offset="0%" stop-color="#2563EB" stop-opacity="0.35" />
      <stop offset="60%" stop-color="#06B6D4" stop-opacity="0.1" />
      <stop offset="100%" stop-color="#090D1A" stop-opacity="0" />
    </radialGradient>
    <linearGradient id="borderGlow" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#38BDF8" stop-opacity="0.7" />
      <stop offset="40%" stop-color="#818CF8" stop-opacity="0.3" />
      <stop offset="100%" stop-color="#22C55E" stop-opacity="0.5" />
    </linearGradient>

    <!-- Flow Ribbons Gradients -->
    <!-- Lower 'L' Flow (Deep Royal to Electric Blue to Cyan) -->
    <linearGradient id="flowL" x1="0%" y1="100%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#1D4ED8" />
      <stop offset="45%" stop-color="#2563EB" />
      <stop offset="85%" stop-color="#38BDF8" />
      <stop offset="100%" stop-color="#E0F2FE" />
    </linearGradient>

    <!-- Upper 'F' Top Wing (Vibrant Indigo to Cyan to Emerald) -->
    <linearGradient id="flowFTop" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#4F46E5" />
      <stop offset="50%" stop-color="#06B6D4" />
      <stop offset="100%" stop-color="#10B981" />
    </linearGradient>

    <!-- Middle 'F' Cross Wing (Cyan to Teal Accent) -->
    <linearGradient id="flowFMid" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#2563EB" />
      <stop offset="50%" stop-color="#0284C7" />
      <stop offset="100%" stop-color="#06B6D4" />
    </linearGradient>

    <!-- Speed Spark Gradient -->
    <linearGradient id="sparkGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#38BDF8" />
      <stop offset="100%" stop-color="#FFFFFF" />
    </linearGradient>

    <filter id="softShadow" x="-15%" y="-15%" width="130%" height="130%">
      <feDropShadow dx="0" dy="12" stdDeviation="16" flood-color="#0284C7" flood-opacity="0.4" />
    </filter>
  </defs>

  <!-- Container Base with High-Precision Continuous Squircle -->
  <rect x="24" y="24" width="464" height="464" rx="108" fill="url(#bgGrad)" />
  <rect x="24" y="24" width="464" height="464" rx="108" fill="url(#ambientLight)" />
  <rect x="24" y="24" width="464" height="464" rx="108" fill="none" stroke="url(#borderGlow)" stroke-width="3.5" />

  <!-- Core Graphic: Aerodynamic LeadFlow 'LF' Signature -->
  <g filter="url(#softShadow)">
    <!-- 1. Upper Wing of 'F' (Aerodynamic intake & forward trajectory) -->
    <path d="M 198 126
             C 198 116 206 108 216 108
             L 362 108
             C 376 108 386 120 382 134
             L 370 166
             C 367 174 359 180 350 180
             L 216 180
             C 206 180 198 172 198 162
             Z"
          fill="url(#flowFTop)" />

    <!-- 2. Middle Wing of 'F' (Pipeline conversion stream) -->
    <path d="M 198 214
             C 198 204 206 196 216 196
             L 326 196
             C 338 196 348 206 344 218
             L 334 246
             C 331 254 323 260 314 260
             L 216 260
             C 206 260 198 252 198 242
             Z"
          fill="url(#flowFMid)" />

    <!-- 3. Base 'L' Flow Track (The foundational automotive runway/pipeline) -->
    <!-- Sweeps from top-left, arches downwards smoothly, then rushes rightward with an ascending speed-ramp cut -->
    <path d="M 126 126
             C 126 116 134 108 144 108
             L 174 108
             C 184 108 192 116 192 126
             L 192 286
             C 192 316 216 340 246 340
             L 364 340
             C 376 340 386 350 384 362
             L 380 376
             C 378 388 368 396 356 396
             L 226 396
             C 171 396 126 351 126 296
             Z"
          fill="url(#flowL)" />

    <!-- 4. Conversion Acceleration Spark (Closing the deal - Contract Milestone) -->
    <circle cx="366" cy="286" r="14" fill="url(#sparkGrad)" />
    <circle cx="366" cy="286" r="7" fill="#FFFFFF" />
  </g>
</svg>`;

// 2. Transparent Logo Mark SVG (For in-app sidebar, header, dark/light containers)
const logoMarkSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
  <defs>
    <linearGradient id="markFlowL" x1="0%" y1="100%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#1D4ED8" />
      <stop offset="45%" stop-color="#2563EB" />
      <stop offset="85%" stop-color="#38BDF8" />
      <stop offset="100%" stop-color="#0284C7" />
    </linearGradient>
    <linearGradient id="markFlowFTop" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#4F46E5" />
      <stop offset="50%" stop-color="#06B6D4" />
      <stop offset="100%" stop-color="#10B981" />
    </linearGradient>
    <linearGradient id="markFlowFMid" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#2563EB" />
      <stop offset="60%" stop-color="#06B6D4" />
      <stop offset="100%" stop-color="#14B8A6" />
    </linearGradient>
    <filter id="markGlow" x="-10%" y="-10%" width="120%" height="120%">
      <feDropShadow dx="0" dy="6" stdDeviation="10" flood-color="#0284C7" flood-opacity="0.25" />
    </filter>
  </defs>

  <g filter="url(#markGlow)">
    <!-- Upper Wing of 'F' -->
    <path d="M 198 126
             C 198 116 206 108 216 108
             L 362 108
             C 376 108 386 120 382 134
             L 370 166
             C 367 174 359 180 350 180
             L 216 180
             C 206 180 198 172 198 162
             Z"
          fill="url(#markFlowFTop)" />

    <!-- Middle Wing of 'F' -->
    <path d="M 198 214
             C 198 204 206 196 216 196
             L 326 196
             C 338 196 348 206 344 218
             L 334 246
             C 331 254 323 260 314 260
             L 216 260
             C 206 260 198 252 198 242
             Z"
          fill="url(#markFlowFMid)" />

    <!-- Base 'L' Flow Track -->
    <path d="M 126 126
             C 126 116 134 108 144 108
             L 174 108
             C 184 108 192 116 192 126
             L 192 286
             C 192 316 216 340 246 340
             L 364 340
             C 376 340 386 350 384 362
             L 380 376
             C 378 388 368 396 356 396
             L 226 396
             C 171 396 126 351 126 296
             Z"
          fill="url(#markFlowL)" />

    <!-- Spark Accent -->
    <circle cx="366" cy="286" r="14" fill="#38BDF8" />
    <circle cx="366" cy="286" r="7" fill="#FFFFFF" />
  </g>
</svg>`;

// 3. Horizontal Full Logo (Light Theme - Dark Typography for light backgrounds)
const logoLightSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 680 160" width="680" height="160">
  <defs>
    <linearGradient id="logoL" x1="0%" y1="100%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#1D4ED8" />
      <stop offset="50%" stop-color="#2563EB" />
      <stop offset="100%" stop-color="#38BDF8" />
    </linearGradient>
    <linearGradient id="logoFTop" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#4F46E5" />
      <stop offset="50%" stop-color="#06B6D4" />
      <stop offset="100%" stop-color="#10B981" />
    </linearGradient>
    <linearGradient id="logoFMid" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#2563EB" />
      <stop offset="100%" stop-color="#06B6D4" />
    </linearGradient>
    <linearGradient id="badgeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#2563EB" />
      <stop offset="100%" stop-color="#1D4ED8" />
    </linearGradient>
  </defs>

  <!-- Left: Symbol (Scaled into 140x140 space) -->
  <g transform="translate(10, 10) scale(0.273)">
    <path d="M 198 126 C 198 116 206 108 216 108 L 362 108 C 376 108 386 120 382 134 L 370 166 C 367 174 359 180 350 180 L 216 180 C 206 180 198 172 198 162 Z" fill="url(#logoFTop)" />
    <path d="M 198 214 C 198 204 206 196 216 196 L 326 196 C 338 196 348 206 344 218 L 334 246 C 331 254 323 260 314 260 L 216 260 C 206 260 198 252 198 242 Z" fill="url(#logoFMid)" />
    <path d="M 126 126 C 126 116 134 108 144 108 L 174 108 C 184 108 192 116 192 126 L 192 286 C 192 316 216 340 246 340 L 364 340 C 376 340 386 350 384 362 L 380 376 C 378 388 368 396 356 396 L 226 396 C 171 396 126 351 126 296 Z" fill="url(#logoL)" />
    <circle cx="366" cy="286" r="14" fill="#38BDF8" />
    <circle cx="366" cy="286" r="7" fill="#FFFFFF" />
  </g>

  <!-- Middle: "LeadFlow" Typography -->
  <text x="160" y="96" font-family="-apple-system, BlinkMacSystemFont, 'Pretendard', 'Segoe UI', Roboto, sans-serif" font-size="64" font-weight="800" fill="#0F172A" letter-spacing="-1.5">
    Lead<tspan fill="#2563EB">Flow</tspan>
  </text>

  <!-- Right: "CRM" Badge -->
  <g transform="translate(488, 54)">
    <rect x="0" y="0" width="88" height="42" rx="10" fill="url(#badgeGrad)" />
    <text x="44" y="27" font-family="-apple-system, BlinkMacSystemFont, 'Pretendard', 'Segoe UI', Roboto, sans-serif" font-size="20" font-weight="800" fill="#FFFFFF" text-anchor="middle" letter-spacing="1">CRM</text>
  </g>

  <!-- Subtitle Tagline -->
  <text x="162" y="132" font-family="-apple-system, BlinkMacSystemFont, 'Pretendard', 'Segoe UI', Roboto, sans-serif" font-size="20" font-weight="500" fill="#64748B" letter-spacing="-0.3">
    장기렌트 · 리스 영업 파이프라인 플랫폼
  </text>
</svg>`;

// 4. Horizontal Full Logo (Dark Theme - White Typography for dark backgrounds / login page)
const logoDarkSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 680 160" width="680" height="160">
  <defs>
    <linearGradient id="dLogoL" x1="0%" y1="100%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#2563EB" />
      <stop offset="50%" stop-color="#38BDF8" />
      <stop offset="100%" stop-color="#E0F2FE" />
    </linearGradient>
    <linearGradient id="dLogoFTop" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#6366F1" />
      <stop offset="50%" stop-color="#06B6D4" />
      <stop offset="100%" stop-color="#34D399" />
    </linearGradient>
    <linearGradient id="dLogoFMid" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#38BDF8" />
      <stop offset="100%" stop-color="#2DD4BF" />
    </linearGradient>
    <linearGradient id="dBadgeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0284C7" />
      <stop offset="100%" stop-color="#2563EB" />
    </linearGradient>
  </defs>

  <!-- Left: Symbol -->
  <g transform="translate(10, 10) scale(0.273)">
    <path d="M 198 126 C 198 116 206 108 216 108 L 362 108 C 376 108 386 120 382 134 L 370 166 C 367 174 359 180 350 180 L 216 180 C 206 180 198 172 198 162 Z" fill="url(#dLogoFTop)" />
    <path d="M 198 214 C 198 204 206 196 216 196 L 326 196 C 338 196 348 206 344 218 L 334 246 C 331 254 323 260 314 260 L 216 260 C 206 260 198 252 198 242 Z" fill="url(#dLogoFMid)" />
    <path d="M 126 126 C 126 116 134 108 144 108 L 174 108 C 184 108 192 116 192 126 L 192 286 C 192 316 216 340 246 340 L 364 340 C 376 340 386 350 384 362 L 380 376 C 378 388 368 396 356 396 L 226 396 C 171 396 126 351 126 296 Z" fill="url(#dLogoL)" />
    <circle cx="366" cy="286" r="14" fill="#38BDF8" />
    <circle cx="366" cy="286" r="7" fill="#FFFFFF" />
  </g>

  <!-- Middle: "LeadFlow" Typography -->
  <text x="160" y="96" font-family="-apple-system, BlinkMacSystemFont, 'Pretendard', 'Segoe UI', Roboto, sans-serif" font-size="64" font-weight="800" fill="#F8FAFC" letter-spacing="-1.5">
    Lead<tspan fill="#38BDF8">Flow</tspan>
  </text>

  <!-- Right: "CRM" Badge -->
  <g transform="translate(488, 54)">
    <rect x="0" y="0" width="88" height="42" rx="10" fill="url(#dBadgeGrad)" />
    <text x="44" y="27" font-family="-apple-system, BlinkMacSystemFont, 'Pretendard', 'Segoe UI', Roboto, sans-serif" font-size="20" font-weight="800" fill="#FFFFFF" text-anchor="middle" letter-spacing="1">CRM</text>
  </g>

  <!-- Subtitle Tagline -->
  <text x="162" y="132" font-family="-apple-system, BlinkMacSystemFont, 'Pretendard', 'Segoe UI', Roboto, sans-serif" font-size="20" font-weight="500" fill="#94A3B8" letter-spacing="-0.3">
    장기렌트 · 리스 영업 파이프라인 플랫폼
  </text>
</svg>`;

// Binary ICO Creator from PNG buffers
function createIco(pngBuffers) {
  const numImages = pngBuffers.length;
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2); // 1 = ICO
  header.writeUInt16LE(numImages, 4);

  const dirEntries = [];
  let offset = 6 + (numImages * 16);
  const imageBuffers = [];

  for (let i = 0; i < numImages; i++) {
    const png = pngBuffers[i];
    const width = png.readUInt32BE(16);
    const height = png.readUInt32BE(20);

    const entry = Buffer.alloc(16);
    entry.writeUInt8(width >= 256 ? 0 : width, 0);
    entry.writeUInt8(height >= 256 ? 0 : height, 1);
    entry.writeUInt8(0, 2); // color palette
    entry.writeUInt8(0, 3); // reserved
    entry.writeUInt16LE(1, 4); // planes
    entry.writeUInt16LE(32, 6); // bpp
    entry.writeUInt32LE(png.length, 8); // size
    entry.writeUInt32LE(offset, 12); // offset

    dirEntries.push(entry);
    imageBuffers.push(png);
    offset += png.length;
  }

  return Buffer.concat([header, ...dirEntries, ...imageBuffers]);
}

async function main() {
  const publicDir = path.join(__dirname, "..", "public");
  const appDir = path.join(__dirname, "..", "src", "app");

  if (!fs.existsSync(publicDir)) fs.mkdirSync(publicDir, { recursive: true });

  console.log("🎨 Generating LeadFlow CRM brand assets...");

  // 1. Write SVGs
  fs.writeFileSync(path.join(publicDir, "icon.svg"), appIconSvg, "utf8");
  fs.writeFileSync(path.join(publicDir, "logo-mark.svg"), logoMarkSvg, "utf8");
  fs.writeFileSync(path.join(publicDir, "logo.svg"), logoLightSvg, "utf8");
  fs.writeFileSync(path.join(publicDir, "logo-dark.svg"), logoDarkSvg, "utf8");

  // Also write into src/app for Next.js App Router root icon support
  fs.writeFileSync(path.join(appDir, "icon.svg"), appIconSvg, "utf8");
  console.log("✅ Vector SVGs written (icon.svg, logo-mark.svg, logo.svg, logo-dark.svg).");

  // 2. Generate PNGs using sharp
  const svgBuffer = Buffer.from(appIconSvg);

  const png16 = await sharp(svgBuffer).resize(16, 16).png().toBuffer();
  const png32 = await sharp(svgBuffer).resize(32, 32).png().toBuffer();
  const png48 = await sharp(svgBuffer).resize(48, 48).png().toBuffer();
  const png180 = await sharp(svgBuffer).resize(180, 180).png().toBuffer();
  const png192 = await sharp(svgBuffer).resize(192, 192).png().toBuffer();
  const png512 = await sharp(svgBuffer).resize(512, 512).png().toBuffer();

  fs.writeFileSync(path.join(publicDir, "apple-touch-icon.png"), png180);
  fs.writeFileSync(path.join(publicDir, "icon-192.png"), png192);
  fs.writeFileSync(path.join(publicDir, "icon-512.png"), png512);
  console.log("✅ PNG icons generated (apple-touch-icon.png, icon-192.png, icon-512.png).");

  // 3. Create Multi-Resolution favicon.ico
  const icoBuffer = createIco([png16, png32, png48]);
  fs.writeFileSync(path.join(publicDir, "favicon.ico"), icoBuffer);
  fs.writeFileSync(path.join(appDir, "favicon.ico"), icoBuffer);
  console.log("✅ Multi-res favicon.ico created (16x16, 32x32, 48x48) in public/ and src/app/.");

  console.log("✨ All brand assets generated successfully!");
}

main().catch((err) => {
  console.error("Error generating brand assets:", err);
  process.exit(1);
});
