/* =========================================================================
   شبكة التنقل و A* — تستخدمها كائنات الظلام لتتبع اللاعبين عبر الشوارع
   ========================================================================= */

class MinHeap {
  constructor(compare) {
    this.items = [];
    this.compare = compare;
  }
  get size() { return this.items.length; }
  push(item) {
    const a = this.items;
    a.push(item);
    let i = a.length - 1;
    while (i > 0) {
      const parent = (i - 1) >> 1;
      if (this.compare(a[i], a[parent]) >= 0) break;
      [a[i], a[parent]] = [a[parent], a[i]];
      i = parent;
    }
  }
  pop() {
    const a = this.items;
    if (!a.length) return null;
    const top = a[0];
    const last = a.pop();
    if (a.length) {
      a[0] = last;
      let i = 0;
      while (true) {
        const l = i * 2 + 1;
        const r = l + 1;
        let smallest = i;
        if (l < a.length && this.compare(a[l], a[smallest]) < 0) smallest = l;
        if (r < a.length && this.compare(a[r], a[smallest]) < 0) smallest = r;
        if (smallest === i) break;
        [a[i], a[smallest]] = [a[smallest], a[i]];
        i = smallest;
      }
    }
    return top;
  }
}

class NavGrid {
  constructor(colliders, options = {}) {
    this.min = options.min ?? -138;
    this.max = options.max ?? 138;
    this.cell = options.cell ?? 2;
    this.cols = Math.ceil((this.max - this.min) / this.cell);
    this.cells = this.cols * this.cols;
    this.blocked = new Uint8Array(this.cells);
    this.margin = options.margin ?? 0.55;

    for (const c of colliders) {
      this.markBox(c.x, c.z, c.w, c.d, this.margin);
    }
  }

  markBox(x, z, w, d, margin = 0) {
    const x0 = Math.floor((x - w / 2 - margin - this.min) / this.cell);
    const x1 = Math.floor((x + w / 2 + margin - this.min) / this.cell);
    const z0 = Math.floor((z - d / 2 - margin - this.min) / this.cell);
    const z1 = Math.floor((z + d / 2 + margin - this.min) / this.cell);
    for (let iz = Math.max(0, z0); iz <= Math.min(this.cols - 1, z1); iz++) {
      for (let ix = Math.max(0, x0); ix <= Math.min(this.cols - 1, x1); ix++) {
        this.blocked[iz * this.cols + ix] = 1;
      }
    }
  }

  index(ix, iz) { return iz * this.cols + ix; }
  inBounds(ix, iz) { return ix >= 0 && iz >= 0 && ix < this.cols && iz < this.cols; }
  isWalkableCell(ix, iz) {
    return this.inBounds(ix, iz) && this.blocked[this.index(ix, iz)] === 0;
  }
  isWalkableWorld(x, z) {
    const ix = Math.floor((x - this.min) / this.cell);
    const iz = Math.floor((z - this.min) / this.cell);
    return this.isWalkableCell(ix, iz);
  }
  cellCenter(ix, iz) {
    return new THREE.Vector3(
      this.min + (ix + 0.5) * this.cell,
      0,
      this.min + (iz + 0.5) * this.cell
    );
  }
  worldToCell(x, z) {
    return {
      ix: clamp(Math.floor((x - this.min) / this.cell), 0, this.cols - 1),
      iz: clamp(Math.floor((z - this.min) / this.cell), 0, this.cols - 1)
    };
  }

  nearestWalkableCell(ix, iz, maxRadius = 10) {
    if (this.isWalkableCell(ix, iz)) return { ix, iz };
    for (let r = 1; r <= maxRadius; r++) {
      for (let dz = -r; dz <= r; dz++) {
        for (let dx = -r; dx <= r; dx++) {
          if (Math.abs(dx) !== r && Math.abs(dz) !== r) continue;
          const nx = ix + dx;
          const nz = iz + dz;
          if (this.isWalkableCell(nx, nz)) return { ix: nx, iz: nz };
        }
      }
    }
    return null;
  }

  nearestWalkableWorld(x, z) {
    const { ix, iz } = this.worldToCell(x, z);
    const nearest = this.nearestWalkableCell(ix, iz, 14);
    if (!nearest) return new THREE.Vector3(x, 0, z);
    return this.cellCenter(nearest.ix, nearest.iz);
  }

