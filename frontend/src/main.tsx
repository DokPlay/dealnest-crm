import { useEffect, useRef, useState, type FormEvent } from "react"
import { createRoot } from "react-dom/client"
import { ArrowUpRight, CheckCircle2, GripVertical, Layers, Plus, Search, X } from "lucide-react"
import "@fontsource-variable/manrope"
import "./style.css"
import { listDeals, saveDeal } from "./api"
import { stages, metrics, selectDeals, sum, type Draft, type Deal, type Stage } from "./pipeline"

const stageKeys = Object.keys(stages) as Stage[]
const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 })
const blank: Draft = { title: "", company: "", stage: "new", amount: 0, note: "" }
type Selected = Draft & { id?: number }

function Editor({ deal, close, save, busy, error }: {
  deal: Selected
  close: () => void
  save: (values: Draft, id?: number) => void
  busy: boolean
  error: string
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const element = dialog.current!
    element.showModal()
    return () => element.close()
  }, [])

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    save({
      title: String(fields.get("title")).trim(),
      company: String(fields.get("company")).trim(),
      stage: fields.get("stage") as Stage,
      amount: Number(fields.get("amount")),
      note: String(fields.get("note")).trim(),
    }, deal.id)
  }

  return <dialog ref={dialog} aria-labelledby="editor-title" onCancel={e => {
    e.preventDefault()
    if (!busy) close()
  }}>
    <form onSubmit={submit}>
      <div className="row">
        <h2 id="editor-title">{deal.id ? "Edit deal" : "New deal"}</h2>
        <button type="button" className="icon" aria-label="Close" disabled={busy} onClick={close}><X /></button>
      </div>
      <label>Deal name<input name="title" defaultValue={deal.title} maxLength={80} required autoFocus /></label>
      <label>Company<input name="company" defaultValue={deal.company} maxLength={60} required /></label>
      <div className="pair">
        <label>Amount (USD)<input name="amount" type="number" defaultValue={deal.id ? deal.amount : ""}
          min={0} max={999999999} step={1} required /></label>
        <label>Stage<select name="stage" defaultValue={deal.stage}>
          {stageKeys.map(key => <option key={key} value={key}>{stages[key]}</option>)}
        </select></label>
      </div>
      <label>Note<textarea name="note" maxLength={180} defaultValue={deal.note} rows={3} /></label>
      {error && <p role="alert">{error}</p>}
      <button className="primary" disabled={busy}>{busy ? "Saving…" : deal.id ? "Save changes" : "Create deal"}</button>
    </form>
  </dialog>
}

function App() {
  const [deals, setDeals] = useState<Deal[] | null>(null)
  const [query, setQuery] = useState("")
  const [selected, setSelected] = useState<Selected | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const [target, setTarget] = useState<Stage | null>(null)

  useEffect(() => {
    listDeals().then(setDeals).catch(() => setError("Cannot load deals. Check the server and reload."))
  }, [])

  function edit(deal: Selected | null) {
    setError("")
    setSelected(deal)
  }

  async function save(changes: Partial<Draft>, id?: number) {
    if (busy) return
    setBusy(true)
    setError("")
    try {
      const updated = await saveDeal(changes, id)
      setDeals(previous => [updated, ...(previous ?? []).filter(deal => deal.id !== updated.id)])
      if (selected) setQuery("")
      setSelected(null)
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not save this deal.")
    } finally {
      setBusy(false)
    }
  }

  const visible = selectDeals(deals ?? [], query)
  const totals = metrics(visible)

  return <>
    <header>
      <div className="wrap toolbar">
        <div className="logo"><Layers />Dealnest</div>
        <label className="search"><Search /><input type="search" aria-label="Search deals or companies"
          placeholder="Search deals or companies" value={query} onChange={event => setQuery(event.target.value)} /></label>
        <button className="primary" disabled={!deals || busy} onClick={() => edit(blank)}><Plus />New deal</button>
      </div>
    </header>
    <main className="wrap">
      <div className="heading row">
        <h1>Sales pipeline</h1>
        <span>{query.trim() ? "Matching deals" : "All deals"} · {visible.length}</span>
      </div>
      {!selected && error && <p role="alert">{error}</p>}
      {!deals ? (!error && <p role="status">Loading deals…</p>) : <>
        <dl aria-live="polite">
          <div><dt>Open deals</dt><dd>{totals.count}</dd></div>
          <div><dt>Pipeline value</dt><dd>{money.format(totals.pipeline)}</dd></div>
          <div><dt><CheckCircle2 />Won value</dt><dd>{money.format(totals.won)}</dd></div>
        </dl>
        {query.trim() && !visible.length
          ? <div className="empty">No results. <button onClick={() => setQuery("")}>Clear search</button></div>
          : <div className="board">{stageKeys.map(stage => {
            const rows = visible.filter(deal => deal.stage === stage)
            return <section key={stage} className={target === stage ? "target" : ""} data-stage={stage}
              onDragOver={event => {
                if (!busy && event.dataTransfer.types.includes("application/x-deal")) {
                  event.preventDefault()
                  setTarget(stage)
                }
              }}
              onDrop={event => {
                event.preventDefault()
                setTarget(null)
                const id = Number(event.dataTransfer.getData("application/x-deal"))
                if (visible.some(deal => deal.id === id && deal.stage !== stage)) save({ stage }, id)
              }}>
              <div className="row">
                <h2><i />{stages[stage]}<small>{rows.length}</small></h2>
                <button className="icon" aria-label={`New deal in ${stages[stage]}`}
                  onClick={() => edit({ ...blank, stage })} disabled={busy}><Plus /></button>
              </div>
              <div className="subtotal">{money.format(sum(rows))}</div>
              {rows.map(deal => <button key={deal.id} className="card" disabled={busy}
                onClick={() => edit(deal)} draggable={!busy}
                onDragStart={event => event.dataTransfer.setData("application/x-deal", String(deal.id))}
                onDragEnd={() => setTarget(null)}>
                <span className="row company">{deal.company}<GripVertical /></span>
                <strong>{deal.title}</strong>
                {deal.note && <span className="note">{deal.note}</span>}
                <span className="row amount">{money.format(deal.amount)}<ArrowUpRight /></span>
              </button>)}
              {!rows.length && <div className="placeholder">No deals here</div>}
            </section>
          })}</div>}
        <p className="hint">Open a deal to edit its stage, or drag it to another column.</p>
      </>}
      {selected && <Editor deal={selected} close={() => edit(null)} save={save} busy={busy} error={error} />}
    </main>
  </>
}

createRoot(document.getElementById("root")!).render(<App />)
