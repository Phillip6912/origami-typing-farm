// Geometric Low-Poly Origami SVG Generator for Crops, Animals, Forage & Decorations

function wrapSvg(body, viewBox = '0 0 80 80') {
  return `<svg viewBox="${viewBox}" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;
}

export function getCropStageSVG(cropId, stage) {
  // stage: 0=seed, 1=sprout, 2=bud, 3=ripe
  if (stage === 0) {
    return wrapSvg(`
      <polygon points="40,26 52,42 40,56 28,42" fill="#d9a86c" stroke="#9e7442" stroke-width="1.5"/>
      <polygon points="40,26 52,42 40,56" fill="#c48f50"/>
      <polygon points="40,54 24,62 56,62" fill="#b48a5a" opacity="0.5"/>
    `);
  }
  if (stage === 1) {
    return wrapSvg(`
      <polygon points="40,58 38,34 42,34" fill="#63a35c"/>
      <polygon points="40,42 20,28 28,46" fill="#8bd17c" stroke="#538f48" stroke-width="1.4"/>
      <polygon points="40,42 60,26 52,46" fill="#71bd64" stroke="#538f48" stroke-width="1.4"/>
      <polygon points="28,60 40,54 52,60" fill="#a88052" opacity="0.45"/>
    `);
  }
  if (stage === 2) {
    return wrapSvg(`
      <polygon points="38,62 40,28 43,62" fill="#579950"/>
      <polygon points="40,46 16,36 27,54" fill="#82cb74" stroke="#4c8745" stroke-width="1.4"/>
      <polygon points="40,46 64,36 53,54" fill="#6ab55e" stroke="#4c8745" stroke-width="1.4"/>
      <polygon points="40,18 50,30 40,36 30,30" fill="#f7d06b" stroke="#c99a32" stroke-width="1.4"/>
      <polygon points="40,18 50,30 40,36" fill="#ebbc49"/>
    `);
  }

  // Ripe crop illustrations (stage 3)
  switch (cropId) {
    case 'rice':
    case 'wheat':
      return wrapSvg(`
        <polygon points="39,66 40,20 42,66" fill="#c9a23f"/>
        <polygon points="28,66 22,26 26,66" fill="#d8b454"/>
        <polygon points="50,66 56,28 53,66" fill="#be9432"/>
        <polygon points="40,12 48,24 40,32 32,24" fill="#ffe073" stroke="#bf9024" stroke-width="1.4"/>
        <polygon points="22,18 30,28 22,36 14,28" fill="#f7cf52" stroke="#bf9024" stroke-width="1.3"/>
        <polygon points="56,20 64,30 56,38 48,30" fill="#f2c43d" stroke="#bf9024" stroke-width="1.3"/>
        <polygon points="40,28 47,38 40,46 33,38" fill="#ffd966" stroke="#bf9024" stroke-width="1.3"/>
      `);
    case 'radish':
      return wrapSvg(`
        <polygon points="40,26 24,10 34,28" fill="#70b968" stroke="#4b8a45" stroke-width="1.3"/>
        <polygon points="40,26 40,8 46,26" fill="#87cf7c" stroke="#4b8a45" stroke-width="1.3"/>
        <polygon points="40,26 56,12 46,28" fill="#5da656" stroke="#4b8a45" stroke-width="1.3"/>
        <polygon points="24,30 40,24 56,30 52,54 40,68 28,54" fill="#ffffff" stroke="#c8bfb0" stroke-width="1.5"/>
        <polygon points="40,24 56,30 52,54 40,68" fill="#efe9df"/>
      `);
    case 'carrot':
      return wrapSvg(`
        <polygon points="40,26 24,10 34,26" fill="#63b358" stroke="#43873b" stroke-width="1.3"/>
        <polygon points="40,26 40,8 46,26" fill="#7ecf72" stroke="#43873b" stroke-width="1.3"/>
        <polygon points="40,26 56,12 46,26" fill="#549e4a" stroke="#43873b" stroke-width="1.3"/>
        <polygon points="25,26 55,26 40,68" fill="#ff9642" stroke="#c9651c" stroke-width="1.5"/>
        <polygon points="40,26 55,26 40,68" fill="#eb7c28"/>
      `);
    case 'strawberry':
      return wrapSvg(`
        <polygon points="22,26 40,14 58,26 40,32" fill="#6ec267" stroke="#478c41" stroke-width="1.3"/>
        <polygon points="20,28 40,24 60,28 54,54 40,68 26,54" fill="#ff6b7d" stroke="#c93c4f" stroke-width="1.5"/>
        <polygon points="40,24 60,28 54,54 40,68" fill="#eb4d62"/>
        <polygon points="32,38 35,41 32,44 29,41" fill="#fff0a6"/>
        <polygon points="46,42 49,45 46,48 43,45" fill="#fff0a6"/>
        <polygon points="39,52 42,55 39,58 36,55" fill="#fff0a6"/>
      `);
    case 'tea':
      return wrapSvg(`
        <polygon points="38,66 40,34 43,66" fill="#7c5b3e"/>
        <polygon points="40,16 58,34 40,46 22,34" fill="#74c67a" stroke="#438c49" stroke-width="1.5"/>
        <polygon points="40,16 58,34 40,46" fill="#58ad5f"/>
        <polygon points="22,36 38,44 28,58 14,48" fill="#89d48e" stroke="#438c49" stroke-width="1.3"/>
        <polygon points="58,36 66,48 52,58 42,44" fill="#58ad5f" stroke="#438c49" stroke-width="1.3"/>
      `);
    case 'sunflower':
      return wrapSvg(`
        <polygon points="38,68 40,38 43,68" fill="#5b9e52"/>
        <polygon points="40,48 22,42 28,56" fill="#7ac46d" stroke="#4c8745" stroke-width="1.2"/>
        <polygon points="40,10 48,22 62,18 54,32 66,40 52,44 54,58 40,48 26,58 28,44 14,40 26,32 18,18 32,22" fill="#ffd447" stroke="#c99316" stroke-width="1.4"/>
        <polygon points="40,22 50,32 40,42 30,32" fill="#8b5a2b" stroke="#613d1b" stroke-width="1.3"/>
      `);
    case 'pumpkin':
      return wrapSvg(`
        <polygon points="37,26 43,14 48,26" fill="#5c9c4e" stroke="#3f7334" stroke-width="1.3"/>
        <polygon points="16,42 28,26 52,26 64,42 54,64 26,64" fill="#ff9436" stroke="#c45c12" stroke-width="1.5"/>
        <polygon points="40,26 52,26 64,42 54,64 40,64" fill="#eb7a1e"/>
        <polygon points="32,26 48,26 46,64 34,64" fill="#ffa857" opacity="0.65"/>
      `);
    case 'apple':
      return wrapSvg(`
        <polygon points="38,24 44,10 47,24" fill="#7c5832"/>
        <polygon points="43,18 58,12 50,24" fill="#72c267" stroke="#438a3b" stroke-width="1.2"/>
        <polygon points="18,36 32,22 40,28 48,22 62,36 54,64 40,68 26,64" fill="#f25757" stroke="#b52d2d" stroke-width="1.5"/>
        <polygon points="40,28 48,22 62,36 54,64 40,68" fill="#db3d3d"/>
      `);
    case 'sakura':
    default:
      return wrapSvg(`
        <polygon points="36,68 40,36 44,68" fill="#8b6246"/>
        <polygon points="40,12 50,26 64,26 52,38 58,52 40,44 22,52 28,38 16,26 30,26" fill="#ffb3c6" stroke="#cf738b" stroke-width="1.5"/>
        <polygon points="40,24 48,34 40,42 32,34" fill="#ffe3eb"/>
        <polygon points="40,29 44,34 40,38 36,34" fill="#ff7597"/>
      `);
  }
}

export function getAnimalSVG(animalId) {
  switch (animalId) {
    case 'chick':
      return wrapSvg(`
        <polygon points="22,44 40,24 58,44 48,62 32,62" fill="#ffe066" stroke="#c99d1c" stroke-width="1.5"/>
        <polygon points="40,24 58,44 48,62 40,62" fill="#f7ca3e"/>
        <polygon points="32,28 40,14 48,28" fill="#fff099" stroke="#c99d1c" stroke-width="1.3"/>
        <polygon points="56,36 68,40 56,44" fill="#f58a2c" stroke="#bf5c0b" stroke-width="1.2"/>
        <circle cx="46" cy="34" r="2.6" fill="#3c342b"/>
        <polygon points="14,42 24,38 22,50" fill="#f7ca3e" stroke="#c99d1c" stroke-width="1.2"/>
      `);
    case 'bunny':
      return wrapSvg(`
        <polygon points="30,30 24,8 36,24" fill="#ffffff" stroke="#c9bfb0" stroke-width="1.4"/>
        <polygon points="48,30 56,8 44,24" fill="#f5ece0" stroke="#c9bfb0" stroke-width="1.4"/>
        <polygon points="28,16 32,26 26,26" fill="#ffb8c6"/>
        <polygon points="52,16 48,26 54,26" fill="#ffb8c6"/>
        <polygon points="22,42 40,24 58,42 52,64 28,64" fill="#ffffff" stroke="#c9bfb0" stroke-width="1.5"/>
        <polygon points="40,24 58,42 52,64 40,64" fill="#f2ebe1"/>
        <circle cx="34" cy="40" r="2.5" fill="#3c342b"/>
        <circle cx="46" cy="40" r="2.5" fill="#3c342b"/>
        <polygon points="38,46 42,46 40,49" fill="#f78fa3"/>
      `);
    case 'sheep':
      return wrapSvg(`
        <polygon points="18,40 28,24 52,24 62,40 54,60 26,60" fill="#fffdf8" stroke="#c8bfb0" stroke-width="1.5"/>
        <polygon points="40,24 52,24 62,40 54,60 40,60" fill="#efe7da"/>
        <polygon points="30,34 40,28 50,34 48,50 32,50" fill="#594a3c" stroke="#3d3126" stroke-width="1.3"/>
        <polygon points="24,34 32,32 30,42" fill="#473a2f"/>
        <polygon points="56,34 48,32 50,42" fill="#473a2f"/>
        <circle cx="36" cy="39" r="2.2" fill="#fff"/>
        <circle cx="44" cy="39" r="2.2" fill="#fff"/>
      `);
    case 'piggy':
      return wrapSvg(`
        <polygon points="24,30 18,16 34,24" fill="#ff9eb0" stroke="#cc6479" stroke-width="1.3"/>
        <polygon points="56,30 62,16 46,24" fill="#f2859b" stroke="#cc6479" stroke-width="1.3"/>
        <polygon points="18,40 40,22 62,40 54,64 26,64" fill="#ffb3c1" stroke="#cc6479" stroke-width="1.5"/>
        <polygon points="40,22 62,40 54,64 40,64" fill="#f79aad"/>
        <polygon points="32,44 48,44 46,54 34,54" fill="#ff829b" stroke="#cc6479" stroke-width="1.2"/>
        <circle cx="33" cy="36" r="2.4" fill="#3c342b"/>
        <circle cx="47" cy="36" r="2.4" fill="#3c342b"/>
      `);
    case 'cow':
      return wrapSvg(`
        <polygon points="26,24 20,12 32,20" fill="#e6d6bd" stroke="#9e8768" stroke-width="1.3"/>
        <polygon points="54,24 60,12 48,20" fill="#d9c6a9" stroke="#9e8768" stroke-width="1.3"/>
        <polygon points="20,38 40,20 60,38 54,64 26,64" fill="#ffffff" stroke="#9e8768" stroke-width="1.5"/>
        <polygon points="24,32 38,24 34,42" fill="#4a4036"/>
        <polygon points="46,42 58,36 54,54" fill="#4a4036"/>
        <polygon points="28,48 52,48 48,62 32,62" fill="#ffc2cc" stroke="#d48390" stroke-width="1.2"/>
        <circle cx="34" cy="36" r="2.4" fill="#3c342b"/>
        <circle cx="46" cy="36" r="2.4" fill="#3c342b"/>
      `);
    case 'crane':
    default:
      return wrapSvg(`
        <polygon points="16,42 40,26 44,54" fill="#ff94a8" stroke="#c95b71" stroke-width="1.4"/>
        <polygon points="40,26 66,18 48,44" fill="#ffb3c1" stroke="#c95b71" stroke-width="1.4"/>
        <polygon points="26,48 44,54 58,42 40,66" fill="#ff7a93" stroke="#c95b71" stroke-width="1.4"/>
        <polygon points="62,20 72,22 64,26" fill="#f7c948" stroke="#c49518" stroke-width="1.1"/>
      `);
  }
}

export function getForageSVG(forageId) {
  switch (forageId) {
    case 'clover':
      return wrapSvg(`
        <polygon points="39,66 40,40 42,66" fill="#4f9148"/>
        <polygon points="40,40 24,26 38,20" fill="#76c96b" stroke="#458a3d" stroke-width="1.3"/>
        <polygon points="40,40 56,26 42,20" fill="#63b558" stroke="#458a3d" stroke-width="1.3"/>
        <polygon points="40,40 22,48 36,54" fill="#63b558" stroke="#458a3d" stroke-width="1.3"/>
        <polygon points="40,40 58,48 44,54" fill="#76c96b" stroke="#458a3d" stroke-width="1.3"/>
      `);
    case 'berry':
      return wrapSvg(`
        <polygon points="26,30 40,20 54,30" fill="#68ba61" stroke="#40853a" stroke-width="1.3"/>
        <polygon points="24,42 36,30 44,44 32,56" fill="#6878e8" stroke="#3f4db8" stroke-width="1.3"/>
        <polygon points="40,44 54,32 60,48 46,58" fill="#5161d4" stroke="#3f4db8" stroke-width="1.3"/>
      `);
    case 'bamboo':
      return wrapSvg(`
        <polygon points="28,64 40,16 52,64" fill="#82cc6e" stroke="#4b8c3b" stroke-width="1.5"/>
        <polygon points="40,16 52,64 40,64" fill="#67b554"/>
        <polygon points="30,52 50,52 52,64 28,64" fill="#c79e63" stroke="#8f6b38" stroke-width="1.3"/>
      `);
    case 'pinecone':
      return wrapSvg(`
        <polygon points="40,14 58,34 52,62 28,62 22,34" fill="#b87e4c" stroke="#7d5029" stroke-width="1.5"/>
        <polygon points="40,14 58,34 40,42 22,34" fill="#cf935f"/>
        <polygon points="28,44 40,36 52,44 40,56" fill="#9c6436"/>
      `);
    case 'origami_paper':
      return wrapSvg(`
        <polygon points="18,22 52,16 58,50 24,56" fill="#7cc6fe" stroke="#3e8ac4" stroke-width="1.4"/>
        <polygon points="26,28 60,22 66,56 32,62" fill="#ffd166" stroke="#c79320" stroke-width="1.4"/>
        <polygon points="48,40 66,56 54,42" fill="#ffe8a3"/>
      `);
    case 'butterfly':
    default:
      return wrapSvg(`
        <polygon points="40,42 16,20 20,46" fill="#ff9eb5" stroke="#c95b77" stroke-width="1.3"/>
        <polygon points="40,42 18,58 32,62" fill="#f7819f" stroke="#c95b77" stroke-width="1.3"/>
        <polygon points="40,42 64,20 60,46" fill="#ffb8c9" stroke="#c95b77" stroke-width="1.3"/>
        <polygon points="40,42 62,58 48,62" fill="#ff9eb5" stroke="#c95b77" stroke-width="1.3"/>
        <polygon points="38,26 42,26 41,58 39,58" fill="#544438"/>
      `);
  }
}

export function getDecorationSVG(decoId) {
  switch (decoId) {
    case 'lantern':
      return wrapSvg(`
        <polygon points="36,10 44,10 42,18 38,18" fill="#544438"/>
        <polygon points="24,22 40,16 56,22 58,48 40,58 22,48" fill="#ff7a7a" stroke="#b83b3b" stroke-width="1.5"/>
        <polygon points="40,16 56,22 58,48 40,58" fill="#eb5b5b"/>
        <polygon points="36,58 44,58 42,68 38,68" fill="#f7c948"/>
      `);
    case 'windmill':
      return wrapSvg(`
        <polygon points="30,68 40,34 50,68" fill="#f7eedc" stroke="#bfa884" stroke-width="1.4"/>
        <polygon points="40,36 22,18 34,14" fill="#ff8f70" stroke="#c25638" stroke-width="1.2"/>
        <polygon points="40,36 58,18 62,30" fill="#70c1ff" stroke="#3582bd" stroke-width="1.2"/>
        <polygon points="40,36 58,54 46,58" fill="#ffd166" stroke="#c28e1d" stroke-width="1.2"/>
        <polygon points="40,36 22,54 18,42" fill="#7fd17b" stroke="#459442" stroke-width="1.2"/>
      `);
    case 'scarecrow':
      return wrapSvg(`
        <polygon points="38,68 42,68 41,28 39,28" fill="#9c7244"/>
        <polygon points="20,42 60,42 54,54 26,54" fill="#79a8d8" stroke="#45719e" stroke-width="1.3"/>
        <polygon points="30,24 50,24 46,40 34,40" fill="#ffe2b8" stroke="#b89058" stroke-width="1.3"/>
        <polygon points="22,24 40,10 58,24" fill="#e0a94c" stroke="#9c6c1c" stroke-width="1.4"/>
      `);
    case 'pond':
    default:
      return wrapSvg(`
        <polygon points="14,50 34,38 66,46 56,64 22,64" fill="#82cdfa" stroke="#4893c4" stroke-width="1.5"/>
        <polygon points="26,50 38,46 42,56 28,56" fill="#75c76b" stroke="#448c3c" stroke-width="1.2"/>
        <polygon points="46,48 52,38 58,48 52,52" fill="#ffa8c2" stroke="#c96180" stroke-width="1.2"/>
      `);
  }
}
