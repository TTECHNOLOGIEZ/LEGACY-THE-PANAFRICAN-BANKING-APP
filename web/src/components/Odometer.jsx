import './odometer.css';

// Digits turn like the date wheel of a watch. Screen readers get the plain text once.
export default function Odometer({ text }) {
  const characters = [...text];
  return <span className="odo">
    <span className="sr">{text}</span>
    <span className="odoWheels" aria-hidden="true">{characters.map((c, i) => {
      const place = characters.length - i;
      return /\d/.test(c)
        ? <span className="odoSlot" key={place}><span className="odoWheel" style={{ '--d': Number(c), '--w': place }}>{[...'0123456789'].map((n) => <i key={n}>{n}</i>)}</span></span>
        : <span key={`${place}${c}`}>{c}</span>;
    })}</span>
  </span>;
}