  findPath(start, goal) {
    const sCell = this.worldToCell(start.x, start.z);
    const gCell = this.worldToCell(goal.x, goal.z);
    const s = this.nearestWalkableCell(sCell.ix, sCell.iz, 12);
    const g = this.nearestWalkableCell(gCell.ix, gCell.iz, 14);
    if (!s || !g) return [];
    const startIdx = this.index(s.ix, s.iz);
    const goalIdx = this.index(g.ix, g.iz);
    if (startIdx === goalIdx) return [this.cellCenter(g.ix, g.iz)];

    const gScore = new Float32Array(this.cells).fill(Infinity);
    const fScore = new Float32Array(this.cells).fill(Infinity);
    const parent = new Int32Array(this.cells).fill(-1);
    const closed = new Uint8Array(this.cells);
    const heap = new MinHeap((a, b) => a.f - b.f);

    const heuristic = (ix, iz) => {
      const dx = Math.abs(ix - g.ix);
      const dz = Math.abs(iz - g.iz);
      return (dx + dz) + (Math.SQRT2 - 2) * Math.min(dx, dz);
    };

    gScore[startIdx] = 0;
    fScore[startIdx] = heuristic(s.ix, s.iz);
    heap.push({ ix: s.ix, iz: s.iz, f: fScore[startIdx] });
    const dirs = [
      [1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1],
      [1, 1, Math.SQRT2], [1, -1, Math.SQRT2], [-1, 1, Math.SQRT2], [-1, -1, Math.SQRT2]
    ];
    let iterations = 0;
    let found = false;

    while (heap.size > 0 && iterations++ < 12000) {
      const current = heap.pop();
      const currentIdx = this.index(current.ix, current.iz);
      if (closed[currentIdx]) continue;
      closed[currentIdx] = 1;
      if (currentIdx === goalIdx) { found = true; break; }
      for (const [dx, dz, cost] of dirs) {
        const nx = current.ix + dx;
        const nz = current.iz + dz;
        if (!this.isWalkableCell(nx, nz)) continue;
        if (dx !== 0 && dz !== 0) {
          if (!this.isWalkableCell(current.ix + dx, current.iz) || !this.isWalkableCell(current.ix, current.iz + dz)) continue;
        }
        const ni = this.index(nx, nz);
        if (closed[ni]) continue;
        const tentative = gScore[currentIdx] + cost;
        if (tentative < gScore[ni]) {
          gScore[ni] = tentative;
          parent[ni] = currentIdx;
          const h = heuristic(nx, nz);
          fScore[ni] = tentative + h;
          heap.push({ ix: nx, iz: nz, f: fScore[ni] });
        }
      }
    }

    if (!found) return [];
    const cells = [];
    let cur = goalIdx;
    while (cur !== -1 && cells.length < 900) {
      const ix = cur % this.cols;
      const iz = Math.floor(cur / this.cols);
      cells.push(this.cellCenter(ix, iz));
      if (cur === startIdx) break;
      cur = parent[cur];
    }
    cells.reverse();
    if (cells.length === 0) return [];

    // تنعيم المسار عبر خط الرؤية
    const smoothed = [cells[0]];
    let anchor = cells[0];
    for (let i = 1; i < cells.length; i++) {
      const target = cells[i];
      if (!this.lineOfSight(anchor, target)) {
        smoothed.push(cells[i - 1]);
        anchor = cells[i - 1];
      }
    }
    smoothed.push(cells[cells.length - 1]);
    return smoothed;
  }

  lineOfSight(a, b) {
    const dx = b.x - a.x;
    const dz = b.z - a.z;
    const dist = Math.hypot(dx, dz);
    const steps = Math.max(1, Math.ceil(dist / 0.8));
    for (let i = 1; i < steps; i++) {
      const t = i / steps;
      if (!this.isWalkableWorld(a.x + dx * t, a.z + dz * t)) return false;
    }
    return true;
  }

  randomWalkableNear(position, minDist, maxDist) {
    for (let i = 0; i < 36; i++) {
      const angle = rand(0, Math.PI * 2);
      const r = rand(minDist, maxDist);
      const x = position.x + Math.cos(angle) * r;
      const z = position.z + Math.sin(angle) * r;
      if (this.isWalkableWorld(x, z)) return new THREE.Vector3(x, 0, z);
    }
    return this.nearestWalkableWorld(position.x + rand(-8, 8), position.z + rand(-8, 8));
  }

  randomWalkableInBounds(padding = 12) {
    for (let i = 0; i < 80; i++) {
      const x = rand(this.min + padding, this.max - padding);
      const z = rand(this.min + padding, this.max - padding);
      if (this.isWalkableWorld(x, z)) return new THREE.Vector3(x, 0, z);
    }
    return new THREE.Vector3(0, 0, 0);
  }
}
