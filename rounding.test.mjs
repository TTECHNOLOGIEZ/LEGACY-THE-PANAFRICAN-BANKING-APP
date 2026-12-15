import test from 'node:test';import assert from 'node:assert/strict';import {quote} from './quote.mjs';
test('92/100 rate: nearest reachable fractions around a half cent',()=>{assert.equal(quote('1.19').eur,109);assert.equal(quote('1.06').eur,98);for(let cents=100;cents<10100;cents++){const expected=Number((BigInt(cents)*92n+50n)/100n);assert.equal(quote((cents/100).toFixed(2)).eur,expected);}});
