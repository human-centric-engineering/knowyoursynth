/**
 * Every family's map (t-319), one per family the seed data holds (`prisma/seeds/app-knowyoursynth/data/families/`).
 * `check:synths` checks each against the definitions it joins (`checkFamilyMaps`). A family with no map here still
 * translates, under shared ids only, and `check:synths` reports it.
 */
import type { FamilyMap } from '@/lib/app/synths/families/translate';
import { TB_303_FAMILY } from '@/lib/app/synths/families/tb-303';
import { SYNCUSSION_FAMILY } from '@/lib/app/synths/families/syncussion';
import { GRANDMOTHER_FAMILY } from '@/lib/app/synths/families/grandmother';
import { MOOG_MODULAR_FAMILY } from '@/lib/app/synths/families/moog-modular';
import { DFAM_FAMILY } from '@/lib/app/synths/families/dfam';
import { MOTHER_32_FAMILY } from '@/lib/app/synths/families/mother-32';
import { DARK_ENERGY_FAMILY } from '@/lib/app/synths/families/dark-energy';
import { CS_80_FAMILY } from '@/lib/app/synths/families/cs-80';
import { SH_5_FAMILY } from '@/lib/app/synths/families/sh-5';
import { SH_101_FAMILY } from '@/lib/app/synths/families/sh-101';
import { MINIMOOG_FAMILY } from '@/lib/app/synths/families/minimoog';

export const FAMILY_MAPS: readonly FamilyMap[] = [
  TB_303_FAMILY,
  SYNCUSSION_FAMILY,
  GRANDMOTHER_FAMILY,
  MOOG_MODULAR_FAMILY,
  DFAM_FAMILY,
  MOTHER_32_FAMILY,
  DARK_ENERGY_FAMILY,
  CS_80_FAMILY,
  SH_5_FAMILY,
  SH_101_FAMILY,
  MINIMOOG_FAMILY,
];
