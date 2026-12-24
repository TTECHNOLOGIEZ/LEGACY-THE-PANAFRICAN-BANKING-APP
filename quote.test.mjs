import test from 'node:test';
import assert from 'node:assert/strict';
import {quote} from './quote.mjs';
for (const [amount, cents] of [['1',0],['9999.99',0],['10000',1],['100000',10],['999999.99',99],['1000000',100],['1000000.01',100],['10000000',100]]) {
 test(`partner commission on ${amount} USD is ${cents} cents`,()=>{
  const on=quote(amount), off=quote(amount,false);
  assert.equal(on.commission,cents);
  assert.deepEqual(off,{...on, commission:0});
 });
}
test('million-dollar receipt',()=>assert.deepEqual(quote('1000000'),{usd:100000000,eur:92000000,commission:100,rate:{eurPer100Usd:92,source:'illustrative',indicative:true}}));
test('every quote is labelled indicative',()=>{for(const n of ['1','10000','1000000','10000000'])assert.equal(quote(n).rate.indicative,true);});
test('reject invalid inputs',()=>{for(const n of ['','-1','1e6','1.001','10000000.01','0'])assert.throws(()=>quote(n));});
test('repeated quotes are deterministic',()=>{const first=quote('10000000');for(let i=0;i<100;i++)assert.deepEqual(quote('10000000'),first);});
