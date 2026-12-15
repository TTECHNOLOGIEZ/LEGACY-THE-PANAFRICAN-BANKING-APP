import test from 'node:test';
import assert from 'node:assert/strict';
import {quote} from './quote.mjs';
test('partner pays separately at every tested size',()=>{for(const n of ['1','100.99','1000000','10000000']){const a=quote(n),b=quote(n,false);assert.equal(a.usd,b.usd);assert.equal(a.eur,b.eur);assert.equal(b.commission,0)}assert.deepEqual(quote('1000000'),{usd:100000000,eur:92000000,commission:10000})});
test('reject invalid inputs',()=>{for(const n of ['','-1','1e6','1.001','10000000.01','0'])assert.throws(()=>quote(n))});
test('repeated maximum-size quotes do not consume a daily or weekly allowance',()=>{const first=quote('10000000'); for(let i=0;i<100;i++) assert.deepEqual(quote('10000000'),first);});
