import { akun } from '../server/akun.ts'

export default { fetch: (req: Request) => akun(req) }
