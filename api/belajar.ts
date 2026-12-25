import { belajar } from '../server/belajar.ts'

export default { fetch: (req: Request) => belajar(req) }
