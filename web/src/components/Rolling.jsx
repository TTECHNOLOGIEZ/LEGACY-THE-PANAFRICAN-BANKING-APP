const DIGITS = '0123456789'.split('');

// Digits roll into place like a date wheel. Assistive tech reads the plain value.
export default function Rolling({ value }) {
  return <span className='rolling'>
    <span className='sr'>{value}</span>
    <span aria-hidden='true'>{value.split('').map((char, i) => {
      const place = value.length - i;
      return /\d/.test(char)
        ? <span className='reel' key={place}><span style={{ '--digit': char }}>{DIGITS.map((d) => <i key={d}>{d}</i>)}</span></span>
        : <span key={place}>{char}</span>;
    })}</span>
  </span>;
}
