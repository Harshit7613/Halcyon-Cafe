import { useEffect, useState } from 'react'
import { clockText, CopyTrackingLink, elapsed, estimate, estimateLabel, greeting, orderDestination, ReceiptActions, ReceiptCard, receiptButton, trackingPath } from './receipts'

export const statuses = ['received', 'preparing', 'quality_check', 'ready', 'served'] as const
const labels = ['Order Received', 'Preparing in Kitchen', 'Quality & Safety Check', 'Ready', 'Served / Completed']
const boardLabels = ['Received', 'Preparing', 'Quality Check', 'Ready', 'Completed']
const stageActions = ['Start Preparing', 'Quality Check', 'Mark Ready', 'Served']
export type Ticket = {
  id: string
  order_code: string
  order_mode: 'dine_in' | 'takeaway'
  table_number: string | null
  fulfilment: string
  items: { name: string; quantity: number; options: string; amount: number; veg?: boolean }[]
  total_amount: number
  payment_method: string
  payment_status: 'simulated' | 'pay_at_counter'
  order_status: typeof statuses[number]
  created_at: string
  prep_minutes?: number
  estimated_prep_minutes?: number
  prep_finished_at?: string
  receipt?: { subtotal: number; comboSavings: number; discount: number; gst: number; tip: number; promoCode?: 'WINTER15' | 'NEWYEAR15' }
}
const storeKey = 'halcyon-orders-v2'
const localEvent = 'halcyon-orders-updated'
const button = 'inline-flex min-h-11 items-center justify-center rounded-xl bg-brand px-4 text-sm font-extrabold text-white hover:bg-[#3d5940]'
const rupees = (value: number) => `₹${value.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`
function read() {
  const value: unknown = JSON.parse(localStorage.getItem(storeKey) || '[]')
  return Array.isArray(value) ? value as Ticket[] : []
}
function snapshot() { try { return read() } catch { return [] } }
function write(orders: Ticket[]) {
  localStorage.setItem(storeKey, JSON.stringify(orders))
  window.dispatchEvent(new Event(localEvent))
}
export function saveTicket(ticket: Ticket) { write([ticket, ...read()].slice(0, 100)) }
export function useTickets() {
  const [tickets, setTickets] = useState(snapshot)
  useEffect(() => {
    const refresh = () => setTickets(snapshot())
    window.addEventListener('storage', refresh)
    window.addEventListener(localEvent, refresh)
    return () => { window.removeEventListener('storage', refresh); window.removeEventListener(localEvent, refresh) }
  }, [])
  return tickets
}
function useClock() {
  const [now, setNow] = useState(Date.now)
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [])
  return now
}
const remainingSeconds = (ticket: Ticket, now: number) => Math.max(0, estimate(ticket) * 60 - elapsed(ticket, now))
function stageLabels(ticket: Ticket) {
  return [
    ...labels.slice(0, 3),
    ticket.order_mode === 'dine_in' ? 'Ready to Serve' : ticket.fulfilment === 'Delivery' ? 'Out for Delivery' : 'Ready for Pickup',
    ticket.order_mode === 'dine_in' ? 'Served at Table' : ticket.fulfilment === 'Delivery' ? 'Delivered' : 'Picked Up',
  ]
}

export function PrepCountdown({ ticket }: { ticket: Ticket }) {
  const now = useClock()
  const step = statuses.indexOf(ticket.order_status)
  const remaining = remainingSeconds(ticket, now)
  return <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#d7e1d3] bg-peach px-4 py-3 text-brand">
    <div><p className="text-sm font-extrabold">{step >= 3 ? stageLabels(ticket)[step] : 'Estimated prep time'}</p><p className="mt-1 text-sm text-muted">{step >= 3 ? 'The kitchen has finished preparing your order.' : `${estimateLabel(ticket)} from order placement`}</p></div>
    {step < 3 && <div className="text-right"><p className="text-[26px] leading-none font-extrabold tabular-nums" aria-label={`${Math.floor(remaining / 60)} minutes ${remaining % 60} seconds remaining`}>{remaining ? clockText(remaining) : 'ETA passed'}</p><p className="mt-1 text-sm text-muted">{remaining ? 'remaining' : 'Waiting for kitchen update'}</p></div>}
  </div>
}

