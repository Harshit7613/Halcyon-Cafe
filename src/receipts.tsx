import { useState } from 'react'
import type { Ticket } from './orders'

export const receiptButton = 'inline-flex min-h-11 items-center justify-center rounded-xl border border-line bg-white px-3 text-sm font-extrabold text-brand hover:border-brand'
const money = (n: number) => `₹${n.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
export type ReceiptContact = { name?: string; phone?: string; address?: string }
export const trackingPath = (code: string) => `/track/${encodeURIComponent(code)}`
const trackingLink = (code: string) => new URL(trackingPath(code), window.location.origin).href
export const greeting = (name?: string) => `Thank you for ordering at Halcyon Cafe, ${name?.trim() || 'friend'}!`
export const orderDestination = (ticket: Ticket, contact?: ReceiptContact) => ticket.order_mode === 'dine_in' ? `Dine-In · Table ${ticket.table_number}` :
  ticket.fulfilment === 'Delivery' ? `Takeaway · ${contact?.address?.trim() || 'Delivery'}` : 'Takeaway · Pickup'
export const estimate = (ticket: Ticket) => ticket.estimated_prep_minutes ?? ticket.prep_minutes ?? 12
export const estimateLabel = (ticket: Ticket) => `~${Math.max(1, estimate(ticket) - 2)}–${estimate(ticket) + 2} min`
export const clockText = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`
export const elapsed = (ticket: Ticket, now: number) => Math.max(0, Math.floor(((ticket.prep_finished_at ? Date.parse(ticket.prep_finished_at) : now) - Date.parse(ticket.created_at)) / 1000))

export function prepMinutes(items: { category: string; time: number; quantity: number }[]) {
  const longest = Math.max(6, ...items.map(({ category, time }) => {
    const [min, max] = category === 'Combos' || category === 'Minimal Main Course' ? [18, 22] :
      category === 'Coffee & Beverages' || category === 'Sides & Fries' && time <= 10 ? [6, 8] :
      category === 'Pizzas' ? [16, 20] : [12, 16]
    return Math.max(min, Math.min(max, time))
  }))
  return Math.min(45, longest + Math.min(8, Math.max(0, items.reduce((sum, item) => sum + item.quantity, 0) - 2)))
}

const totalLabel = (ticket: Ticket) => ticket.payment_status === 'pay_at_counter' ? 'Due at counter' : 'Total (simulated payment)'
function bill(ticket: Ticket): [string, number][] {
  if (!ticket.receipt) return []
  const { subtotal, comboSavings, discount, gst, tip, promoCode } = ticket.receipt
  return [
    ['Subtotal', subtotal],
    ...(comboSavings ? [['Winter combo savings', -comboSavings] as [string, number]] : []),
    ...(discount ? [[`${promoCode ?? 'WINTER15'} discount`, -discount] as [string, number]] : []),
    ['GST (5%)', gst],
    ...(tip ? [['Tip', tip] as [string, number]] : []),
  ]
}
const amount = (value: number) => value < 0 ? `−${money(-value)}` : money(value)
function receiptText(ticket: Ticket, contact?: ReceiptContact) {
  return [
    'HALCYON CAFE · DIGITAL RECEIPT', '', 'Welcome to Halcyon Cafe! Thank you for your order.',
    greeting(contact?.name), "We're brewing your order with love.", '',
    `${ticket.order_code} · ${orderDestination(ticket, contact)}`, '',
    ...ticket.items.flatMap(item => [
      `${item.quantity} × ${item.name}${item.veg === undefined ? '' : item.veg ? ' [Veg]' : ' [Non-Veg]'} · ${money(item.amount)}`,
      ...(item.options ? [`  ${item.options}`] : []),
    ]), '',
    ...bill(ticket).map(([label, value]) => `${label}: ${amount(value)}`),
    `${totalLabel(ticket)}: ${money(ticket.total_amount)}`,
    `Estimated prep: ${estimateLabel(ticket)}`, '',
    `Track order (same browser in demo mode): ${trackingLink(ticket.order_code)}`,
    'Demo receipt · No online payment collected',
  ].join('\n')
}
function internationalPhone(value: string) {
  const raw = value.trim()
  if (!/^\+?[\d\s()-]+$/.test(raw)) return ''
  const digits = raw.replace(/\D/g, '')
  if (raw.startsWith('+')) return /^[1-9]\d{9,14}$/.test(digits) ? digits : ''
  if (digits.length === 10) return `91${digits}`
  return /^91\d{10}$/.test(digits) ? digits : ''
}

