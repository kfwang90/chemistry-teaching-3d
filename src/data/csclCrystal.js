// 碘化钙晶胞结构数据
// CsCl 采用简单立方结构 (SC)，空间群 Pm-3m
// 晶格常数 a = 4.12 Å

export const CSCL_LATTICE_CONSTANT = 4.12; // Å

// 离子半径
export const IONIC_RADII = {
  Cs: 1.67, // Å
  Cl: 1.81, // Å
};

// 离子颜色 - 使用浅色背景下清晰的色调
export const ION_COLORS = {
  Cs: '#ca8a03', // amber-600 - 碘化钙离子
  Cl: '#0f766e', // teal-700 - 氯离子
};

// CsCl 晶胞中的离子位置（分数坐标）
// Cs+ 位于 1a 位置: (0,0,0)
// Cl- 位于 1b 位置: (1/2,1/2,1/2)
// 8坐标结构 (类似 BCC，但 Cs 和 Cl 各占一半位置)

export const csclIons = [
  // Cs+ 离子 - 位于立方中心角落
  { element: 'Cs', x: 0, y: 0, z: 0, charge: +1 },

  // Cl- 离子 - 位于立方体中心
  { element: 'Cl', x: 0.5, y: 0.5, z: 0.5, charge: -1 },
];

// 生成超胞结构（用于展示更大范围的晶体）
export function generateSupercell(repeats = 2) {
  const supercell = [];
  for (let dx = 0; dx < repeats; dx++) {
    for (let dy = 0; dy < repeats; dy++) {
      for (let dz = 0; dz < repeats; dz++) {
        csclIons.forEach(ion => {
          supercell.push({
            ...ion,
            x: (ion.x + dx) / repeats,
            y: (ion.y + dy) / repeats,
            z: (ion.z + dz) / repeats,
          });
        });
      }
    }
  }
  return supercell;
}

// 获取键连接信息（Cs-Cl 最近邻距离为 a * sqrt(3)/2 ≈ 3.56 Å）
export function getBonds(ions, cutoff = 4.5) {
  const bonds = [];
  const latticeConstant = CSCL_LATTICE_CONSTANT;

  for (let i = 0; i < ions.length; i++) {
    for (let j = i + 1; j < ions.length; j++) {
      const ion1 = ions[i];
      const ion2 = ions[j];

      // 只连接异种离子
      if (ion1.element === ion2.element) continue;

      const dx = (ion1.x - ion2.x) * latticeConstant;
      const dy = (ion1.y - ion2.y) * latticeConstant;
      const dz = (ion1.z - ion2.z) * latticeConstant;
      const distance = Math.sqrt(dx * dx + dy * dy + dz * dz);

      // CsCl 键长约为 3.56 Å
      if (distance < cutoff) {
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