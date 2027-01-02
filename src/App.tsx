import { useEffect, useRef, useState, type FormEvent } from 'react'
import {
  Activity, ArrowLeft, ArrowRight, ArrowUpRight, CalendarCheck, Check,
  ChevronRight, ClipboardList, Clock3, Cog, House, MapPin, Maximize, Moon, Search, Settings, ShieldCheck, Sun, Wrench,
} from 'lucide-react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import motor from './assets/industrial-motor.png'

const nav = [
  { id: 'home', label: 'Αρχική', icon: House },
  { id: 'services', label: 'Υπηρεσίες', icon: Wrench },
  { id: 'support', label: 'Αίτημα Υποστήριξης', short: 'Αίτημα', icon: ClipboardList },
  { id: 'map', label: 'Χάρτης', icon: MapPin },
] as const
type Page = (typeof nav)[number]['id'] | 'settings'
type Navigate = (page: Page) => void
const brand = 'MechaCare'

const shortcuts = [
  { id: 'services', title: 'Υπηρεσίες', icon: Wrench, tone: 'bg-[#e9f0fa] text-[#254d7c]' },
  { id: 'map', title: 'Χάρτης κέντρων', icon: MapPin, tone: 'bg-signal-soft text-signal-ink' },
] as const

const services = [
  { title: 'Προληπτική συντήρηση', short: 'Έλεγχοι, λίπανση και ρυθμίσεις', icon: CalendarCheck, tone: 'bg-[#e5f3ed] text-[#22604b]' },
  { title: 'Επισκευές', short: 'Αποκατάσταση βλαβών εξοπλισμού', icon: Wrench, tone: 'bg-signal-soft text-signal-ink' },
  { title: 'Τεχνική διάγνωση', short: 'Μετρήσεις και εντοπισμός αιτίας', icon: Activity, tone: 'bg-[#e9f0fa] text-[#254d7c]' },
]

const points = [
  { name: 'Κέντρο Ασπροπύργου', area: 'Ασπρόπυργος, Δυτική Αττική', coords: [38.061, 23.592] as L.LatLngTuple, description: 'Προληπτική συντήρηση και τεχνική διάγνωση.', hours: 'Δευ–Παρ, 08:00–16:00' },
  { name: 'Κέντρο Ρέντη', area: 'Άγιος Ιωάννης Ρέντης, Αττική', coords: [37.962, 23.664] as L.LatLngTuple, description: 'Επισκευές και έλεγχος βιομηχανικού εξοπλισμού.', hours: 'Δευ–Παρ, 09:00–17:00' },
  { name: 'Κέντρο Σίνδου', area: 'Σίνδος, Θεσσαλονίκη', coords: [40.676, 22.8] as L.LatLngTuple, description: 'Συντήρηση γραμμών παραγωγής και έλεγχος αυτοματισμών.', hours: 'Δευ–Παρ, 08:00–16:00' },
  { name: 'Κέντρο Λάρισας', area: 'Βιομηχανική περιοχή Λάρισας', coords: [39.749, 22.486] as L.LatLngTuple, description: 'Έλεγχος ηλεκτροκινητήρων και αντλιών.', hours: 'Δευ–Παρ, 08:00–16:00' },
  { name: 'Κέντρο Πάτρας', area: 'Βιομηχανική περιοχή Πατρών', coords: [38.119, 21.613] as L.LatLngTuple, description: 'Συντήρηση συμπιεστών και πνευματικών συστημάτων.', hours: 'Δευ–Παρ, 09:00–17:00' },
  { name: 'Κέντρο Ιωαννίνων', area: 'Βιομηχανική περιοχή Ιωαννίνων', coords: [39.711, 20.822] as L.LatLngTuple, description: 'Διάγνωση βλαβών και έλεγχος ηλεκτρολογικών πινάκων.', hours: 'Δευ–Παρ, 08:00–16:00' },
  { name: 'Κέντρο Ηρακλείου', area: 'Βιομηχανική περιοχή Ηρακλείου, Κρήτη', coords: [35.32, 25.17] as L.LatLngTuple, description: 'Συντήρηση αντλιών και μεταφορικών ταινιών.', hours: 'Δευ–Παρ, 09:00–17:00' },
]

const primary = 'inline-flex min-h-[52px] items-center justify-center gap-2.5 rounded-xl bg-signal px-4 py-3 text-sm font-extrabold text-steel transition hover:bg-[#ffb76b] active:bg-[#f69e46]'
const outline = 'inline-flex min-h-[50px] items-center justify-center gap-2.5 rounded-xl border border-line bg-surface px-4 py-3 text-sm font-bold text-ink transition hover:bg-canvas'
const iconTile = 'grid size-10 shrink-0 place-items-center rounded-[11px]'
const labelClass = 'mb-2 block text-sm font-bold'

