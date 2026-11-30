/**
 * Clef SVG creators for different staff types.
 * Returns SVG strings ready to be inserted into the staff's describe container.
 */

import { STAFF_LINE_SPACING, STAFF_LINE_START } from '../notationDimensions';

// Two thick bars, in staff spaces, centred on the middle line.
const PERCUSSION_CLEF_PATH_D =
  'M 0.64 1.94 L 0.64 0.06 C 0.64 0.028 0.616 0 0.584 0 L 0.056 0 C 0.024 0 0 0.028 0 0.06 L 0 1.94 C 0 1.972 0.024 2 0.056 2 L 0.584 2 C 0.616 2 0.64 1.972 0.64 1.94 M 1.528 0.06 C 1.528 0.028 1.504 0 1.472 0 L 0.944 0 C 0.912 0 0.888 0.028 0.888 0.06 L 0.888 1.94 C 0.888 1.972 0.912 2 0.944 2 L 1.472 2 C 1.504 2 1.528 1.972 1.528 1.94';
const PERCUSSION_CLEF_NATURAL_WIDTH = 1.528;
const PERCUSSION_CLEF_NATURAL_HEIGHT = 2;
/** Width of the column the other clef glyphs are centred in. */
const CLEF_COLUMN_WIDTH_PX = 30;

// The C clef, in staff spaces; the notch between its halves is its middle.
const C_CLEF_PATH_D =
  'M 0.92 0.096 C 0.92 0.04 0.892 0.012 0.836 0.012 L 0.832 0.012 C 0.776 0.012 0.748 0.04 0.748 0.096 L 0.748 3.952 C 0.748 4.008 0.776 4.036 0.832 4.036 L 0.836 4.036 C 0.892 4.036 0.92 4.008 0.92 3.952 L 0.92 2.2 C 0.92 2.168 0.94 2.172 0.956 2.176 C 1.06 2.204 1.228 2.308 1.312 2.76 C 1.324 2.824 1.348 2.86 1.388 2.86 C 1.432 2.86 1.452 2.82 1.472 2.752 C 1.524 2.576 1.616 2.38 1.9 2.38 C 2.16 2.38 2.232 2.636 2.232 3.16 C 2.232 3.684 2.14 3.92 1.808 3.92 C 1.752 3.92 1.468 3.896 1.468 3.812 C 1.468 3.792 1.532 3.768 1.576 3.752 C 1.656 3.724 1.736 3.644 1.736 3.492 C 1.736 3.316 1.62 3.216 1.464 3.216 C 1.292 3.216 1.156 3.332 1.156 3.544 C 1.156 3.796 1.376 4.048 1.852 4.048 C 2.508 4.048 2.796 3.588 2.796 3.172 C 2.796 2.62 2.492 2.236 1.96 2.236 C 1.844 2.236 1.768 2.256 1.716 2.272 C 1.676 2.284 1.636 2.292 1.6 2.268 C 1.544 2.232 1.456 2.104 1.456 2.024 C 1.456 1.944 1.544 1.816 1.6 1.78 C 1.636 1.756 1.676 1.764 1.716 1.776 C 1.768 1.792 1.844 1.812 1.96 1.812 C 2.492 1.812 2.796 1.428 2.796 0.876 C 2.796 0.46 2.508 0 1.852 0 C 1.376 0 1.156 0.252 1.156 0.504 C 1.156 0.716 1.292 0.832 1.464 0.832 C 1.62 0.832 1.736 0.732 1.736 0.556 C 1.736 0.404 1.656 0.324 1.576 0.296 C 1.532 0.28 1.468 0.256 1.468 0.236 C 1.468 0.152 1.752 0.128 1.808 0.128 C 2.14 0.128 2.232 0.364 2.232 0.888 C 2.232 1.412 2.16 1.668 1.9 1.668 C 1.616 1.668 1.524 1.472 1.472 1.296 C 1.452 1.228 1.432 1.188 1.388 1.188 C 1.348 1.188 1.324 1.224 1.312 1.288 C 1.228 1.74 1.06 1.844 0.956 1.872 C 0.94 1.876 0.92 1.88 0.92 1.848 M 0.084 0.012 C 0.028 0.012 0 0.04 0 0.096 L 0 3.952 C 0 4.008 0.028 4.036 0.084 4.036 L 0.428 4.036 C 0.484 4.036 0.512 4.008 0.512 3.952 L 0.512 0.096 C 0.512 0.04 0.484 0.012 0.428 0.012';
