import { useMemo, useState } from 'react';
import { ACCOUNT_LIMITS, DEMO_NOTICE } from '../lib/legacyConfig.js';
export const path = '#business';
export const title = 'Business transfers';
const roles = ['Owner', 'Payment preparer', 'Payment approver', 'Accountant / Read-only'];
const groups = ['Employees', 'Contractors', 'Suppliers', 'Project beneficiaries', 'Volunteers', 'Other recipients'];
export default function Business() {
  const [rows, setRows] = useState([]);
  const [recipient, setRecipient] = useState('');
  const [amount, setAmount] = useState('');
  const [purpose, setPurpose] = useState('');
  const [schedule, setSchedule] = useState('one-off');
  const [role, setRole] = useState(roles[0]);
  const total = useMemo(() => rows.reduce((sum, row) => sum + row.amount, 0), [rows]);
  function add(event) {
    event.preventDefault();
    const value = Number(amount);
    if (!recipient.trim() || !purpose.trim() || !(value > 0) || value > ACCOUNT_LIMITS.business.perTransfer) return;
    setRows([{ id: `PAY-${rows.length + 1}`, recipient: recipient.trim(), amount: value, purpose: purpose.trim(), schedule, status: 'Draft' }, ...rows]);
    setRecipient(''); setAmount(''); setPurpose('');
  }
  return <><p>{DEMO_NOTICE} Business payment execution is disabled until provider and compliance approval.</p>
    <div className='sheetGrid'><section><h2>Create payment</h2><form onSubmit={add}>
      <label>Recipient <input required value={recipient} onChange={e => setRecipient(e.target.value)} placeholder='Fictional recipient' /></label>
      <label>Amount (EUR) <input required type='number' min='0.01' max={ACCOUNT_LIMITS.business.perTransfer} step='0.01' value={amount} onChange={e => setAmount(e.target.value)} /></label>
      <label>Purpose <input required value={purpose} onChange={e => setPurpose(e.target.value)} placeholder='Project or payment purpose' /></label>
      <label>Schedule <select value={schedule} onChange={e => setSchedule(e.target.value)}><option value='one-off'>Single payment</option><option value='weekly'>Weekly instruction</option><option value='monthly'>Monthly instruction</option><option value='custom'>Custom date</option></select></label>
      <button>Add to review</button></form></section><section><h2>Approval role</h2><select value={role} onChange={e => setRole(e.target.value)}>{roles.map(item => <option key={item}>{item}</option>)}</select><p>Selected role: {role}</p><h3>Recipient groups</h3>{groups.map(group => <button type='button' key={group}>{group}</button>)}</section></div>
    <section><h2>Payment review · {rows.length} items · EUR {total.toFixed(2)}</h2>{rows.length === 0 && <p>Add payments to review duplicates, purposes, schedules and total amount before confirmation.</p>}{rows.map(row => <article key={row.id}><h3>{row.id} · {row.recipient}</h3><p>EUR {row.amount.toFixed(2)} · {row.purpose} · {row.schedule} · {row.status}</p><button type='button' onClick={() => setRows(rows.filter(item => item.id !== row.id))}>Remove draft</button></article>)}</section></>;
}
