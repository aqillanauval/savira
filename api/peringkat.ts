import { peringkat } from '../server/belajar.ts'

export default { fetch: (req: Request) => peringkat(req) }
