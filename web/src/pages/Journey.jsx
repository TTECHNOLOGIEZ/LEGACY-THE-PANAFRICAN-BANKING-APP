import JourneyView from '../journey/JourneyView.jsx';
import '../journey/journey.css';

export const title = 'Transfer journey';
export const path = '#journey';

export default function Journey({ active }) {
  return <JourneyView active={active} />;
}
