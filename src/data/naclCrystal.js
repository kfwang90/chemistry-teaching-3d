// 氯化钠晶胞结构数据
// NaCl 采用面心立方晶格 (FCC)，空间群 Fm-3m
// 晶格常数 a = 5.64 Å

export const NACL_LATTICE_CONSTANT = 5.64; // Å

// 离子半径
export const IONIC_RADII = {
  Na: 1.02, // Å
  Cl: 1.81, // Å
};

// 离子颜色 - 调整为浅色背景下更清晰的色调
export const ION_COLORS = {
  Na: '#c2410c', // orange-700 - 钠离子 (深橙，浅色背景下对比度更好)
  Cl: '#0f766e', // teal-700 - 氯离子 (深青，浅色背景下对比度更好)
};

// NaCl 晶胞中的离子位置（分数坐标）
// Na+ 位于 4a 位置: (0,0,0), (0,1/2,1/2), (1/2,0,1/2), (1/2,1/2,0)
// Cl- 位于 4b 位置: (1/2,1/2,1/2), (1/2,0,0), (0,1/2,0), (0,0,1/2)

export const naclIons = [
  // Na+ 离子
  { element: 'Na', x: 0, y: 0, z: 0, charge: +1 },
  { element: 'Na', x: 0, y: 0.5, z: 0.5, charge: +1 },
  { element: 'Na', x: 0.5, y: 0, z: 0.5, charge: +1 },
  { element: 'Na', x: 0.5, y: 0.5, z: 0, charge: +1 },
  
  // Cl- 离子
  { element: 'Cl', x: 0.5, y: 0.5, z: 0.5, charge: -1 },
  { element: 'Cl', x: 0.5, y: 0, z: 0, charge: -1 },
  { element: 'Cl', x: 0, y: 0.5, z: 0, charge: -1 },
  { element: 'Cl', x: 0, y: 0, z: 0.5, charge: -1 },
];

// 生成超胞结构（用于展示更大范围的晶体）
export function generateSupercell(repeats = 2) {
  const supercell = [];
  for (let dx = 0; dx < repeats; dx++) {
    for (let dy = 0; dy < repeats; dy++) {
      for (let dz = 0; dz < repeats; dz++) {
        naclIons.forEach(ion => {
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

// 获取键连接信息（Na-Cl 最近邻距离为 a/2）
export function getBonds(ions, cutoff = 3.0) {
  const bonds = [];
  const latticeConstant = NACL_LATTICE_CONSTANT;
  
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
      
      // Na-Cl 键长约为 2.82 Å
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