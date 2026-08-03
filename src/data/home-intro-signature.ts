export interface HomeIntroSignaturePath {
  d: string;
  duration: number;
  ease: string;
  name: 'z-stroke' | 'e-stroke' | 'a-stroke' | 'm-stroke' | 'cross-stroke';
  width: number;
}

export const homeIntroSignatureViewBox = '0 0 500 300';
export const homeIntroSignatureGroupTransform = 'translate(10 10)';
export const homeIntroSignatureStrokeDashPadding = 10;

export const homeIntroSignaturePaths: HomeIntroSignaturePath[] = [
  {
    name: 'z-stroke',
    width: 10,
    duration: 0.25,
    ease: 'power1.inOut',
    d: `
      M 90 150
      C 110 110, 150 100, 170 120
      C 180 130, 160 160, 140 170
      C 170 170, 190 190, 170 240
      C 150 280, 80 290, 70 250
      C 60 210, 130 200, 170 190
      C 200 185, 210 140, 220 100
      C 225 80, 215 120, 210 150
      C 205 190, 190 230, 220 235
    `
      .replace(/\s+/gu, ' ')
      .trim(),
  },
  {
    name: 'e-stroke',
    width: 10,
    duration: 0.09,
    ease: 'sine.inOut',
    d: `
      M 220 235
      C 241 240, 294 186, 284 154
      C 277 132, 242 143, 233 179
      C 225 214, 241 235, 264 226
    `
      .replace(/\s+/gu, ' ')
      .trim(),
  },
  {
    name: 'a-stroke',
    width: 10,
    duration: 0.07,
    ease: 'sine.inOut',
    d: `
      M 264 226
      C 285 225, 310 170, 305 165
      C 300 160, 275 180, 280 210
      C 285 230, 315 225, 315 190
    `
      .replace(/\s+/gu, ' ')
      .trim(),
  },
  {
    name: 'm-stroke',
    width: 10,
    duration: 0.1,
    ease: 'power1.inOut',
    d: `
      M 315 190
      C 315 203, 312 224, 324 225
      C 332 225, 335 181, 347 181
      C 360 181, 356 225, 363 225
      C 370 225, 370 181, 382 181
      C 395 181, 390 225, 401 225
      C 409 225, 419 212, 423 195
    `
      .replace(/\s+/gu, ' ')
      .trim(),
  },
  {
    name: 'cross-stroke',
    width: 10,
    duration: 0.06,
    ease: 'power2.out',
    d: 'M 184 140 C 201 137, 220 137, 235 135',
  },
];