function Logo() {
  return <span className="flex items-center gap-2.5">
    <span className={`${iconTile} bg-signal text-steel`}><Cog size={24} strokeWidth={2} aria-hidden="true" /></span>
    <span className="flex flex-col gap-0.5"><span className="text-[21px] leading-none font-extrabold tracking-[-.045em] text-white">{brand}<span className="text-signal">.</span></span><span className="text-xs font-bold tracking-[.11em] text-[#bac9d8]">FIELD SERVICE</span></span>
  </span>
}

function NavLink({ entry, page, go }: { entry: (typeof nav)[number], page: Page, go: Navigate }) {
  const item = entry.id
  const Icon = entry.icon
  return <a href={`#${item}`} onClick={e => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; e.preventDefault(); go(item) }}
    aria-current={page === item ? 'page' : undefined}
    aria-label={entry.label}
    className={`flex min-h-[56px] min-w-0 flex-col items-center justify-center gap-1 rounded-xl py-1 text-sm font-bold tracking-[-.025em] transition ${page === item ? 'bg-signal-soft text-signal-ink' : 'text-muted hover:bg-canvas hover:text-ink'}`}>
    <Icon size={21} strokeWidth={page === item ? 2.3 : 1.8} aria-hidden="true" />{'short' in entry ? entry.short : entry.label}
  </a>
}

function Home({ go, showService }: { go: Navigate; showService: (title: string) => void }) {
  const [imageFailed, setImageFailed] = useState(false)
  return <>
    <section className="relative isolate overflow-hidden rounded-2xl bg-steel px-4 pt-5 pb-5 text-white min-[375px]:px-5">
      {!imageFailed && <img src={motor} onError={() => setImageFailed(true)} alt="" fetchPriority="high" className="absolute inset-0 -z-20 size-full object-cover object-[70%_52%] saturate-[.65]" />}
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,#101d2b_1%,#101d2bef_29%,#101d2b83_66%,#101d2b40_100%),linear-gradient(0deg,#101d2b_5%,#101d2ba6_42%,transparent_75%)]" />
      <p className="mb-3 flex items-center gap-2 text-xs font-extrabold tracking-[.1em] text-[#ffbd7c]"><span className="h-0.5 w-4 shrink-0 bg-signal" /> ΒΙΟΜΗΧΑΝΙΚΗ ΣΥΝΤΗΡΗΣΗ</p>
      <h1 className="text-[clamp(1.85rem,8.5vw,2.38rem)] leading-[1.09] font-extrabold tracking-[-.045em]">Η παραγωγή<br />δεν <span className="text-signal">περιμένει.</span></h1>
      <p className="mt-3 max-w-[29ch] text-sm leading-[1.6] text-[#ecf1f7]">Βρείτε υπηρεσίες συντήρησης και καταχωρίστε δοκιμαστικό αίτημα για τον εξοπλισμό σας.</p>
      <button onClick={() => go('support')} className={`${primary} mt-5 w-full justify-between`}><span className="flex items-center gap-2.5"><ClipboardList size={20} aria-hidden="true" /> Αίτημα υποστήριξης</span><ArrowRight size={19} aria-hidden="true" /></button>
    </section>
    <section className="mt-5" aria-labelledby="quick">
      <h2 id="quick" className="mb-2.5 text-lg font-extrabold tracking-[-.03em]">Γρήγορη πρόσβαση</h2>
      <div className="grid grid-cols-2 gap-2.5">
        {shortcuts.map(({ id, title, icon: Icon, tone }) => <button key={id} onClick={() => go(id)} className="flex min-w-0 flex-col gap-2.5 rounded-xl border border-line bg-surface p-3 text-left transition hover:border-[#8394a6]">
          <span className="flex w-full items-start justify-between"><span className={`${iconTile} ${tone}`}><Icon size={21} strokeWidth={1.9} aria-hidden="true" /></span><ArrowUpRight size={17} className="text-muted" aria-hidden="true" /></span>
          <span><span className="block text-sm font-extrabold">{title}</span><span className="block text-sm text-muted">{id === 'services' ? `${services.length} κατηγορίες` : `${points.length} σημεία κάλυψης`}</span></span>
        </button>)}
      </div>
    </section>
    <section className="mt-3" aria-labelledby="specialties">
      <div className="flex flex-wrap items-center justify-between gap-x-2">
        <h2 id="specialties" className="text-lg font-extrabold tracking-[-.03em]">Τομείς εξειδίκευσης</h2>
        <button type="button" onClick={() => go('services')} className="inline-flex min-h-11 items-center gap-1 rounded-lg pl-1 text-sm font-extrabold text-signal-ink hover:underline">Όλες <ArrowRight size={15} aria-hidden="true" /></button>
      </div>
      <div className="divide-y divide-line rounded-xl border border-line bg-surface px-3">
        {services.map(({ title, short, icon: Icon, tone }) => <button type="button" key={title} onClick={() => showService(title)} className="flex min-h-[62px] w-full items-center gap-2.5 rounded-sm py-2 text-left hover:bg-canvas">
          <span className={`${iconTile} ${tone}`}><Icon size={19} aria-hidden="true" /></span>
          <span className="min-w-0 flex-1 text-sm"><span className="block font-extrabold">{title}</span><span className="block text-muted">{short}</span></span>
          <ChevronRight size={17} className="shrink-0 text-muted" aria-hidden="true" />
        </button>)}
      </div>
    </section>
  </>
}

