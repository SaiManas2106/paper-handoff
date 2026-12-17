import { Scissors } from 'lucide-react'
import type { CheckedHandoff, Side } from './handoffs'

function RoleCard({ record, side }: { record: CheckedHandoff; side: Side }) {
  const { id, revision, sender, receiver, title, action, channel, destination } = record
  const sending = side === 'sender'
  return (
    <article className="role-card">
      <header>
        <strong>Paper Handoff · Public library</strong>
        <span>Fictional drill demo</span>
      </header>
      <div className="card-title">
        <div>
          <p>{sending ? 'Sender' : 'Receiver'} card · {record[side]}</p>
          <h1>{title}</h1>
        </div>
        <strong>{id} · Rev {revision}</strong>
      </div>
      <p className="action">{action}</p>
      <dl>
        <div><dt>Sender</dt><dd>{sender}</dd></div>
        <div><dt>Receiver</dt><dd>{receiver}</dd></div>
        <div><dt>Channel</dt><dd>{channel}</dd></div>
        <div><dt>Destination</dt><dd>{destination}</dd></div>
      </dl>
      <p className="instruction">{sending
        ? `Write the details on paper, label it “${receiver}” and leave it at the ${destination}.`
        : `Collect the note marked “${receiver}” at the ${destination} and check the details.`}</p>
      <footer>Before the drill, check that both cards have the same handoff ID and revision.</footer>
    </article>
  )
}

export function PrintCards({ record }: { record: CheckedHandoff }) {
  return (
    <div className="print-sheet">
      <RoleCard record={record} side="sender" />
      <div className="cut" aria-hidden="true"><Scissors size={16} /></div>
      <RoleCard record={record} side="receiver" />
    </div>
  )
}
