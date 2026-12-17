import { useState } from 'react'
import {
  ArrowRight, Ban, CalendarCheck, ChevronDown, ChevronRight, CircleCheck, CircleDashed,
  DoorOpen, FileText, Hash, Inbox, LibraryBig, LockKeyhole, MapPin, MessagesSquare,
  Printer, Projector, RotateCcw, Send, TriangleAlert, WifiOff,
} from 'lucide-react'
import {
  channels, compare, destinations, editEntry, initialHandoffs,
  type Comparison, type Entry, type Handoff, type Side,
} from './handoffs'
import { PrintCards } from './PrintCards'

const statuses = {
  channel: { icon: TriangleAlert, label: 'Mismatch', heading: 'Channel mismatch' },
  destination: { icon: TriangleAlert, label: 'Mismatch', heading: 'Destination mismatch' },
  unavailable: { icon: Ban, label: 'Unavailable', heading: 'Channel unavailable' },
  incomplete: { icon: CircleDashed, label: 'Incomplete', heading: 'Incomplete entry' },
  match: { icon: CircleCheck, label: 'Match', heading: 'Entries match in this scenario' },
}
const handoffIcons = [DoorOpen, Projector, CalendarCheck]

function HandoffList({ items, selected, onSelect }: {
  items: Handoff[]
  selected: number
  onSelect: (index: number) => void
}) {
  const checks = items.map(compare)
  const count = checks.filter(check => check.kind === 'match').length
  return (
    <nav className="panel handoffs" aria-label="Handoffs">
      <div className="list-heading">
        <h2>Handoffs</h2>
        <span>{count} of {items.length} matched</span>
      </div>
      {items.map((item, index) => {
        const { kind } = checks[index]
        const { icon: Icon, label } = statuses[kind]
        const Illustration = handoffIcons[index]
        return (
          <button key={item.id} className="handoff" aria-current={index === selected}
            onClick={() => onSelect(index)} aria-controls="review">
            <Illustration className="row-icon" size={23} />
            <span className="row-title">{item.title}</span>
            <span className={`status ${kind}`}><Icon size={15} />{label}</span>
            <ChevronRight className="chevron" size={18} />
          </button>
        )
      })}
    </nav>
  )
}

function EntryFields({ side, handoff, onEdit }: {
  side: Side
  handoff: Handoff
  onEdit: (entry: Entry) => void
}) {
  const { channel, destination } = handoff.entries[side]
  const sending = side === 'sender'
  const SideIcon = sending ? Send : Inbox
  const ChannelIcon = channel === 'Teams' ? MessagesSquare : FileText
  const DestinationIcon = channel === 'Teams' ? Hash : MapPin
  return (
    <fieldset className="entry">
      <legend className="sr-only">{sending ? 'Sender' : 'Receiver'} – {handoff[side]}</legend>
      <div className="team" aria-hidden="true">
        <span className="team-icon"><SideIcon size={22} /></span>
        <div>
          <div className="team-side">{side}</div>
          <h3>{handoff[side]}</h3>
        </div>
      </div>
      <label>
        Channel
        <span className="select-wrap">
          <ChannelIcon size={18} />
          <select required value={channel} onChange={event => {
            const next = event.target.value as Entry['channel']
            onEdit({ channel: next, destination: '' })
          }}>
            <option value="">Choose…</option>
            {channels.map(value => <option key={value}>{value}</option>)}
          </select>
          <ChevronDown size={17} />
        </span>
      </label>
      <label>
        Destination
        <span className="select-wrap">
          <DestinationIcon size={18} />
          <select required disabled={!channel} value={destination} onChange={event =>
            onEdit({ channel, destination: event.target.value as Entry['destination'] })}>
            <option value="">{channel === 'Paper' ? 'Choose desk' : 'Choose…'}</option>
            {destinations(channel).map(value => <option key={value}>{value}</option>)}
          </select>
          <ChevronDown size={17} />
        </span>
      </label>
    </fieldset>
  )
}