function PageHeading({ index, title, description }: { index: string, title: string, description: string }) {
  return <div className="mb-5 rounded-2xl bg-steel p-4 text-white">
    <p className="mb-2 flex items-center gap-2 font-mono text-xs font-bold tracking-[.12em] text-[#ffbd7c]"><span className="h-0.5 w-4 bg-signal" /> {brand.toUpperCase()} / {index}</p>
    <h1 className="text-[clamp(1.5rem,6vw,1.85rem)] leading-tight font-extrabold tracking-[-.04em]">{title}</h1>
    <p className="mt-2 text-sm leading-6 text-[#d6e1ea]">{description}</p>
  </div>
}

const searchable = (text: string) => text.toLocaleLowerCase('el-GR').normalize('NFD').replace(/\p{M}/gu, '').replace(/ς/g, 'σ')

function Services({ request, highlighted }: { request: (title: string) => void; highlighted?: string }) {
  const [query, setQuery] = useState('')
  const results = services.filter(service => searchable(`${service.title} ${service.short}`).includes(searchable(query.trim())))
    .sort((a, b) => Number(b.title === highlighted) - Number(a.title === highlighted))
  return <section aria-label="Κατάλογος υπηρεσιών">
    <label className="mb-2 block text-sm font-bold" htmlFor="service-search">Αναζήτηση υπηρεσίας</label>
    <div className="relative mb-5 max-w-[490px]"><Search size={19} className="pointer-events-none absolute top-4 left-4 text-muted" aria-hidden="true" /><input id="service-search" type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder="π.χ. προληπτική συντήρηση" className={`${fieldClass} pl-12`} /></div>
    <p role="status" className="mb-3 text-sm text-muted">Υπηρεσίες που βρέθηκαν: {results.length}</p>
    <div className="grid gap-3">
      {results.map(({ title, short, icon: Icon, tone }) => <article key={title} className="rounded-xl border border-line bg-surface p-3.5">
        <div className="flex items-center gap-2.5"><span className={`${iconTile} ${tone}`}><Icon size={21} aria-hidden="true" /></span><div><h2 className="text-base leading-tight font-extrabold">{title}</h2><p className="mt-1 text-sm text-muted">{short}</p></div></div>
        <button type="button" onClick={() => request(title)} aria-label={`Αίτημα για την υπηρεσία: ${title}`} className={`${primary} mt-3 w-full`}>Αίτημα για την υπηρεσία <ArrowRight size={17} aria-hidden="true" /></button>
      </article>)}
    </div>
    {!results.length && <button className={outline} onClick={() => setQuery('')}>Καθαρισμός αναζήτησης</button>}
  </section>
}

const fieldClass = 'block min-h-[50px] w-full min-w-0 rounded-xl border border-[#9daab9] bg-surface px-3 py-2.5 text-base text-ink placeholder:text-muted aria-invalid:border-error'
const initialDraft = { service: '', center: '', equipment: '', problem: '', priority: 'normal', name: '', company: '', email: '' }
const equipmentTypes = [
  'Ηλεκτροκινητήρας', 'Αντλία', 'Συμπιεστής', 'Γραμμή παραγωγής', 'Μηχάνημα CNC',
  'Μεταφορική ταινία', 'Ηλεκτρολογικός πίνακας', 'Υδραυλικό σύστημα', 'Άλλος εξοπλισμός',
]
const priorities = [
  { id: 'low', label: 'Χαμηλή' },
  { id: 'normal', label: 'Κανονική' },
  { id: 'high', label: 'Υψηλή' },
  { id: 'urgent', label: 'Επείγουσα' },
]
type Draft = typeof initialDraft
type Contact = Pick<Draft, 'name' | 'company' | 'email'>
type Theme = 'light' | 'dark'
const emptyContact: Contact = { name: '', company: '', email: '' }
const contactFields = [
  { key: 'name', label: 'Ονοματεπώνυμο', type: 'text', autoComplete: 'name' },
  { key: 'company', label: 'Εταιρεία / Εγκατάσταση', type: 'text', autoComplete: 'organization' },
  { key: 'email', label: 'Email', type: 'email', autoComplete: 'email' },
] as const
const preferencesKey = 'mechacare.preferences'
function loadPreferences(): { theme: Theme; contact: Contact } {
  try {
    const saved = JSON.parse(localStorage.getItem(preferencesKey) ?? 'null')
    const contact = { ...emptyContact }
    for (const { key } of contactFields) {
      if (typeof saved?.contact?.[key] === 'string') contact[key] = saved.contact[key]
    }
    return { theme: saved?.theme === 'dark' ? 'dark' : 'light', contact }
  } catch {
    return { theme: 'light', contact: { ...emptyContact } }
  }
}
type Context = { service?: string; center?: string; highlighted?: string }

