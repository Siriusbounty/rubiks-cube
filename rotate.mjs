// Whole-cube rotations for the multi-axis search, written for this entry.
//
// A rotation is a 3x3 signed permutation of 3D space. Each facelet is
// identified by its cubie position (x, y, z) and its outward normal; rotating
// both gives the slot the facelet moves to. Faces: U,R,F,D,L,B with
// x right (toward R), y up (toward U), z toward F (right-handed).
// Facelet index = face*9 + row*3 + col, rows/cols as seen from outside the
// face with U up (U's picture has F at the bottom, D's has F at the top).
//
// rotateFacelets(str, kind) rotates the cube and recolors it so the centres
// match the standard scheme again (the new U centre carries the letter U):
// newStr[newSlot] = sigma(oldStr[oldSlot]), where sigma is the rotation's
// face map. unrotateMove(m, kind) maps a move of the rotated cube back to the
// corresponding move of the original cube (conjugation by the rotation),
// so a solution of the rotated cube becomes a solution of the original.
//
//   'z': +90 degrees about the F axis: R -> U, U -> L (phase-1 axis R/L)
//   'x': +90 degrees about the R axis: U -> F, F -> D (phase-1 axis F/B)
const FACES = 'URFDLB';

function slotPos(face, row, col) {
  switch (face) {
    case 0: return [-1 + col, 1, -1 + row]; // U: row 0 toward B
    case 1: return [1, 1 - row, 1 - col]; // R: col 0 toward F
    case 2: return [-1 + col, 1 - row, 1]; // F
    case 3: return [-1 + col, -1, 1 - row]; // D: row 0 toward F
    case 4: return [-1, 1 - row, -1 + col]; // L: col 0 toward B
    case 5: return [1 - col, 1 - row, -1]; // B: col 0 toward R
    default: throw new Error('bad face');
  }
}

const NORMAL = [[0, 1, 0], [1, 0, 0], [0, 0, 1], [0, -1, 0], [-1, 0, 0], [0, 0, -1]];

const slotOf = new Map();
for (let f = 0; f < 6; f++) {
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      slotOf.set(slotPos(f, r, c).join(',') + '|' + NORMAL[f].join(','), f * 9 + r * 3 + c);
    }
  }
}

function rotMatrix(kind) {
  if (kind === 'z') return ([x, y, z]) => [-y, x, z];
  if (kind === 'x') return ([x, y, z]) => [x, -z, y];
  return ([x, y, z]) => [x, y, z];
}

// Face map sigma: old face index -> new face index (where its centre moves).
function faceMap(kind) {
  const R = rotMatrix(kind);
  const out = [];
  for (let f = 0; f < 6; f++) {
    const n = R(NORMAL[f]);
    out.push(NORMAL.findIndex((m) => m[0] === n[0] && m[1] === n[1] && m[2] === n[2]));
  }
  return out;
}

export function rotateFacelets(str, kind) {
  const R = rotMatrix(kind);
  const sigma = faceMap(kind);
  const arr = str.split('');
  const out = new Array(54);
  for (let f = 0; f < 6; f++) {
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        const p = slotPos(f, r, c);
        const np = R(p);
        const nn = R(NORMAL[f]);
        const newSlot = slotOf.get(np.join(',') + '|' + nn.join(','));
        out[newSlot] = FACES[sigma[FACES.indexOf(arr[f * 9 + r * 3 + c])]];
      }
    }
  }
  return out.join('');
}

export function unrotateMove(m, kind) {
  const sigma = faceMap(kind);
  const inv = new Array(6);
  for (let f = 0; f < 6; f++) inv[sigma[f]] = f;
  return inv[(m / 3) | 0] * 3 + (m % 3);
}
