// Teaching times, in milliseconds from entry into /orders. The parallel request
// is a counterfactual; later lessons continue the original, serial visit.
export const visit = Object.freeze({
  start: 0, prerequisites: 1150, permission: 1500, dictionary: 1750,
  apiDuration: 300, cpuDuration: 600, rowsMounted: 2800, handlerBound: 2850,
})
export const responseAt = visit.dictionary + visit.apiDuration
export const parallelResponseAt = visit.permission + visit.apiDuration
export const indexCompleteAt = responseAt + visit.cpuDuration
export const progressClickAt = 2200
export const batchCount = 20
export const batchCost = visit.cpuDuration / batchCount
// Model one possible schedule. The browser need not paint at every yield.
const yieldGap = 5
export const slicedEndAt = indexCompleteAt + (batchCount - 1) * yieldGap
export const slicedCallbackAt = responseAt +
  Math.floor((progressClickAt - responseAt) / (batchCost + yieldGap)) * (batchCost + yieldGap) + batchCost

export const scope = 'EAST'
export const orders = [
  { id: 'OD001', route: '南京 → 上海', status: '运输中' },
  { id: 'OD002', route: '杭州 → 苏州', status: '已完成' },
]

export const seconds = ms => (ms / 1000).toFixed(2) + ' s'
export const atTime = ([from, to], progress) => Math.round(from + (to - from) * progress)
export function completedBatches(time, split) {
  const elapsed = time - responseAt
  if (elapsed < batchCost) return 0
  return Math.min(batchCount, 1 + Math.floor((elapsed - batchCost) / (batchCost + (split ? yieldGap : 0))))
}

// At 60 Hz, only a rendering opportunity inside a yield (or after all work)
// can put a new count on screen. The internal counter can advance sooner.
export function visibleBatches(time, split) {
  const frame = 1000 / 60
  if (!split) return time >= Math.ceil(indexCompleteAt / frame) * frame ? batchCount : 0
  for (let n = completedBatches(time, true); n > 0; n--) {
    const end = responseAt + n * batchCost + (n - 1) * yieldGap
    const paint = Math.ceil(end / frame - 1e-8) * frame
    if (paint <= time && (n === batchCount || paint < end + yieldGap)) return n
  }
  return 0
}