function Preferences({ theme, contact, setTheme, saveContact }: { theme: Theme; contact: Contact; setTheme: (theme: Theme) => void; saveContact: (contact: Contact) => boolean }) {
  const [fields, setFields] = useState(contact)
  const [message, setMessage] = useState('')
  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const next = { name: fields.name.trim(), company: fields.company.trim(), email: fields.email.trim() }
    setFields(next)
    setMessage(saveContact(next) ? 'Οι αλλαγές αποθηκεύτηκαν σε αυτόν τον περιηγητή.' : 'Οι αλλαγές ισχύουν μόνο όσο η εφαρμογή είναι ανοιχτή. Η τοπική αποθήκευση δεν είναι διαθέσιμη.')
  }
  return <div className="space-y-3">
    <fieldset className="rounded-xl border border-line bg-surface p-4">
      <legend className="px-1 text-base font-extrabold">Θέμα εφαρμογής</legend>
      <div className="grid grid-cols-2 gap-2">
        {([{ id: 'light', label: 'Φωτεινό', icon: Sun }, { id: 'dark', label: 'Σκούρο', icon: Moon }] as const).map(({ id, label, icon: Icon }) => <button key={id} type="button" aria-pressed={theme === id} onClick={() => setTheme(id)} className={`${outline} px-2 aria-pressed:border-signal aria-pressed:bg-signal-soft aria-pressed:text-signal-ink`}><Icon size={18} aria-hidden="true" />{label}</button>)}
      </div>
    </fieldset>
    <form onSubmit={save} className="space-y-3 rounded-xl border border-line bg-surface p-4">
      <h2 className="text-lg font-extrabold">Στοιχεία προσυμπλήρωσης</h2>
      <p className="text-sm leading-6 text-muted">Αποθηκεύονται μόνο σε αυτόν τον περιηγητή. Μπορείς να τα αλλάξεις στη φόρμα για ένα συγκεκριμένο αίτημα, χωρίς να αλλάξουν οι προεπιλογές σου.</p>
      {contactFields.map(({ key, label, type, autoComplete }) => <div key={key}><label htmlFor={`settings-${key}`} className={labelClass}>{label}</label><input id={`settings-${key}`} className={fieldClass} type={type} autoComplete={autoComplete} maxLength={key === 'email' ? 254 : 120} value={fields[key]} onChange={e => { setFields({ ...fields, [key]: e.target.value }); setMessage('') }} /></div>)}
      <button type="submit" className={`${primary} w-full`}>Αποθήκευση στοιχείων</button>
      <button type="button" className={`${outline} w-full`} onClick={() => { setFields(emptyContact); setMessage(saveContact(emptyContact) ? 'Τα αποθηκευμένα στοιχεία διαγράφηκαν.' : 'Τα στοιχεία αφαιρέθηκαν από την τρέχουσα επίσκεψη.') }}>Διαγραφή αποθηκευμένων στοιχείων</button>
      <p role="status" className="text-sm text-muted empty:hidden">{message}</p>
    </form>
  </div>
}

function FormHeading({ step, title }: { step: string; title: string }) {
  return <h2 className="flex items-center gap-2.5 text-lg leading-tight font-extrabold"><span className="grid size-8 shrink-0 place-items-center rounded-lg bg-steel font-mono text-xs text-white">{step}</span>{title}</h2>
}

