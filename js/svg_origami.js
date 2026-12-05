// Origami SVG Previews for Setup Avatars & Almanac Cards

function wrapSvg(body) {
  return `<svg viewBox="0 0 80 80" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;
}

export function getAvatarSVG(av) {
  return wrapSvg(`
    <polygon points="24,44 56,44 62,72 18,72" fill="${av.shirt}" stroke="#3c3228" stroke-width="2"/>
    <circle cx="40" cy="32" r="16" fill="${av.skin}" stroke="#3c3228" stroke-width="2"/>
    <polygon points="16,24 40,6 64,24" fill="${av.hat}" stroke="#3c3228" stroke-width="2"/>
    <circle cx="34" cy="33" r="2.5" fill="#3c3228"/>
    <circle cx="46" cy="33" r="2.5" fill="#3c3228"/>
  `);
}

export function getCropAlmanacSVG(crop, rarityId = 'normal') {
  const mainColor = rarityId === 'gold' ? '#ffd447' : crop.color;
  const shadeColor = rarityId === 'gold' ? '#c28b12' : crop.shade;
  return wrapSvg(`
    <polygon points="40,24 22,10 38,32 58,10" fill="#6ec264" stroke="#438540" stroke-width="1.6"/>
    <polygon points="40,22 60,38 50,64 30,64 20,38" fill="${mainColor}" stroke="${shadeColor}" stroke-width="2"/>
    <polygon points="40,22 60,38 50,64 40,64" fill="${shadeColor}" opacity="0.35"/>
  `);
}

export function getForageAlmanacSVG(item) {
  return wrapSvg(`
    <polygon points="40,18 60,38 48,64 32,64 20,38" fill="${item.color}" stroke="#4a4035" stroke-width="1.8"/>
    <polygon points="40,18 52,10 46,24" fill="#6ec264" stroke="#438540" stroke-width="1.4"/>
  `);
}

export function getAnimalAlmanacSVG(animal) {
  return wrapSvg(`
    <polygon points="20,46 40,22 60,46 50,66 30,66" fill="${animal.color}" stroke="#6c5c4a" stroke-width="2"/>
    <polygon points="24,30 18,12 36,24" fill="${animal.color}" stroke="#6c5c4a" stroke-width="1.8"/>
    <polygon points="56,30 62,12 44,24" fill="${animal.color}" stroke="#6c5c4a" stroke-width="1.8"/>
    <circle cx="34" cy="42" r="2.5" fill="#3c3228"/>
    <circle cx="46" cy="42" r="2.5" fill="#3c3228"/>
  `);
}