export function ReceiptCard({ ticket, contact }: { ticket: Ticket; contact?: ReceiptContact }) {
  return <div className="rounded-2xl border border-line bg-white px-4 py-5 font-mono text-sm leading-relaxed text-noir">
    <div className="text-center">
      <p className="font-display text-2xl font-bold">Halcyon Cafe</p>
      <p className="text-xs font-bold tracking-wider text-muted uppercase">Digital receipt</p>
      <p className="mt-2 font-bold">{ticket.order_code}</p>
      <p className="break-words text-muted">{orderDestination(ticket, contact)}</p>
    </div>
    <ul className="my-3 space-y-2 border-y border-dashed border-[#b3a79c] py-3">{ticket.items.map((item, index) => <li key={index}>
      <div className="flex items-baseline justify-between gap-2"><strong>{item.quantity} × {item.name}</strong><span className="shrink-0">{money(item.amount)}</span></div>
      <p className="text-muted">{[item.veg === undefined ? '' : item.veg ? 'Veg' : 'Non-Veg', item.options].filter(Boolean).join(' · ')}</p>
    </li>)}</ul>
    <dl className="space-y-1">
      {bill(ticket).map(([label, value]) => <div className="flex justify-between gap-2" key={label}><dt>{label}</dt><dd>{amount(value)}</dd></div>)}
      <div className="flex justify-between gap-2 border-t border-dashed border-[#b3a79c] pt-2 font-bold"><dt>{totalLabel(ticket)}</dt><dd>{money(ticket.total_amount)}</dd></div>
    </dl>
    <p className="mt-3 text-center text-muted">Estimated prep {estimateLabel(ticket)}</p>
    <p className="text-center text-muted">Demo receipt · No online payment collected</p>
  </div>
}

export function ReceiptActions({ ticket, contact }: { ticket: Ticket; contact?: ReceiptContact }) {
  const [phoneInput, setPhoneInput] = useState(contact?.phone ?? '')
  const [printError, setPrintError] = useState(false)
  const phone = internationalPhone(phoneInput)
  const message = receiptText(ticket, contact)
  const encoded = encodeURIComponent(message)
  const apple = /iPad|iPhone|iPod/.test(navigator.userAgent) || navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1
  function download() {
    const url = URL.createObjectURL(new Blob([message], { type: 'text/plain;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = url
    link.download = `Halcyon-${ticket.order_code}.txt`
    link.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
  function print() {
    setPrintError(false)
    const page = window.open('', '_blank')
    if (!page) { setPrintError(true); return }
    page.opener = null
    const doc = page.document
    doc.title = `Halcyon Cafe · ${ticket.order_code}`
    const style = doc.createElement('style')
    style.textContent = 'body{font:14px/1.55 monospace;color:#231f1d;padding:20px} main{max-width:40ch;margin:auto} pre{white-space:pre-wrap;overflow-wrap:anywhere;font:inherit} button{font:inherit;padding:12px} @media print{button{display:none}body{padding:0}}'
    doc.head.append(style)
    const wrap = doc.createElement('main')
    const contents = doc.createElement('pre')
    contents.textContent = message
    const action = doc.createElement('button')
    action.textContent = 'Print / Save PDF'
    action.onclick = () => page.print()
    wrap.append(contents, action)
    doc.body.append(wrap)
    page.focus()
  }
  return <div className="space-y-3">
    <label className="grid gap-1 text-sm font-bold">Receipt phone number
      <input type="tel" autoComplete="tel" value={phoneInput} onChange={event => setPhoneInput(event.target.value)} placeholder="+91 98765 43210" className="min-h-11 w-full rounded-xl border border-line bg-white px-3 text-sm font-medium placeholder:text-muted" />
    </label>
    <p className="text-sm text-muted">{phoneInput && !phone ? 'Enter a 10-digit Indian number or a number starting with its + country code.' : 'The buttons open a prefilled draft. Review it and tap Send in your messaging app. This number is not saved.'}</p>
    <div className="flex flex-wrap gap-2">
      {phone ? <>
        <a className="inline-flex min-h-11 items-center justify-center rounded-xl bg-brand px-3 text-sm font-extrabold text-white hover:bg-[#3d5940]" href={`https://wa.me/${phone}?text=${encoded}`} target="_blank" rel="noopener noreferrer">Send Receipt on WhatsApp</a>
        <a className={receiptButton} href={`sms:+${phone}${apple ? '&' : '?'}body=${encoded}`}>Send via SMS</a>
      </> : <>
        <button type="button" className={receiptButton + ' disabled:opacity-60'} disabled>Send Receipt on WhatsApp</button>
        <button type="button" className={receiptButton + ' disabled:opacity-60'} disabled>Send via SMS</button>
      </>}
      <button type="button" className={receiptButton} onClick={download}>Download receipt</button>
      <button type="button" className={receiptButton} onClick={print}>Print / Save PDF</button>
    </div>
    {printError && <p role="alert" className="text-sm text-muted">Allow pop-ups to print, or download the receipt instead.</p>}
  </div>
}

export function CopyTrackingLink({ code }: { code: string }) {
  const [status, setStatus] = useState<'idle' | 'copied' | 'manual'>('idle')
  const link = trackingLink(code)
  async function copy() {
    try { await navigator.clipboard.writeText(link); setStatus('copied') }
    catch { setStatus('manual') }
  }
  return <div className="space-y-2">
    <button type="button" className={receiptButton} onClick={copy}>Copy Tracking Link</button>
    {status === 'copied' && <p role="status" className="text-sm text-muted">Link copied. It works in this browser in demo mode.</p>}
    {status === 'manual' && <label className="grid gap-1 text-sm">Copy this link manually<input aria-label="Tracking URL" autoFocus readOnly value={link} onFocus={event => event.currentTarget.select()} className="min-h-11 w-full rounded-xl border border-line px-3"/></label>}
  </div>
}
