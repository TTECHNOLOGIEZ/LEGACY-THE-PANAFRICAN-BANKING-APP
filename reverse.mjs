import {quote} from './quote.mjs';
export function reverse(input){
 if(!/^\d{1,7}(\.\d{1,2})?$/.test(input)) throw Error('Enter euros with at most two decimal places.');
 const [d,c='']=input.split('.'); const target=Number(d)*100+Number(c.padEnd(2,'0'));
 if(target<1||target>920000000) throw Error('Enter €0.01 to €9,200,000.00.');
 // Invert half-up rounding: floor((92 * cents + 50) / 100) >= target.
 const cents=Math.max(100,Math.ceil((100*target-50)/92));
 return quote((cents/100).toFixed(2));
}
