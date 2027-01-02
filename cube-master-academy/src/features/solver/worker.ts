import type { State } from '../../engines/core/cube'
import { solve } from '../../engines/solver'

self.onmessage = (e: MessageEvent<State>) => {
  try { self.postMessage({ solution: solve(e.data) }) } catch { self.postMessage({ error: true }) }
}