export function Tracker({ ticket }: { ticket?: Ticket }) {
  if (!ticket) return <section className="mx-auto my-10 max-w-lg rounded-3xl border border-line bg-white p-8"><h1 className="font-display text-3xl font-bold">Order not found</h1><p className="my-4 text-sm text-muted">This demo can only track orders placed in this browser.</p><a href="/" className={button}>Back to menu</a></section>
  const step = statuses.indexOf(ticket.order_status)
  const stages = stageLabels(ticket)
  return <div className="mx-auto my-5 max-w-2xl space-y-4 sm:my-8">
    <section className="overflow-hidden rounded-3xl border border-line bg-white shadow-sm">
      <div className="border-b border-[#d7e1d3] bg-peach p-5 sm:p-7">
        <span className="rounded-full border border-[#b9cdb5] bg-white px-3 py-1.5 text-xs font-extrabold tracking-wide text-brand">LOCAL ORDER · {ticket.order_code}</span>
        <h1 className="mt-4 font-display text-4xl font-bold">Track your order</h1>
        <p className="mt-2 text-sm text-muted">{orderDestination(ticket)} · {rupees(ticket.total_amount)} · {ticket.payment_method}</p>
      </div>
      <div className="p-5 sm:p-7">
        <PrepCountdown ticket={ticket}/>
        <div role="progressbar" aria-label="Order milestones reached" aria-valuenow={(step + 1) * 20} className="mt-4 h-2 overflow-hidden rounded-full bg-peach"><div className="h-full rounded-full bg-brand transition-[width] duration-700" style={{ width: `${(step + 1) * 20}%` }}/></div>
        <ol className="my-5 space-y-3">{stages.map((label, index) => <li key={label} aria-current={step === index ? 'step' : undefined} className="flex min-h-12 items-center gap-3">
          <span className={`grid size-10 shrink-0 place-items-center rounded-full text-sm font-extrabold ${index <= step ? 'bg-brand text-white' : 'bg-canvas text-muted'}`}>{index < step ? '✓' : index + 1}</span>
          <div><p className="font-bold">{label}</p><p className="text-sm text-muted">{index === 0 ? 'Digital receipt available below' : index === 2 ? <span className="inline-flex rounded-full bg-peach px-2 py-0.5 text-xs font-extrabold text-brand">FSSAI Hygiene Check</span> : index < step || index === 4 && step === index ? 'Complete' : step === index ? 'Current status' : 'Up next'}</p></div>
        </li>)}</ol>
        <p role="status" className="mb-4 text-sm text-muted">Status: {stages[step]}. Kitchen updates are available in this browser only.</p>
        <CopyTrackingLink code={ticket.order_code}/>
      </div>
    </section>
    <details className="rounded-3xl border border-line bg-white p-4 sm:p-6">
      <summary className="min-h-11 cursor-pointer py-2 font-display text-xl font-bold">Greeting &amp; digital receipt</summary>
      <div className="mt-2 space-y-4"><p className="text-sm text-muted">{greeting()} We’re brewing your order with love.</p><ReceiptCard ticket={ticket}/><ReceiptActions ticket={ticket}/></div>
    </details>
    <div className="flex flex-wrap gap-2"><a href={ticket.table_number ? `/?table=${encodeURIComponent(ticket.table_number)}` : '/'} className={button}>Back to menu</a><a href="/kitchen" className={receiptButton}>Open demo kitchen</a></div>
  </div>
}

