// Product-specific garment size charts (all measurements in inches, S to 2XL),
// transcribed from VORTX factory Sample Evaluation Reports.

export interface SizeChartSpec {
  title: string;
  subtitle: string;
  columns: string[];
  rows: (string | number)[][];
  note: string;
}

const OVERSIZED_TEE: SizeChartSpec = {
  title: 'OVERSIZED TEE SIZE CHART',
  subtitle: 'Garment measurements (in inches) · Dropped-shoulder boxy fit',
  columns: ['SIZE', 'CHEST', 'LENGTH', 'SHOULDER', 'SLEEVE'],
  rows: [
    ['S',   '42"',   '27.5"', '20"',   '7.75"'],
    ['M',   '44"',   '28.5"', '20.5"', '8.25"'],
    ['L',   '46"',   '29"',   '21"',   '8.75"'],
    ['XL',  '48"',   '29.5"', '21.5"', '9.25"'],
    ['2XL', '50"',   '30"',   '22"',   '9.75"'],
  ],
  note: 'Garment chest is full round measurement (±0.25" tolerance). Engineered with an oversized boxy drape — take your regular size for the intended fit, or size down for a closer fit.',
};

const JOGGERS: SizeChartSpec = {
  title: 'RELAXED JOGGERS SIZE CHART',
  subtitle: 'Garment measurements (in inches) · Elasticated waist',
  columns: ['SIZE', 'WAIST (RELAXED)', 'HIP', 'THIGH', 'LENGTH'],
  rows: [
    ['S',   '24"', '45.25"', '27.5"', '40.5"'],
    ['M',   '26"', '47.25"', '28.5"', '41"'],
    ['L',   '28"', '49.25"', '29.5"', '41.5"'],
    ['XL',  '30"', '51.25"', '30.5"', '42"'],
    ['2XL', '32"', '53.25"', '31.5"', '42.5"'],
  ],
  note: 'Waist is measured relaxed on the elasticated waistband and stretches comfortably to fit. Length includes waistband and bottom cuff.',
};

const TWO_IN_ONE_SHORTS: SizeChartSpec = {
  title: '2-IN-1 SHORTS SIZE CHART',
  subtitle: 'Garment measurements (in inches) · Outer short + compression liner',
  columns: ['SIZE', 'WAIST (RELAXED)', 'OUTER LENGTH', 'INNER LENGTH', 'THIGH'],
  rows: [
    ['S',   '24"', '16.75"', '15.5"', '24.5"'],
    ['M',   '26"', '17.25"', '16"',   '25.5"'],
    ['L',   '28"', '17.25"', '16"',   '26.5"'],
    ['XL',  '30"', '17.75"', '16.5"', '27.5"'],
    ['2XL', '32"', '18.25"', '17"',   '28.5"'],
  ],
  note: 'Waist is measured relaxed on the elasticated waistband (±0.5" tolerance). Inner Lycra compression liner sits slightly above the outer hem.',
};

const RIB_TANK: SizeChartSpec = {
  title: 'CUT-SLEEVE TANK SIZE CHART',
  subtitle: 'Garment measurements (in inches) · Ribbed stretch athletic fit',
  columns: ['SIZE', 'CHEST (RELAXED)', 'WAIST (RELAXED)', 'LENGTH', 'SHOULDER'],
  rows: [
    ['S',   '20"', '17.5"', '27.5"', '8.75"'],
    ['M',   '21"', '18.5"', '28"',   '9"'],
    ['L',   '22"', '19.5"', '28.5"', '9.25"'],
    ['XL',  '23"', '20.5"', '29"',   '9.5"'],
    ['2XL', '24"', '21.5"', '29.5"', '9.75"'],
  ],
  note: 'Ribbed stretch fabric is measured unstretched (relaxed round) and contours closely to the body. Size up if you prefer a less fitted feel.',
};

const CAPSLEEVE_TANK: SizeChartSpec = {
  title: 'CAPSLEEVE TANK SIZE CHART',
  subtitle: 'Garment measurements (in inches) · Relaxed athletic cut',
  columns: ['SIZE', 'CHEST', 'LENGTH', 'SHOULDER'],
  rows: [
    ['S',   '44.5"', '28.5"', '23"'],
    ['M',   '46.5"', '29"',   '23.5"'],
    ['L',   '48.5"', '29.5"', '24"'],
    ['XL',  '50.5"', '30"',   '24.5"'],
    ['2XL', '52.5"', '30.5"', '25"'],
  ],
  note: 'Garment chest is full round measurement (±0.25" tolerance).',
};

const HS_COMPRESSION: SizeChartSpec = {
  title: 'COMPRESSION TEE SIZE CHART',
  subtitle: 'Garment measurements (in inches) · Second-skin compression fit',
  columns: ['SIZE', 'CHEST', 'WAIST', 'LENGTH', 'SLEEVE'],
  rows: [
    ['S',   '35"', '29.25"', '23.5"', '10.63"'],
    ['M',   '36"', '30.5"',  '24.5"', '11.13"'],
    ['L',   '37"', '31.75"', '25.5"', '11.63"'],
    ['XL',  '38"', '33"',    '26.5"', '12.25"'],
    ['2XL', '39"', '34.25"', '27.5"', '12.75"'],
  ],
  note: 'Compression fit sits tight to the body (±0.5" tolerance). Size up if you prefer a slightly looser feel.',
};

/** Returns the exact VORTX size chart matching a product's name or slug. */
export function getSizeChartForProduct(name: string, slug = ''): SizeChartSpec {
  const s = `${name} ${slug}`.toLowerCase();
  if (s.includes('2-in-1') || s.includes('2 in 1') || s.includes('short')) return TWO_IN_ONE_SHORTS;
  if (s.includes('jogger') || s.includes('track') || s.includes('pant')) return JOGGERS;
  if (s.includes('capsleeve') || s.includes('cap sleeve')) return CAPSLEEVE_TANK;
  if (s.includes('cut-sleeve') || s.includes('cut sleeve') || s.includes('rib') || s.includes('tank')) return RIB_TANK;
  if (s.includes('compression')) return HS_COMPRESSION;
  return OVERSIZED_TEE;
}
