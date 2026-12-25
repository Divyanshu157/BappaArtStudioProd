// The form access key selects the verified recipient. Never accept it from a URL or customer input.
export async function sendInquiry(accessKey, fields, product, send = fetch) {
  if (!accessKey?.trim() || fields.has('botcheck')) return 'unavailable';
  const read = name => String(fields.get(name) ?? '').trim();
  const response = await send('https://api.web3forms.com/submit', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      access_key: accessKey.trim(),
      subject: product ? 'Product quote request | Bappa Art Studio' : 'Custom moorti inquiry | Bappa Art Studio',
      from_name: 'Bappa Art Studio website',
      name: read('name'),
      email: read('email'),
      phone: read('phone'),
      material: read('material'),
      product: product || 'Custom commission',
      message: read('message'),
    }),
    signal: AbortSignal.timeout(15000),
  });
  if (response.status === 429) return 'limited';
  if (!response.ok || (await response.json()).success !== true) return 'unavailable';
  return 'accepted';
}
