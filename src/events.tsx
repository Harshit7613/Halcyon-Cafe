import { useEffect, useState, type FormEvent } from 'react'

export const nyeStart = Date.parse('2026-12-31T20:00:00+05:30')
export const campaignEnd = Date.parse('2027-01-02T00:00:00+05:30')
const nyeEnd = Date.parse('2027-01-01T01:00:00+05:30')
const input = 'min-h-11 w-full rounded-xl border border-line bg-white px-3 text-sm text-ink placeholder:text-muted'
const primary = 'inline-flex min-h-11 items-center justify-center rounded-xl bg-brand px-4 text-sm font-extrabold text-white hover:bg-[#3d5940]'

export const cafeEvents = [
  { id: 'acoustic-nights', label: '01 / UNPLUGGED', title: 'Live Acoustic & Singing Night', date: 'Dec 29 & 30 | 7:00 PM onwards', description: 'Fairy lights, unplugged indie and Bollywood sets, hot chocolate and winter combos.', end: '2026-12-31T00:00:00+05:30' },
  { id: 'nye-dj-night', label: '02 / THE MAIN EVENT', title: 'Halcyon NYE 2027 DJ Night & Countdown', date: 'Dec 31 | 8:00 PM – 1:00 AM', description: 'A live DJ, rooftop winter vibes, a midnight countdown, and mocktail and platter specials.', end: '2027-01-01T01:00:00+05:30' },
  { id: 'new-year-brunch', label: '03 / SLOW MORNINGS', title: 'New Year’s Day Brunch & Coffee Jam', date: 'Jan 1, 2027 | 11:00 AM – 4:00 PM', description: 'A relaxed afternoon acoustic set and 15% off all combos with NEWYEAR15.', end: '2027-01-01T16:00:00+05:30' },
] as const
export type CafeEvent = typeof cafeEvents[number]

export function useCampaign() {
  const [now, setNow] = useState(Date.now)
  useEffect(() => {
    const refresh = () => setNow(Date.now())
    const timer = window.setInterval(refresh, 1000 * 15)
    window.addEventListener('focus', refresh)
    return () => { window.clearInterval(timer); window.removeEventListener('focus', refresh) }
  }, [])
  return now < campaignEnd
}

function Countdown() {
  const [now, setNow] = useState(Date.now)
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [])
  const seconds = Math.max(0, Math.ceil((nyeStart - now) / 1000))
  const units = [[Math.floor(seconds / 86400), 'Days'], [Math.floor(seconds / 3600) % 24, 'Hours'], [Math.floor(seconds / 60) % 60, 'Min'], [seconds % 60, 'Sec']] as const
  return <div className="w-fit rounded-2xl border border-[#dac7a2] bg-[#fff8e9] p-2.5 text-[#50351f]">
    <p className="mb-1.5 px-1 text-xs font-extrabold tracking-wide uppercase">{seconds ? 'Until DJ night · Dec 31, 8 PM IST' : now < nyeEnd ? 'DJ night is underway' : 'Happy New Year!'}</p>
    {seconds > 0 && <div role="timer" aria-label="Time until DJ night begins" className="flex gap-1.5">{units.map(([number, unit]) => <div key={unit} className="grid min-w-11 place-items-center rounded-lg bg-[#f2e3c9] px-1.5 py-1"><strong className="text-lg leading-tight tabular-nums">{String(number).padStart(2, '0')}</strong><span className="text-xs font-bold">{unit}</span></div>)}</div>}
  </div>
}

function EventPhoto({ index }: { index: number }) {
  const [failed, setFailed] = useState(false)
  return <div className="relative h-40 overflow-hidden bg-[#46362f] sm:h-[172px]">
    {failed ? <span aria-label="Event photo unavailable" role="img" className="absolute inset-0 grid place-items-center text-3xl text-[#f4d098]">✦</span> :
      <img src={`/menu/event-${index}.webp`} className="size-full object-cover transition-transform duration-500 group-hover:scale-105" alt="" loading="lazy" onError={() => setFailed(true)}/>}
    <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-noir/60 to-transparent"/>
  </div>
}

