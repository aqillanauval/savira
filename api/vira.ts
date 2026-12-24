import { tanyaVira } from '../server/vira.ts'

export default { fetch: (req: Request) => tanyaVira(req) }
