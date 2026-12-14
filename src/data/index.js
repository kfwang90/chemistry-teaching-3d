// 化学晶体数据索引
export { naclIons, NACL_LATTICE_CONSTANT, IONIC_RADII as NACL_IONIC_RADII, ION_COLORS as NACL_ION_COLORS, generateSupercell as generateNaclSupercell, getBonds as getNaclBonds, CELL_BOUNDS as NACL_CELL_BOUNDS } from './naclCrystal.js';

export { csclIons, CSCL_LATTICE_CONSTANT, IONIC_RADII as CSCL_IONIC_RADII, ION_COLORS as CSCL_ION_COLORS, generateSupercell as generateCsclSupercell, getBonds as getCsclBonds, CELL_BOUNDS as CSCL_CELL_BOUNDS } from './csclCrystal.js';

export { znsIons, ZNS_LATTICE_CONSTANT, IONIC_RADII as ZNS_IONIC_RADII, ION_COLORS as ZNS_ION_COLORS, generateSupercell as generateZnsSupercell, getBonds as getZnsBonds, CELL_BOUNDS as ZNS_CELL_BOUNDS } from './znsCrystal.js';

export { diamondIons, DIAMOND_LATTICE_CONSTANT, IONIC_RADII as DIAMOND_IONIC_RADII, ION_COLORS as DIAMOND_ION_COLORS, generateSupercell as generateDiamondSupercell, getBonds as getDiamondBonds, CELL_BOUNDS as DIAMOND_CELL_BOUNDS } from './diamondCrystal.js';

// 首页展示数据
export const CRYSTAL_INFO = [
  {
    id: 'nacl',
    name: '氯化钠 (NaCl)',
    formula: 'NaCl',
    structure: '面心立方 (FCC)',
    spaceGroup: 'Fm-3m',
    latticeConstant: 5.64,
    description: '氯化钠是最常见的盐类，采用面心立方晶体结构。Na+ 位于 4a 位置，Cl- 位于 4b 位置，形成立方正交结构。',
    elements: ['Na', 'Cl'],
    charge: { Na: '+1', Cl: '-1' },
    color: { Na: '#c2410c', Cl: '#0f766e' },
    filePath: '/nacl'
  },
  {
    id: 'cscl',
    name: '碘化钙 (CsCl)',
    formula: 'CsCl',
    structure: '简单立方 (SC)',
    spaceGroup: 'Pm-3m',
    latticeConstant: 4.12,
    description: '碘化钙采用简单立方结构，Cs+ 位于 (0,0,0)，Cl- 位于 (1/2,1/2,1/2)，属于8坐标 (BCC 类似) 结构。',
    elements: ['Cs', 'Cl'],
    charge: { Cs: '+1', Cl: '-1' },
    color: { Cs: '#ca8a04', Cl: '#0f766e' },
    filePath: '/cscl'
  },
  {
    id: 'zns',
    name: '硫化锌 (ZnS)',
    formula: 'ZnS',
    structure: '六方纤维 (Wurtzite)',
    spaceGroup: 'P63mc',
    latticeConstant: 5.417,
    description: '硫化锌以六方纤维 (Wurtzite) 结构为主，锌占据占据ABABA...序列的八面体位置，硫占据ABCABC...序列。',
    elements: ['Zn', 'S'],
    charge: { Zn: '+2', S: '-2' },
    color: { Zn: '#65a30d', S: '#8697ff' },
    filePath: '/zns'
  },
  {
    id: 'diamond',
    name: '金刚石 (Diamond)',
    formula: 'C',
    structure: '立方 (Diamond)',
    spaceGroup: 'Fd-3m',
    latticeConstant: 3.567,
    description: '金刚石采用立方晶体结构，碳原子采用 sp3杂化四分之一立方结构。每个碳原子与四个相邻的碳原子形成共价键。',
    elements: ['C'],
    charge: { C: '0' },
    color: { C: '#43aa8b' },
    filePath: '/diamond'
  }
];