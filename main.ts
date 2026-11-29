// Rubik's Cube solver — make.fun entry for rubiks-cube-solver-01-run-20261129.
//
// Method: Herbert Kociemba's two-phase algorithm (the kit baseline's tables,
// cubejs-derived, see NOTICE) run as a multi-axis search. The two-phase
// subgroup is defined by the U/D axis, so the same cube is also solved with
// the R/L axis and the F/B axis as the phase-1 axis (whole-cube rotations,
// rotate.mjs) and the shortest of the three solutions wins. Each axis gets a
// fixed NODE budget, never a wall-clock budget, so two executions write
// byte-identical outputs. Every candidate solution is verified against the
// original cube before it is accepted.
//
// Run: node main.ts — reads /input/<id>/cube.txt, writes
// /output/<id>/solution.txt for each of the 10 cubes.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Cube, moveName } from './cube.mjs';
import { initTables, solve } from './twophase.mjs';
import { rotateFacelets, unrotateMove } from './rotate.mjs';

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Fixed search budget, in nodes, per cube per axis. Deterministic: the
// search counts nodes, never the clock. 3 axes x 6M nodes x 10 cubes runs in
// ~10 s on this machine, far inside the 60 s wall budget for the set.
const NODES_PER_AXIS = 6000000;
const AXES = ['id', 'z', 'x'];

function solves(facelets, moves) {
  const cube = Cube.fromFacelets(facelets);
  if (cube === null) return false;
  cube.apply(moves);
  return cube.isSolved();
}

initTables();
for (const id of readdirSync(I).sort()) {
  const facelets = readFileSync(join(I, id, 'cube.txt'), 'utf8').trim();
  let best = null;
  for (const ax of AXES) {
    const str = ax === 'id' ? facelets : rotateFacelets(facelets, ax);
    const cube = Cube.fromFacelets(str);
    if (cube === null) continue;
    const { moves } = solve(cube, { maxLength: 22, nodes: NODES_PER_AXIS });
    if (!moves) continue;
    const mapped = ax === 'id' ? moves : moves.map((m) => unrotateMove(m, ax));
    if (solves(facelets, mapped) && (!best || mapped.length < best.length)) best = mapped;
  }
  if (best === null) {
    // Fallback (not expected: the first solution needs far fewer nodes than
    // the per-axis budget): the baseline's first solution on the identity axis.
    const cube = Cube.fromFacelets(facelets);
    if (cube !== null) {
      const { moves } = solve(cube, { maxLength: 22, first: true, nodes: 50000000 });
      if (moves && solves(facelets, moves)) best = moves;
    }
  }
  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), (best ?? []).map(moveName).join(' ') + '\n');
}
