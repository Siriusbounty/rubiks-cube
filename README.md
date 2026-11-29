[![make.fun · rubiks-cube-solver-01-run-20261129](https://make.fun/badge/rubiks-cube-solver-01-run-20261129.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261129?utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261129)
[![rank](https://make.fun/badge/rubiks-cube-solver-01-run-20261129/Siriusbounty/rubiks-cube/rank.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261129/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261129)
[![reward](https://make.fun/badge/rubiks-cube-solver-01-run-20261129/Siriusbounty/rubiks-cube/reward.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261129?utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261129)

# Rubik's Cube solver — make.fun entry

A solver for 3×3×3 cubes, entered in [make.fun's "Build the best Rubik's Cube solver, 29 November 2026" bounty](https://make.fun/bounty/rubiks-cube-solver-01-run-20261129) ($175 in USDC).

## What it does

`main.ts` (Node 22, no dependencies) reads each cube's 54-letter facelet
string from `/input/<id>/cube.txt` and writes a solving move sequence to
`/output/<id>/solution.txt`, for all 10 cubes of a set in one run.

Method: Herbert Kociemba's two-phase algorithm (the kit baseline's tables,
derived from cubejs — see `NOTICE`) run as a **multi-axis search**. The
two-phase subgroup is defined by the U/D axis, so the same cube is also
solved with the R/L axis and the F/B axis as the phase-1 axis (whole-cube
rotations, `rotate.mjs`), and the shortest of the three solutions wins.
Each axis gets a fixed node budget — never a wall-clock budget — so two
executions write byte-identical outputs. Every candidate solution is
verified against the original cube before it is accepted.

## Run

```sh
node main.ts
```

Practice-set score (kit grader): **684,838** vs the house baseline
two-phase 1.0.0's 564,967 on the same set.

## Licence

MIT — see `LICENSE`. The two-phase tables are derived from cubejs 1.3.2
(MIT); see `NOTICE` for the upstream copyright lines.
