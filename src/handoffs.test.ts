import { describe, expect, it } from 'vitest'
import { compare, editEntry, initialHandoffs, type Entry } from './handoffs'

const [room, equipment, schedule] = initialHandoffs
const front: Entry = { channel: 'Paper', destination: 'Front Desk' }
const events: Entry = { channel: 'Paper', destination: 'Events Desk' }

describe('IT outage comparison', () => {
  it('flags both the disagreement and the unavailable channel in either direction', () => {
    expect(compare(room)).toEqual({ kind: 'channel', unavailable: true })
    expect(compare({ ...room, entries: { sender: room.entries.receiver, receiver: front } }))
      .toEqual({ kind: 'channel', unavailable: true })
  })

  it('rejects two paper entries with different desks', () => {
    expect(compare(editEntry(room, 'receiver', events)))
      .toEqual({ kind: 'destination', unavailable: false })
  })

  it('produces just one checked route for an exact match', () => {
    const { entries, ...details } = equipment
    expect(compare(equipment)).toEqual({
      kind: 'match', unavailable: false, record: { ...details, ...entries.sender },
    })
  })

  it('blocks shared Teams even when the destinations match', () => {
    expect(compare(schedule)).toEqual({ kind: 'unavailable', unavailable: true })
  })

  it.each<Entry>([
    { channel: '', destination: '' },
    { channel: '', destination: 'Front Desk' },
    { channel: 'Paper', destination: '' },
    { channel: 'Teams', destination: '' },
    { channel: 'Paper', destination: 'Library events' },
    { channel: 'Teams', destination: 'Events Desk' },
  ])('cannot pass incomplete or inconsistent entries ($channel / $destination)', entry => {
    for (const entries of [{ sender: entry, receiver: entry }, { sender: entry, receiver: front },
      { sender: events, receiver: entry }]) {
      const result = compare({ ...room, entries })
      expect(result.kind).toBe('incomplete')
      expect(result).not.toHaveProperty('record')
    }
  })

  it('keeps the other entry independent and revises only the edited handoff', () => {
    const mismatch = editEntry(room, 'receiver', events)
    expect(mismatch.entries.sender).toEqual(front)
    expect(room.entries.receiver.channel).toBe('Teams')
    expect(editEntry(mismatch, 'receiver', events)).toBe(mismatch)
    const result = compare(editEntry(mismatch, 'sender', events))
    expect(result).toMatchObject({
      kind: 'match',
      record: { id: 'PH-01', revision: 3, destination: 'Events Desk' },
    })
    expect(equipment.revision).toBe(1)
  })
})
