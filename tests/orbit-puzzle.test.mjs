import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");

function orbitHelpers() {
  const start = html.indexOf("function orbitPorts(");
  const end = html.indexOf("function startOrbit()", start);
  assert.notEqual(start, -1, "missing orbitPorts helper");
  assert.notEqual(end, -1, "missing startOrbit boundary");
  const context = vm.createContext({});
  vm.runInContext(html.slice(start, end), context);
  return context;
}

function seededRandom(seed) {
  let value = seed >>> 0;
  return () => {
    value = (value * 1664525 + 1013904223) >>> 0;
    return value / 4294967296;
  };
}

function connectedFromEntry(puzzle, setSolution = false) {
  const { grid, sy, n, exitY } = puzzle;
  if (setSolution) {
    puzzle.path.forEach(([x, y]) => {
      grid[y][x].rot = grid[y][x].targetRot;
    });
  }
  const opposite = { N: "S", E: "W", S: "N", W: "E" };
  const deltas = { N: [0, -1], E: [1, 0], S: [0, 1], W: [-1, 0] };
  if (!puzzle.ports(grid[sy][0]).includes("W")) return false;
  const queue = [[0, sy]];
  const seen = new Set(["0," + sy]);
  for (let i = 0; i < queue.length; i++) {
    const [x, y] = queue[i];
    for (const port of puzzle.ports(grid[y][x])) {
      const [dx, dy] = deltas[port];
      const nx = x + dx;
      const ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= n || ny >= n) continue;
      const key = nx + "," + ny;
      if (!seen.has(key) && puzzle.ports(grid[ny][nx]).includes(opposite[port])) {
        seen.add(key);
        queue.push([nx, ny]);
      }
    }
  }
  return seen.has((n - 1) + "," + exitY) && puzzle.ports(grid[exitY][n - 1]).includes("E");
}

test("orbit puzzle generates a solvable five-column route for many random seeds", () => {
  const helpers = orbitHelpers();
  for (let seed = 1; seed <= 128; seed++) {
    const puzzle = helpers.buildOrbitPuzzle(seededRandom(seed));
    assert.equal(puzzle.n, 5);
    assert.equal(puzzle.grid.length, 5);
    assert.ok(puzzle.grid.every(row => row.length === 5));
    assert.ok(puzzle.sy >= 1 && puzzle.sy <= 3);
    assert.deepEqual(Array.from(puzzle.path[0]), [0, puzzle.sy]);
    assert.deepEqual(Array.from(puzzle.path.at(-1)), [4, puzzle.exitY]);

    const pathKeys = new Set(puzzle.path.map(([x, y]) => x + "," + y));
    assert.equal(pathKeys.size, puzzle.path.length, "solution path must not repeat a cell");

    puzzle.path.forEach(([x, y], i) => {
      const tile = puzzle.grid[y][x];
      assert.notEqual(tile.kind, "X", "obstacle must never overlap the solution path");
      assert.ok(Number.isInteger(tile.targetRot), "each solution tile needs a target orientation");
      assert.notEqual(tile.rot, tile.targetRot, "the initial board must require player input");
      const wanted = [
        i === 0 ? "W" : direction(puzzle.path[i], puzzle.path[i - 1]),
        i === puzzle.path.length - 1 ? "E" : direction(puzzle.path[i], puzzle.path[i + 1]),
      ];
      const correctPorts = helpers.orbitPorts({ ...tile, rot: tile.targetRot });
      for (const port of wanted) assert.ok(correctPorts.includes(port), "solution tile is missing " + port);
      if (i > 0) {
        const [px, py] = puzzle.path[i - 1];
        assert.equal(Math.abs(px - x) + Math.abs(py - y), 1, "solution path must be orthogonally connected");
      }
    });

    const obstacles = puzzle.grid.flat().filter(tile => tile.kind === "X");
    assert.equal(obstacles.length, 2, "each board must contain exactly two star-ore obstacles");
    for (let row = 0; row < puzzle.n; row++) {
      for (let col = 0; col < puzzle.n; col++) {
        const tile = puzzle.grid[row][col];
        if (tile.kind === "X") {
          assert.ok(!pathKeys.has(col + "," + row));
          assert.deepEqual(Array.from(helpers.orbitPorts(tile)), []);
        }
      }
    }
    assert.equal(connectedFromEntry({ ...puzzle, ports: helpers.orbitPorts }, true), true,
      "setting every route tile to its target orientation must connect IN to the exact OUT");
  }
});

function direction(a, b) {
  if (b[0] > a[0]) return "E";
  if (b[0] < a[0]) return "W";
  if (b[1] > a[1]) return "S";
  return "N";
}

test("orbit interface explains coordinates, obstacles, and powered progress", () => {
  const game = html.slice(html.indexOf("function startOrbit()"), html.indexOf("function finishAbandon()"));
  assert.match(game, /第 1 欄/);
  assert.match(game, /orbit-col-labels/);
  assert.match(game, /dataset\.coordinate/);
  assert.match(game, /orbit-obstacle/);
  assert.match(game, /星礦障礙，不可通過/);
  assert.match(game, /orbitProgressLabel/);
  assert.match(game, /orbitProgressFill/);
  assert.match(html, /\.orbit-map\\{[^}]*align-items:end/);
  assert.match(game, /已推進/);
  assert.match(game, /active=\{id:"orbit"\}/);
  assert.match(game, /result\(score,"completed","orbit"\)/);
  assert.match(html, /避開兩個星礦障礙/);
});

test("orbit obstacles cannot be clicked and do not expose pipe connections", () => {
  const game = html.slice(html.indexOf("function startOrbit()"), html.indexOf("function finishAbandon()"));
  assert.match(game, /if\(tile\.kind==="X"\)/);
  assert.match(game, /b\.disabled=true/);
  assert.match(game, /return\s*\}/);
  assert.match(html, /if\(!tile\|\|tile\.kind==="X"\)return \[\]/);
});