function explanation(check: Comparison, item: Handoff) {
  const { sender, receiver, entries } = item
  switch (check.kind) {
    case 'channel':
      return `${sender} uses ${entries.sender.channel}, but ${receiver} expects ${entries.receiver.channel}.`
    case 'destination':
      return `Both chose Paper. The sender chose ${entries.sender.destination}, but the receiver chose ${entries.receiver.destination}.`
    case 'unavailable':
      return 'Both entries use Teams.'
    case 'incomplete': {
      const missing = (['sender', 'receiver'] as const).flatMap(side => {
        const { channel, destination } = entries[side]
        if (!channel) return [`a channel for ${item[side]}`]
        if (!destination) return [`a destination for ${item[side]}`]
        return []
      })
      return `Select ${missing.join(' and ')}.`
    }
    case 'match':
      return `Both teams chose ${check.record.channel} at the ${check.record.destination}. Print one card for each team.`
  }
}

function Result({ check, item }: { check: Comparison; item: Handoff }) {
  const { heading, icon: Icon } = statuses[check.kind]
  return (
    <div role="status" aria-atomic="true" className={`result ${check.kind}`}>
      <Icon size={21} />
      <div>
        <h3>{heading}</h3>
        <p>{explanation(check, item)}{check.unavailable &&
          <span className="outage"> <strong>Teams is unavailable</strong> during this outage.</span>}</p>
      </div>
    </div>
  )
}

export function App() {
  const [items, setItems] = useState(initialHandoffs)
  const [selected, setSelected] = useState(0)
  const item = items[selected]
  const check = compare(item)
  const matched = check.kind === 'match'

  function update(side: Side, entry: Entry) {
    setItems(current => current.map((row, i) => i === selected ? editEntry(row, side, entry) : row))
  }

  return (
    <>
      <div className="screen">
        <header className="masthead">
          <div className="wrap header-inner">
            <div className="brand"><img src="/mark.svg" width="38" height="38" alt="" />Paper Handoff</div>
            <span className="demo-label">Fictional drill demo</span>
            <button type="button" className="reset" onClick={() => {
              setItems(initialHandoffs)
              setSelected(0)
            }}>
              <RotateCcw size={16} /> Reset demo
            </button>
          </div>
        </header>
        <main className="wrap">
          <div className="hero">
            <div>
              <p className="eyebrow"><LibraryBig size={17} /> Public library <span /> IT outage drill</p>
              <h1>Handoff review</h1>
              <p className="intro">Compare both teams’ entries and print matching role cards.</p>
            </div>
            <img className="library" src="/library.svg" alt="" />
          </div>
          <div className="workspace">
            <HandoffList items={items} selected={selected} onSelect={setSelected} />
            <section id="review" className="panel review" aria-labelledby="selected-title">
              <div className="review-heading">
                <h2 id="selected-title">{item.title}</h2>
                <span className="reference">{item.id} <span>·</span> Rev {item.revision}</span>
              </div>
              <div className="fields">
                <EntryFields handoff={item} side="sender" onEdit={entry => update('sender', entry)} />
                <div className="connector" aria-hidden="true"><ArrowRight size={20} /></div>
                <EntryFields handoff={item} side="receiver" onEdit={entry => update('receiver', entry)} />
              </div>
              <Result check={check} item={item} />
              <div className="actions">
                <p>{matched
                  ? 'Two cards · Print or save as PDF'
                  : <><LockKeyhole size={15} />Resolve issues to print</>}</p>
                <button className="print-button" disabled={!matched}
                  onClick={() => { if (matched) window.print() }}>
                  <Printer size={18} /> Print role cards
                </button>
              </div>
            </section>
            <aside className="scenario">
              <WifiOff size={19} />
              <div>
                <h2>IT outage scenario</h2>
                <p>Teams is unavailable. Agree on a paper drop-off desk and print both cards before the drill.</p>
              </div>
            </aside>
          </div>
        </main>
      </div>
      {matched && <PrintCards record={check.record} />}
    </>
  )
}
