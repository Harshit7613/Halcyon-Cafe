import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { Kitchen, PrepCountdown, saveTicket, Tracker as LocalTracker, useTickets, type Ticket } from './orders'
import { CopyTrackingLink, greeting, orderDestination, prepMinutes, ReceiptActions, ReceiptCard, trackingPath, type ReceiptContact } from './receipts'
import { cafeEvents, campaignEnd, Events, RSVPForm, useCampaign, type CafeEvent } from './events'

const paths: Record<string, ReactNode> = {
  coffee: <><path d="M3 9h15v4a6 6 0 0 1-6 6H9a6 6 0 0 1-6-6zM18 9h2a2 2 0 0 1 0 4h-2M2 22h18M8 2v3m5-3v3"/></>,
  bag: <><path d="M4 7h16l1 14H3L4 7zM9 9V5a3 3 0 0 1 6 0v4"/></>,
  star: <path d="m12 2 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z" fill="currentColor" />,
  shield: <path d="M12 22s7-3 7-10V5l-7-3-7 3v7c0 7 7 10 7 10zM9 12l2 2 4-4"/>,
  spark: <path d="M12 2c0 6 4 10 10 10-6 0-10 4-10 10 0-6-4-10-10-10 6 0 10-4 10-10z"/>,
  dine: <path d="M3 2v6a3 3 0 0 0 6 0V2M6 2v20M20 2c-4 2-5 6-5 11h5m0-11v20"/>,
  pin: <><path d="M20 10c0 5-8 11-8 11s-8-6-8-11a8 8 0 1 1 16 0z"/><circle cx="12" cy="10" r="2.5"/></>,
  search: <><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></>,
  grid: <path d="M3 3h7v7H3zm11 0h7v7h-7zM3 14h7v7H3zm11 0h7v7h-7z"/>,
  burger: <path d="M3 10a9 7 0 0 1 18 0H3zm0 4h18M3 17h18v1a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3zM9 6h.01M15 6h.01"/>,
  pizza: <><path d="M12 22 2 5a20 20 0 0 1 20 0L12 22zM4 8a16 16 0 0 1 16 0"/><path d="M10 11h.01m5 1h.01m-3 4h.01"/></>,
  sandwich: <path d="M3 14 12 4l9 10v5H3zM3 14h18m-15 3h12"/>,
  fries: <path d="m4 10 2 11h12l2-11-5 3H9l-5-3zm3 1V5h3v6m0 0V2h4v9m0 0V4h4v7"/>,
  dessert: <path d="M4 12h16v9H4zm0 4c2 2 3 2 5 0 2 2 4 2 6 0 2 2 3 2 5 0M12 12V8m0-2c-3-2 0-4 0-4s3 2 0 4z"/>,
  clock: <><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>,
  down: <path d="m6 9 6 6 6-6"/>,
  arrow: <path d="M3 12h17m-6-6 6 6-6 6"/>,
  next: <path d="m9 5 7 7-7 7"/>,
  previous: <path d="m15 5-7 7 7 7"/>,
  close: <path d="m6 6 12 12M18 6 6 18"/>,
  plus: <path d="M12 5v14M5 12h14"/>,
  minus: <path d="M5 12h14"/>,
  check: <path d="m5 12 4 4L19 6"/>,
  flame: <path d="M12 22a7 7 0 0 0 7-7c0-4-2-5-2-5 0 3-2 3-2 3 1-6-3-10-3-10 0 6-7 7-7 12a7 7 0 0 0 7 7z"/>,
  tag: <path d="M3 4h8l10 10-7 7L3 10zm4 4h.01"/>,
}
function Icon({ name, size = 18 }: { name: string; size?: number }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" className="shrink-0">{paths[name]}</svg>
}

