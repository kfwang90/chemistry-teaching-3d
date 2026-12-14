// 硫化锌晶胞结构数据
// ZnS 采用六方纤维结构 (Wurtzite)，空间群 P63mc
// 晶格常数 a = 3.82 Å, c = 6.26 Å (正六方)

export const ZNS_LATTICE_CONSTANT = 5.417; // Å (近似值，使用a参数)

// 离子半径
export const IONIC_RADII = {
  Zn: 0.74, // Å
  S: 1.84, // Å
};

// 离子颜色 - 使用浅色背景下清晰的色调
export const ION_COLORS = {
  Zn: '#65a30d', // green-600 - 锌离子
  S: '#8697ff', // sky-600 - 硫离子
};

// ZnS (Wurtzite) 六方纤维结构离子位置
// Zn 位于 (0,0,0), (1/3,2/3,1/2) 等八面体位置
// S 位于 (0,0,u), (1/3,2/3,1/2+u) 等位置，其中 u ≈ 0.375

const WURTZITE_U = 0.375; // 硫原子位置参数

export const znsIons = [
  // Zn 离子 - 位于六方晶格的 ABABA 序列
  { element: 'Zn', x: 0, y: 0, z: 0, charge: +2 },
  { element: 'Zn', x: 1/3, y: 2/3, z: 0.5, charge: +2 },

  // S 离子 - 位于六方晶格的 ABCABC 序列
  { element: 'S', x: 0, y: 0, z: WURTZITE_U, charge: -2 },
  { element: 'S', x: 1/3, y: 2/3, z: 0.5 + WURTZITE_U, charge: -2 },
];

// 简化表示：使用立方近似
// 实际 ZnS Wurtzite 结构为六方，这在3D渲染中可能需要调整
// 这里提供一种简化的表示方式

// 生成超胞结构（用于展示更大范围的晶体）
export function generateSupercell(repeats = 2) {
  const supercell = [];
  for (let dx = 0; dx < repeats; dx++) {
    for (let dy = 0; dy < repeats; dy++) {
      for (let dz = 0; dz < repeats; dz++) {
        znsIons.forEach(ion => {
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

// 获取键连接信息
// Zn-S 键长约为 2.26 Å
export function getBonds(ions, cutoff = 3.0) {
  const bonds = [];
  const latticeConstant = ZNS_LATTICE_CONSTANT;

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

      // Zn-S 键长约为 2.26 Å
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