const C_CLEF_NATURAL_WIDTH = 2.796;
const C_CLEF_NATURAL_HEIGHT = 4.048;
// Narrowed to the width the treble and bass glyphs take in the column, so it
// clears the stave's start and the key signature alike; full stave height.
const C_CLEF_WIDTH_PX = STAFF_LINE_SPACING * 2.2;

export function createTrebleClefSvg(): string {
  return `
    <svg x="0" y="24" width="30px" height="60px">
      <svg class="clef" version="1.1" xmlns="www.w3.org" viewBox="150 0 165.4 496.2" stroke="currentColor" preserveAspectRatio="xMidYMid meet">
        <path style="fill:currentColor" d="M263.3,240.3c-2.3-12.6-3.4-26.3-5.6-39.1c19.4-19.5,42-45.4,44.4-86.7c0.8-14.2-2.1-26.1-5.6-39.1 c-2.4-9-8.8-33.1-18.4-29.2c-33.6,13.7-41.5,80-32,122.1c-23.2,23.9-62.4,47.9-68.3,94.3c-3.1,24.4,4.7,45.9,15.8,61.6 c14.3,20.3,41.9,38.5,76.9,30.5c4.3,29.3,15.2,72.4-13.2,84.7c-10.4,4.5-33.8,4.9-36.1-8.5c31.3,4.9,31.2-39,9-44.2 c-18.4-4.4-29.4,13.6-30.2,25.5c-1.5,22.3,19.6,38.4,42.8,37.9c24.9-0.5,42.5-15.7,41.8-47.1c-0.4-17.4-5.5-30.9-6.3-50.8 c20.1-9.6,38.1-23.4,40.5-50.8C321.6,268.8,301.2,238.2,263.3,240.3z M268.8,87c9-8.7,24.2-7.8,24.9,8.3 c0.7,15.6-7.4,29.5-14.9,40.3c-7.8,11.2-16,20.9-26.2,26.8C246.9,138,254.5,101,268.8,87z M193,287.6c1.2-20.7,10.8-35.8,21-48 c11-13.2,24.3-23.3,36.8-33.2c2.2,11.2,3.3,23.5,4.8,35.4c-16.9,7.5-36,20.8-35.2,48.1c0.3,9.4,4.2,18.5,9.5,25.6 c4.9,6.4,12.3,14.3,21,13.1c-0.4-5.3-6.8-6.6-10-9.8c-16.1-15.5-4-47.5,18.6-50.2c3.1,26.5,6.8,52.3,10.1,78.6 C221.5,354.5,190.7,324.5,193,287.6z M276.8,344.6c-2.7-26.1-7.2-50.7-9.7-77c9.7,1.2,18,4.8,23.8,10.2 C310.9,296.6,302.6,337.8,276.8,344.6z"></path>
      </svg>
    </svg>
  `;
}

export function createBassClefSvg(): string {
  return `
    <svg class="clef" y="15" height="60px" width="30px" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:svg="http://www.w3.org/2000/svg" viewBox="0 0 744.09 1052.4" version="1.1">
      <path style="fill:currentColor" d="m190.85 451.25c11.661 14.719 32.323 24.491 55.844 24.491 36.401 0 65.889-23.372 65.889-52.214s-29.488-52.214-65.889-52.214c-20.314 4.1522-28.593 9.0007-33.143-2.9091 17.976-54.327 46.918-66.709 96.546-66.709 65.914 0 96.969 59.897 96.969 142.97-18.225 190.63-205.95 286.75-246.57 316.19 5.6938 13.103 5.3954 12.631 5.3954 12.009 189.78-86.203 330.69-204.43 330.69-320.74 0-92.419-58.579-175.59-187.72-172.8-77.575 0-170.32 86.203-118 171.93zm328.1-89.88c0 17.852 14.471 32.323 32.323 32.323s32.323-14.471 32.323-32.323-14.471-32.323-32.323-32.323-32.323 14.471-32.323 32.323zm0 136.75c0 17.852 14.471 32.323 32.323 32.323s32.323-14.471 32.323-32.323-14.471-32.323-32.323-32.323-32.323 14.471-32.323 32.323z" stroke="currentColor"/>
    </svg>
  `;
}