const categories = [['All','grid'], ['Combos','tag'], ['Winter Specials','spark'], ['Burgers','burger'], ['Pasta','dine'], ['Hakka Noodles','dine'], ['Minimal Main Course','dine'], ['Pizzas','pizza'], ['Sides & Fries','fries'], ['Coffee & Beverages','coffee']]
type Item = { id: number; name: string; category: string; price: number; veg: boolean; time: number; rating: string; description: string; tags: string[] }
const winter: Item[] = [
  { id: 12, name: 'Creamy Alfredo White Sauce Pasta', category: 'Pasta', price: 269, veg: true, time: 15, rating: '4.9', description: 'Silky parmesan cream, cracked pepper and fresh parsley.', tags: ['Winter favorite'] },
  { id: 13, name: 'Pink Sauce Penne Pasta', category: 'Pasta', price: 279, veg: true, time: 16, rating: '4.8', description: 'Penne in a blush tomato cream sauce with fragrant basil.', tags: [] },
  { id: 14, name: 'Arrabbiata Spicy Garlic Chicken Pasta', category: 'Pasta', price: 319, veg: false, time: 18, rating: '4.8', description: 'Garlicky tomato sauce, roasted chicken and a hit of red chilli.', tags: ['Spicy'] },
  { id: 15, name: 'Classic Veg Hakka Noodles', category: 'Hakka Noodles', price: 219, veg: true, time: 13, rating: '4.8', description: 'Wok-tossed noodles with crisp vegetables and toasted sesame.', tags: ['Winter favorite'] },
  { id: 16, name: 'Chilli Garlic Paneer Noodles', category: 'Hakka Noodles', price: 249, veg: true, time: 15, rating: '4.7', description: 'Seared paneer tossed in a fiery chilli garlic glaze.', tags: ['Spicy'] },
  { id: 17, name: 'Smoky Chicken Hakka Noodles', category: 'Hakka Noodles', price: 269, veg: false, time: 16, rating: '4.8', description: 'Charred chicken and crunchy vegetables with a smoky wok finish.', tags: [] },
  { id: 18, name: 'Herb-Crusted Paneer Rice Bowl', category: 'Minimal Main Course', price: 289, veg: true, time: 17, rating: '4.8', description: 'Golden herb-crusted paneer with fragrant rice and bright greens.', tags: [] },
  { id: 19, name: 'Thai Green Curry with Jasmine Rice', category: 'Minimal Main Course', price: 319, veg: true, time: 18, rating: '4.8', description: 'A fragrant coconut and Thai basil curry with steamed jasmine rice.', tags: [] },
  { id: 20, name: 'Grilled Chicken & Mushroom Herb Rice Bowl', category: 'Minimal Main Course', price: 339, veg: false, time: 19, rating: '4.9', description: 'Grilled chicken, earthy mushrooms and herbed rice.', tags: [] },
  { id: 21, name: 'Creamy Pepper Chicken with Garlic Mash', category: 'Minimal Main Course', price: 359, veg: false, time: 20, rating: '4.9', description: 'Peppercorn cream over juicy chicken, with roasted garlic mash.', tags: [] },
  { id: 22, name: 'Signature Belgian Hot Chocolate', category: 'Coffee & Beverages', price: 189, veg: true, time: 7, rating: '4.9', description: 'Belgian dark chocolate melted into steamed milk.', tags: ['Winter favorite'] },
  { id: 23, name: 'Cinnamon Spiced Oat Latte', category: 'Coffee & Beverages', price: 179, veg: true, time: 6, rating: '4.8', description: 'A cozy espresso with oat milk and a dusting of cinnamon.', tags: ['Winter favorite'] },
  { id: 24, name: 'Hot Hazelnut Latte', category: 'Coffee & Beverages', price: 189, veg: true, time: 6, rating: '4.8', description: 'Toasted hazelnut, steamed milk and our signature espresso.', tags: ['Winter favorite'] },
]
const menu: Item[] = [winter[0], winter[10], winter[3], ...winter.filter((_, index) => ![0, 10, 3].includes(index)),
  { id: 0, name: 'Truffle Mushroom Smash Burger', category: 'Burgers', price: 249, veg: true, time: 14, rating: '4.9', description: 'Smashed mushroom patty, truffle aioli and melted cheddar on toasted brioche.', tags: ['Bestseller', "Chef's Special"] },
  { id: 1, name: 'Double Chicken Crunch Burger', category: 'Burgers', price: 279, veg: false, time: 16, rating: '4.8', description: 'Two buttermilk-fried chicken fillets, crunchy slaw and our house comeback sauce.', tags: ['Bestseller'] },
  { id: 2, name: 'Loaded Cheese & Jalapeño Fries', category: 'Sides & Fries', price: 179, veg: true, time: 9, rating: '4.7', description: 'Golden fries piled with velvety cheese sauce, pickled jalapeños and scallions.', tags: ["Chef's Special", 'Spicy'] },
  { id: 3, name: 'Crispy Paneer Peri-Peri Burger', category: 'Burgers', price: 219, veg: true, time: 13, rating: '4.8', description: 'A crisp paneer slab, garden lettuce and punchy peri-peri mayo on brioche.', tags: ['Spicy'] },
  { id: 4, name: 'Classic Margherita Wood-Fired Pizza', category: 'Pizzas', price: 299, veg: true, time: 18, rating: '4.8', description: 'Blistered crust, crushed tomato, fresh mozzarella and fragrant basil.', tags: ["Chef's Special"] },
  { id: 5, name: 'Classic Hazelnut Cold Coffee', category: 'Coffee & Beverages', price: 189, veg: true, time: 6, rating: '4.7', description: 'House espresso and toasted hazelnut blended with chilled milk.', tags: ['Bestseller'] },
  { id: 7, name: 'Smoky BBQ Chicken Wings', category: 'Sides & Fries', price: 259, veg: false, time: 15, rating: '4.8', description: 'Juicy roasted wings tossed in a sticky, smoky barbecue glaze.', tags: ['Spicy'] },
  { id: 30, name: 'Rooftop BBQ Party Platter', category: 'Sides & Fries', price: 549, veg: false, time: 18, rating: '4.8', description: 'Smoky BBQ wings, loaded jalapeño fries and two house dips to share.', tags: ['Party platter', 'Winter favorite'] },
  { id: 8, name: 'Pepperoni & Chicken Loaded Pizza', category: 'Pizzas', price: 349, veg: false, time: 20, rating: '4.9', description: 'Wood-fired dough with pepperoni, roasted chicken and bubbling mozzarella.', tags: ['Bestseller'] },
]
type Combo = Item & { savings: number; photo: string; choices?: string[] }
const combos: Combo[] = ([
  { name: 'Cozy Winter Pasta Combo', price: 399, savings: 114, veg: true, time: 16, description: 'Creamy Alfredo or Pink Sauce Pasta + Signature Belgian Hot Chocolate + Garlic Bread', choices: ['Creamy Alfredo', 'Pink Sauce Pasta'] },
  { name: 'Hakka Spice Duo Combo', price: 379, savings: 95, veg: true, time: 15, description: 'Classic Veg Hakka Noodles + Crispy Chilli Paneer Starter + Classic Cold Coffee' },
  { name: 'Burger & Brew Solo Combo', price: 399, savings: 128, veg: true, time: 14, description: 'Truffle Mushroom Smash Burger + Loaded Cheese Fries + Hazelnut Iced Latte' },
  { name: 'Ultimate Chicken Feast Combo', price: 449, savings: 138, veg: false, time: 17, description: 'Double Chicken Crunch Burger + Smoky BBQ Chicken Wings (4 pcs) + Cold Coffee' },
  { name: 'Smoky Noodle & Wing Combo', price: 459, savings: 148, veg: false, time: 17, description: 'Smoky Chicken Hakka Noodles + BBQ Chicken Wings + Cinnamon Spiced Latte' },
  { name: 'Minimal Dinner Bowl Combo', price: 429, savings: 99, veg: false, time: 19, description: 'Grilled Chicken & Mushroom Herb Rice Bowl + Hot Chocolate' },
] satisfies Omit<Combo, 'id' | 'category' | 'rating' | 'tags' | 'photo'>[]).map((combo, index) => ({
  ...combo, id: 100 + index, category: 'Combos', rating: '', tags: [], photo: `combo-${index}`,
}))
const addons = [{ name: 'Extra Cheese', price: 35 }, { name: 'Garlic Bread', price: 55 }, { name: 'Extra Sauce', price: 25 }]
const money = (n: number) => `₹${n.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`
const round = (n: number) => Math.round(n * 100) / 100
const field = 'min-h-11 w-full rounded-xl border border-line bg-white px-3 text-sm text-ink placeholder:text-muted'
const primary = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-brand px-4 text-sm font-bold text-white transition-colors hover:bg-[#3d5940] disabled:opacity-60'
const outline = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-line bg-white px-3 text-sm font-semibold hover:border-brand'

function Diet({ veg }: { veg: boolean }) {
  return <span role="img" aria-label={veg ? 'Vegetarian' : 'Non-vegetarian'} className={`inline-grid size-4 shrink-0 place-items-center rounded-[3px] border ${veg ? 'text-[#2e7d32]' : 'text-[#ac3b32]'}`}><span className={veg ? 'size-[7px] rounded-full bg-current' : 'size-0 border-x-[4px] border-b-[7px] border-x-transparent border-b-current'} /></span>
}

function FoodPhoto({ id, className = '', eager = false, alt = '' }: { id: number | string; className?: string; eager?: boolean; alt?: string }) {
  const [failed, setFailed] = useState(false)
  return <div className={`relative overflow-hidden bg-[#36241b] ${className}`}>
    {failed ? <div className="absolute inset-0 grid place-items-center text-white/80" aria-label="Food photo unavailable"><Icon name={id === 'hero' ? 'coffee' : 'dine'} size={34}/></div> :
      <img src={`/menu/${id === 24 ? 23 : id === 30 ? 7 : id}.webp`} alt={alt} loading={eager ? 'eager' : 'lazy'} onError={() => setFailed(true)} className="size-full object-cover object-center" />}
  </div>
}

function Sheet({ title, onClose, children, full = false }: { title: string; onClose: () => void; children: ReactNode; full?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current
    const previousFocus = document.activeElement as HTMLElement | null
    dialog?.showModal()
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      dialog?.close()
      document.body.style.overflow = overflow
      previousFocus?.focus()
    }
  }, [])
  return <dialog ref={ref} aria-labelledby="sheet-title" onCancel={event => { event.preventDefault(); onClose() }} onClick={event => { if (event.target === event.currentTarget) onClose() }} className={`fixed z-50 overflow-y-auto bg-canvas p-0 text-ink shadow-2xl backdrop:bg-[#211711]/55 ${full ? 'inset-0 h-dvh max-h-none w-full max-w-none' : 'inset-x-0 top-auto bottom-0 mx-auto max-h-[92dvh] w-full max-w-[520px] rounded-t-3xl sm:inset-y-0 sm:my-auto sm:w-[calc(100%-2rem)] sm:rounded-3xl'}`}>
    <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-line bg-canvas px-5 py-3 sm:px-6">
      <h2 id="sheet-title" className="font-display text-2xl font-semibold">{title}</h2>
      <button type="button" autoFocus aria-label="Close dialog" onClick={onClose} className="grid size-11 shrink-0 place-items-center rounded-full border border-line bg-white hover:text-brand"><Icon name="close"/></button>
    </div>
    {children}
  </dialog>
}

type Options = { size: string; spice: string; extras: string[]; choice?: string }
type Line = Options & { key: string; item: Item; quantity: number; unit: number }
const unitPrice = (item: Item, options: Options) => item.price + (options.size === 'Large' ? 60 : 0) + addons.reduce((sum, extra) => sum + (options.extras.includes(extra.name) ? extra.price : 0), 0)
const comboOptions = (choice?: string): Options => ({ size: 'Combo', spice: 'Not applicable', extras: [], choice })
function lineDetails(line: Line) {
  if (line.item.category === 'Combos') return line.choice ? line.item.description.replace('Creamy Alfredo or Pink Sauce Pasta', line.choice) : line.item.description
  return [line.size, line.spice === 'Not applicable' ? '' : line.spice, ...line.extras].filter(Boolean).join(' · ')
}

