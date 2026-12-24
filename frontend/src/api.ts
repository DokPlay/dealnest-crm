import type { Deal, Draft } from "./pipeline"

export async function listDeals(): Promise<Deal[]> {
  const response = await fetch("/api/deals/")
  if (!response.ok) throw new Error("Cannot load deals.")
  return (await response.json()).deals
}

export async function saveDeal(data: Partial<Draft>, id?: number): Promise<Deal> {
  const token = document.cookie.match(/(?:^|; *)csrftoken=([^;]+)/)?.[1] ?? ""
  const response = await fetch(id ? `/api/deals/${id}/` : "/api/deals/", {
    method: id ? "PATCH" : "POST",
    headers: { "Content-Type": "application/json", "X-CSRFToken": token },
    body: JSON.stringify(data),
  })
  if (!response.ok) {
    const body = await response.json().catch(() => null)
    throw new Error(body?.error ?? "Couldn't save the deal. Reload and try again.")
  }
  return response.json()
}
