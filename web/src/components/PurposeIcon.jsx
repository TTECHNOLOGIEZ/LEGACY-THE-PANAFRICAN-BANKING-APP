const paths = {
  education: 'M3 9l9-4 9 4-9 4zM7 11v5q5 4 10 0v-5M21 9v6',
  healthcare: 'M12 21C5 16 3 12 3 8.5A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 9 1.500C21 12 19 16 12 21zM12 10v5M9.500 12.500h5',
  groceries: 'M4 9h16l-2 11H6zM8 9q0-5 4-5t4 5',
  electricity: 'M13 3L5 14h6l-1 7 9-12h-6z',
  water: 'M12 3q7 8 7 12a7 7 0 0 1-14 0q0-4 7-12zM9 16q1 2.500 3.500 2.500',
  rent: 'M4 11l8-7 8 7v9H4zM10 20v-6h4v6',
  transportation: 'M4 6h16v11H4zM4 12h16M7.500 17v2.500M16.500 17v2.500',
  'family-support': 'M8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM17 12a2.400 2.400 0 1 0 0-4.800 2.400 2.400 0 0 0 0 4.800zM2.500 20q0-6 5.500-6t5.500 6M15 15q6-1 6.500 5',
  'housing-construction': 'M3 20h18M5 20V10h6v10M11 20V5h8v15M14 8.500h2M14 12h2M14 15.500h2',
  'business-support': 'M3 8h18v12H3zM8 8V5h8v3M3 13h18M12 12v2',
  'community-projects': 'M12 4v4M5 20v-5q0-7 7-7t7 7v5M3 20h18M9.500 20v-4q0-2.500 2.500-2.500t2.500 2.500v4',
};

export default function PurposeIcon({ id }) {
  return <svg className='purposeIcon' viewBox='0 0 24 24' width='28' height='28' fill='none' stroke='currentColor' strokeWidth='1.4' strokeLinejoin='round' strokeLinecap='round' aria-hidden='true'><path d={paths[id]} /></svg>;
}
