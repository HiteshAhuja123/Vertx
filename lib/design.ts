// VORTX Design System helpers for colour swatches and variant image matching

const COLOR_HEX_MAP: Record<string, string> = {
  'jet black': '#141416',
  'black': '#141416',
  'obsidian': '#111114',
  'charcoal': '#2E3036',
  'slate': '#4B5563',
  'crimson': '#B91C2E',
  'red': '#DC2626',
  'sand': '#C9B99B',
  'beige': '#D2C5AF',
  'stone': '#A8A29E',
  'olive': '#4D5843',
  'navy': '#1E293B',
  'white': '#F5F5F7',
  'chalk': '#ECEAE3',
  'grey': '#71717A',
  'gray': '#71717A',
};

export function getColorHex(colorName: string): string {
  const normalized = colorName.trim().toLowerCase();
  if (COLOR_HEX_MAP[normalized]) return COLOR_HEX_MAP[normalized];

  for (const [key, hex] of Object.entries(COLOR_HEX_MAP)) {
    if (normalized.includes(key)) return hex;
  }
  return '#52525B';
}

export function getImageIndexForColor(images: string[] | undefined, colorName: string): number {
  if (!images || images.length === 0 || !colorName) return 0;
  const tokens = colorName
    .toLowerCase()
    .split(/[\s-_]+/)
    .filter((t) => t.length > 2 && t !== 'jet');

  const matchIdx = images.findIndex((url) => {
    const lowerUrl = url.toLowerCase();
    return tokens.some((token) => lowerUrl.includes(token));
  });

  return matchIdx >= 0 ? matchIdx : 0;
}

export function getSecondaryProductImage(images: string[] | undefined): string | null {
  if (!images || images.length < 2) return null;
  return images[1];
}

export function isStudioSpecPng(url: string | undefined): boolean {
  if (!url) return false;
  return url.endsWith('.png') && url.includes('/products/');
}
