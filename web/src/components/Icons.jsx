// One family: 1.6px strokes, open shapes, and a single solid point that marks where things arrive.
const paths = {
  send: <><path d="M4 18C4 9 10 5 17.5 5.5" /><circle cx="19" cy="6" r="2.2" /><path d="M4 21h16" /></>,
  overview: <><path d="M12 3a9 9 0 1 0 9 9" /><path d="M12 12V3" /><path d="M12 12h9" /><circle cx="17.5" cy="6.5" r="2.2" /></>,
  wallet: <><path d="M4 7.5h15a1.5 1.5 0 0 1 1.5 1.5v9a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 18V6A1.5 1.5 0 0 1 5 4.5h11" /><circle cx="16" cy="13.5" r="2.2" /></>,
  studio: <><path d="M5 18.5a9 9 0 1 1 14 0" /><path d="M12 13l4-5" /><circle cx="12" cy="14" r="2.2" /></>,
  sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2.5v2M12 19.500v2M2.500 12h2M19.500 12h2M5.300 5.300l1.400 1.400M17.300 17.300l1.400 1.400M18.700 5.300l-1.400 1.400M6.700 17.300l-1.400 1.400" /></>,
  moon: <><path d="M20 14.500A8.500 8.500 0 1 1 9.500 4a7 7 0 0 0 10.500 10.500z" /></>,
};

export default function Icon({ name, size = 22 }) {
  return <svg className={`icon icon-${name}`} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}
