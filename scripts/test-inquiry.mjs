import assert from 'node:assert/strict';
import { sendInquiry } from '../src/lib/inquiry.mjs';

const fields = new FormData();
const details = {
  name: 'Test Customer', phone: '+91 0000000000', email: 'test@example.com',
  material: 'White Marble', message: 'Quote for a 24-inch moorti & delivery'
};
for (const [name, value] of Object.entries(details)) fields.set(name, value);
fields.set('access_key', 'untrusted');
fields.set('redirect', 'https://example.com');

for (const product of ['', 'Ganesha']) {
  const result = await sendInquiry(' test-key ', fields, product, async (url, options) => {
    assert.equal(url, 'https://api.web3forms.com/submit');
    assert.equal(options.method, 'POST');
    const body = JSON.parse(options.body);
    assert.equal(body.access_key, 'test-key');
    assert.equal(body.product, product || 'Custom commission');
    assert.match(body.subject, product ? /quote/ : /moorti/);
    assert(!('redirect' in body));
    for (const [name, value] of Object.entries(details)) assert.equal(body[name], value);
    return Response.json({success:true});
  });
  assert.equal(result, 'accepted');
}
for (const [status, expected] of [[200,'unavailable'], [429,'limited'], [503,'unavailable']]) {
  const send = async () => Response.json({success:false}, {status});
  assert.equal(await sendInquiry('test', fields, '', send), expected);
}
await assert.rejects(sendInquiry('test', fields, '', async () => {throw Error('offline')}));
const noSend = () => assert.fail('Unexpected network request');
assert.equal(await sendInquiry('', fields, '', noSend), 'unavailable');
fields.set('botcheck','on');
assert.equal(await sendInquiry('test', fields, '', noSend), 'unavailable');
console.log('Passed simulated Web3Forms submission and error checks.');
