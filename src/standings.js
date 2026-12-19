import { matches, teamName } from './data'

export const sum = (q) => (q || []).reduce((a, b) => a + b, 0)

export function standings(eventId) {
  const t = {}
  const row = (id) => (t[id] ||= { id, name: teamName(id), p: 0, w: 0, l: 0, pf: 0, pa: 0, pts: 0 })
  matches.filter((m) => m.event === eventId).forEach((m) => {
    const H = row(m.home), A = row(m.away)
    if (m.status !== 'final' || !m.home_q?.length) return
    const h = sum(m.home_q), a = sum(m.away_q)
    H.p++; A.p++; H.pf += h; H.pa += a; A.pf += a; A.pa += h
    if (h > a) { H.w++; H.pts += 2; A.l++; A.pts += 1 } else { A.w++; A.pts += 2; H.l++; H.pts += 1 }
  })
  return Object.values(t).sort((x, y) => y.pts - x.pts || (y.pf - y.pa) - (x.pf - x.pa))
}