function Customize({ item, onAdd }: { item: Item; onAdd: (item: Item, options: Options) => void }) {
  const beverageOrDessert = item.category === 'Coffee & Beverages'
  const [options, setOptions] = useState<Options>({ size: 'Regular', spice: beverageOrDessert ? 'Not applicable' : 'Medium', extras: [] })
  return <div className="space-y-5 p-5 sm:p-6">
    <FoodPhoto key={item.id} id={item.id} className="h-44 rounded-2xl" eager />
    <div><div className="flex items-start gap-2"><span className="mt-1"><Diet veg={item.veg}/></span><h3 className="text-lg font-extrabold">{item.name}</h3></div><p className="mt-1 text-sm text-muted">{item.description}</p></div>
    <fieldset><legend className="mb-2 font-bold">Size</legend><div className="grid grid-cols-2 gap-2">{['Regular','Large'].map(size => <label key={size} className={outline + ' cursor-pointer'}><input type="radio" name="size" className="accent-brand" checked={options.size === size} onChange={() => setOptions({ ...options, size })}/>{size}{size === 'Large' ? ' +₹60' : ''}</label>)}</div></fieldset>
    {!beverageOrDessert && <>
      <fieldset><legend className="mb-2 font-bold">Spice level</legend><div className="grid grid-cols-3 gap-2">{['Mild','Medium','Hot'].map(spice => <label key={spice} className={outline + ' cursor-pointer px-2'}><input type="radio" name="spice" className="accent-brand" checked={options.spice === spice} onChange={() => setOptions({ ...options, spice })}/>{spice}</label>)}</div></fieldset>
      <fieldset><legend className="mb-2 font-bold">Add-ons <span className="text-sm font-normal text-muted">· Optional</span></legend>{addons.map(extra => <label key={extra.name} className="flex min-h-11 cursor-pointer items-center gap-3 border-b border-line text-sm"><input type="checkbox" className="accent-brand" checked={options.extras.includes(extra.name)} onChange={() => setOptions({ ...options, extras: options.extras.includes(extra.name) ? options.extras.filter(name => name !== extra.name) : [...options.extras, extra.name] })}/>{extra.name}<span className="ml-auto font-semibold">+{money(extra.price)}</span></label>)}</fieldset>
    </>}
    <button className={primary + ' w-full'} onClick={() => onAdd(item, options)}>Add to order · {money(unitPrice(item, options))}<Icon name="arrow" size={17}/></button>
  </div>
}

function Stepper({ quantity, name, onMinus, onPlus }: { quantity: number; name: string; onMinus: () => void; onPlus: () => void }) {
  return <div className="inline-flex shrink-0 items-center overflow-hidden rounded-xl border border-[#c7d4c4] bg-peach text-brand">
    <button type="button" className="grid h-11 w-11 place-items-center hover:bg-[#d6e2d2]" aria-label={`Remove one ${name}`} onClick={onMinus}><Icon name="minus" size={15}/></button>
    <span aria-live="polite" className="min-w-4 text-center text-sm font-extrabold tabular-nums">{quantity}</span>
    <button type="button" className="grid h-11 w-11 place-items-center hover:bg-[#d6e2d2]" aria-label={`Add one ${name}`} onClick={onPlus}><Icon name="plus" size={15}/></button>
  </div>
}

