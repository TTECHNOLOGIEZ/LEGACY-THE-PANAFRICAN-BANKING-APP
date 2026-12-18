import { useState } from 'react';
export const title = 'Get started';
export const path = '#welcome';
const choices = [
  ['Compare transfers', '#costs', 'Compare three payouts for one USD amount.'],
  ['Manage a sample wallet', '#wallet', 'Explore balances in three currencies.'],
  ['Prepare an invoice', '#business', 'Draft an invoice without sending it.'],
];
export default function Welcome() {
  const [choice, choose] = useState(0);
  const [ready, confirm] = useState(false);
  const [label, href, description] = choices[choice];
  return <>
    <fieldset><legend>What do you want to try?</legend>
      {choices.map(([name], index) => <label key={name}>
        <input type="radio" name="goal" checked={index === choice} onChange={() => choose(index)} /> {name}
      </label>)}
    </fieldset>
    <p role="status">{description}</p>
    <label><input type="checkbox" checked={ready} onChange={e => confirm(e.target.checked)} /> I’ll use fictional details only.</label>
    {ready && <p><a href={href}>{label} →</a></p>}
    <p>No bank account is opened. For optional preference sign-in, check <a href="#account">Account</a>.</p>
  </>;
}