export function Kitchen({ tickets }: { tickets: Ticket[] }) {
  const [error, setError] = useState('')
  const now = useClock()
  function advance(ticket: Ticket) {
    try {
      const orders = read()
      write(orders.map(row => row.id === ticket.id && row.order_status === ticket.order_status ? {
        ...row,
        order_status: statuses[Math.min(statuses.indexOf(row.order_status) + 1, statuses.length - 1)],
        prep_finished_at: row.order_status === 'quality_check' ? new Date().toISOString() : row.prep_finished_at,
      } : row))
      setError('')
    } catch { setError('Could not update the local ticket. Check that browser storage is available.') }
  }
  return <main className="min-h-dvh bg-noir px-4 py-7 text-white sm:px-8 sm:py-10">
    <div className="mx-auto max-w-[1460px]">
      <div className="mb-7 flex flex-wrap items-center justify-between gap-4"><div><p className="text-sm font-bold tracking-wide text-[#d3dfca]">HALCYON CAFE · LOCAL DEMO</p><h1 className="mt-1 font-display text-4xl font-bold">Kitchen Display</h1><p className="mt-2 text-sm text-[#e3d7cf]">Advance tickets here to update the customer tracker in this browser.</p></div><a href="/" className="inline-flex min-h-11 items-center rounded-xl border border-[#86776e] px-4 text-sm font-bold">← Back to menu</a></div>
      {error && <p className="mb-4 text-[#ffc8ad]" role="alert">{error}</p>}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">{statuses.map((status, index) => {
        const column = tickets.filter(ticket => ticket.order_status === status)
        return <section key={status} className="min-w-0 rounded-2xl border border-[#5e5149] bg-[#302926] p-3"><h2 className="mb-4 flex items-center justify-between font-extrabold">{boardLabels[index]} <span className="rounded-full bg-[#53684c] px-2 py-1 text-xs">{column.length}</span></h2>
          {column.length === 0 && <p className="rounded-xl border border-dashed border-[#8b796e] p-3 text-sm text-[#e3d7cf]">No tickets</p>}
          <div className="space-y-3">{column.map(ticket => <article key={ticket.id} className="rounded-xl bg-[#443a35] p-3">
            <a href={trackingPath(ticket.order_code)} className="inline-flex min-h-11 items-center font-extrabold text-[#e0efd5] underline underline-offset-4">{ticket.order_code}</a>
            <p className="text-sm text-[#f3e6dc]">{orderDestination(ticket)} · {rupees(ticket.total_amount)}</p>
            <div className="mt-3 flex flex-wrap justify-between gap-x-3 gap-y-1 rounded-lg bg-noir p-2 text-sm text-[#f3e6dc]"><span><strong className="tabular-nums">{ticket.prep_finished_at || index < 3 ? clockText(elapsed(ticket, now)) : '—'}</strong> elapsed</span><span><strong>{estimate(ticket)} min</strong> estimate</span><span className="w-full font-bold text-[#d3dfca]">{index >= 3 ? 'Prep finished' : remainingSeconds(ticket, now) ? `${clockText(remainingSeconds(ticket, now))} remaining` : 'Past estimated prep time'}</span></div>
            <ul className="my-3 space-y-2 border-t border-[#86776e] pt-3 text-sm">{ticket.items.map((item, i) => <li key={i}><strong>{item.quantity} × {item.name}</strong>{item.options && <p className="text-[#e3d7cf]">{item.options}</p>}</li>)}</ul>
            <p className="mb-2 text-sm text-[#e3d7cf]">{ticket.payment_status === 'simulated' ? 'Simulated payment' : 'Pay at counter'}</p>
            {index < statuses.length - 1 && <button className={button + ' w-full'} aria-label={`${stageActions[index]}: ${ticket.order_code}`} onClick={() => advance(ticket)}>{stageActions[index]}</button>}
          </article>)}</div>
        </section>
      })}</div>
    </div>
  </main>
}
