import { laporVira } from '../server/vira.ts'

export default { fetch: (req: Request) => laporVira(req) }