function ComboStrip({ items, cart, onAdd, onChange, onClear, allDeals }: { items: Combo[]; cart: Line[]; onAdd: (item: Combo) => void; onChange: (key: string, delta: number) => void; onClear: () => void; allDeals: boolean }) {
  const rail = useRef<HTMLDivElement>(null)
  const [edges, setEdges] = useState({ start: true, end: false })
  useEffect(() => {
    const node = rail.current
    if (!node) return
    const update = () => setEdges({ start: node.scrollLeft < 2, end: node.scrollLeft + node.clientWidth >= node.scrollWidth - 2 })
    const resize = new ResizeObserver(update)
    resize.observe(node)
    update()
    node.addEventListener('scroll', update, { passive: true })
    return () => { resize.disconnect(); node.removeEventListener('scroll', update) }
  }, [items.length])
  function move(direction: number) {
    const node = rail.current
    if (!node) return
    const width = node.querySelector('article')?.getBoundingClientRect().width ?? node.clientWidth
    node.scrollBy({ left: direction * (width + 16), behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  }
  return <section aria-labelledby="combo-title" className="my-5 min-w-0 rounded-[24px] border border-[#dfe5d9] bg-[#edf1e8] px-3 py-4 sm:p-5 lg:p-6">
    <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
      <div>
        <p className="flex items-center gap-2 text-xs font-extrabold tracking-[.16em] text-brand uppercase"><Icon name="spark" size={15}/> Better together</p>
        <h3 id="combo-title" className="mt-1 font-display text-[29px] leading-tight font-bold tracking-tight sm:text-[37px]">Combos &amp; Winter Deals</h3>
        <p className="mt-2 text-sm text-muted">Cafe favorites bundled with a little extra on the side.</p>
      </div>
      {items.length > 1 && <div className="flex items-center gap-2">
        <button type="button" className={outline + ' w-11 px-0 disabled:opacity-50'} disabled={edges.start} aria-label="Previous combo" onClick={() => move(-1)}><Icon name="previous" size={17}/></button>
        <button type="button" className={outline + ' w-11 px-0 disabled:opacity-50'} disabled={edges.end} aria-label="Next combo" onClick={() => move(1)}><Icon name="next" size={17}/></button>
      </div>}
    </div>
    {items.length ? <div ref={rail} tabIndex={0} role="region" aria-label="Scrollable combo deals" className="flex snap-x gap-4 overflow-x-auto px-0.5 py-1 [scrollbar-width:thin]">
      {items.map(combo => {
        const lines = cart.filter(line => line.item.id === combo.id)
        const last = lines[lines.length - 1]
        const quantity = lines.reduce((sum, line) => sum + line.quantity, 0)
        return <article key={combo.id} className="flex w-[min(100%,290px)] shrink-0 snap-start flex-col overflow-hidden rounded-[18px] border border-line bg-white sm:w-[calc((100%_-_1rem)/2)] lg:w-[calc((100%_-_2rem)/3)]">
          <div className="relative">
            <FoodPhoto id={combo.photo} className="h-36 sm:h-40 lg:h-[178px]" eager={combo.id < 103}/>
            <span className="absolute top-3 right-3 rounded-full bg-[#fff1e5] px-2.5 py-1.5 text-xs font-extrabold text-[#813d28]">Save {money(combo.savings)}</span>
          </div>
          <div className="flex flex-1 flex-col p-3 sm:p-4">
            <span className="mb-2 inline-flex w-fit items-center gap-1.5 rounded-md bg-canvas px-2 py-1 text-xs font-bold text-ink"><Diet veg={combo.veg}/> {combo.veg ? 'Veg' : 'Non-Veg'}</span>
            <h4 className="font-extrabold leading-snug">{combo.name}</h4>
            <p className="mt-1 mb-3 text-sm leading-relaxed text-muted">{combo.description}</p>
            <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3">
              <div className="inline-flex flex-wrap items-baseline gap-2"><strong className="text-lg">{money(combo.price)}</strong><del className="text-sm text-muted">{money(combo.price + combo.savings)}</del></div>
              {quantity && last ? <Stepper quantity={quantity} name={combo.name} onMinus={() => onChange(last.key, -1)} onPlus={() => onChange(last.key, 1)}/> : <button type="button" className={primary + ' px-3'} aria-label={`Add combo: ${combo.name}`} onClick={() => onAdd(combo)}><Icon name="plus" size={15}/> ADD COMBO</button>}
            </div>
            {quantity > 0 && combo.choices && <button type="button" className="mt-1 inline-flex min-h-11 items-center self-end text-sm font-bold text-brand underline underline-offset-4" onClick={() => onAdd(combo)}>Choose another pasta</button>}
          </div>
        </article>
      })}
    </div> : allDeals && <div className="rounded-xl border border-line bg-white p-4 text-sm text-muted"><p>No combos match your filters.</p><button type="button" className={outline + ' mt-3'} onClick={onClear}>Clear filters</button></div>}
  </section>
}

function ComboChoice({ combo, onAdd, onClose }: { combo: Combo; onAdd: (choice: string) => void; onClose: () => void }) {
  const [choice, setChoice] = useState(combo.choices?.[0] ?? '')
  return <Sheet title="Choose your pasta" onClose={onClose}>
    <div className="space-y-4 p-5 sm:p-6">
      <FoodPhoto id={combo.photo} className="h-40 rounded-2xl" eager/>
      <p className="text-sm text-muted">Both options include Signature Belgian Hot Chocolate and Garlic Bread.</p>
      <fieldset className="grid gap-2"><legend className="mb-2 font-extrabold">Pasta</legend>{combo.choices?.map(name => <label key={name} className={outline + ' justify-start'}><input type="radio" name="combo-pasta" checked={choice === name} onChange={() => setChoice(name)} className="accent-brand"/>{name}</label>)}</fieldset>
      <button type="button" className={primary + ' w-full'} onClick={() => onAdd(choice)}><Icon name="plus" size={16}/> Add combo · {money(combo.price)}</button>
    </div>
  </Sheet>
}

function MenuCard({ item, quantity, onOpen, onMinus, onPlus }: { item: Item; quantity: number; onOpen: () => void; onMinus: () => void; onPlus: () => void }) {
  return <article className="group flex min-w-0 flex-col overflow-hidden rounded-[19px] border border-line bg-white shadow-[0_3px_10px_#34201507]">
    <button onClick={onOpen} aria-label={`Customize ${item.name}`} className="relative block w-full text-left focus-visible:-outline-offset-4">
      <FoodPhoto id={item.id} className="h-44 transition-transform duration-300 group-hover:scale-[1.025] sm:h-[172px]" eager={[12, 22, 15].includes(item.id)}/>
      {item.tags[0] && <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-md bg-[#fff2df] px-2.5 py-1.5 text-xs font-extrabold text-[#813d20]"><Icon name={item.tags[0] === 'Bestseller' ? 'flame' : item.tags[0] === 'Spicy' ? 'flame' : 'spark'} size={13}/>{item.tags[0]}</span>}
      <span className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-lg bg-white px-2.5 py-1.5 text-xs font-extrabold"><span className="text-[#a25a13]"><Icon name="star" size={12}/></span>{item.rating}</span>
    </button>
    <div className="flex flex-1 flex-col px-4 pt-2.5 pb-4">
      <button className="flex min-h-11 items-center gap-2 text-left font-extrabold leading-snug hover:text-brand" onClick={onOpen}><Diet veg={item.veg}/><span>{item.name}</span></button>
      <p className="mb-3 text-sm leading-relaxed text-muted">{item.description}</p>
      <div className="mt-auto flex items-center justify-between gap-2 border-t border-line pt-3">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1"><strong className="text-[19px]">{money(item.price)}</strong><span className="inline-flex items-center gap-1 text-sm text-muted"><Icon name="clock" size={14}/>{item.time} min</span></div>
        {quantity ? <Stepper quantity={quantity} name={item.name} onMinus={onMinus} onPlus={onPlus}/> : <button className="inline-flex min-h-11 shrink-0 items-center gap-1 rounded-xl border border-[#c7d4c4] bg-peach px-3 text-sm font-extrabold text-brand hover:bg-[#d6e2d2]" onClick={onOpen} aria-label={`Add ${item.name}`}><Icon name="plus" size={15}/> ADD</button>}
      </div>
    </div>
  </article>
}

const cafePhotos = ['The coffee bar', 'Matcha mornings', 'The sunlit corner', 'Winter comfort food']
const offers = [
  { icon: 'coffee', title: 'Cozy Winter Combo', text: 'Any pasta + hot chocolate or hot hazelnut latte for ₹299. Save at least ₹110.', action: 'Find the combo' },
  { icon: 'tag', title: '15% off over ₹499', text: 'Use WINTER15 at checkout for 15% off your qualifying food and drinks subtotal.', action: 'Use WINTER15' },
  { icon: 'spark', title: 'A little extra warmth', text: 'Free gingerbread cookie with every Classic Veg Hakka Noodles + hot coffee pairing.', action: 'Find the pairing' },
]

function CafeGallery({ onClose }: { onClose: () => void }) {
  return <Sheet full title="The Halcyon gallery" onClose={onClose}>
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      <p className="text-sm font-extrabold tracking-widest text-brand uppercase">A moment at Halcyon</p>
      <h2 className="mt-2 font-display text-4xl font-bold sm:text-5xl">Your cozy corner.</h2>
      <div className="my-6 grid gap-4 sm:grid-cols-2">{cafePhotos.map((label, index) => <figure className="overflow-hidden rounded-2xl border border-line bg-white" key={label}><FoodPhoto id={`gallery-${index}`} alt={label} className="h-56 sm:h-64" eager/><figcaption className="p-4 font-bold">{label}</figcaption></figure>)}</div>
      <button type="button" onClick={onClose} className={primary}>Back to Menu <Icon name="arrow"/></button>
    </div>
  </Sheet>
}

function Menu() {
  const [mode, setMode] = useState('Dine-In')
  const [fulfilment, setFulfilment] = useState('Pickup')
  const [table, setTable] = useState(() => {
    const value = new URLSearchParams(window.location.search).get('table')?.trim()
    return value && /^\d{1,3}$/.test(value) && Number(value) > 0 ? value.padStart(2, '0') : ''
  })
  const [details, setDetails] = useState({ name: '', phone: '', address: '', location: '' })
  const [locationMessage, setLocationMessage] = useState('')
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  const [diet, setDiet] = useState('All')
  const [pairing, setPairing] = useState(false)
  const [cart, setCart] = useState<Line[]>([])
  const [activeItem, setActiveItem] = useState<Item | null>(null)
  const [activeCombo, setActiveCombo] = useState<Combo | null>(null)
  const [checkingOut, setCheckingOut] = useState(false)
  const [tip, setTip] = useState(0)
  const [code, setCode] = useState('')
  const [promo, setPromo] = useState<'WINTER15' | 'NEWYEAR15' | null>(null)
  const [promoMessage, setPromoMessage] = useState('')
  const [payment, setPayment] = useState('Pay at Counter')
  const [error, setError] = useState('')
  const [gallery, setGallery] = useState(false)
  const [confirming, setConfirming] = useState(false)
  const [placed, setPlaced] = useState<{ ticket: Ticket; contact: ReceiptContact } | null>(null)
  const [receiptName, setReceiptName] = useState('')
  const [rsvpEvent, setRsvpEvent] = useState<CafeEvent | null>(null)
  const campaignActive = useCampaign()
  const [announcementDismissed, setAnnouncementDismissed] = useState(() => {
    try { return sessionStorage.getItem('halcyon-nye-announcement-hidden') === '1' } catch { return false }
  })
  useEffect(() => {
    if (!campaignActive) return
    const anchor = window.location.hash.slice(1)
    if (anchor !== 'events' && !cafeEvents.some(event => event.id === anchor)) return
    const id = requestAnimationFrame(() => document.getElementById(anchor)?.scrollIntoView())
    return () => cancelAnimationFrame(id)
  }, [campaignActive])
  const tickets = useTickets()
  const confirmedTicket = placed ? tickets.find(ticket => ticket.id === placed.ticket.id) ?? placed.ticket : null
  const orderDetails = useRef<HTMLElement>(null)
  const menuHeading = useRef<HTMLHeadingElement>(null)
  const count = cart.reduce((total, line) => total + line.quantity, 0)
  const subtotal = cart.reduce((total, line) => total + line.unit * line.quantity, 0)
  const pasta = cart.filter(line => line.item.category === 'Pasta').flatMap(line => Array<number>(line.quantity).fill(line.item.price)).sort((a, b) => b - a)
  const comboDrinks = cart.filter(line => [22,24].includes(line.item.id)).reduce((sum, line) => sum + line.quantity, 0)
  const comboSavings = pasta.slice(0, comboDrinks).reduce((sum, price) => sum + price + 189 - 299, 0)
  const eligible = subtotal - comboSavings
  const cookies = Math.min(...[[15], [23,24]].map(ids => cart.filter(line => ids.includes(line.item.id)).reduce((sum, line) => sum + line.quantity, 0)))
  const newYearSubtotal = cart.reduce((sum, line) => sum + (line.item.category === 'Combos' || line.item.tags.includes('Party platter') ? line.unit * line.quantity : 0), 0)
  const discount = promo === 'WINTER15' && eligible > 499 ? round(eligible * 0.15) :
    promo === 'NEWYEAR15' && campaignActive ? round(newYearSubtotal * 0.15) : 0
  const promoStatus = promo === 'NEWYEAR15'
    ? !campaignActive ? 'NEWYEAR15 has ended.' : discount ? 'NEWYEAR15 applied: 15% off combos and party platters.' : 'Add a combo or party platter to use NEWYEAR15.'
    : discount ? 'WINTER15 applied: 15% off.' : 'WINTER15 needs a subtotal above ₹499 after combo savings.'
  const gst = round((eligible - discount) * 0.05)
  const total = round(eligible - discount + gst + tip)
  const orderLabel = mode === 'Dine-In' ? (table.trim() ? `Dine-In • Table ${table.trim().padStart(2, '0')}` : 'Dine-In • No table selected') : fulfilment === 'Pickup' ? `Takeaway • ${details.name.trim() || 'Pickup'}` : `Delivery • ${details.address.trim() || 'No address provided'}`
  const query = search.toLowerCase().trim()
  const matches = (item: Item) =>
    (diet === 'All' || item.veg === (diet === 'Pure Veg')) &&
    `${item.name} ${item.description} ${item.category}`.toLowerCase().includes(query)
  const visible = menu.filter(item => (item.id !== 30 || campaignActive) && (pairing ? [15,23,24].includes(item.id) : category === 'All' || item.category === category || category === 'Winter Specials' && item.tags.includes('Winter favorite')) && matches(item))
  const visibleCombos = combos.filter(matches)
  const showCombos = !pairing && (category === 'All' || category === 'Combos') && (visibleCombos.length > 0 || category === 'Combos')

  function changeQuantity(key: string, difference: number) {
    setCart(previous => previous.map(line => line.key === key ? { ...line, quantity: line.quantity + difference } : line).filter(line => line.quantity > 0))
  }
  function addItem(item: Item, options: Options) {
    const key = JSON.stringify([item.id, options.size, options.spice, [...options.extras].sort(), options.choice ?? null])
    setCart(previous => previous.some(line => line.key === key)
      ? previous.map(line => line.key === key ? { ...line, quantity: line.quantity + 1 } : line)
      : [...previous, { ...options, key, item, quantity: 1, unit: unitPrice(item, options) }])
    setActiveItem(null)
  }
  function addCombo(combo: Combo) {
    if (combo.choices?.length) setActiveCombo(combo)
    else addItem(combo, comboOptions())
  }
  function openCheckout() {
    setError('')
    setConfirming(false)
    setCheckingOut(true)
  }
  function applyPromo() {
    const requested = code.trim().toUpperCase()
    if (requested === 'WINTER15' || requested === 'NEWYEAR15' && Date.now() < campaignEnd) {
      setPromo(requested)
      setPromoMessage('')
    } else {
      setPromo(null)
      setPromoMessage(requested === 'NEWYEAR15' ? 'NEWYEAR15 has ended.' : 'That code could not be applied.')
    }
  }
  function locate() {
    if (!navigator.geolocation) { setLocationMessage('Location is unavailable. Enter your address manually.'); return }
    setLocationMessage('Requesting your location…')
    navigator.geolocation.getCurrentPosition(({ coords }) => {
      setDetails(previous => ({ ...previous, location: `${coords.latitude.toFixed(4)}, ${coords.longitude.toFixed(4)}` }))
      setLocationMessage('Location pinned. Please enter your street address too.')
    }, () => setLocationMessage('Could not get your location. Enter your address manually.'), { timeout: 8000 })
  }
  function placeOrder(event: FormEvent) {
    event.preventDefault()
    if (!count) return
    if (mode === 'Dine-In' && (!/^\d{1,3}$/.test(table.trim()) || Number(table) < 1)) { setError('Enter a valid table number in Ordering for.'); return }
    if (mode !== 'Dine-In' && (!details.name.trim() || !/^\+?[\d\s()-]+$/.test(details.phone.trim()) || !/^\d{10,15}$/.test(details.phone.replace(/\D/g, '')))) { setError('Enter a name and a valid phone number in Ordering for.'); return }
    if (mode !== 'Dine-In' && fulfilment === 'Delivery' && !details.address.trim()) { setError('Enter your delivery address in Ordering for.'); return }
    setError('')
    setConfirming(true)
  }
  function confirmOrder() {
    if (promo === 'NEWYEAR15' && Date.now() >= campaignEnd && discount) {
      setPromo(null)
      setConfirming(false)
      setError('NEWYEAR15 has ended. Please review your updated total.')
      return
    }
    const id = crypto.randomUUID()
    const dineIn = mode === 'Dine-In'
    const ticket: Ticket = {
      id, order_code: `HLC-${id.slice(0, 8).toUpperCase()}`, order_mode: dineIn ? 'dine_in' : 'takeaway',
      table_number: dineIn ? table.trim().padStart(2, '0') : null, fulfilment,
      items: [...cart.map(line => ({
        name: line.item.name, quantity: line.quantity, amount: line.unit * line.quantity,
        options: lineDetails(line), veg: line.item.veg,
      })), ...(cookies ? [{ name: 'Gingerbread Cookie', quantity: cookies, amount: 0, options: 'Seasonal offer', veg: true }] : [])],
      total_amount: total, payment_method: payment, payment_status: payment === 'Pay at Counter' ? 'pay_at_counter' : 'simulated',
      order_status: 'received', created_at: new Date().toISOString(),
      estimated_prep_minutes: prepMinutes(cart.map(line => ({ category: line.item.category, time: line.item.time, quantity: line.quantity }))),
      receipt: { subtotal, gst, discount, comboSavings, tip, promoCode: discount ? promo ?? undefined : undefined },
    }
    try {
      saveTicket(ticket)
      setPlaced({ ticket, contact: dineIn ? { name: receiptName.trim() } : { name: details.name.trim(), phone: details.phone.trim(), address: fulfilment === 'Delivery' ? details.address.trim() : undefined } })
      setCheckingOut(false)
      setConfirming(false)
      setCart([])
      setTip(0)
      setPromo(null)
      setCode('')
      setPromoMessage('')
      setReceiptName('')
    }
    catch { setError('Could not save your demo order. Check that browser storage is available and try again.') }
  }
  function editDetails() {
    setCheckingOut(false)
    requestAnimationFrame(() => {
      orderDetails.current?.scrollIntoView({ block: 'start' })
      orderDetails.current?.querySelector('input')?.focus({ preventScroll: true })
    })
  }
  const clearFilters = () => { setSearch(''); setCategory('All'); setDiet('All'); setPairing(false) }
  function showOffer(index: number) {
    if (index === 1) {
      setCode('WINTER15'); setPromo('WINTER15'); setPromoMessage('')
      if (count) { openCheckout(); return }
    }
    clearFilters()
    if (index === 0) setCategory('Winter Specials')
    if (index === 2) setPairing(true)
    menuHeading.current?.focus({ preventScroll: true })
    menuHeading.current?.scrollIntoView({ block: 'start' })
  }

  return <div className="min-h-dvh bg-canvas text-ink">
    {campaignActive && !announcementDismissed && <div className="bg-noir text-[#fff1dc]">
      <div className="mx-auto flex max-w-[1320px] items-center justify-between gap-2 px-4 sm:px-6">
        <p className="text-sm leading-snug"><span aria-hidden="true" className="mr-2 text-[#ffd09b]">✦</span><strong>NYE DJ Night &amp; Live Singing at Halcyon Cafe</strong><span className="mx-2 hidden sm:inline">—</span><span className="block sm:inline"><a href="#events" className="inline-flex min-h-11 items-center py-1 font-extrabold text-[#ffd09b] underline underline-offset-4">Reserve Your Table</a> <span className="text-[#f4dfce]">| Valid till 1 Jan 2027</span></span></p>
        <button type="button" className="grid size-11 shrink-0 place-items-center rounded-lg hover:bg-white/15" aria-label="Dismiss New Year announcement" onClick={() => { setAnnouncementDismissed(true); try { sessionStorage.setItem('halcyon-nye-announcement-hidden', '1') } catch { /* Storage is optional. */ } }}><Icon name="close" size={18}/></button>
      </div>
    </div>}
    <header className="sticky top-0 z-30 border-b border-line bg-canvas/90 backdrop-blur-lg">
      <div className="mx-auto flex h-[68px] max-w-[1320px] items-center justify-between gap-2 px-4 sm:px-6">
        <button onClick={() => setGallery(true)} className="flex min-h-11 shrink-0 items-center gap-2 text-left sm:gap-2.5" aria-label="Halcyon Cafe gallery">
          <span className="grid size-8 place-items-center rounded-[12px] bg-brand text-white min-[380px]:size-10"><Icon name="coffee" size={22}/></span>
          <span><span className="block font-display text-[18px] leading-none font-bold tracking-tight min-[380px]:text-[22px] sm:text-[25px]">Halcyon Cafe</span><span className="mt-1 hidden text-xs font-bold tracking-[.17em] text-muted uppercase sm:block">Kitchen & Coffee</span></span>
        </button>
        <div className="flex items-center gap-2 sm:gap-4">
          {campaignActive && <a href="#events" className="inline-flex min-h-11 items-center gap-1 rounded-full border border-[#e4c9b7] bg-[#fff4e8] px-2.5 text-sm font-extrabold whitespace-nowrap text-[#843d28] hover:border-cinnamon"><span className="hidden min-[380px]:inline-flex"><Icon name="spark" size={15}/></span>Events</a>}
          <span className={`${campaignActive ? 'hidden md:inline-flex' : 'inline-flex'} items-center gap-1.5 rounded-full border border-[#dbe7d8] bg-[#edf4ea] px-2.5 py-1.5 text-xs font-extrabold whitespace-nowrap text-[#295e35] sm:px-3`}><span className="size-1.5 rounded-full bg-[#38864b]"/> Open Now<span className="hidden font-semibold sm:inline">· Avg prep 12 min</span></span>
          <button onClick={openCheckout} aria-label={`Open cart, ${count} items`} className="relative grid size-11 shrink-0 place-items-center rounded-xl border border-line bg-white hover:text-brand"><Icon name="bag" size={19}/><span className="absolute -top-1.5 -right-1.5 grid size-5 place-items-center rounded-full border border-canvas bg-brand text-xs font-bold text-white">{count}</span></button>
        </div>
      </div>
    </header>

    <main className="mx-auto max-w-[1320px] px-4 pb-28 sm:px-6 xl:pb-8">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 py-3.5 text-sm font-semibold text-muted sm:gap-x-6 sm:py-4">
          <span className="inline-flex items-center gap-1.5"><span className="text-[#9b5118]"><Icon name="star" size={15}/></span><strong className="text-ink">4.8</strong> (1,240+ Reviews)</span>
          <span className="hidden h-4 w-px bg-line sm:block" />
          <span className="inline-flex items-center gap-1.5"><span className="text-[#367449]"><Icon name="shield" size={17}/></span>FSSAI Certified <span aria-hidden="true">·</span> Hygiene Rating A+</span>
          <span className="hidden h-4 w-px bg-line lg:block" />
          <span className="inline-flex items-center gap-1.5"><span className="text-brand"><Icon name="spark" size={15}/></span>100% Authentic Kitchen <span aria-hidden="true">·</span> Live Preparation</span>
          <span className="inline-flex items-center gap-1.5 sm:hidden"><Icon name="clock" size={15}/>Avg prep 12 min</span>
        </div>

        <section className="grid overflow-hidden rounded-[26px] border border-[#dce4d6] bg-[#e7ede2] md:grid-cols-[.95fr_1.05fr]">
          <div className="self-center px-6 py-7 sm:px-9 lg:px-11 lg:py-8">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#c4d3bf] bg-[#f4f7f1] px-3 py-1.5 text-xs font-extrabold tracking-[.13em] text-brand uppercase"><Icon name="spark" size={14}/> The cozy season</span>
            <h1 className="mt-3 font-display text-[35px] leading-[1.12] font-bold tracking-[-.035em] sm:text-[49px] lg:text-[57px]">Welcome to<br/><em className="font-semibold text-brand">Halcyon Cafe.</em></h1>
            <p className="mt-3 text-sm font-semibold text-[#485448] sm:text-base">Brewed warm, served fresh.</p>
            <button onClick={() => setGallery(true)} className="mt-2 inline-flex min-h-11 items-center gap-2 text-sm font-extrabold text-brand hover:underline">Explore the cafe <Icon name="arrow" size={16}/></button>
          </div>
          <div tabIndex={0} aria-label="Scrollable cafe photo gallery" className="flex snap-x gap-2 overflow-x-auto px-3 pb-3 [scrollbar-width:thin] md:py-3 md:pr-3 md:pl-0">
            {cafePhotos.map((label, index) => <button key={label} aria-label={`Open gallery: ${label}`} onClick={() => setGallery(true)} className={`relative h-[155px] shrink-0 snap-start overflow-hidden rounded-2xl focus-visible:-outline-offset-4 md:h-full md:min-h-[280px] ${index === 0 ? 'w-[65%] md:w-[65%]' : 'w-[51%] md:w-[42%]'}`}><FoodPhoto id={`gallery-${index}`} className="absolute inset-0 transition-transform duration-300 hover:scale-105" eager={index < 2}/></button>)}
          </div>
        </section>

        <section ref={orderDetails} aria-label="Order destination" className="mt-4 scroll-mt-24 rounded-[19px] border border-line bg-white px-4 py-4 shadow-[0_3px_12px_#34201506] sm:px-5">
          <div className="grid items-center gap-3 md:grid-cols-[minmax(0,1fr)_minmax(210px,0.52fr)] md:gap-5">
            <div className="flex min-w-0 flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
              <div className="shrink-0"><h2 className="font-extrabold">Ordering for</h2><p className="text-sm text-muted">Choose your order type</p></div>
              <div className="grid min-w-0 flex-1 grid-cols-[.8fr_1.25fr] gap-1 rounded-xl bg-[#f4f0eb] p-1 md:max-w-[385px]" aria-label="Order mode">
                {['Dine-In', 'Takeaway / Delivery'].map(value => <button key={value} aria-pressed={mode === value} onClick={() => setMode(value)} className={`flex min-h-11 items-center justify-center gap-1.5 rounded-lg px-1 text-sm font-extrabold ${mode === value ? 'bg-white text-brand shadow-sm' : 'text-muted hover:text-ink'}`}><Icon size={16} name={value === 'Dine-In' ? 'dine' : 'bag'}/>{value}</button>)}
              </div>
            </div>
            {mode === 'Dine-In' ? <label className="flex min-w-0 items-center gap-2 rounded-xl border border-line bg-canvas px-3"><span className="text-brand"><Icon name="pin" size={17}/></span><span className="shrink-0 text-sm font-bold">Table Number</span><input value={table} onChange={event => setTable(event.target.value)} required inputMode="numeric" maxLength={3} placeholder="e.g. 04" className="min-h-11 min-w-0 flex-1 bg-transparent text-right text-sm font-semibold text-ink placeholder:text-muted" /></label> :
              <label className="flex items-center gap-2 text-sm font-bold">Service<select value={fulfilment} onChange={event => setFulfilment(event.target.value)} className={field}><option>Pickup</option><option>Delivery</option></select></label>}
          </div>
          {mode !== 'Dine-In' && <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <label className="space-y-1 text-sm font-bold"><span>{fulfilment === 'Pickup' ? 'Pickup name' : 'Delivery name'}</span><input required autoComplete="name" className={field} value={details.name} onChange={e => setDetails({ ...details, name: e.target.value })} placeholder="Your name"/></label>
            <label className="space-y-1 text-sm font-bold"><span>Phone number</span><input required type="tel" autoComplete="tel" className={field} value={details.phone} onChange={e => setDetails({ ...details, phone: e.target.value })} placeholder="+91 98765 43210"/></label>
            {fulfilment === 'Delivery' && <><label className="space-y-1 text-sm font-bold sm:col-span-2"><span>Delivery address</span><input required autoComplete="street-address" className={field} value={details.address} onChange={e => setDetails({ ...details, address: e.target.value })} placeholder="Street, neighborhood, city and PIN"/></label><div className="flex flex-wrap items-center gap-2 sm:col-span-2"><button type="button" className={outline} onClick={locate}><Icon name="pin" size={16}/> Use Current Location</button><span role="status" className="text-sm text-muted">{locationMessage}{details.location && ` (${details.location})`}</span></div></>}
          </div>}
        </section>

        <section aria-labelledby="offers-title" className="my-5 overflow-hidden rounded-[22px] border border-[#ead7cc] bg-[#f7e9df]">
          <div className="flex items-center gap-2 border-b border-[#ead7cc] px-4 py-3 text-[#813d28] sm:px-5"><span className="grid size-7 place-items-center text-[#a04a30]"><Icon name="spark" size={18}/></span><h2 id="offers-title" className="font-display text-xl font-bold">Winter Warmers & Seasonal Offers</h2></div>
          <div className="flex snap-x gap-px overflow-x-auto bg-[#ead7cc] [scrollbar-width:thin] md:grid md:grid-cols-3">
            {offers.map((offer, index) => <article key={offer.title} className="w-[85%] shrink-0 snap-start bg-[#fff7f0] px-4 pt-3 pb-1 md:w-auto sm:px-5"><div className="flex items-center gap-2 text-[#843d28]"><Icon name={offer.icon} size={16}/><h3 className="text-sm font-extrabold">{offer.title}</h3></div><p className="mt-1 text-sm leading-relaxed text-[#634a3d]">{offer.text}</p><button onClick={() => showOffer(index)} className="inline-flex min-h-11 items-center gap-1.5 text-sm font-extrabold text-[#843d28] hover:underline">{offer.action} <Icon name="arrow" size={15}/></button></article>)}
          </div>
        </section>

        {campaignActive && <Events onReserve={setRsvpEvent}/>}

        <section className="mt-6" aria-labelledby="menu-title">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div><p className="text-xs font-extrabold tracking-[.19em] text-brand uppercase">Made fresh to order</p><h2 id="menu-title" ref={menuHeading} tabIndex={-1} className="mt-1 scroll-mt-24 font-display text-[35px] leading-[1.08] font-bold tracking-[-.04em] sm:text-[42px]">Explore the menu</h2></div>
            <div className="flex min-h-11 w-full items-center gap-2.5 rounded-xl border border-line bg-white px-3 text-muted sm:max-w-[370px]"><Icon name="search" size={18}/><input value={search} onChange={event => setSearch(event.target.value)} aria-label="Search menu" placeholder="Search burgers, fries, cold coffee..." className="min-h-11 min-w-0 flex-1 text-sm text-ink placeholder:text-muted"/>{search && <button className="-mr-2 grid size-11 place-items-center" aria-label="Clear search" onClick={() => setSearch('')}><Icon name="close" size={16}/></button>}</div>
          </div>

          <nav aria-label="Menu categories" className="sticky top-[68px] z-20 mt-2.5 bg-canvas/95 py-2.5 backdrop-blur-lg">
            <div className="flex gap-2 overflow-x-auto px-0.5 py-1 [scrollbar-width:thin] xl:justify-center">
              {categories.map(([label, icon]) => <button key={label} aria-pressed={!pairing && category === label} onClick={() => { setCategory(label); setPairing(false) }} className={`inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full border px-3 text-sm font-bold whitespace-nowrap ${!pairing && category === label ? 'border-brand bg-brand text-white' : 'border-line bg-white text-ink hover:border-brand hover:text-brand'}`}><Icon name={icon} size={16}/>{label}</button>)}
            </div>
          </nav>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-line pb-3">
            <div className="flex flex-wrap items-center gap-1 rounded-xl bg-[#f0ece5] p-1" aria-label="Dietary filter">
              {['All','Pure Veg','Non-Veg'].map(value => <button key={value} aria-pressed={diet === value} onClick={() => setDiet(value)} className={`inline-flex min-h-11 items-center gap-1.5 rounded-lg px-2.5 text-sm font-bold ${diet === value ? 'bg-white text-ink shadow-sm' : 'text-muted hover:text-ink'}`}>{value !== 'All' && <Diet veg={value === 'Pure Veg'}/>} {value}</button>)}
            </div>
            {promo && <span className="rounded-full border border-[#c9d7c4] bg-peach px-3 py-1 text-xs font-extrabold text-brand">{promo} {discount ? 'applied' : 'saved for checkout'}</span>}
          </div>

          {showCombos && <ComboStrip items={visibleCombos} cart={cart} onAdd={addCombo} onChange={changeQuantity} onClear={clearFilters} allDeals={category === 'Combos'}/>}
          {category === 'Combos' && count > 0 && <div className="hidden justify-end xl:flex"><button type="button" className={primary} onClick={openCheckout}>View Order &amp; Checkout · {money(eligible)} <Icon name="arrow" size={16}/></button></div>}
          {category !== 'Combos' && <>
          <div className="mt-4 mb-3 flex flex-wrap items-baseline justify-between gap-1">
            <h3 className="font-display text-[25px] font-semibold tracking-tight">{pairing ? 'Gingerbread pairing' : category === 'All' ? 'All items' : category}</h3>
            <span role="status" className="text-sm font-medium text-muted">{visible.length} {visible.length === 1 ? 'item' : 'items'} on the menu</span>
          </div>
          <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_282px]">
          {visible.length ? <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{visible.map(item => {
            const lines = cart.filter(line => line.item.id === item.id)
            const last = lines[lines.length - 1]
            return <MenuCard key={item.id} item={item} quantity={lines.reduce((sum, line) => sum + line.quantity, 0)} onOpen={() => setActiveItem(item)} onMinus={() => last && changeQuantity(last.key, -1)} onPlus={() => last && changeQuantity(last.key, 1)}/>
          })}</div> : <div className="rounded-2xl border border-line bg-white p-8 text-center"><div className="mx-auto mb-3 grid size-12 place-items-center rounded-full bg-peach text-brand"><Icon name="search" size={21}/></div><p className="font-extrabold">No menu items match</p><p className="mt-1 text-sm text-muted">Try a different search or remove some filters.</p><button className={outline + ' mt-4'} onClick={clearFilters}>Clear filters</button></div>}
          <aside aria-label="Your order summary" className="sticky top-[146px] hidden self-start rounded-2xl border border-line bg-white p-4 shadow-sm xl:block">
            <div className="flex items-center gap-2"><span className="grid size-10 place-items-center rounded-xl bg-peach text-brand"><Icon name="bag"/></span><h3 className="font-display text-[23px] font-bold">Your order</h3></div>
            <p className="mt-2 break-words text-sm text-muted">{orderLabel}</p>
            {count ? <><ul className="my-3 max-h-56 space-y-2 overflow-y-auto border-y border-line py-3 text-sm">{cart.map(line => <li key={line.key} className="flex justify-between gap-2"><span>{line.quantity} × {line.item.name}</span><strong className="whitespace-nowrap">{money(line.unit * line.quantity)}</strong></li>)}</ul><p className="flex justify-between gap-2 text-sm font-extrabold"><span>Subtotal</span><span>{money(eligible)}</span></p><button onClick={openCheckout} className={primary + ' mt-3 w-full'}>View Order & Checkout <Icon name="arrow" size={16}/></button></> : <div className="mt-4 rounded-xl border border-dashed border-line bg-canvas p-3 text-sm text-muted">Pick something cozy to start your order.</div>}
          </aside>
          </div>
          </>}
        </section>

        <footer className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5 text-sm text-muted"><span className="inline-flex items-center gap-2 font-semibold"><Icon name="coffee" size={16}/> Halcyon Cafe · Kitchen & Coffee</span><span>Local demo · No real orders or payments</span><a className={outline} href="/kitchen">Staff / Kitchen View</a>{tickets[0] && <a className={outline} href={`/track/${tickets[0].order_code}`}>Track last order</a>}</footer>
    </main>

    {count > 0 && <aside aria-label="Order summary" className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-canvas/95 px-4 pt-2.5 pb-[max(.625rem,env(safe-area-inset-bottom))] backdrop-blur xl:hidden">
      <div className="mx-auto flex max-w-[1122px] items-center justify-between gap-3 rounded-2xl bg-brand p-2 pl-3 text-white sm:pl-4">
        <div className="flex items-center gap-2.5"><span className="hidden size-10 place-items-center rounded-lg bg-white/15 sm:grid"><Icon name="bag"/></span><div><p className="text-sm font-extrabold">{count} {count === 1 ? 'item' : 'items'} · {money(eligible)}</p><p className="text-xs font-semibold">Subtotal</p></div></div>
        <button onClick={openCheckout} className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-white px-3 text-sm font-extrabold text-brand hover:bg-peach">View Order <span className="hidden min-[380px]:inline">& Checkout</span><Icon name="arrow" size={17}/></button>
      </div>
    </aside>}

    {gallery && <CafeGallery onClose={() => setGallery(false)}/>}
    {rsvpEvent && <Sheet title="Reserve a table / RSVP" onClose={() => setRsvpEvent(null)}><RSVPForm initialEvent={rsvpEvent} onClose={() => setRsvpEvent(null)}/></Sheet>}
    {activeItem && <Sheet title="Customize your item" onClose={() => setActiveItem(null)}><Customize key={activeItem.id} item={activeItem} onAdd={addItem}/></Sheet>}
    {activeCombo && <ComboChoice combo={activeCombo} onClose={() => setActiveCombo(null)} onAdd={choice => { addItem(activeCombo, comboOptions(choice)); setActiveCombo(null) }}/>}
    {checkingOut && !confirming && <Sheet title="Your order" onClose={() => setCheckingOut(false)}>
      {!count ? <div className="p-6 text-center"><p className="font-bold">Your cart is empty</p><p className="mt-1 text-sm text-muted">Add something from the menu to start your order.</p><button className={primary + ' mt-4'} onClick={() => setCheckingOut(false)}>Browse menu</button></div> :
        <form onSubmit={placeOrder} className="space-y-5 p-5 sm:p-6">
          <div className="flex items-center gap-2 rounded-xl bg-peach p-3 text-sm font-bold text-brand"><Icon name={mode === 'Dine-In' ? 'dine' : 'bag'}/><span className="min-w-0 flex-1 break-words">{orderLabel}</span><button type="button" onClick={editDetails} className="min-h-11 shrink-0 px-2 underline underline-offset-4">Edit</button></div>
          <ul className="divide-y divide-line">{cart.map(line => <li key={line.key} className="flex flex-wrap items-center justify-between gap-2 py-3"><div className="min-w-0 flex-1"><p className="text-sm font-extrabold">{line.item.name}</p><p className="mt-1 text-sm text-muted">{lineDetails(line)}</p><p className="mt-1 text-sm font-bold">{money(line.unit * line.quantity)}</p></div><Stepper quantity={line.quantity} name={line.item.name} onMinus={() => changeQuantity(line.key, -1)} onPlus={() => changeQuantity(line.key, 1)}/></li>)}</ul>
          {cookies > 0 && <p className="rounded-lg bg-peach p-3 text-sm font-bold text-brand">{cookies} × Gingerbread Cookie · Free</p>}
          <fieldset><legend className="mb-2 font-extrabold">Tip the team</legend><div className="flex flex-wrap gap-2">{[0,20,30,50].map(value => <button type="button" aria-pressed={tip === value} key={value} onClick={() => setTip(value)} className={`${outline} ${tip === value ? 'border-brand text-brand' : ''}`}>{value ? money(value) : 'No tip'}</button>)}</div></fieldset>
          <div><label htmlFor="promo" className="mb-2 block font-extrabold">Promo code</label><div className="flex gap-2"><input id="promo" value={code} placeholder={campaignActive ? 'WINTER15 or NEWYEAR15' : 'Try WINTER15'} className={field} onChange={e => { setCode(e.target.value); setPromo(null); setPromoMessage('') }} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); applyPromo() } }}/><button type="button" className={outline} onClick={applyPromo}>Apply</button></div>
            {campaignActive && <button type="button" onClick={() => { setCode('NEWYEAR15'); setPromo('NEWYEAR15'); setPromoMessage('') }} className="inline-flex min-h-11 items-center text-left text-sm font-bold text-[#843d28] underline underline-offset-4">Use NEWYEAR15 · 15% off combos and party platters</button>}
            {(promoMessage || promo) && <p role="status" className="mt-2 text-sm text-muted">{promoMessage || promoStatus}</p>}
          </div>
          <fieldset><legend className="mb-2 font-extrabold">Payment method</legend><div className="flex flex-wrap gap-2">{['UPI / GPay / PhonePe','Card','Pay at Counter'].map(value => <label className={outline + ' cursor-pointer'} key={value}><input type="radio" name="payment" className="accent-brand" checked={payment === value} onChange={() => setPayment(value)}/>{value}</label>)}</div></fieldset>
          <dl className="space-y-2 rounded-xl border border-line bg-white p-4 text-sm">{[['Subtotal', money(subtotal)], ...(comboSavings ? [['Winter combo savings', `−${money(comboSavings)}`]] : []), ...(discount ? [[`${promo} discount`, `−${money(discount)}`]] : []), ['GST (5% after discounts)', money(gst)], ['Tip', money(tip)], ['Total', money(total)]].map(([label, value]) => <div key={label} className={`flex justify-between gap-2 ${label === 'Total' ? 'mt-2 border-t border-line pt-3 text-base font-extrabold' : 'text-muted'}`}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
          {error && <p role="alert" className="rounded-lg bg-peach p-3 text-sm font-bold text-brand">{error}</p>}
          <p className="text-sm text-muted">Demo only. No money is collected. Use sample contact details; they won’t be saved.</p>
          <button type="submit" className={primary + ' w-full'}>Place Order · {money(total)}<Icon name="arrow" size={17}/></button>
        </form>}
    </Sheet>}
    {checkingOut && confirming && <Sheet title="Confirm your order" onClose={() => setConfirming(false)}>
      <div className="space-y-4 p-5 sm:p-6">
        <div className="rounded-2xl border border-line bg-white p-4"><p className="text-sm font-extrabold text-brand">{payment}</p><p className="mt-1 font-display text-3xl font-bold">{money(total)}</p><p className="mt-2 break-words text-sm text-muted">{orderLabel}</p></div>
        {mode === 'Dine-In' && <label className="grid gap-1 text-sm font-bold">Name for your receipt (optional)<input className={field} autoComplete="given-name" value={receiptName} onChange={event => setReceiptName(event.target.value)} placeholder="Your first name" maxLength={80}/></label>}
        <p className="text-sm text-muted">{payment === 'Pay at Counter' ? 'The ticket will be marked Pay at Counter.' : 'This simulates payment confirmation. No card or UPI details are requested, and no money is charged.'}</p>
        {error && <p role="alert" className="rounded-lg bg-peach p-3 text-sm font-bold text-brand">{error}</p>}
        <button type="button" onClick={confirmOrder} className={primary + ' w-full'}>{payment === 'Pay at Counter' ? 'Confirm & Track Order' : 'Simulate Payment & Track Order'} <Icon name="arrow" size={17}/></button>
        <button type="button" onClick={() => setConfirming(false)} className={outline + ' w-full'}>Back to bill</button>
      </div>
    </Sheet>}
    {placed && confirmedTicket && <Sheet title="Order received" onClose={() => setPlaced(null)}>
      <div className="space-y-4 p-5 sm:p-6">
        <div className="rounded-2xl border border-[#dce4d6] bg-peach p-4">
          <div className="flex items-center gap-2 text-xs font-extrabold tracking-wider text-brand uppercase"><Icon name="check" size={16}/> {confirmedTicket.order_code}</div>
          <h3 className="mt-2 wrap-anywhere font-display text-2xl leading-snug font-bold">{greeting(placed.contact.name)}</h3>
          <p className="mt-2 text-sm font-semibold text-muted">We’re brewing your order with love.</p>
          <p className="mt-1 wrap-anywhere text-sm text-muted">{orderDestination(confirmedTicket, placed.contact)}</p>
        </div>
        <PrepCountdown ticket={confirmedTicket}/>
        <a className={primary + ' w-full'} href={trackingPath(confirmedTicket.order_code)}>Track my order <Icon name="arrow" size={17}/></a>
        <ReceiptActions ticket={confirmedTicket} contact={placed.contact}/>
        <CopyTrackingLink code={confirmedTicket.order_code}/>
        <details><summary className="min-h-11 cursor-pointer py-2 text-sm font-extrabold">View itemized receipt</summary><ReceiptCard ticket={confirmedTicket} contact={placed.contact}/></details>
      </div>
    </Sheet>}
  </div>
}

function RoutedOrderView({ path }: { path: string }) {
  const tickets = useTickets()
  if (path === '/kitchen') return <Kitchen tickets={tickets}/>
  const code = path.slice('/track/'.length)
  return <main className="min-h-dvh bg-canvas px-4 py-3 text-ink"><LocalTracker ticket={tickets.find(ticket => ticket.order_code === code)}/></main>
}

export default function App() {
  const path = window.location.pathname.replace(/\/+$/, '')
  return path === '/kitchen' || path.startsWith('/track/') ? <RoutedOrderView path={path}/> : <Menu/>
}
