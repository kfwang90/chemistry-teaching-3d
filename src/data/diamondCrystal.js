// 金刚石晶胞结构数据
// Diamond 采用 Face-Centered Cubic (FCC) 结构，空间群 Fd-3m
// 晶格常数 a = 3.567 Å
// 每个原子与8个相邻原子形成共价键

export const DIAMOND_LATTICE_CONSTANT = 3.567; // Å

// 碳原子半径
export const IONIC_RADII = {
  C: 0.77, // Å (共价半径)
};

// 离子颜色 - 使用浅色背景下清晰的色调
export const ION_COLORS = {
  C: '#43aa8b', // teal-600 - 碳原子
};

// Diamond 结构中的碳原子位置
// FCC 标准位置 + 内部 (1/4, 1/4, 1/4) 位移
// 8 个原子位置 (每胞有 8 个 C 原子)

export const diamondIons = [
  // FCC 八子位置 + 内部位移
  // 这些是 8 个在单位胞内的碳原子
  { element: 'C', x: 0, y: 0, z: 0, charge: 0 },
  { element: 'C', x: 0, y: 0.5, z: 0.5, charge: 0 },
  { element: 'C', x: 0.5, y: 0, z: 0.5, charge: 0 },
  { element: 'C', x: 0.5, y: 0.5, z: 0, charge: 0 },

  // 内部位置 ( tetrahedral sites )
  { element: 'C', x: 0.25, y: 0.25, z: 0.25, charge: 0 },
  { element: 'C', x: 0.75, y: 0.75, z: 0.25, charge: 0 },
  { element: 'C', x: 0.75, y: 0.25, z: 0.75, charge: 0 },
  { element: 'C', x: 0.25, y: 0.75, z: 0.75, charge: 0 },
];

// 生成超胞结构（用于展示更大范围的晶体）
export function generateSupercell(repeats = 2) {
  const supercell = [];
  for (let dx = 0; dx < repeats; dx++) {
    for (let dy = 0; dy < repeats; dy++) {
      for (let dz = 0; dz < repeats; dz++) {
        diamondIons.forEach(ion => {
          supercell.push({
            ...ion,
            x: (ion.x + dx) % 1 / repeats,
            y: (ion.y + dy) % 1 / repeats,
            z: (ion.z + dz) % 1 / repeats,
          });
        });
      }
    }
  }
  return supercell;
}

// 获取键连接信息
// Diamond 中 C-C 键长约为 1.54 Å
export function getBonds(ions, cutoff = 2.0) {
  const bonds = [];
  const latticeConstant = DIAMOND_LATTICE_CONSTANT;

  for (let i = 0; i < ions.length; i++) {
    for (let j = i + 1; j < ions.length; j++) {
      const ion1 = ions[i];
      const ion2 = ions[j];

      // Diamond 中所有原子都是相同的
      // 计算最近邻距离
      // 使用最小镜像约束
      let dx = ion1.x - ion2.x;
      let dy = ion1.y - ion2.y;
      let dz = ion1.z - ion2.z;

      // 最小镜像
      if (dx > 0.5) dx -= 1;
      if (dx < -0.5) dx += 1;
      if (dy > 0.5) dy -= 1;
      if (dy < -0.5) dy += 1;
      if (dz > 0.5) dz -= 1;
      if (dz < -0.5) dz += 1;

      const distance = Math.sqrt(dx * dx + dy * dy + dz * dz) * latticeConstant;

      // Diamond 键长约为 1.54 Å
      if (distance < cutoff && distance > 0.5) {
        bonds.push({ from: i, to: j, distance });
      }
    }
  }
  return bonds;
}

// 晶胞边界框
export const CELL_BOUNDS = {
  min: { x: 0, y: 0, z: 0 },
  max: { x: 1, y: 1, z: 1 },
};