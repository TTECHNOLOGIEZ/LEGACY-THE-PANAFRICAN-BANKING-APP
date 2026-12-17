const destinations = { GHS: [-0.19, 5.56], NGN: [3.38, 6.52], KES: [36.82, -1.29] };
const africa = [[-17,15],[-10,29],[-5,36],[10,37],[12,33],[25,32],[33,31],[43,12],[51,12],[42,-2],[40,-14],[35,-19],[33,-27],[19,-35],[12,-18],[13,-9],[9,1],[9,5],[1,6],[-9,4]];
function project([longitude, latitude]) {
  const radians = Math.PI / 180;
  const lat = latitude * radians;
  return [190 + 132 * Math.cos(lat) * Math.sin((longitude + 14) * radians), 145 - 132 * Math.sin(lat)];
}

export default function RouteGlobe({ code }) {
  const [x, y] = project(destinations[code]);
  const source = project([-74, 40.71]);
  return <svg viewBox="0 0 380 290" aria-hidden="true" fill="none">
    <g stroke="#437c70">
      <circle cx="190" cy="145" r="132" />
      {[34, 66, 94, 114, 127].map(r => <ellipse key={r} cx="190" cy="145" rx={r} ry="132" />)}
      {[-120,-90,-60,-30,0,30,60,90,120].map(d => {
        const span = Math.sqrt(132 ** 2 - d ** 2);
        return <path key={d} d={`M${190-span} ${145+d}h${2*span}`} />;
      })}
      <polygon points={africa.map(project).join(' ')} fill="#286954" stroke="#91c7ae" />
    </g>
    <path key={code} className="thread" pathLength="1" stroke="#dcfe92" strokeWidth="2.5" d={`M${source} Q185 5 ${x} ${y}`} />
    <circle cx={source[0]} cy={source[1]} r="5" fill="white" />
    <text x={source[0]-15} y={source[1]-13} fill="white">USD</text>
    <circle cx={x} cy={y} r="10" stroke="#dcfe92" />
    <circle cx={x} cy={y} r="5" fill="#dcfe92" />
    <text x={x} y={y+32} textAnchor="middle" fill="white">{code}</text>
  </svg>;
}
