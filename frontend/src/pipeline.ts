export const stages = {
  new: "New leads",
  discovery: "Discovery",
  proposal: "Proposal",
  won: "Won",
}

export type Stage = keyof typeof stages
export type Draft = {
  title: string
  company: string
  amount: number
  stage: Stage
  note: string
}
export type Deal = Draft & { id: number }

export function selectDeals(deals: Deal[], query: string) {
  const match = query.trim().toLowerCase()
  return deals.filter(({title, company}) =>
    [title, company].some(text => text.toLowerCase().includes(match))
  )
}

export function sum(deals: Deal[]) {
  return deals.reduce((total, deal) => total + deal.amount, 0)
}

export function metrics(deals: Deal[]) {
  const open = deals.filter(deal => deal.stage !== "won")
  return { count: open.length, pipeline: sum(open), won: sum(deals) - sum(open) }
}
