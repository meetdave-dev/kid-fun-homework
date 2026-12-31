const {chromium}=require('playwright');(async()=>{const b=await chromium.launch(),S=process.argv[2]||'shots';
let p;
const c=await b.newContext({viewport:{width:820,height:1180}});p=await c.newPage();p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>m.type()=='error'&&console.log('CON',m.text()));
const shot=n=>p.screenshot({path:`${S}/${n}.png`});
await p.goto('http://localhost:8091/');await p.click('[data-act=local]');await p.fill('#secret','nope');await p.click('#gate .go');console.log('wrong word:',await p.innerText('[role=status]'),await p.$('#setup')?'OPENED':'still shut');await shot('0gate');await p.fill('#secret',process.env.SECRET_WORD||'');await p.click('#gate .go');await p.waitForSelector('#setup');await p.fill('#n0','Ana');await p.fill('#n1','<b>Bo');await p.click('#setup .go');await shot('1who');
await p.click('[data-act=manage]');await p.fill('#ltitle','Week 1');await p.fill('#lwords','cat\nice cream\ntheir');await p.click('#listform .go');await shot('5manage');
await p.click('[data-act=who]');await p.click('[data-act=pick]');await shot('2home');
await p.click('[data-act=practice]');
const cur=()=>p.evaluate(()=>new Promise(r=>{const t=document.querySelector('.stage').innerText;r(t)}));
for(const ch of 'thier')await p.click(`[data-key=${ch}]`);await shot('3keys');await p.click('[data-key=Enter]');await shot('4miss');
await p.click('[data-act=retry]');
let n=0;while(await p.$('.stage')&&n++<30){const t=await cur();if(await p.$('[data-act=retry]')){const w=(await p.$$eval('#tray span',s=>s.map(x=>x.textContent).join(''))).replace(/\u00a0/g,' ');await p.click('[data-act=retry]');await p.keyboard.type(w);await p.keyboard.press('Enter');if(!await p.$('[data-act=next]'))console.log('retry fail',w);await p.click('[data-act=next]')}else{await p.keyboard.type('zz');await p.keyboard.press('Enter')}}
console.log(await p.innerText('h1'),'|',(await p.innerText('table')).replace(/\s+/g,' '));await shot('6done');
await p.click('[data-act=home]');await p.click('[data-act=test]');for(let i=0;i<3;i++){await p.keyboard.type('cat');await p.keyboard.press('Enter')}console.log(await p.innerText('h1'));
await p.reload();await p.click('[data-act=local]');console.log('after reload',(await p.innerText('.grid')).replace(/\s+/g,' '));
for(const w of [360,820,1180]){await p.setViewportSize({width:w,height:w==1180?820:1000});for(const a of ['pick','practice']){}
await p.reload();await p.click('[data-act=local]');const chk=async v=>{const o=await p.evaluate(()=>[document.documentElement.scrollWidth-innerWidth,document.documentElement.scrollHeight-innerHeight]);console.log(w,v,o)};await chk('who');await p.click('[data-act=pick]');await chk('home');await p.click('.card:nth-child(3) [data-act=practice]');await chk('round');await p.waitForTimeout(50);if(w!=820)await shot('w'+w)}
await b.close()})().catch(e=>{console.log(e);process.exit(1)})
