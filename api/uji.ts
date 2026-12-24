import { catatUji } from '../server/vira.ts'

export default { fetch: (req: Request) => catatUji(req) }
