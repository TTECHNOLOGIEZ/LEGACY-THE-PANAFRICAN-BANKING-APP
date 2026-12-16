import test from 'node:test';
import assert from 'node:assert/strict';
import { helpTopic } from './help.js';
for (const [question, expected] of [
  ['I lost my CARD, is there a fee?', 'cards'],
  ['Transfer fees?', 'costs'],
  ['Download a transfer statement', 'statements'],
  ['generate a postcard', undefined],
  ['Open savings', 'vaults'],
  ['Sending money', 'studio']
]) test(question, () => assert.equal(helpTopic(question), expected));
