import { MODUL as bentukMolekul } from './bentuk-molekul/isi.ts'
import { MODUL as elektrokimia } from './elektrokimia/isi.ts'
import { MODUL as induksiMagnet } from './induksi-magnet/isi.ts'
import type { Modul } from './jenis.ts'
import { MODUL as kimiaOrganik } from './kimia-organik/isi.ts'
import { MODUL as metabolisme } from './metabolisme/isi.ts'
import { MODUL as pembelahanSel } from './pembelahan-sel/isi.ts'
import { MODUL as sintesisProtein } from './sintesis-protein/isi.ts'
import { MODUL as termodinamika } from './termodinamika/isi.ts'
import { MODUL as gelombangElektromagnetik } from './gelombang-elektromagnetik/isi.ts'
import { MODUL as medanListrik } from './medan-listrik/isi.ts'
import { MODUL as relativitas } from './relativitas/isi.ts'
import { MODUL as transporMembran } from './transpor-membran/isi.ts'

/** Isi lengkap semua modul. Beratnya ratusan KB, jadi di peramban hanya dimuat saat dibutuhkan. */
export const SEMUA: Modul[] = [pembelahanSel, induksiMagnet, bentukMolekul, transporMembran, sintesisProtein, metabolisme, termodinamika, medanListrik, gelombangElektromagnetik, relativitas, elektrokimia, kimiaOrganik]