export function Events({ onReserve }: { onReserve: (event: CafeEvent) => void }) {
  const [now, setNow] = useState(Date.now)
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000 * 15)
    return () => window.clearInterval(timer)
  }, [])
  return <section id="events" aria-labelledby="events-title" className="my-5 scroll-mt-24 rounded-[24px] border border-[#e8d8c0] bg-[#f6eee2] px-3 py-4 sm:p-6">
    <div className="mb-4 flex flex-wrap items-end justify-between gap-4">
      <div><p className="text-xs font-extrabold tracking-[.18em] text-[#843d28] uppercase">✦ &nbsp; 29 Dec – 1 Jan · All times IST</p>
        <h2 id="events-title" className="mt-1 font-display text-[29px] leading-tight font-bold tracking-tight sm:text-[37px]">Upcoming at Halcyon — New Year Week</h2>
        <p className="mt-2 text-sm text-muted">Live music, a rooftop countdown, and a slow start to 2027.</p></div>
      <Countdown/>
    </div>
    <div className="grid gap-3 md:grid-cols-3">
      {cafeEvents.map((event, index) => {
        const link = new URL('/', window.location.origin)
        link.hash = event.id
        const invite = `Join me at Halcyon Cafe for ${event.title}! ${event.date} IST. ${link.href}`
        return <article id={event.id} key={event.id} className="group flex min-w-0 scroll-mt-24 flex-col overflow-hidden rounded-[18px] border border-[#523e34] bg-noir text-white target:ring-2 target:ring-cinnamon">
          <div className="relative"><EventPhoto index={index}/><span className="absolute bottom-3 left-3 rounded-full border border-[#c88b70] bg-[#3d2720] px-2.5 py-1 text-xs font-extrabold tracking-wide text-[#ffd2bc]">{event.label}</span></div>
          <div className="flex flex-1 flex-col gap-2 p-4">
            <h3 className="font-display text-xl leading-snug font-bold">{event.title}</h3>
            <p className="text-sm font-extrabold text-[#f4d098]">{event.date}</p>
            <p className="mb-2 text-sm leading-relaxed text-[#e7dad0]">{event.description}</p>
            <div className="mt-auto flex flex-wrap gap-2">
              <button type="button" onClick={() => onReserve(event)} disabled={now >= Date.parse(event.end)} className="inline-flex min-h-11 items-center justify-center rounded-xl bg-[#f0b39a] px-3 text-sm font-extrabold text-noir hover:bg-[#ffd1bb] disabled:opacity-60">{now >= Date.parse(event.end) ? 'RSVP closed' : 'Reserve a Table / RSVP'}</button>
              <a href={`https://wa.me/?text=${encodeURIComponent(invite)}`} target="_blank" rel="noopener noreferrer" aria-label={`Invite friends on WhatsApp to ${event.title}`} className="inline-flex min-h-11 items-center rounded-xl border border-[#8b766a] px-3 text-sm font-bold text-white hover:border-[#ffd2bc]">WhatsApp Invite ↗</a>
            </div>
          </div>
        </article>
      })}
    </div>
  </section>
}

export function RSVPForm({ initialEvent, onClose }: { initialEvent: CafeEvent; onClose: () => void }) {
  const [event, setEvent] = useState<CafeEvent>(initialEvent)
  const [error, setError] = useState('')
  const [confirmation, setConfirmation] = useState<{ id: string; guestCount: number } | null>(null)
  const [saved, setSaved] = useState(false)
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fields = new FormData(e.currentTarget)
    const phone = String(fields.get('phone') ?? '').trim()
    const name = String(fields.get('name') ?? '').trim()
    const guestCount = Number(fields.get('guests'))
    if (Date.now() >= Date.parse(event.end)) { setError('RSVPs for this event are closed. Choose another event.'); return }
    if (!name || !/^\+?[\d\s()-]+$/.test(phone) || !/^\d{10,15}$/.test(phone.replace(/\D/g, ''))) { setError('Enter a name and a valid phone number.'); return }
    if (!Number.isInteger(guestCount) || guestCount < 1 || guestCount > 12) { setError('Choose between 1 and 12 guests.'); return }
    const record = { id: `RSVP-${crypto.randomUUID().slice(0, 8).toUpperCase()}`, event: event.id, guestCount, createdAt: new Date().toISOString() }
    try {
      const existing: unknown = JSON.parse(localStorage.getItem('halcyon-demo-rsvps') || '[]')
      localStorage.setItem('halcyon-demo-rsvps', JSON.stringify([record, ...(Array.isArray(existing) ? existing : [])].slice(0, 50)))
      setSaved(true)
    } catch { setSaved(false) }
    setError('')
    setConfirmation(record)
  }
  if (confirmation) return <div className="space-y-4 p-5 sm:p-6">
    <div role="status" className="rounded-2xl bg-peach p-4"><p className="font-display text-2xl font-bold">{saved ? 'Demo RSVP saved' : 'Demo RSVP preview'}</p><p className="mt-2 text-sm font-semibold">{event.title} · {confirmation.guestCount} {confirmation.guestCount === 1 ? 'guest' : 'guests'}</p><p className="mt-1 text-sm text-muted">{confirmation.id}</p></div>
    <p className="text-sm text-muted">{saved ? 'Saved in this browser only.' : 'Browser storage was unavailable, so this request was not saved.'} The café wasn’t notified and no table was booked.</p>
    <button type="button" className={primary + ' w-full'} onClick={onClose}>Done</button>
  </div>
  return <form className="space-y-4 p-5 sm:p-6" onSubmit={submit}>
    <p className="rounded-xl bg-peach p-3 text-sm text-muted">Demo only. Use sample contact details. Only the event and guest count are saved locally; no table is booked.</p>
    <label className="grid gap-1 text-sm font-bold">Selected event<select className={input} value={event.id} onChange={e => { setEvent(cafeEvents.find(item => item.id === e.target.value) ?? initialEvent); setError('') }}>{cafeEvents.map(item => <option key={item.id} value={item.id} disabled={Date.now() >= Date.parse(item.end)}>{item.title}</option>)}</select></label>
    <p className="text-sm text-muted">{event.date} IST</p>
    <label className="grid gap-1 text-sm font-bold">Name<input name="name" className={input} placeholder="Guest name" required maxLength={80}/></label>
    <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_8rem]">
      <label className="grid gap-1 text-sm font-bold">Phone number<input name="phone" type="tel" className={input} placeholder="+91 98765 43210" required maxLength={24}/></label>
      <label className="grid gap-1 text-sm font-bold">Guest count<input name="guests" type="number" min={1} max={12} step={1} defaultValue={2} className={input} required /></label>
    </div>
    {error && <p role="alert" className="text-sm font-bold text-[#843d28]">{error}</p>}
    <button className={primary + ' w-full'} type="submit">Save demo RSVP</button>
  </form>
}
