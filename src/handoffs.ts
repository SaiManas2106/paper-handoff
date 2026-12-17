export const desks = ['Front Desk', 'Events Desk'] as const
export const teamsRoom = 'Library events'
export const channels = ['Paper', 'Teams'] as const

export type Desk = (typeof desks)[number]
export type Side = 'sender' | 'receiver'
export type Entry = {
  channel: (typeof channels)[number] | ''
  destination: Desk | typeof teamsRoom | ''
}

export type Handoff = {
  id: string
  title: string
  action: string
  sender: 'Front Desk' | 'Events Team'
  receiver: 'Front Desk' | 'Events Team'
  revision: number
  entries: Record<Side, Entry>
}

export const initialHandoffs: Handoff[] = [
  {
    id: 'PH-01',
    title: 'Room change',
    action: 'Share the event name, start time and new room number.',
    sender: 'Front Desk',
    receiver: 'Events Team',
    revision: 1,
    entries: {
      sender: { channel: 'Paper', destination: 'Front Desk' },
      receiver: { channel: 'Teams', destination: teamsRoom },
    },
  },
  {
    id: 'PH-02',
    title: 'Equipment request',
    action: 'List the equipment needed, the event room and the setup time.',
    sender: 'Events Team',
    receiver: 'Front Desk',
    revision: 1,
    entries: {
      sender: { channel: 'Paper', destination: 'Events Desk' },
      receiver: { channel: 'Paper', destination: 'Events Desk' },
    },
  },
  {
    id: 'PH-03',
    title: 'Schedule confirmation',
    action: 'Confirm the event date, start time and end time.',
    sender: 'Front Desk',
    receiver: 'Events Team',
    revision: 1,
    entries: {
      sender: { channel: 'Teams', destination: teamsRoom },
      receiver: { channel: 'Teams', destination: teamsRoom },
    },
  },
]

export function destinations(channel: Entry['channel']): readonly string[] {
  if (channel === 'Paper') return desks
  if (channel === 'Teams') return [teamsRoom]
  return []
}

export function editEntry(handoff: Handoff, side: Side, entry: Entry): Handoff {
  const previous = handoff.entries[side]
  if (entry.channel === previous.channel && entry.destination === previous.destination) {
    return handoff
  }
  return {
    ...handoff,
    revision: handoff.revision + 1,
    entries: { ...handoff.entries, [side]: entry },
  }
}

// Only a successful comparison can supply the single route used on both cards.
export type CheckedHandoff = Omit<Handoff, 'entries'> & { channel: 'Paper'; destination: Desk }
export type Comparison =
  | { kind: 'incomplete'; unavailable: boolean }
  | { kind: 'channel'; unavailable: true }
  | { kind: 'destination'; unavailable: false }
  | { kind: 'unavailable'; unavailable: true }
  | { kind: 'match'; unavailable: false; record: CheckedHandoff }

export function compare({ entries, ...details }: Handoff): Comparison {
  const { sender, receiver } = entries
  const unavailable = sender.channel === 'Teams' || receiver.channel === 'Teams'
  if (![sender, receiver].every(entry => destinations(entry.channel).includes(entry.destination))) {
    return { kind: 'incomplete', unavailable }
  }
  if (sender.channel !== receiver.channel) return { kind: 'channel', unavailable: true }
  if (sender.channel === 'Teams') return { kind: 'unavailable', unavailable: true }
  if (sender.destination !== receiver.destination) return { kind: 'destination', unavailable: false }

  const destination = desks.find(desk => desk === sender.destination)
  if (!destination) return { kind: 'incomplete', unavailable }
  return { kind: 'match', unavailable: false, record: { ...details, channel: 'Paper', destination } }
}
