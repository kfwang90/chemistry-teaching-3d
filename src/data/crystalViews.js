import {
  naclIons,
  NACL_LATTICE_CONSTANT,
  IONIC_RADII as NACL_RADII,
  ION_COLORS as NACL_COLORS,
  getBonds as getNaclBonds,
} from './naclCrystal.js';
import {
  csclIons,
  CSCL_LATTICE_CONSTANT,
  IONIC_RADII as CSCL_RADII,
  ION_COLORS as CSCL_COLORS,
  getBonds as getCsclBonds,
} from './csclCrystal.js';
import {
  znsIons,
  ZNS_LATTICE_CONSTANT,
  IONIC_RADII as ZNS_RADII,
  ION_COLORS as ZNS_COLORS,
  getBonds as getZnsBonds,
} from './znsCrystal.js';
import {
  diamondIons,
  DIAMOND_LATTICE_CONSTANT,
  IONIC_RADII as DIAMOND_RADII,
  ION_COLORS as DIAMOND_COLORS,
  getBonds as getDiamondBonds,
} from './diamondCrystal.js';

const CRYSTAL_VIEWS = {
  nacl: {
    ions: naclIons,
    latticeConstant: NACL_LATTICE_CONSTANT,
    radii: NACL_RADII,
    colors: NACL_COLORS,
    getBonds: getNaclBonds,
  },
  cscl: {
    ions: csclIons,
    latticeConstant: CSCL_LATTICE_CONSTANT,
    radii: CSCL_RADII,
    colors: CSCL_COLORS,
    getBonds: getCsclBonds,
  },
  zns: {
    ions: znsIons,
    latticeConstant: ZNS_LATTICE_CONSTANT,
    radii: ZNS_RADII,
    colors: ZNS_COLORS,
    getBonds: getZnsBonds,
  },
  diamond: {
    ions: diamondIons,
    latticeConstant: DIAMOND_LATTICE_CONSTANT,
    radii: DIAMOND_RADII,
    colors: DIAMOND_COLORS,
    getBonds: getDiamondBonds,
  },
};

export function getCrystalView(id) {
  return CRYSTAL_VIEWS[id] ?? null;
}