function Support({ draft, setDraft, go, contact }: { draft: Draft; setDraft: (draft: Draft) => void; go: Navigate; contact: Contact }) {
  const [receipt, setReceipt] = useState<{ code: string; summary: [string, string][] } | null>(null)
  const [errors, setErrors] = useState<Partial<Record<keyof Draft, string>>>({})
  const confirmation = useRef<HTMLHeadingElement>(null)
  useEffect(() => { if (receipt) confirmation.current?.focus() }, [receipt])
  function change(field: keyof Draft, value: string) {
    setDraft({ ...draft, [field]: value })
    if (errors[field]) setErrors({ ...errors, [field]: undefined })
  }
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const issues: typeof errors = {}
    if (!draft.equipment) issues.equipment = 'Επιλέξτε τον τύπο εξοπλισμού.'
    if (draft.problem.trim().length < 10) issues.problem = 'Περιγράψτε το πρόβλημα με τουλάχιστον 10 χαρακτήρες.'
    if (!draft.name.trim()) issues.name = 'Συμπληρώστε το ονοματεπώνυμό σας.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.email.trim())) issues.email = 'Συμπληρώστε μια έγκυρη διεύθυνση email.'
    setErrors(issues)
    const first = Object.keys(issues)[0]
    if (first) {
      const target = event.currentTarget.elements.namedItem(first) as HTMLElement | null
      requestAnimationFrame(() => target?.focus())
      return
    }
    setReceipt({
      code: `MC-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
      summary: [
        ['Εξοπλισμός', draft.equipment],
        ['Προτεραιότητα', priorities.find(priority => priority.id === draft.priority)?.label ?? ''],
        ['Υπηρεσία', draft.service || 'Χωρίς επιλογή'],
        ['Σημείο εξυπηρέτησης', draft.center || 'Χωρίς προτίμηση'],
        ...(draft.company.trim() ? [['Εταιρεία / Εγκατάσταση', draft.company.trim()] as [string, string]] : []),
        ['Περιγραφή', draft.problem.trim()],
      ],
    })
    setDraft({ ...initialDraft, ...contact })
  }
  const props = (key: keyof Draft, hint?: string) => ({ id: key, name: key, value: draft[key], 'aria-invalid': !!errors[key], 'aria-describedby': [hint, errors[key] && `${key}-error`].filter(Boolean).join(' ') || undefined, className: fieldClass })
  const error = (key: keyof Draft) => errors[key] && <p id={`${key}-error`} className="mt-1 text-sm font-semibold text-error">{errors[key]}</p>
  if (receipt) return <section className="rounded-2xl border border-line bg-surface p-4">
    <span className={`${iconTile} bg-[#e5f3ed] text-[#22604b]`}><Check size={24} aria-hidden="true" /></span>
    <h2 tabIndex={-1} ref={confirmation} className="mt-3 text-xl leading-tight font-extrabold">Η δοκιμαστική υποβολή ολοκληρώθηκε</h2>
    <p className="mt-2 text-sm leading-6 text-muted">Το αίτημα δεν στάλθηκε και δεν αποθηκεύτηκε.</p>
    <div className="mt-4 rounded-xl bg-steel p-3 text-white"><p className="text-xs font-bold tracking-wider">ΔΟΚΙΜΑΣΤΙΚΟΣ ΚΩΔΙΚΟΣ</p><p className="mt-1 font-mono text-lg font-extrabold text-signal">{receipt.code}</p></div>
    <dl className="my-4 divide-y divide-line rounded-xl border border-line bg-canvas px-3 text-sm">
      {receipt.summary.map(([label, value]) => <div key={label} className="py-2"><dt className="text-muted">{label}</dt><dd className="font-bold wrap-anywhere">{value}</dd></div>)}
    </dl>
    <div className="grid gap-2">
      <button type="button" onClick={() => go('home')} className={primary}>Επιστροφή στην αρχική</button>
      <button type="button" onClick={() => { setReceipt(null); requestAnimationFrame(() => document.getElementById('equipment')?.focus()) }} className={outline}>Νέο αίτημα</button>
    </div>
  </section>
  return <form noValidate onSubmit={submit} className="space-y-3">
    <aside className="flex items-start gap-2.5 rounded-xl bg-signal-soft p-3 text-sm leading-5 text-signal-ink"><ShieldCheck size={20} className="shrink-0" aria-hidden="true" /><p><strong>Δοκιμαστική λειτουργία.</strong> Χρησιμοποιήστε υποθετικά στοιχεία. Τα αιτήματα δεν αποστέλλονται ούτε αποθηκεύονται.</p></aside>
    <section className="space-y-4 rounded-xl border border-line bg-surface p-4">
      <FormHeading step="01" title="Στοιχεία εξοπλισμού" />
      <div><label htmlFor="equipment" className={labelClass}>Τύπος εξοπλισμού *</label>
        <select {...props('equipment')} onChange={e => change('equipment', e.target.value)} required><option value="">Επιλέξτε τύπο εξοπλισμού</option>{equipmentTypes.map(option => <option key={option}>{option}</option>)}</select>{error('equipment')}
      </div>
      <div><label htmlFor="service" className={labelClass}>Υπηρεσία <span className="font-normal text-muted">(προαιρετικό)</span></label><select {...props('service')} onChange={e => change('service', e.target.value)}><option value="">Χωρίς επιλογή</option>{services.map(({ title }) => <option key={title}>{title}</option>)}</select></div>
      <div><label htmlFor="center" className={labelClass}>Σημείο εξυπηρέτησης <span className="font-normal text-muted">(προαιρετικό)</span></label><select {...props('center')} onChange={e => change('center', e.target.value)}><option value="">Χωρίς προτίμηση</option>{points.map(({ name }) => <option key={name}>{name}</option>)}</select></div>
    </section>
    <section className="space-y-4 rounded-xl border border-line bg-surface p-4">
      <FormHeading step="02" title="Περιγραφή και προτεραιότητα" />
      <div><label htmlFor="problem" className={labelClass}>Περιγραφή προβλήματος *</label>
        <textarea {...props('problem', 'problem-hint')} rows={4} onChange={e => change('problem', e.target.value)} required minLength={10} maxLength={1000} placeholder="Π.χ. η αντλία κάνει θόρυβο κατά την εκκίνηση." />
        <div className="mt-1 flex flex-wrap justify-between gap-x-2 text-sm text-muted"><p id="problem-hint">Τουλάχιστον 10 χαρακτήρες</p><p aria-hidden="true">{draft.problem.length} / 1.000</p></div>{error('problem')}
      </div>
      <fieldset>
        <legend className={labelClass}>Προτεραιότητα *</legend>
        <div className="grid grid-cols-2 gap-2">
          {priorities.map(({ id, label }) => <button key={id} type="button" aria-pressed={draft.priority === id} onClick={() => change('priority', id)}
            className="flex min-h-12 items-center justify-center rounded-xl border border-[#9daab9] px-2 text-sm font-bold aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-canvas focus-visible:outline-ink">{label}</button>)}
        </div>
      </fieldset>
    </section>
    <section className="space-y-4 rounded-xl border border-line bg-surface p-4">
      <FormHeading step="03" title="Στοιχεία επικοινωνίας" />
      <div><label htmlFor="name" className={labelClass}>Ονοματεπώνυμο *</label><input {...props('name')} onChange={e => change('name', e.target.value)} autoComplete="name" required />{error('name')}</div>
      <div><label htmlFor="company" className={labelClass}>Εταιρεία / Εγκατάσταση <span className="font-normal text-muted">(προαιρετικό)</span></label><input {...props('company')} onChange={e => change('company', e.target.value)} autoComplete="organization" maxLength={120} placeholder="Π.χ. Βιομηχανία Δέλτα" /></div>
      <div><label htmlFor="email" className={labelClass}>Email *</label><input {...props('email')} onChange={e => change('email', e.target.value)} type="email" autoComplete="email" required />{error('email')}</div>
    </section>
    <button type="submit" className={`${primary} w-full`}>Δοκιμαστική υποβολή <ArrowRight size={18} aria-hidden="true" /></button>
  </form>
}

function fitPoints(map: L.Map) {
  map.fitBounds(L.latLngBounds(points.map(point => point.coords)), { padding: [48, 48], maxZoom: 13, animate: false })
}

function ServiceMap({ request, selected, setSelected }: { request: (center: string) => void; selected: number | null; setSelected: (index: number | null) => void }) {
  const container = useRef<HTMLDivElement>(null)
  const mapRef = useRef<L.Map | null>(null)
  const markers = useRef<L.Marker[]>([])
  const callback = useRef({ request, setSelected })
  const [tileError, setTileError] = useState(false)
  useEffect(() => { callback.current = { request, setSelected } }, [request, setSelected])
  useEffect(() => {
    if (!container.current) return
    const map = L.map(container.current, { scrollWheelZoom: false, zoomControl: false })
    fitPoints(map)
    mapRef.current = map
   const tiles = L.tileLayer(
  'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
  {
    maxZoom: 19,

    referrerPolicy: 'strict-origin-when-cross-origin',

    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
  }
)
 
tiles.on('loading', () => setTileError(false))
tiles.on('tileerror', () => setTileError(true))

tiles.addTo(map)
    tiles.on('loading', () => setTileError(false))
    tiles.on('tileerror', () => setTileError(true))
    tiles.addTo(map)
    markers.current = points.map((point, i) => {
      const content = document.createElement('div')
      content.className = 'min-w-44 space-y-2 text-sm text-ink'
      const name = document.createElement('strong')
      name.textContent = point.name
      const address = document.createElement('div')
      address.textContent = point.area
      const description = document.createElement('div')
      description.textContent = point.description
      const button = document.createElement('button')
      button.type = 'button'; button.textContent = 'Αίτημα υποστήριξης'; button.className = primary
      button.addEventListener('click', () => callback.current.request(point.name))
      const close = document.createElement('button')
      close.type = 'button'; close.textContent = 'Κλείσιμο'; close.className = 'flex min-h-11 items-center font-bold text-ink underline'
      close.addEventListener('click', () => { map.closePopup(); markers.current[i]?.getElement()?.focus() })
      content.append(name, address, description, button, close)
      const icon = L.divIcon({ className: '', html: `<span class="grid size-11 place-items-center rounded-full border-2 border-steel bg-signal text-steel shadow-lg"><svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 10c0 5-8 10-8 10S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></svg></span>`, iconSize: [44, 44], iconAnchor: [22, 22], popupAnchor: [0, -21] })
      return L.marker(point.coords, { icon, title: point.name, alt: point.name }).addTo(map)
        .bindPopup(content, { minWidth: 180, maxWidth: 230, closeButton: false })
        .on('click', () => callback.current.setSelected(i))
    })
    return () => { map.remove(); mapRef.current = null; markers.current = [] }
  }, [])
  useEffect(() => {
    if (selected !== null) {
      const map = mapRef.current
      const marker = markers.current[selected]
      if (map && marker && !marker.isPopupOpen()) {
        map.setView(points[selected].coords, Math.max(map.getZoom(), 11), { animate: false })
        marker.openPopup()
      }
    }
  }, [selected])
  function choose(i: number) {
    if (selected === i) {
      mapRef.current?.closePopup()
      setSelected(null)
      return
    }
    setSelected(i)
  }
  return <div data-map-theme="light" className="space-y-4 text-ink">
    <section aria-label="Διαδραστικός χάρτης της Ελλάδας" className="overflow-hidden rounded-2xl border border-line bg-surface">
      <div className="relative isolate">
        <div ref={container} className="h-[330px] bg-canvas [&_.leaflet-control-attribution]:text-xs [&_.leaflet-popup-content]:font-sans" />
        <div className="absolute top-3 left-3 z-[500] grid gap-1">
          {[{ label: 'Μεγέθυνση', text: '+', delta: 1 }, { label: 'Σμίκρυνση', text: '−', delta: -1 }].map(({ label, text, delta }) => <button key={label} type="button" aria-label={label} className="size-11 rounded-lg border border-line bg-surface text-xl font-bold text-ink shadow-sm hover:bg-canvas" onClick={() => { const map = mapRef.current; if (map) map.setZoom(map.getZoom() + delta, { animate: false }) }}>{text}</button>)}
        </div>
        <button type="button" className="absolute top-3 right-3 z-[500] flex min-h-11 items-center gap-2 rounded-lg border border-line bg-surface px-2.5 text-sm font-bold text-ink shadow-sm hover:bg-canvas" onClick={() => { const map = mapRef.current; if (map) { map.closePopup(); fitPoints(map); setSelected(null) } }}><Maximize size={16} aria-hidden="true" /> Όλα τα σημεία</button>
      </div>
      <p className="px-4 py-3 text-sm leading-6 text-muted" role="status">{tileError ? 'Μερικά τμήματα του χάρτη δεν φορτώθηκαν. Μπορείτε να επιλέξετε ένα σημείο από τη λίστα.' : 'Μετακινήστε τον χάρτη ή επιλέξτε ένα σημείο για να δείτε τις πληροφορίες του.'}</p>
    </section>
    <section aria-label="Λίστα σημείων" className="space-y-3">
      <h2 className="text-lg font-extrabold">Ενδεικτικά σημεία ({points.length})</h2>
      {points.map((point, i) => <article key={point.name} className={`rounded-xl border bg-surface p-3 ${selected === i ? 'border-signal' : 'border-line'}`}>
        <h3><button type="button" aria-expanded={selected === i} aria-controls={`point-${i}`} onClick={() => choose(i)} className="flex min-h-12 w-full items-center gap-3 rounded-lg text-left">
          <span className={`${iconTile} bg-signal-soft text-signal-ink`}><MapPin size={21} aria-hidden="true" /></span><span className="flex-1"><span className="block font-extrabold">{point.name}</span><span className="block text-sm font-normal text-muted">{point.area}</span></span><ChevronRight size={18} className={`shrink-0 ${selected === i ? 'rotate-90' : ''}`} aria-hidden="true" />
        </button></h3>
        <div id={`point-${i}`} hidden={selected !== i} className="mt-4 space-y-3 border-t border-line pt-3 text-sm text-muted">
          <p>{point.description}</p><p className="flex items-center gap-2"><Clock3 size={17} aria-hidden="true" /> {point.hours}</p>
          <button onClick={() => request(point.name)} className={`${primary} w-full`}>Αίτημα για αυτό το σημείο <ArrowRight size={17} aria-hidden="true" /></button>
        </div>
      </article>)}
    </section>
  </div>
}

function currentPage(): Page {
  if (window.location.hash === '#settings') return 'settings'
  return nav.find(item => `#${item.id}` === window.location.hash)?.id ?? 'home'
}

type Screen = { page: Page; highlighted?: string }
type NavigationEntry = Screen & { trail: Screen[] }

function readScreen(): NavigationEntry {
  const page = currentPage()
  const entry = window.history.state?.mechaCare as NavigationEntry | undefined
  return entry?.page === page ? entry : { page, trail: [] }
}

export default function App() {
  const [screen, setScreen] = useState(readScreen)
  const { page, highlighted } = screen
  const [preferences, setPreferences] = useState(loadPreferences)
  const [draft, setDraft] = useState(() => ({ ...initialDraft, ...preferences.contact }))
  const [selected, setSelected] = useState<number | null>(null)
  const main = useRef<HTMLElement>(null)
  const initial = useRef(true)
  useEffect(() => {
    const sync = () => setScreen(readScreen())
    window.addEventListener('popstate', sync)
    window.addEventListener('hashchange', sync)
    return () => { window.removeEventListener('popstate', sync); window.removeEventListener('hashchange', sync) }
  }, [])
  useEffect(() => {
    document.title = page === 'home' ? `${brand} — Βιομηχανική Συντήρηση` : `${page === 'settings' ? 'Ρυθμίσεις' : nav.find(item => item.id === page)?.label} | ${brand}`
    if (initial.current) { initial.current = false; return }
    main.current?.scrollTo(0, 0)
    main.current?.focus({ preventScroll: true })
  }, [page])
  function navigate(entry: NavigationEntry, replace = false) {
    const method = replace ? 'replaceState' : 'pushState'
    window.history[method]({ ...window.history.state, mechaCare: entry }, '', `#${entry.page}`)
    setScreen(entry)
  }
  function go(next: Page, info: Context = {}) {
    if (page === next) return
    if (next === 'support' && (info.service || info.center)) {
      setDraft(current => ({ ...current, service: info.service ?? current.service, center: info.center ?? current.center }))
    }
    navigate({ page: next, highlighted: info.highlighted, trail: [...screen.trail, { page, highlighted }] })
  }
  function back() {
    const previous = screen.trail.at(-1) ?? { page: 'home' as const }
    navigate({ ...previous, trail: screen.trail.slice(0, -1) }, true)
  }
  function savePreferences(next: typeof preferences) {
    setPreferences(next)
    try {
      localStorage.setItem(preferencesKey, JSON.stringify(next))
      return true
    } catch {
      return false
    }
  }
  function saveContact(contact: Contact) {
    setDraft(current => ({ ...current, ...contact }))
    return savePreferences({ ...preferences, contact })
  }
  return <div data-theme={preferences.theme} className="flex min-h-dvh justify-center bg-canvas text-ink min-[540px]:items-center min-[540px]:bg-surround min-[540px]:bg-[radial-gradient(#aebbc94d_1px,transparent_1px)] min-[540px]:bg-size-[20px_20px] min-[540px]:p-4">
    <div className="relative flex h-dvh w-full max-w-[480px] flex-col overflow-clip bg-canvas min-[540px]:h-[min(900px,calc(100dvh-32px))] min-[540px]:max-w-[436px] min-[540px]:rounded-[32px] min-[540px]:border-[7px] min-[540px]:border-steel min-[540px]:shadow-[0_24px_70px_-22px_#101d2b70]">
      <a href="#main-content" onClick={e => { e.preventDefault(); main.current?.focus() }} className="sr-only z-50 rounded-lg bg-surface px-4 py-3 focus:not-sr-only focus:absolute focus:top-2 focus:left-2">Μετάβαση στο περιεχόμενο</a>
      <header className="shrink-0 border-b border-[#314155] bg-steel pt-[env(safe-area-inset-top)] text-white">
        <div className="flex min-h-[66px] items-center justify-between gap-2 px-4">
          {page === 'home'
            ? <a href="#home" onClick={e => { e.preventDefault(); go('home') }} aria-label={`${brand} — Αρχική`} className="flex min-h-11 items-center rounded-lg"><Logo /></a>
            : <div className="flex items-center gap-2.5"><button type="button" onClick={back} className="grid size-11 shrink-0 place-items-center rounded-xl bg-[#23364b] hover:bg-[#354b63]" aria-label="Πίσω στην προηγούμενη οθόνη"><ArrowLeft size={22} aria-hidden="true" /></button><span className="text-lg font-extrabold tracking-[-.04em]">{brand}<span className="text-signal">.</span></span></div>}
          <button type="button" aria-label="Ρυθμίσεις" aria-pressed={page === 'settings'} onClick={() => page === 'settings' ? back() : go('settings')} className="grid size-11 shrink-0 place-items-center rounded-xl border border-[#4e6074] bg-[#23364b] text-white hover:bg-[#354b63] aria-pressed:border-signal aria-pressed:text-signal"><Settings size={22} aria-hidden="true" /></button>
        </div>
      </header>
      <main id="main-content" tabIndex={-1} ref={main} className="scrollbar-hidden min-h-0 flex-1 overflow-y-auto overscroll-y-contain px-4 pt-4 pb-5 focus:outline-none">
        {page === 'home' && <Home go={go} showService={title => go('services', { highlighted: title })} />}
        {page === 'services' && <><PageHeading index="01" title="Υπηρεσίες συντήρησης" description="Βρείτε την υπηρεσία που ταιριάζει στον εξοπλισμό σας." /><Services highlighted={highlighted} request={service => go('support', { service })} /></>}
        {page === 'support' && <><PageHeading index="02" title="Αίτημα υποστήριξης" description="Περιγράψτε το πρόβλημα. Τα πεδία με * είναι υποχρεωτικά." /><Support draft={draft} setDraft={setDraft} go={go} contact={preferences.contact} /></>}
        {page === 'map' && <><PageHeading index="03" title="Σημεία εξυπηρέτησης" description={`Εξερευνήστε ${points.length} ενδεικτικά σημεία στην Ελλάδα. Επιλέξτε έναν δείκτη ή ένα σημείο από τη λίστα.`} /><ServiceMap request={center => go('support', { center })} selected={selected} setSelected={setSelected} /></>}
        {page === 'settings' && <><PageHeading index="04" title="Ρυθμίσεις" description="Άλλαξε την εμφάνιση και όρισε τα στοιχεία που θα συμπληρώνονται αυτόματα." /><Preferences theme={preferences.theme} contact={preferences.contact} setTheme={theme => savePreferences({ ...preferences, theme })} saveContact={saveContact} /></>}
      </main>
      <nav aria-label="Κύρια πλοήγηση" className="grid shrink-0 grid-cols-4 gap-1 border-t border-line bg-surface px-2 pt-1.5 pb-[calc(6px+env(safe-area-inset-bottom))]">{nav.map(entry => <NavLink key={entry.id} entry={entry} page={page} go={go} />)}</nav>
    </div>
  </div>
}