export function createTreble8ClefSvg(): string {
  return `
    <svg x="0" y="24" width="30px" height="72px">
      <svg class="clef" version="1.1" xmlns="www.w3.org" viewBox="150 0 165.4 496.2" stroke="currentColor" preserveAspectRatio="xMidYMid meet">
        <path style="fill:currentColor" d="M263.3,240.3c-2.3-12.6-3.4-26.3-5.6-39.1c19.4-19.5,42-45.4,44.4-86.7c0.8-14.2-2.1-26.1-5.6-39.1 c-2.4-9-8.8-33.1-18.4-29.2c-33.6,13.7-41.5,80-32,122.1c-23.2,23.9-62.4,47.9-68.3,94.3c-3.1,24.4,4.7,45.9,15.8,61.6 c14.3,20.3,41.9,38.5,76.9,30.5c4.3,29.3,15.2,72.4-13.2,84.7c-10.4,4.5-33.8,4.9-36.1-8.5c31.3,4.9,31.2-39,9-44.2 c-18.4-4.4-29.4,13.6-30.2,25.5c-1.5,22.3,19.6,38.4,42.8,37.9c24.9-0.5,42.5-15.7,41.8-47.1c-0.4-17.4-5.5-30.9-6.3-50.8 c20.1-9.6,38.1-23.4,40.5-50.8C321.6,268.8,301.2,238.2,263.3,240.3z M268.8,87c9-8.7,24.2-7.8,24.9,8.3 c0.7,15.6-7.4,29.5-14.9,40.3c-7.8,11.2-16,20.9-26.2,26.8C246.9,138,254.5,101,268.8,87z M193,287.6c1.2-20.7,10.8-35.8,21-48 c11-13.2,24.3-23.3,36.8-33.2c2.2,11.2,3.3,23.5,4.8,35.4c-16.9,7.5-36,20.8-35.2,48.1c0.3,9.4,4.2,18.5,9.5,25.6 c4.9,6.4,12.3,14.3,21,13.1c-0.4-5.3-6.8-6.6-10-9.8c-16.1-15.5-4-47.5,18.6-50.2c3.1,26.5,6.8,52.3,10.1,78.6 C221.5,354.5,190.7,324.5,193,287.6z M276.8,344.6c-2.7-26.1-7.2-50.7-9.7-77c9.7,1.2,18,4.8,23.8,10.2 C310.9,296.6,302.6,337.8,276.8,344.6z"></path>
      </svg>
      <text x="15" y="68" text-anchor="middle" font-size="10" font-style="italic" fill="currentColor">8</text>
    </svg>
  `;
}

/**
 * The C clef, its notch on the stave line `referenceLineIndex` lines below
 * the top one: the middle line for the alto clef, the fourth from the bottom
 * for the tenor clef.
 */
export function createCClefSvg(referenceLineIndex: number): string {
  const height = C_CLEF_NATURAL_HEIGHT * STAFF_LINE_SPACING;
  const lineY = STAFF_LINE_START + referenceLineIndex * STAFF_LINE_SPACING;
  const scaleX = C_CLEF_WIDTH_PX / (C_CLEF_NATURAL_WIDTH * STAFF_LINE_SPACING);
  return `
    <svg class="clef c-clef" x="${
      (CLEF_COLUMN_WIDTH_PX - C_CLEF_WIDTH_PX) / 2
    }" y="${
    lineY - height / 2
  }" width="${C_CLEF_WIDTH_PX}" height="${height}" overflow="visible">
      <path fill="currentColor" transform="scale(${
        STAFF_LINE_SPACING * scaleX
      } ${STAFF_LINE_SPACING})" d="${C_CLEF_PATH_D}"></path>
    </svg>
  `;
}

export function createPercussionClefSvg(): string {
  const width = PERCUSSION_CLEF_NATURAL_WIDTH * STAFF_LINE_SPACING;
  const height = PERCUSSION_CLEF_NATURAL_HEIGHT * STAFF_LINE_SPACING;
  const middleLineY = STAFF_LINE_START + 2 * STAFF_LINE_SPACING;
  return `
    <svg class="clef" x="${(CLEF_COLUMN_WIDTH_PX - width) / 2}" y="${
    middleLineY - height / 2
  }" width="${width}" height="${height}" overflow="visible">
      <path fill="currentColor" transform="scale(${STAFF_LINE_SPACING})" d="${PERCUSSION_CLEF_PATH_D}"></path>
    </svg>
  `;
}
