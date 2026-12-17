import {test} from 'node:test';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const endpoint=process.env.CDP_URL || 'http://127.0.0.1:9222';
test('shared graphical engine: Playwright and native CDP', async()=>{
 const version=await (await fetch(endpoint+'/json/version')).json();
 assert.match(version.Browser,/Chrome/);
 assert.doesNotMatch(version['User-Agent'],/HeadlessChrome/);
 const browser=await chromium.connectOverCDP(endpoint);
 const context=await browser.newContext();
 try {
  const page=await context.newPage();
  await page.goto('data:text/html,<title>Browser E2E</title><button onclick="this.textContent=\'Done\'">Start</button>');
  await page.getByRole('button',{name:'Start'}).click();
  assert.equal(await page.getByRole('button').innerText(),'Done');
  const targets=await (await fetch(endpoint+'/json/list')).json();
  const target=targets.find(t=>t.title==='Browser E2E');
  assert.ok(target);
  const ws=new WebSocket(target.webSocketDebuggerUrl);
  try {
   await new Promise((resolve,reject)=>{ws.onopen=resolve;ws.onerror=reject});
   const result=await new Promise((resolve,reject)=>{
    const timer=setTimeout(()=>reject(new Error('CDP timeout')),5000);
    ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id===1){clearTimeout(timer);resolve(m)}};
    ws.send(JSON.stringify({id:1,method:'Runtime.evaluate',params:{expression:'document.querySelector("button").textContent',returnByValue:true}}));
   });
   assert.equal(result.result.result.value,'Done');
   assert.ok((await page.screenshot()).length>100);
  } finally {ws.close()}
 } finally {await context.close();await browser.close()}
});
