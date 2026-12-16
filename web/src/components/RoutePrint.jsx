// Small, original banknote engravings. The bridge, arch and tower change with the payout route.
const landmarks = {
  GHS: <>
    <path d="M-74 26h148M-64 21H64M-52 16H52M-44 15v-43h88v43M-24 15v-20a24 16 0 0 1 48 0v20M-52-28H52l-6-6h-92z" />
    <path fill="currentColor" d="M0-53l3 7h8l-6 5 2 7-7-4-7 4 2-7-6-5h8z" />
    {[-38,-32,32,38].map(x => <path key={x} d={`M${x} 14v-35`} />)}
  </>,
  NGN: <>
    <path d="M-78 9H78M-78 14H78M-44 14v10M44 14v10M-10 24L-3-48h6l7 72M-78 27H78" />
    {[-1,1].flatMap(s => Array.from({ length: 7 }, (_, i) =>
      <path key={s * (i + 1)} d={`M${s * 4} ${-44 + i * 5}L${s * (76 - i * 9)} 9`} />))}
  </>,
  KES: <>
    <path d="M-76 24h152M-67 22v-26h18v26M-45 22v-43h22v43M-14 22v-61h28v61M-19-39h38l-6-7h-26zM0-46v-9M23 22v-32h12v-18h12v50M52 22v-14h13v14" />
    {Array.from({ length: 11 }, (_, i) => <path key={i} d={`M-12 ${i * 5 - 34}h24`} />)}
  </>,
};

export default function RoutePrint({ from, to }) {
  return <svg className="routePrint" viewBox="0 0 470 152" aria-hidden="true" fill="none">
    <g stroke="#b4d6c7" strokeWidth=".85">
      {Array.from({ length: 23 }, (_, i) => <path key={i} d={`M2 ${96 + i} C108 ${-102 + i * 9} 135 ${200 - i * 7} 246 ${65 + i * 2} S408 ${17 + i * 4} 468 70`} />)}
    </g>
    <g transform="translate(316 74)" stroke="currentColor">
      <g className="intaglio">
        <circle r="70" fill="#eef8f1" strokeWidth="1.3" />
        {Array.from({ length: 36 }, (_, i) => <ellipse key={i} rx="42" ry="67" transform={`rotate(${i * 5})`} strokeWidth=".52" opacity=".7" />)}
        <circle r="54" fill="white" />
        <g strokeWidth="2.1" strokeLinejoin="round" transform="scale(.73)">
          {landmarks[to] || <><circle r="34"/><ellipse rx="15" ry="34"/><path d="M-34 0h68M-31-14h62M-31 14h62"/></>}
        </g>
        <text stroke="none" fill="currentColor" y="39" textAnchor="middle">{to}</text>
      </g>
    </g>
    <path stroke="#00654c" className="trace" pathLength="1" strokeWidth="2.6" d="M45 95C105 -25 171 136 246 74" />
    <circle cx="45" cy="95" r="7" fill="#00654c" stroke="white" strokeWidth="3" />
    <circle cx="246" cy="74" r="7" fill="#00654c" stroke="white" strokeWidth="3" />
    <text x="25" y="143" fill="currentColor">{from}</text>
  </svg>;
}
