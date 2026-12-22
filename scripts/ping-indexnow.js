#!/usr/bin/env node
const SITE = 'https://redbrocker-ai.onrender.com';
const KEY = '0af3e84616064c5c8c193f4fe3df502b';
const urls = [
  SITE + '/',
  SITE + '/obyavi',
  SITE + '/registraciya',
  SITE + '/en/',
  SITE + '/de/',
  SITE + '/fr/',
  SITE + '/zh/',
  SITE + '/el/',
  SITE + '/ru/'
];

(async () => {
  const res = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({
      host: new URL(SITE).host,
      key: KEY,
      keyLocation: SITE + '/' + KEY + '.txt',
      urlList: urls
    })
  });
  console.log('IndexNow status:', res.status, await res.text());
})();
