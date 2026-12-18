// REFS Creator HUD v5: end-to-end regression (Playwright). Run: node tests/v5_regression.test.js
// Exit code is the number of failed checks (0 = all passed).
const { chromium, devices } = require('playwright');
const path = require('path');
// Point HUD_URL at a deployed build to run the same checks against it; by default it opens the prototype file next to this folder.
const URL = process.env.HUD_URL || 'file://' + path.resolve(__dirname, '..', 'REFS_Creator_HUD_v5.html'), K='refs-creator-hud-v3';
const SHOTS = path.resolve(__dirname, 'screens');
let fails=0; const ok=(name,cond,info='')=>{ if(!cond) fails++; console.log((cond?'PASS ':'FAIL ')+name+(info!==''?'  ['+info+']':'')); };
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({viewport:{width:1440,height:900}});
  const errs=[]; p.on('pageerror',e=>errs.push('PAGEERR '+e.message)); p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
  const st = () => p.evaluate(K=>JSON.parse(localStorage.getItem(K)), K);
  const txt = async s => (await p.textContent(s)).replace(/\s+/g,' ').trim();
  const inner = s => p.evaluate(s=>document.querySelector(s).innerText.replace(/\s+/g,' '), s);
  const go = async g => { await p.evaluate(g=>document.querySelector(`.nav-item[data-page="${g}"]`).click(), g); await p.waitForTimeout(350); };
  const role = async r => { await p.click(`#role-seg button[data-role=${r}]`); await p.waitForTimeout(400); };
  const closeOv = async () => { await p.keyboard.press('Escape'); await p.waitForTimeout(250); };
  const money = async () => { const t = await p.evaluate(()=>(document.querySelector('#money-sum .mny-eq').innerText.match(/\$[\d,.]+/g)||[]).map(x=>+x.replace(/[$,]/g,''))); return t; };
  const today = new Date(), iso = d => d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'), plus = n => { const d=new Date(today); d.setDate(d.getDate()+n); return iso(d); };

  await p.goto(URL+'?test=1');
  await p.evaluate(()=>{ window.__w=0; window.__b=0; const w=(id,k)=>{ const el=document.getElementById(id); let on=false; new MutationObserver(()=>{ const n=el.classList.contains('show'); if(n&&!on) window[k]++; on=n; }).observe(el,{attributes:true,attributeFilter:['class']}); }; w('ov','__w'); w('banner','__b'); });
  await p.waitForTimeout(5000);
  ok('first load is quiet (no window, no banner)', (await p.evaluate(()=>window.__w+window.__b))===0);
  console.log('\n— creator: home');
  ok('link and code on the home screen', await p.isVisible('#hud-link') && await p.isVisible('#hud-code'));
  const rows = await p.$$eval('#page-hud .st-row', e=>e.map(x=>x.dataset.q));
  ok('4 one-time starter steps + 2 requirements + 2 bonus on home', rows.join(',')==='q-bio,s-account,m-reviews,m-friends,q-videos,q-announce,q-howto,q-collab,q-ff', rows.join(','));
  ok('home says payouts are locked until the requirements are done', (await p.$$('#page-hud .cp-p.locked')).length===2 && /locked until you qualify/i.test(await inner('#page-hud .qual')) && /campaign requirements · needed to get paid/i.test(await inner('#page-hud')));
  ok('no weekly wording left on creator home', !/this week|monday|weekly/i.test(await inner('#page-hud')), ((await inner('#page-hud')).match(/.{20}(this week|monday|weekly).{20}/i)||[''])[0]);
  ok('campaign card shows total and both payout dates', (await p.$$('#page-hud .cp-p')).length===2 && /earned this campaign/i.test(await inner('#page-hud')));
  ok('no Ask REFS page, no calculator, no status chart', !(await p.$('.nav-item[data-page="support"]')) && !(await p.$('#page-support')) && !(await p.$('[data-mt="calc"]')) && !(await p.$('.radar-wrap')));
  ok('trimmed home: no funnel fold / more quests / rewards card', !(await p.$('#page-hud .rw-solo')) && !/more quests/.test(await inner('#page-hud')));
  await p.click('[data-copy="hud-link"]'); await p.waitForTimeout(400);
  let s = await st(); ok('copy link marks copied', s.copied===true);
  ok('state is v11', s.v===11, s.v);
  console.log('\n— creator: quests');
  await go('quests'); const badge = await txt('#nb-quests'); const todo = (await txt('#q-tabs [data-f="open"]')).match(/\d+/)[0];
  ok('quests badge matches the to-do count', badge===todo, badge+' vs '+todo);
  ok('quest log shows 9 (4 starter, 2 requirements, 3 bonus)', (await p.$$('#page-quests .qcard')).length===9);
  ok('rank-gated bonus quest shows locked with what opens it', /unlocks at C-rank \(level 10 \+ 10 retained users\)/.test(await inner('#page-quests .qcard[data-q="q-collab"]')) && /C-rank/.test(await txt('#page-quests .qcard[data-q="q-collab"] .pill')) && /1 locked/.test(await inner('#page-hud .cp-quests, #page-quests')) || /unlocks at C-rank/.test(await inner('#page-quests .qcard[data-q="q-collab"]')));
  await p.click('#page-quests .qcard[data-q="q-collab"]'); await p.waitForTimeout(300);
  ok('locked quest cannot be started or submitted', /unlocks at C-rank/.test(await inner('#ov-box')) && !(await p.$('#q-submit')) && !(await p.$('#ov-box [role=checkbox]')) && /\$25/.test(await inner('#ov-box')));
  await closeOv();
  const order = await p.$$eval('#page-quests .qcard', e=>e.map(x=>x.dataset.q).join(','));
  ok('requirements first, then bonus, then starter steps', /^q-videos,q-announce,q-howto,q-ff/.test(order), order);
  ok('bonus quest shows the cash for this creator\u2019s rank and the next step up', /\+\$5\b/.test(await inner('#page-quests .qcard[data-q="q-howto"]')) && /cash rises to \$15 at C-rank/.test(await inner('#page-quests .qcard[data-q="q-howto"]')), await inner('#page-quests .qcard[data-q="q-howto"]'));
  // weekly baseline: 3 links
  await p.click('#page-quests .qcard[data-q="q-videos"]'); await p.waitForTimeout(300);
  ok('quest cards say campaign requirement, not weekly', /campaign requirement/i.test(await txt('#page-quests .qcard[data-q="q-videos"]')) && !/this week|monday|weekly/i.test(await inner('#page-quests')));
  ok('12-video requirement: 4 saved links + 1 open field, tells you it unlocks payouts', (await p.$$('#ov-box [data-link]')).length===5 && /8 more to go/.test(await inner('#lk-more')) && /unlock this campaign.s payouts/i.test(await inner('#ov-box')));
  await p.click('#q-submit'); await p.waitForTimeout(200); ok('cannot submit with videos missing', /8 to go/.test(await txt('#q-err')), await txt('#q-err'));
  await p.fill('#q-link-4','https://www.tiktok.com/@x/video/5'); await p.waitForTimeout(150);
  ok('adding a link opens the next field and saves', (await p.$$('#ov-box [data-link]')).length===6 && /7 more to go/.test(await inner('#lk-more')) && (await st()).quests.find(q=>q.id==='q-videos').links[4]==='https://www.tiktok.com/@x/video/5');
  await closeOv(); await p.click('#page-quests .qcard[data-q="q-videos"]'); await p.waitForTimeout(300);
  ok('links are still there after closing', (await p.inputValue('#q-link-4'))==='https://www.tiktok.com/@x/video/5' && (await p.$$('#ov-box [data-link]')).length===6);
  for (let i=5;i<12;i++){ await p.fill('#q-link-'+i,'https://www.tiktok.com/@x/video/'+(i+1)); await p.waitForTimeout(60); }
  ok('all 12 in: ready to submit', /all 12 in/.test(await inner('#lk-more')) && (await p.$$('#ov-box [data-link]')).length===12);
  await p.click('#q-submit'); await p.waitForTimeout(500);
  s = await st(); ok('videos submitted with 12 urls', s.quests.find(q=>q.id==='q-videos').status==='submitted' && s.quests.find(q=>q.id==='q-videos').sub.urls.length===12);
  await p.waitForTimeout(2800);
  await p.click('#page-quests .qcard[data-q="q-announce"]'); await p.waitForTimeout(300);
  for (const el of await p.$$('#ov-box [data-step]')) await el.click();
  await p.fill('#q-url','https://www.instagram.com/p/abc'); await p.click('#q-submit'); await p.waitForTimeout(500);
  await p.waitForTimeout(2800);
  // bonus quest with cash
  await p.click('#page-quests .qcard[data-q="q-howto"]'); await p.waitForTimeout(300);
  ok('bonus quest window names the cash and how it is set', /\+\$5 bonus/i.test(await inner('#ov-box')) && /set by rank: D \$5, C \$15, B \$50, A \$100, S \$200/.test(await inner('#ov-box')), (await inner('#ov-box')).slice(0,160));
  for (const el of await p.$$('#ov-box [data-step]')) await el.click();
  await p.fill('#q-url','https://www.tiktok.com/@x/video/9'); await p.click('#q-submit'); await p.waitForTimeout(500);
  s = await st(); ok('bonus quest submitted', s.quests.find(q=>q.id==='q-howto').status==='submitted'); await p.waitForTimeout(2800);
  // claim limit
  await p.click('#page-quests .qcard[data-q="q-ff"]'); await p.waitForTimeout(300);
  ok('limited quest: 2 of 5 spots, claim button', /2 of 5 spots left ·/.test(await inner('#ov-box')) && await p.isVisible('#q-take'));
  await p.click('#q-take'); await p.waitForTimeout(400);
  s = await st(); ok('claiming holds a spot (4 of 5 taken)', s.quests.find(q=>q.id==='q-ff').takers.length===4 && /your spot is held/.test(await inner('#ov-box')));
  await closeOv();
  // rewards
  console.log('\n— creator: rewards + earnings');
  await go('achievements');
  const tabs = await p.$$eval('#page-achievements .tabs .tab-btn', e=>e.map(x=>x.textContent.trim()).join(' | '));
  ok('rewards tabs: rewards, my claims, achievements n/11', /^rewards.*my claims.*achievements · \d+\/11$/.test(tabs), tabs);
  const road = await p.$$eval('#page-achievements .rd-node', e=>e.map(x=>x.querySelector('.rd-dot').textContent.replace(/\D/g,'')+':'+(x.querySelector('.rd-rank')||{textContent:''}).textContent).join(' '));
  ok('rank road: A at 25', /25:A-RANK/.test(road), road);
  ok('A-rank and S-rank carry creator prizes', /DJI Osmo Pocket 3 camera/.test(await inner('#page-achievements')) && /\$1,000 in creator gear/.test(await inner('#page-achievements')));
  await p.evaluate(K=>{ const s=JSON.parse(localStorage.getItem(K)); s.rewards=s.rewards.filter(r=>!/^[AS]$/.test(r.req.v)); delete s.seedAS; localStorage.setItem(K, JSON.stringify(s)); }, K);
  await p.reload(); await p.waitForTimeout(1200); s = await st();
  ok('a dashboard saved before the new prizes gets them added once', s.rewards.filter(r=>/^[AS]$/.test(r.req.v)).length===2 && s.seedAS===1);
  await p.evaluate(K=>{ const s=JSON.parse(localStorage.getItem(K)); s.rewards=s.rewards.filter(r=>r.req.v!=='S'); localStorage.setItem(K, JSON.stringify(s)); }, K);
  await p.reload(); await p.waitForTimeout(1200); s = await st();
  ok('a prize the team removed stays removed', s.rewards.filter(r=>/^[AS]$/.test(r.req.v)).length===1);
  await p.evaluate(K=>{ const s=JSON.parse(localStorage.getItem(K)); delete s.seedAS; localStorage.setItem(K, JSON.stringify(s)); }, K);
  await p.reload(); await p.waitForTimeout(1200); await go('achievements');
  await p.click('.rd-item.claimable'); await p.waitForTimeout(300); await p.click('#rw-claim'); await p.waitForTimeout(500);
  s = await st(); ok('reward claim recorded', s.claims.length>=1); await p.waitForTimeout(2800);
  await go('earnings');
  let M = await money();
  ok('earned − refunds = net', Math.abs(M[0]-M[1]-M[2])<0.011, M.join(', '));
  ok('net = next payout + later + paid', Math.abs(M[2]-(M[3]+M[M.length-1]+(M.length>7?M[6]:0)))<0.011);
  ok('next = cleared + hold', Math.abs(M[3]-(M[4]+M[5]))<0.011);
  let tiles = await p.$$eval('#money-stats .stat-val', e=>e.map(x=>+x.textContent.replace(/[^\d.]/g,'')));
  ok('earnings: everything unpaid shows as locked, not lost', Math.abs(+(await inner('#money-sum .qual')).match(/\$([\d,.]+)/)[1].replace(/,/g,'')-(M[3]+(M.length>7?M[6]:0)))<0.011 && /nothing is lost/.test(await inner('#money-sum .qual')) && /locked/.test(await inner('#po-strip')), await inner('#money-sum .qual'));
  { const v = await inner('#money-sum .mny-vest'); s = await st();
    ok('month 1 is paid in two parts: vesting line shows what is still to come', /still to come from month 1 \$[\d.]+ from \d+ users?, paid as each reaches month 3/i.test(v) && /won.t arrive: \d+ users? left before month 3/.test(v), v);
    ok('sample creator: 22 paid, 11 retained', (await p.evaluate(()=>window.REFSAgent.cohort().length))===22 && (await p.evaluate(()=>window.REFSAgent.keptOf()))===11); }
  ok('five money tiles match the breakdown', tiles.length===5 && tiles[1]===M[3] && tiles[2]===M[5] && tiles[3]===M[0], tiles.join(' '));
  const camp0 = tiles[0], earned0 = M[0];
  ok('payout strip has the 2 campaign dates', (await p.$$('#po-strip .strip-step')).length===2);
  await p.evaluate(()=>document.querySelector('[data-mt="ledger"]').click()); await p.waitForTimeout(200);
  const lsumF = () => p.$$eval('#lg-body tr td:last-child', e=>Math.round(e.reduce((t,x)=>t+(x.textContent.includes('−')?-1:1)*+x.textContent.replace(/[^\d.]/g,''),0)*100)/100);
  ok('ledger rows sum to net', Math.abs((await lsumF())-M[2])<0.011);
  ok('ledger shows both parts of month 1 and lists what is still vesting', /month 1 · first 50%/.test(await inner('#lg-body')) && /month 1 · other 50% \(reached month 3\)/.test(await inner('#lg-body')) && /still to come from month 1 · \d+ users?/.test(await inner('#lg-vest')));
  await go('hud'); ok('home shows retained users next to paid users', /11 retained/.test(await inner('#page-hud .kpi6'))); await go('earnings');
  await go('hud'); const hudE = await p.$$eval('#page-hud .kpi6 .stat-val', e=>e.map(x=>x.textContent));
  ok('home earned / next payout match earnings page', +hudE[3].replace(/[$,]/g,'')===M[0] && +hudE[4].replace(/[$,]/g,'')===M[3], hudE.join(' '));
  // agent
  console.log('\n— creator: agent + inbox');
  const A = q => p.evaluate(q=>window.REFSAgent.localAnswer(q).id||'ESC', q);
  const QA = [['where is my link','link'],['where should i put my link','where-post'],['what is my commission rate','rate'],['how do i raise my rev share','rate'],['when do i get paid','payout-when'],['what do i need to do to get started','deliverables'],
    ['how do i submit a quest','submit'],['how does my streak work','daily'],['how do ranks work','rank'],['what rewards can i get','rewards'],['how do i set up payouts','stripe'],
    ['how much have i earned','my-earn'],['how many sign ups do i have','my-stats'],['what is the 30 day hold','hold'],['can i use my own link','selfref'],['what is a boss quest','boss'],
    ['how do campaigns work','campaign'],['why did i only get half of month 1','vesting'],['what is a retained user','retained'],['why dont my paid users count','retained'],['what do paid users unlock','unlock'],['do sign ups count toward prizes','unlock'],['whats new','whats-new'],['what changed','whats-new'],['how do i get the dji osmo pocket 3 camera','rw-r-camera'],['how do i complete show how you use refs','qz-q-howto'],['how do i qualify for payouts','qualify'],['why is my payout locked','qualify'],['how many videos do i need','qualify'],['what resets each campaign','campaign'],['what is a baseline quest','campaign'],['do you sponsor events in canada','ESC']];
  const miss=[]; for (const [q,e] of QA) { const g = await A(q); if (g!==e) miss.push(q+'→'+g); }
  ok(`agent answers ${QA.length-miss.length}/${QA.length} test questions`, miss.length===0, miss.join('; '));
  const all = await p.evaluate(()=>window.REFSAgent.kb().map(e=>{ try { return typeof e.a==='function'?e.a(''):e.a; } catch(x){ return 'THROW '+e.id+' '+x.message; } }).join(' '));
  ok('every agent answer renders, no leftovers', !/THROW|undefined|NaN|pack-rip|gleam|payout cycle|calculator|weekly|this week|monday/i.test(all), (all.match(/THROW[^.]*|undefined|NaN|pack-rip|gleam|payout cycle|calculator|weekly|this week|monday/ig)||[]).join(','));
  await p.click('#ask-mini'); await p.waitForTimeout(400);
  ok('Ask REFS opens as a drawer', await p.evaluate(()=>document.getElementById('drawer').classList.contains('open')||document.getElementById('drawer').classList.contains('show')));
  await p.click('#drawer-x'); await p.waitForTimeout(300);
  ok('inbox has one quiet-mode switch', (await p.$$('[data-pref]')).length===1);

  console.log('\n— team: command center');
  await role('team');
  ok('team top bar has no creator link/level', !(await p.isVisible('#share-btn')) && !(await p.isVisible('#xpchip')) && await p.isVisible('#team-chip'));
  const nav = await p.$$eval('.nav-item', e=>e.filter(x=>x.getBoundingClientRect().width).map(x=>x.dataset.page).join(','));
  ok('team nav: command, creators, broadcasts, settings (no rewards manager)', /command,creators,broadcast,settings$/.test(nav) && !/rmanager/.test(nav), nav);
  await go('command');
  ok('command center: 5 tiles, campaign card, no roster table', (await p.$$('#cc-kpis .stat')).length===5 && /this campaign/i.test(await inner('#page-command')) && !(await p.$('#page-command .dtable')));
  ok('4 submissions waiting (bio, videos, campaign post, bonus)', (await p.$$('#cc-queue [data-rv="ok"]')).length===4);
  ok('command center: 1 of 3 creators qualified, requirements listed', /qualified for payouts 1 of 3 creators/i.test(await inner('#cc-cycle')) && /campaign requirements 2 · all needed to get paid/i.test(await inner('#cc-cycle')));
  ok('review shows all 12 video links', (await p.$$('#cc-queue .rv-proof a')).length>=12);
  const approve = async id => { const bt = await p.$(`#cc-queue [data-rv="ok"][data-id="${id}"]`); await bt.evaluate(e=>e.closest('details').open=true); await bt.click(); await p.waitForTimeout(450); };
  await approve('q-howto'); await approve('q-videos');
  s = await st();
  ok('approving the bonus quest logs the D-rank amount ($5) to this campaign', s.bonusLog.length===1 && s.bonusLog[0].amt===5 && s.bonusLog[0].rank==='D' && s.bonusLog[0].cmp===s.cfg.campaign.id, JSON.stringify(s.bonusLog));
  ok('one requirement approved: not qualified yet', s.quests.find(q=>q.id==='q-videos').status==='approved' && !s.cfg.campaign.qualTs);
  await approve('q-announce'); s = await st();
  ok('last requirement approved: creator qualifies, gets told', !!s.cfg.campaign.qualTs && s.inbox.some(i=>/You qualify for December Campaign payouts/.test(i.title)) && /2 of 3 creators/i.test(await inner('#cc-cycle')));
  console.log('\n— team: creators & quests');
  await go('creators');
  const stOpts = await p.$$eval('[data-crst]:first-of-type option', e=>e.map(x=>x.value).join(','));
  ok('roster shows who qualifies', /qualified/.test(await inner('#cr-grid .lane:nth-child(1)')) && /0 \/ 2 requirements/.test(await inner('#cr-grid')), (await inner('#cr-grid')).slice(0,200));
  ok('roster status is just active / paused', /^active,paused$/.test(await p.$eval('[data-crst]', e=>[...e.options].map(o=>o.value).join(','))));
  ok('no roster stat tiles', !(await p.$('#roster-stats')) || !(await p.isVisible('#roster-stats')));
  await p.click('#b-toggle'); await p.waitForTimeout(250);
  await p.fill('#b-title','Test limited bonus'); await p.fill('#b-steps','film it\npost it'); await p.selectOption('#b-kind','bonus'); await p.selectOption('#b-assign','all');
  await p.evaluate(()=>{ document.getElementById('b-more').open=true; }); await p.fill('#b-bonus','10'); await p.fill('#b-slots','3');
  await p.click('#b-save'); await p.waitForTimeout(500);
  s = await st(); const nq = s.quests.find(q=>q.title==='Test limited bonus');
  ok('builder: bonus quest with $10 and a 3-claim limit', !!nq && nq.kind==='bonus' && +nq.bonus===10 && +nq.slots===3 && !nq.slotsWeekly, nq?JSON.stringify({k:nq.kind,b:nq.bonus,s:nq.slots,a:nq.assign}):await txt('#b-err'));
  await p.evaluate(()=>{ const f=document.getElementById('b-fold'); if(f.tagName==='DETAILS') f.open=true; });
  if (!(await p.isVisible('#b-title'))) { await p.click('#b-toggle'); await p.waitForTimeout(250); }
  ok('builder has no weekly repeat', !(await p.$('#b-weekly')));
  await p.fill('#b-title','By rank test'); await p.fill('#b-steps','do it'); await p.selectOption('#b-kind','bonus'); await p.selectOption('#b-assign','all'); await p.fill('#b-xp','275');
  await p.evaluate(()=>{ document.getElementById('b-more').open=true; document.getElementById('b-guide').open=true; }); await p.waitForTimeout(150);
  ok('builder shows a suggested-amounts guide (6 ranks)', (await p.$$('#b-guide-b .gd-row')).length===6 && /\$10 to \$25/.test(await inner('#b-guide-b')) && /XP only/.test(await inner('#b-guide-b')) && /5%/.test(await inner('#b-guide-b')));
  await p.click('#b-cb-fill'); await p.waitForTimeout(200);
  ok('one click fills the suggested cash by rank; flat cash switches off', (await p.inputValue('#b-cb-D'))==='5' && (await p.inputValue('#b-cb-S'))==='200' && await p.$eval('#b-bonus', e=>e.disabled) && /\+\$5 to \$200 by rank/.test(await inner('#b-preview')));
  await p.fill('#b-cb-D',''); await p.fill('#b-cb-C','20'); await p.click('#b-save'); await p.waitForTimeout(500);
  s = await st(); { const bq = s.quests.find(q=>q.title==='By rank test');
    ok('builder: any XP amount and custom cash per rank are saved', !!bq && bq.xp===275 && JSON.stringify(bq.cashBy)===JSON.stringify({C:20,B:50,A:100,S:200}) && bq.bonus===undefined && /\+\$20 to \$200 by rank/.test(await inner('#lib-list')), bq?JSON.stringify({xp:bq.xp,c:bq.cashBy,b:bq.bonus}):'missing');
    ok('change log describes the per-rank cash', s.changes.some(c=>/"By rank test": \+275 XP, cash by rank \(C \$20, B \$50, A \$100, S \$200\)/.test(c.text))); }
  if (!(await p.isVisible('#b-title'))) { await p.click('#b-toggle'); await p.waitForTimeout(250); }
  await p.fill('#b-title','Rank gated test'); await p.fill('#b-steps','do it'); await p.selectOption('#b-kind','bonus'); await p.selectOption('#b-assign','all'); await p.selectOption('#b-minrank','B'); await p.click('#b-save'); await p.waitForTimeout(500);
  s = await st(); ok('builder: bonus quest can be limited to a rank and up', (s.quests.find(q=>q.title==='Rank gated test')||{}).minRank==='B' && /B-rank\+/.test(await inner('#lib-list')));
  if (!(await p.isVisible('#b-title'))) { await p.click('#b-toggle'); await p.waitForTimeout(250); }
  await p.selectOption('#b-kind','baseline'); await p.waitForTimeout(150);
  ok('builder: a requirement cannot be rank-gated', await p.$eval('#b-minrank', e=>e.disabled && e.value===''));
  ok('builder: a requirement goes to everyone', await p.$eval('#b-assign', e=>e.value==='all' && e.disabled));
  await p.selectOption('#b-kind','bonus');
  // the agent picks up program changes by itself
  s = await st();
  ok('change log: new quests were logged in plain words', (s.changes||[]).some(c=>/new bonus quest "Test limited bonus": \+150 XP, \+\$10 cash, 3 spots/.test(c.text)) && s.changes.some(c=>/"Rank gated test".*B-rank and up/.test(c.text)) && s.changes.every(c=>c.auto), JSON.stringify((s.changes||[]).map(c=>c.text)).slice(0,300));
  ok('agent answers "what\u2019s new" from the log', /Test limited bonus/.test(await p.evaluate(()=>window.REFSAgent.localAnswer('whats new').text)));
  ok('agent can answer about a quest the team just made', (await p.evaluate(()=>window.REFSAgent.localAnswer('how do i complete test limited bonus').id))==='qz-'+nq.id && /\$10/.test(await p.evaluate(()=>window.REFSAgent.localAnswer('how do i complete test limited bonus').text)));
  ok('model prompt carries the recent changes', /recent program changes: .*Test limited bonus/.test(await p.evaluate(()=>window.REFSAgent.prompt('hi'))));
  // notify → broadcasts
  await p.click('[data-ccnotify]'); await p.waitForTimeout(400);
  ok('notify opens broadcasts with that creator picked', await p.evaluate(()=>document.getElementById('page-broadcast').classList.contains('active') && document.getElementById('bc-aud').value==='handles' && document.querySelectorAll('#bc-handles input:checked').length===1));
  await p.selectOption('#bc-aud','unqual'); await p.waitForTimeout(250);
  ok('broadcast audience: not qualified yet (active only)', /^0 creators/.test(await inner('#bc-reach')), await inner('#bc-reach'));
  // creator sees new quest
  await role('affiliate'); await p.waitForTimeout(3500); await closeOv(); await go('quests');
  { const bq = (await st()).quests.find(q=>q.title==='By rank test'); const card = await inner('#page-quests .qcard[data-q="'+bq.id+'"]');
    ok('D-rank creator sees that quest as XP now, cash from C-rank', /\+275 XP/.test(card) && !/\+\$/.test(card.replace(/cash starts at \$20/,'')) && /XP now · cash starts at \$20 at C-rank/.test(card), card); }
  await go('hud');
  ok('creator: Ask REFS flags that the program changed', await p.$eval('#ask-mini', e=>e.classList.contains('has-new')));
  await p.click('#ask-mini'); await p.waitForTimeout(500);
  ok('opening the chat offers "what\u2019s new" and clears the flag', /What.s new\?/.test(await inner('#drawer-log')) && !(await p.$eval('#ask-mini', e=>e.classList.contains('has-new'))));
  await p.click('#drawer-x'); await p.waitForTimeout(300);
  ok('creator home: qualified, payouts unlocked', (await p.$$('#page-hud .cp-p.locked')).length===0 && /you qualify/i.test(await inner('#page-hud .qual')) && /campaign requirements · qualified/i.test(await inner('#page-hud')));
  await go('quests');
  ok('creator sees the new limited quest (+$10, 3 spots)', /\+\$10/.test(await txt('#page-quests .qcard[data-q="'+nq.id+'"]')) && /3 (of 3 )?spots/.test(await txt('#page-quests .qcard[data-q="'+nq.id+'"]')), await txt('#page-quests .qcard[data-q="'+nq.id+'"]'));
  await go('earnings'); M = await money(); tiles = await p.$$eval('#money-stats .stat-val', e=>e.map(x=>+x.textContent.replace(/[^\d.]/g,'')));
  ok('campaign total and earned went up by exactly $5', Math.abs(tiles[0]-camp0-5)<0.011 && Math.abs(M[0]-earned0-5)<0.011, `${camp0}→${tiles[0]} · ${earned0}→${M[0]}`);
  ok('identities still hold with the bonus', Math.abs(M[0]-M[1]-M[2])<0.011 && Math.abs(M[2]-(M[3]+M[M.length-1]+(M.length>7?M[6]:0)))<0.011 && Math.abs(M[3]-(M[4]+M[5]))<0.011, M.join(', '));
  await p.evaluate(()=>document.querySelector('[data-mt="ledger"]').click()); await p.waitForTimeout(200);
  ok('ledger has the quest bonus row and still sums to net', /quest bonus/.test(await inner('#lg-body')) && Math.abs((await lsumF())-M[2])<0.011);
  // full quest
  await p.evaluate(K=>{ const s=JSON.parse(localStorage.getItem(K)); const q=s.quests.find(q=>q.id==='q-ff'); q.takers=[1,2,3,4,5].map(i=>({cid:'c'+i,ts:Date.now()})); q.status='available'; q.done=q.done.map(()=>false); localStorage.setItem(K, JSON.stringify(s)); }, K);
  await p.reload(); await p.waitForTimeout(1200); await go('quests'); await p.click('#page-quests .qcard[data-q="q-ff"]'); await p.waitForTimeout(300);
  ok('full limited quest: no claim button, says spots are taken', !(await p.$('#q-take')) && /all 5 spots are taken\./.test(await inner('#ov-box')), (await inner('#ov-box')).slice(-200));
  await closeOv();

  console.log('\n— team: settings');
  await role('team'); await go('settings');
  ok('settings: 3 tabs', (await p.$$('#st-tabs [data-stab]')).length===3);
  await p.click('#cf-addpay'); await p.waitForTimeout(150);
  ok('add payout date: 3 inputs + plan previews 3 rows before saving', (await p.$$('#cf-pays [data-pay]')).length===3 && (await p.$$('#cf-plan tr')).length===3);
  await p.fill('#cf-hold','14'); await p.waitForTimeout(100);
  ok('plan preview follows the hold field', /14-day hold|14 days/.test(await inner('#cf-roll')), await inner('#cf-roll'));
  await p.click('#cf-save'); await p.waitForTimeout(400);
  s = await st(); ok('saved: 3 payouts, 14-day hold', s.cfg.campaign.payouts.length===3 && s.cfg.campaign.holdDays===14, JSON.stringify(s.cfg.campaign.payouts));
  await role('affiliate'); await go('earnings');
  ok('creator: strip shows 3 payouts', (await p.$$('#po-strip .strip-step')).length===3);
  let stale = [];
  for (const g of ['hud','quests','achievements','earnings']) { await go(g); const t = await inner('#page-'+g); if (/30-day|30 day/.test(t)) stale.push(g+': '+t.match(/.{30}30[- ]day.{20}/)[0]); }
  ok('no hard-coded "30-day" once the hold is 14', stale.length===0, stale.join(' | '));
  ok('agent hold answer follows the setting', /14/.test(await p.evaluate(()=>{ const e=window.REFSAgent.kb().find(e=>e.id==='hold'); return typeof e.a==='function'?e.a(''):e.a; })));
  M = await (async()=>{ await go('earnings'); return money(); })();
  ok('identities hold with 3 payouts + 14-day hold', Math.abs(M[0]-M[1]-M[2])<0.011 && Math.abs(M[3]-(M[4]+M[5]))<0.011, M.join(', '));
  // ladder
  await role('team'); await go('settings'); await p.click('#st-tabs [data-stab="ladder"]'); await p.waitForTimeout(200);
  await p.fill('#ld-pct-B','10'); await p.click('#ld-save'); await p.waitForTimeout(200);
  ok('month-1 rule sits with the rev share ladder', (await p.inputValue('#m1-up'))==='50' && (await p.inputValue('#m1-vm'))==='3' && /share of what a user pays is 50% if they stay 1 month, 47% at 3 months and 27% at 12/.test(await inner('#m1-note')), await inner('#m1-note'));
  ok('ladder rejects a rev share that goes down', /can.t go down/.test(await txt('#ld-err')), await txt('#ld-err'));
  await p.fill('#ld-pct-B','27'); await p.fill('#ld-lv-C','9'); await p.fill('#ld-pct-C','25'); await p.fill('#ld-rw-A','Signed slab'); await p.click('#ld-save'); await p.waitForTimeout(400);
  s = await st();
  ok('ladder saved: C at level 9 / 25%, A-rank reward added', s.cfg.ranks.C===9 && s.cfg.revShare.tiers.some(t=>t.lv===9&&t.pct===25) && s.rewards.some(r=>r.name==='Signed slab'&&r.req.v==='A'), JSON.stringify(s.cfg.revShare.tiers));
  ok('ladder edits are logged for the agent', s.changes.some(c=>/^A-rank: now level 25 \+ 100 retained users, 30% rev share, prize: Signed slab \(was .*DJI Osmo Pocket 3 camera\)/.test(c.text)) && s.changes.some(c=>/^C-rank: now level 9 \+ 10 retained users, 25% rev share/.test(c.text)), JSON.stringify(s.changes.slice(0,4).map(c=>c.text)));
  { await role('affiliate'); await go('earnings'); const e50 = (await money())[0];
    await role('team'); await go('settings'); await p.click('#st-tabs [data-stab="ladder"]'); await p.waitForTimeout(200);
    await p.fill('#m1-up','100'); await p.click('#ld-save'); await p.waitForTimeout(400); s = await st();
    ok('month-1 rule can be switched to all up front, and the change is logged', s.cfg.m1.upfront===100 && s.changes.some(c=>/^month 1 commission: now paid in full after the hold \(was 50% after the hold, the rest when the user reaches month 3\)/.test(c.text)), JSON.stringify(s.changes.slice(0,2).map(c=>c.text)));
    await role('affiliate'); await go('earnings'); const e100 = (await money())[0];
    ok('all up front: no vesting line, more earned today', !(await p.$('#money-sum .mny-vest')) && e100 > e50 && /paid after the hold/.test(await inner('#em-m1')), e50+' → '+e100);
    await role('team'); await go('settings'); await p.click('#st-tabs [data-stab="ladder"]'); await p.waitForTimeout(200);
    await p.fill('#m1-up','50'); await p.click('#ld-save'); await p.waitForTimeout(400); s = await st(); }
  ok('earlier reward claim still resolves', s.claims.every(c=>s.rewards.some(r=>r.id===c.rid)));
  await role('affiliate'); await go('hud');
  ok('creator sees the new next step (25% at C-rank, level 9)', /25% at C-rank/.test(await inner('#page-hud .kpi6')) && /C-rank at level 9 \+ 10 retained users/.test(await inner('#page-hud .player')));
  await go('achievements'); ok('rank road shows the new A-rank reward', /Signed slab/.test(await inner('#page-achievements')));
  // advanced
  await role('team'); await go('settings'); await p.click('#st-tabs [data-stab="adv"]'); await p.waitForTimeout(200);
  await p.fill('#xe-paid','60'); await p.click('#xe-save'); await p.waitForTimeout(300); s = await st(); ok('advanced: XP per paid user saved', s.cfg.xp.paid===60);
  await p.fill('#xe-paid','50'); await p.click('#xe-save'); await p.waitForTimeout(300);
  await p.fill('#np-day','7'); await p.evaluate(()=>{ const b=document.getElementById('np-save'); if(b) b.click(); }); await p.waitForTimeout(300); s = await st();
  ok('advanced: notification limit saved', s.cfg.notif.audienceDaily===7, s.cfg.notif.audienceDaily);

  console.log('\n— new campaign');
  await role('affiliate'); await go('hud');
  const xpT = async () => +(await inner('#page-hud')).match(/([\d,]+) XP total/)[1].replace(/,/g,''); const lvT = async () => +(await inner('#page-hud')).match(/LEVEL\s*(\d+)/)[1];
  const xp0 = await xpT(), lv0 = await lvT();
  await go('earnings'); const before = await money();
  await role('team'); await go('settings'); await p.click('#st-tabs [data-stab="campaign"]'); await p.waitForTimeout(200);
  await p.click('#cf-new'); await p.waitForTimeout(300);
  const sug = await p.evaluate(()=>({n:document.getElementById('cf-name').value, s:document.getElementById('cf-start').value, e:document.getElementById('cf-end').value, bar:document.getElementById('cf-newbar').innerText}));
  s = await st();
  ok('start a new campaign: next dates suggested, nothing changed yet', sug.s > s.cfg.campaign.end && sug.e > sug.s && /new campaign/i.test(sug.bar) && s.cfg.campaign.name!==sug.n && !(await p.isVisible('#cf-save')), JSON.stringify(sug).slice(0,140));
  await p.click('#cf-newcancel'); await p.waitForTimeout(200);
  ok('cancel puts the current campaign back', (await p.inputValue('#cf-name'))===s.cfg.campaign.name && await p.isVisible('#cf-save'));
  await p.click('#cf-new'); await p.waitForTimeout(200);
  ok('future start date offers to queue', /Queue campaign/.test(await txt('#cf-newgo')) && /queued/.test(await inner('#cf-newbar')));
  await p.click('#cf-newgo'); await p.waitForTimeout(500); s = await st();
  ok('queued: current campaign keeps running, nothing reset', s.cfg.queued && s.cfg.queued.name===sug.n && s.cfg.campaign.name==='December Campaign' && !s.quests.find(q=>q.id==='q-howto').archived && !(s.history||[]).length, JSON.stringify(s.cfg.queued||{}).slice(0,120));
  await p.reload(); await p.waitForTimeout(1200); await role('team'); await go('command');
  ok('command center shows what is next up', /next up/i.test(await inner('#cc-cycle')) && new RegExp(sug.n,'i').test(await inner('#cc-cycle')));
  await go('settings'); s = await st();
  ok('queue survives a reload and shows in settings', !!s.cfg.queued && await p.isVisible('#cf-queued') && /Edit next campaign/.test(await txt('#cf-new')));
  await p.click('#cf-new'); await p.waitForTimeout(200);
  ok('editing the queued campaign loads its values', (await p.inputValue('#cf-name'))===sug.n && (await p.inputValue('#cf-start'))===sug.s);
  await p.fill('#cf-name','Sprint Campaign'); await p.fill('#cf-start', iso(today)); await p.fill('#cf-end', plus(13));
  const pin = await p.$$('#cf-pays [data-pay]'); await pin[0].fill(plus(13)); await pin[1].fill(plus(27)); await p.waitForTimeout(100);
  ok('start date today switches the button to start now', /Start campaign now/.test(await txt('#cf-newgo')) && /right away/.test(await inner('#cf-newbar')));
  await p.click('#cf-newgo'); await p.waitForTimeout(600);
  s = await st(); const qv = s.quests.find(q=>q.id==='q-videos'), qa = s.quests.find(q=>q.id==='q-announce'), qh = s.quests.find(q=>q.id==='q-howto'), qb = s.quests.find(q=>q.id==='q-bio');
  ok('new campaign is live with its own dates, queue cleared', s.cfg.campaign.name==='Sprint Campaign' && s.cfg.campaign.status==='live' && s.cfg.campaign.payouts.length===2 && !s.cfg.queued);
  ok('requirements reset', qv.status==='available' && qv.links.every(x=>x==='') && qv.done.every(x=>!x) && qa.status==='available' && qa.done.every(x=>!x));
  ok('bonus quests retired', !!qh.archived && !!s.quests.find(q=>q.id==='q-ff').archived && !!s.quests.find(q=>q.title==='Test limited bonus').archived);
  ok('starter step untouched', qb.status==='submitted');
  ok('campaign-quest XP banked (1000 + 150 + 200)', s.xpBank===1350, s.xpBank);
  ok('new campaign starts unqualified; example creators reset', !s.cfg.campaign.qualTs && s.creators.every(c=>c.self||!c.req));
  ok('rollover is logged as one line, no "removed" spam', s.changes.some(c=>/^new campaign: Sprint Campaign/.test(c.text)) && !s.changes.some(c=>/bonus quest .* was removed/.test(c.text)), JSON.stringify(s.changes.slice(0,5).map(c=>c.text)));
  ok('old campaign in history with its total', s.history.length===1 && s.history[0].name==='December Campaign' && s.history[0].earned>0 && s.history[0].quests===3 && s.history[0].qualified===true, JSON.stringify(s.history[0]));
  ok('old campaign keeps its payout dates and qualification', s.cfg.campaign.past.length===1 && !!s.cfg.campaign.past[0].q && s.cfg.campaign.past[0].payouts.length===3 && s.cfg.campaign.past[0].end < s.cfg.campaign.start, JSON.stringify(s.cfg.campaign.past));
  await role('affiliate'); await go('hud');
  ok('level and XP carried over exactly', (await xpT())===xp0 && (await lvT())===lv0, `${xp0}→${await xpT()} · lv ${lv0}→${await lvT()}`);
  const hudT = await inner('#page-hud');
  ok('home: new campaign card, total starts over (only today\u2019s payments)', /Sprint Campaign · day 1 of 14/.test(hudT) && +hudT.match(/earned this campaign \$([\d,.]+)/i)[1].replace(/,/g,'') < camp0 && !/quest bonuses/.test(hudT.match(/this campaign.{0,160}/)[0]), (hudT.match(/this campaign.{0,120}/)||[''])[0]);
  ok('new campaign: its own payouts locked again, carried December payouts stay unlocked', (await p.$$('#page-hud .cp-p.locked')).length===2 && (await p.$$('#page-hud .cp-p:not(.locked)')).length>=1 && /locked until you qualify/i.test(await inner('#page-hud .qual')), await p.$$eval('#page-hud .cp-p', e=>e.map(x=>x.className+':'+x.innerText.replace(/\s+/g,' ')).join(' | ')));
  await go('quests'); ok('quest log: 4 starter + 2 requirements, bonus gone', (await p.$$('#page-quests .qcard')).length===6);
  await go('achievements'); ok('achievements kept', /achievements · [1-9]\d*\/11/.test(await p.$$eval('#page-achievements .tabs .tab-btn', e=>e.map(x=>x.textContent.trim()).join(' | '))));
  await go('earnings'); M = await money();
  ok('money untouched by the reset (earned and net identical)', Math.abs(M[0]-before[0])<0.011 && Math.abs(M[2]-before[2])<0.011, `${before[0]}→${M[0]}`);
  ok('identities hold after rollover', Math.abs(M[0]-M[1]-M[2])<0.011 && Math.abs(M[2]-(M[3]+M[M.length-1]+(M.length>7?M[6]:0)))<0.011 && Math.abs(M[3]-(M[4]+M[5]))<0.011, M.join(', '));
  await p.evaluate(()=>document.querySelector('[data-mt="ledger"]').click()); await p.waitForTimeout(200);
  ok('ledger still sums to net', Math.abs((await lsumF())-M[2])<0.011);
  await role('team'); await go('creators');
  await p.selectOption('#lib-f','past'); await p.waitForTimeout(250);
  ok('team library keeps retired quests under past campaigns', /Show how you use REFS/.test(await inner('#page-creators')));
  await go('settings'); ok('settings lists the past campaign', /past campaigns · 1/.test(await inner('#cf-history')));
  // draft hides campaign quests
  await p.click('#cf-draft'); await p.waitForTimeout(300); await role('affiliate'); await go('quests');
  ok('draft campaign: creators only see starter steps', (await p.$$('#page-quests .qcard')).length===4);
  await go('hud'); ok('home still renders with no live campaign', (await p.$$('#page-hud .st-row')).length===4 && errs.length===0);
  await role('team'); await go('settings'); await p.click('#cf-launch'); await p.waitForTimeout(400); s = await st();
  ok('launch brings it back', s.cfg.campaign.status==='live');

  // a queued campaign takes over by itself on its start date
  await p.evaluate(([K,a,b])=>{ const s=JSON.parse(localStorage.getItem(K)); s.cfg.queued={name:'Auto Campaign', start:a, end:b, paidOpen:s.cfg.campaign.paidOpen, holdDays:14, payouts:[b], notifyOnLaunch:false}; localStorage.setItem(K, JSON.stringify(s)); }, [K, iso(today), plus(10)]);
  await p.reload(); await p.waitForTimeout(1500); s = await st();
  ok('queued campaign takes over by itself on its start date', s.cfg.campaign.name==='Auto Campaign' && !s.cfg.queued && s.history.length===2 && s.history[0].name==='Sprint Campaign' && s.history[0].qualified===false && s.cfg.campaign.past.length===2 && s.cfg.campaign.past[1].q===null, s.cfg.campaign.name);
  await role('affiliate'); await go('earnings'); M = await money();
  ok('identities hold after two rollovers', Math.abs(M[0]-before[0])<0.011 && Math.abs(M[0]-M[1]-M[2])<0.011 && Math.abs(M[2]-(M[3]+M[M.length-1]+(M.length>7?M[6]:0)))<0.011, M.join(', '));
  await go('hud'); ok('level and XP still identical after two rollovers', (await xpT())===xp0 && (await lvT())===lv0);

  // a payout date that passes before the creator qualifies pays nothing; the money waits for the first date after
  const setC = async patch => { await p.evaluate(([K,patch])=>{ const s=JSON.parse(localStorage.getItem(K)); Object.assign(s.cfg.campaign, patch); if (patch.qualTs===null) delete s.cfg.campaign.qualTs; localStorage.setItem(K, JSON.stringify(s)); }, [K, patch]); await p.reload(); await p.waitForTimeout(1300); await go('earnings'); return money(); };
  // a new campaign can pay on the same day as an earlier campaign the creator qualified for: that day holds two payouts, and only the new campaign's is locked
  await setC({start:plus(-20), end:plus(10), payouts:[plus(10)], past:[{id:'cmp-shared', name:'Shared Campaign', start:plus(-50), end:plus(-21), payouts:[plus(10)], q:plus(-30)}], holdDays:14, qualTs:null});
  ok('same payout day: earnings strip shows both payouts', (await p.$$('#po-strip .strip-step')).length===2 && /Shared Campaign/.test(await inner('#po-strip')), await inner('#po-strip'));
  await go('hud');
  { const day = (d => ['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'][+d.slice(5,7)-1]+' '+(+d.slice(8)))(plus(10));
    const cp = await p.$$eval('#page-hud .cp-p', e=>e.map(x=>({lock:x.classList.contains('locked'), t:x.innerText.replace(/\s+/g,' ')})));
    const free = cp.find(x=>!x.lock), amt = free ? +((free.t.match(/\$([\d,.]+)/)||[0,'0'])[1].replace(/,/g,'')) : 0;
    ok('same payout day: earlier campaign\u2019s payout unlocked with its money, new campaign\u2019s locked', cp.length===2 && cp.filter(x=>x.lock).length===1 && cp.every(x=>x.t.includes(day)) && amt>0, JSON.stringify(cp)); }
  await go('earnings');
  M = await setC({start:plus(-20), end:plus(10), payouts:[plus(-1), plus(10)], past:[], holdDays:14, qualTs:null});
  ok('missed payout date: nothing paid, nothing lost', M[M.length-1]===0 && Math.abs(M[0]-M[1]-M[2])<0.011 && Math.abs(M[2]-(M[3]+(M.length>7?M[6]:0)))<0.011 && /locked/.test(await inner('#po-strip')), M.join(', '));
  M = await setC({qualTs:Date.now()-5*864e5});
  ok('qualified before that date: it paid out', M[M.length-1]>0 && Math.abs(M[2]-(M[3]+M[M.length-1]+(M.length>7?M[6]:0)))<0.011 && !/locked/.test(await inner('#po-strip')), M.join(', '));
  M = await setC({qualTs:Date.now()});
  ok('qualified after that date: held money moves to the next payout', M[M.length-1]===0 && Math.abs(M[2]-(M[3]+(M.length>7?M[6]:0)))<0.011 && !/locked/.test(await inner('#po-strip')), M.join(', '));

  console.log('\n— paid-user minimums + prestige');
  { const q = await b.newPage({viewport:{width:1440,height:900}}); q.on('pageerror',e=>errs.push('P2 PAGEERR '+e.message)); q.on('console',m=>{if(m.type()==='error')errs.push('P2 '+m.text())});
    const st2 = () => q.evaluate(K=>JSON.parse(localStorage.getItem(K)), K);
    const inn = s => q.evaluate(s=>document.querySelector(s).innerText.replace(/\s+/g,' '), s);
    const go2 = async g => { await q.evaluate(g=>document.querySelector(`.nav-item[data-page="${g}"]`).click(), g); await q.waitForTimeout(350); };
    const role2 = async r => { await q.click(`#role-seg button[data-role=${r}]`); await q.waitForTimeout(400); };
    const setF = async f => { await q.evaluate(([K,f])=>{ const s=JSON.parse(localStorage.getItem(K)); Object.assign(s.funnel, f); localStorage.setItem(K, JSON.stringify(s)); }, [K,f]); await q.reload(); await q.waitForTimeout(1300); };
    const lv = async () => +(await inn('#page-hud')).match(/LEVEL\s*(\d+)/)[1];
    const esc2 = async () => { await q.keyboard.press('Escape'); await q.waitForTimeout(250); };
    const earned = async () => { await go2('earnings'); return q.evaluate(()=>+document.querySelector('#money-sum .mny-eq').innerText.match(/\$[\d,.]+/)[0].replace(/[$,]/g,'')); };
    await q.goto(URL+'?test=1'); await q.waitForTimeout(1300);
    let z = await st2(); ok('defaults: every prize rank needs paid users (1, 10, 40, 100, 500)', JSON.stringify(z.cfg.rankPaid)===JSON.stringify({D:1,C:10,B:40,A:100,S:500}) && z.cfg.bonusMinPaid===1, JSON.stringify(z.cfg.rankPaid));
    ok('no cap for the sample creator at level 7', (await lv())===7 && !(await q.$('#page-hud .player .qual')));
    // plenty of XP, too few paid users
    await setF({cap:20000, li:9000});
    ok('level keeps climbing on activity (29), rank waits at C for paid users', (await lv())>=29 && /C-rank/i.test(await inn('#page-hud .p-title')) && /you have the level for B-rank\. it also needs 40 retained users/.test(await inn('#page-hud .player .qual')) && /you have 11/.test(await inn('#page-hud .player')), 'level '+(await lv())+' · '+(await inn('#page-hud .p-title')));
    ok('rev share stays at the C-rank rate', /rev share 23%/i.test(await inn('#page-hud .kpi6')), await inn('#page-hud .kpi6'));
    z = await st2(); ok('reaching C-rank opened the rank-gated quest and said so', z.inbox.some(i=>/quest unlocked at C-rank/i.test(i.title)));
    await go2('quests'); ok('C-rank quest is open now', !(await q.$eval('#page-quests .qcard[data-q="q-collab"]', e=>e.classList.contains('lk'))) && /C-rank and up/.test(await inn('#page-quests .qcard[data-q="q-collab"]')));
    await go2('achievements');
    ok('rank road shows the paid-user minimum and keeps the camera locked', /\+ 40 retained users · you have 11/.test(await inn('#page-achievements')) && /\+ 100 retained users · you have 11/.test(await inn('#page-achievements')) && await q.$eval('.rd-item[data-rw="r-camera"]', e=>e.classList.contains('locked')) && await q.$eval('.rd-item[data-rw="r-sealed200"]', e=>e.classList.contains('locked')) && await q.$eval('.rd-item[data-rw="r-sealed100"]', e=>e.classList.contains('claimable')));
    ok('agent explains the wait', /level for B-rank, but it also needs \*\*40 retained users/.test(await q.evaluate(()=>{ const e=window.REFSAgent.kb().find(e=>e.id==='xp'); return e.a(''); })) && /A-rank 100, S-rank 500/.test(await q.evaluate(()=>window.REFSAgent.kb().find(e=>e.id==='rank').a(''))));
    { const n = await q.evaluate(()=>{ let n=100; while (window.REFSAgent.keptOf(n) < 100) n++; return n; }); await setF({lo:n-Math.round(n*.4), hi:Math.round(n*.4)}); z = await st2();
      ok('retained users, not paid users, are what count (100 retained takes about '+n+' paid)', n>120 && (await q.evaluate(()=>window.REFSAgent.keptOf()))>=100, n); }
    await q.waitForTimeout(3500); await esc2();
    ok('100 retained users: rank catches up to the level, A-rank, 30%', (await lv())>=29 && /A-rank/i.test(await inn('#page-hud .p-title')) && /rev share 30%/i.test(await inn('#page-hud .kpi6')), 'level '+(await lv()));
    await go2('achievements'); ok('camera is now claimable', await q.$eval('.rd-item[data-rw="r-camera"]', e=>e.classList.contains('claimable')));
    ok('no prestige offered below S-rank', !(await q.$('[data-prestige]')));
    // top rank
    await q.click('#demo-btn'); await q.waitForTimeout(300); await q.click('#s-top'); await q.waitForTimeout(3800); await esc2(); await q.click('#demo-close'); await q.waitForTimeout(200);
    await go2('hud'); z = await st2();
    ok('prototype control reaches S-rank', (await lv())>=50 && /S-rank/i.test(await inn('#page-hud .p-title')) && z.funnel.lo+z.funnel.hi>=500, 'level '+(await lv())+' paid '+(z.funnel.lo+z.funnel.hi));
    ok('home offers prestige at S-rank', await q.isVisible('#page-hud .claim-bar.prestige') && /rev share 35%/i.test(await inn('#page-hud .kpi6')));
    await go2('achievements'); await q.click('.rd-item[data-rw="r-swag"]'); await q.waitForTimeout(300); await q.click('#rw-claim'); await q.waitForTimeout(3200);
    await q.click('.rd-item[data-rw="r-gear1000"]'); await q.waitForTimeout(300); await q.click('#rw-claim'); await q.waitForTimeout(3200);
    z = await st2(); ok('S-rank prize claimed before prestige', z.claims.filter(c=>c.rid==='r-gear1000'||c.rid==='r-swag').length===2 && z.claims.every(c=>(c.p||0)===0));
    await q.click('#page-achievements [data-prestige]'); await q.waitForTimeout(400);
    ok('prestige waits until unlocked prizes are claimed', /claim your 3 prizes first/.test(await inn('#ov-box')) && !(await q.$('#ps-go')), (await inn('#ov-box')).slice(-260));
    await q.click('#ov-box [data-close]'); await q.waitForTimeout(300);
    for (const id of ['r-sealed100','r-sealed200','r-camera']) { await q.click(`.rd-item[data-rw="${id}"]`); await q.waitForTimeout(300); await q.click('#rw-claim'); await q.waitForTimeout(3200); }
    const e0 = await earned(); await go2('achievements');
    await q.click('#page-achievements [data-prestige]'); await q.waitForTimeout(400);
    const win = await inn('#ov-box');
    ok('prestige window spells out what stays and what restarts', /what you keep/i.test(win) && /35% rev share, for good/.test(win) && /what restarts/i.test(win) && /DJI Osmo Pocket 3 camera/.test(win) && /S-rank 500/.test(win) && /can.t be undone/.test(win), win.slice(0,200));
    await q.click('#ov-box [data-close]'); await q.waitForTimeout(300); z = await st2(); ok('"not yet" changes nothing', !z.prestige && (await q.isVisible('#page-achievements [data-prestige]')));
    await q.click('#page-achievements [data-prestige]'); await q.waitForTimeout(300); await q.click('#ps-go'); await q.waitForTimeout(4200); await esc2();
    z = await st2(); await go2('hud');
    ok('prestige 1: level 1, XP 0, E-rank', z.prestige===1 && (await lv())===1 && /0 \/ 100 XP/.test(await inn('#page-hud .xp-meta')) && /E-rank · Rookie · ★ prestige 1/i.test(await inn('#page-hud .p-title')), await inn('#page-hud .p-title'));
    ok('rev share stays 35% after prestige', z.rsFloor===35 && /rev share 35% top rate/i.test(await inn('#page-hud .kpi6')), await inn('#page-hud .kpi6'));
    ok('prestige star in the top bar, no second prestige offer', await q.isVisible('#xpchip .pstar') && !(await q.$('#page-hud .claim-bar.prestige')));
    ok('money is untouched by prestige', Math.abs((await earned())-e0)<0.011, e0);
    ok('earnings shows the kept rate', /kept from prestige/.test(await inn('#em-ladder')) && /35%/.test(await inn('#em-rs')));
    await go2('achievements');
    ok('prize road is locked again, old claims kept', await q.$eval('.rd-item[data-rw="r-swag"]', e=>e.classList.contains('locked')) && await q.$eval('.rd-item[data-rw="r-gear1000"]', e=>e.classList.contains('locked')) && /prestige 1 · rev share kept at 35%/i.test(await inn('#page-achievements')) && /my claims 5/i.test(await inn('#page-achievements .stats-row')), await inn('#page-achievements .stats-row'));
    ok('paid users toward ranks start over', /\+ 100 retained users · you have 0/.test(await inn('#page-achievements')));
    // second loop
    z = await st2(); await setF({cap:z.funnel.cap+2500, lo:z.funnel.lo+30}); await q.waitForTimeout(3500); await esc2();
    ok('second loop: levels up again from new activity', (await lv())>=5 && /[DC]-rank/i.test(await inn('#page-hud .p-title')), 'level '+(await lv()));
    await go2('achievements'); ok('swag pack can be claimed a second time', await q.$eval('.rd-item[data-rw="r-swag"]', e=>e.classList.contains('claimable')));
    await q.click('.rd-item[data-rw="r-swag"]'); await q.waitForTimeout(300); await q.click('#rw-claim'); await q.waitForTimeout(600);
    z = await st2(); ok('second claim is tagged to prestige 1', z.claims.filter(c=>c.rid==='r-swag').length===2 && z.claims.some(c=>c.rid==='r-swag'&&c.p===1));
    ok('agent knows about prestige', (await q.evaluate(()=>window.REFSAgent.localAnswer('what is prestige').id))==='prestige' && (await q.evaluate(()=>window.REFSAgent.localAnswer('what happens after s rank').id))==='prestige' && /prestige 1/.test(await q.evaluate(()=>window.REFSAgent.kb().find(e=>e.id==='prestige').a(''))));
    // team
    await q.waitForTimeout(3000); await role2('team'); await go2('creators');
    ok('roster shows the prestige star and kept rate', /★ prestige 1 · 35%/.test(await inn('#cr-grid .lane:nth-child(1)')), (await inn('#cr-grid .lane:nth-child(1)')).slice(0,120));
    await go2('settings'); await q.click('#st-tabs [data-stab="ladder"]'); await q.waitForTimeout(200);
    ok('ladder has a min paid users column and a prestige note', (await q.inputValue('#ld-pm-A'))==='100' && (await q.inputValue('#ld-pm-S'))==='500' && /prestige/.test(await inn('#ld-prestige')) && /500 new retained users/.test(await inn('#ld-prestige')));
    await q.fill('#ld-pm-A','600'); await q.click('#ld-save'); await q.waitForTimeout(200);
    ok('a higher rank cannot need fewer paid users', /fewer retained users/.test(await inn('#ld-err')));
    await q.fill('#ld-pm-A','50'); await q.fill('#ld-pm-S',''); await q.click('#ld-save'); await q.waitForTimeout(400); z = await st2();
    ok('minimums save, blank means level alone', z.cfg.rankPaid.A===50 && !('S' in z.cfg.rankPaid), JSON.stringify(z.cfg.rankPaid));
    await q.click('#demo-btn'); await q.waitForTimeout(300); await q.click('#s-sample'); await q.waitForTimeout(500); z = await st2();
    ok('"reset numbers" clears the prestige too', !z.prestige && !z.rsFloor && !z.xpBase);
    await q.close(); }

  console.log('\n— conversions unlock, activity moves the board');
  { const q = await b.newPage({viewport:{width:1440,height:900}}); q.on('pageerror',e=>errs.push('P3 PAGEERR '+e.message)); q.on('console',m=>{if(m.type()==='error')errs.push('P3 '+m.text())});
    const st3 = () => q.evaluate(K=>JSON.parse(localStorage.getItem(K)), K);
    const inn = s => q.evaluate(s=>document.querySelector(s).innerText.replace(/\s+/g,' '), s);
    const go3 = async g => { await q.evaluate(g=>document.querySelector(`.nav-item[data-page="${g}"]`).click(), g); await q.waitForTimeout(350); };
    const role3 = async r => { await q.click(`#role-seg button[data-role=${r}]`); await q.waitForTimeout(400); };
    const setF = async f => { await q.evaluate(([K,f])=>{ const s=JSON.parse(localStorage.getItem(K)); Object.assign(s.funnel, f); localStorage.setItem(K, JSON.stringify(s)); }, [K,f]); await q.reload(); await q.waitForTimeout(1300); };
    await q.goto(URL+'?test=1'); await q.waitForTimeout(1300);
    // wide net, zero conversions: 3,000 sign-ups, nobody paid
    await setF({cap:3000, li:1200, lo:0, hi:0});
    const hud = await inn('#page-hud');
    ok('sign-ups alone: level climbs (10+) but rank stays E', +hud.match(/LEVEL\s*(\d+)/)[1]>=10 && /E-rank/i.test(await inn('#page-hud .p-title')) && /you have the level for D-rank\. it also needs 1 retained user\. you have 0/.test(await inn('#page-hud .player .qual')), hud.match(/LEVEL\s*\d+/)[0]+' · '+(await inn('#page-hud .p-title')));
    ok('sign-ups alone: nothing earned, base rev share', /earned all-time \$0\.00/i.test(await inn('#page-hud .kpi6')) && /rev share 20%/i.test(await inn('#page-hud .kpi6')));
    await go3('achievements');
    ok('sign-ups alone: no prize can be claimed', (await q.$$('.rd-item.claimable')).length===0 && /\+ 1 retained user · you have 0/.test(await inn('#page-achievements')) && /ready to claim 0/i.test(await inn('#page-achievements .stats-row')));
    ok('agent says what unlocks', /paid users who stay unlock the rewards/.test(await q.evaluate(()=>window.REFSAgent.localAnswer('do sign ups count toward prizes').text)) && /0 paid users/.test(await q.evaluate(()=>window.REFSAgent.localAnswer('what do paid users unlock').text)));
    await go3('quests');
    ok('E-rank creator: by-rank quest pays XP only for now', /XP now · cash starts at \$5 at D-rank/.test(await inn('#page-quests .qcard[data-q="q-howto"]')));
    // quest cash is held until the first paid user (flat-cash version of the quest)
    await q.evaluate(K=>{ const s=JSON.parse(localStorage.getItem(K)); const h=s.quests.find(x=>x.id==='q-howto'); delete h.cashBy; h.bonus=25; localStorage.setItem(K, JSON.stringify(s)); }, K); await q.reload(); await q.waitForTimeout(1300);
    await go3('quests'); await q.click('#page-quests .qcard[data-q="q-howto"]'); await q.waitForTimeout(300);
    ok('bonus quest says its cash waits for a paid user', /pays once you have 1 retained user/.test(await inn('#ov-box')));
    for (const el of await q.$$('#ov-box [data-step]')) await el.click();
    await q.fill('#q-url','https://www.tiktok.com/@x/video/9'); await q.click('#q-submit'); await q.waitForTimeout(3300);
    await role3('team'); await go3('command');
    { const bt = await q.$('#cc-queue [data-rv="ok"][data-id="q-howto"]'); await bt.evaluate(e=>e.closest('details').open=true); await bt.click(); await q.waitForTimeout(500); }
    await role3('affiliate'); await q.waitForTimeout(3600); await q.keyboard.press('Escape'); await q.waitForTimeout(300);
    let z = await st3(); await go3('hud');
    ok('approved $25 is recorded but held', z.bonusLog.length===1 && /\$25\.00 quest bonuses \(held until you have 1 retained user\)/.test(await inn('#page-hud .cp-money')), await inn('#page-hud .cp-money'));
    await go3('earnings');
    ok('earnings: held cash is named, nothing in the next payout', /\$25\.00 quest cash held until you have 1 retained user/.test(await inn('#money-sum .mny-eq')) && /\$0\.00 in the/.test(await inn('#money-sum .mny-eq')), await inn('#money-sum .mny-eq'));
    await q.evaluate(()=>document.querySelector('[data-mt="ledger"]').click()); await q.waitForTimeout(200);
    ok('ledger shows the bonus as held until a paid user', /quest bonus .* held after 1 retained user \$25\.00/i.test(await inn('#lg-body')), await inn('#lg-body'));
    // first conversion
    await setF({lo:1}); await go3('hud');
    ok('first paid user: D-rank and the swag pack unlock', /D-rank/i.test(await inn('#page-hud .p-title')) && /REFS swag pack is ready to claim/.test(await inn('#page-hud')));
    await go3('earnings'); await q.evaluate(()=>document.querySelector('[data-mt="ledger"]').click()); await q.waitForTimeout(200);
    ok('first paid user: the held $25 gets a payout date', !/held after/.test(await inn('#lg-body')) && /quest bonus .* cleared/i.test(await inn('#lg-body')) && !/quest cash held/.test(await inn('#money-sum .mny-eq')));
    // team: the agent's update log
    await role3('team'); await go3('settings'); await q.fill('#cf-bmin','0'); await q.click('#cf-save'); await q.waitForTimeout(400);
    z = await st3(); ok('quest-cash rule is a setting and its change is logged', z.cfg.bonusMinPaid===0 && z.changes.some(c=>/^quest cash bonuses: now pay with no retained-user minimum \(was pay once a creator has 1 retained user\)/.test(c.text)), JSON.stringify((z.changes||[]).map(c=>c.text)));
    await q.click('#page-settings [data-go="kb"]'); await q.waitForTimeout(400);
    ok('agent knowledge page lists the logged update and the auto entries', /quest cash bonuses: now pay with no retained-user minimum/.test(await inn('#kb-changes')) && (await q.$$('#kb-table .pill.available')).length>=10 && /auto \(quests, prizes\)/.test(await inn('#kb-stats')));
    await q.fill('#ch-text','New "my claims" tab on the rewards page'); await q.click('#ch-add'); await q.waitForTimeout(300);
    z = await st3(); ok('team can log an update the dashboard cannot see', z.changes[0].text==='New "my claims" tab on the rewards page' && !z.changes[0].auto && /my claims/.test(await q.evaluate(()=>window.REFSAgent.localAnswer('what changed').text)));
    await q.click('#kb-changes [data-chdel]'); await q.waitForTimeout(300); z = await st3();
    ok('a logged update can be removed', !z.changes.some(c=>/my claims/.test(c.text)) && !/my claims/.test(await q.evaluate(()=>window.REFSAgent.localAnswer('what changed').text)));
    await q.close(); }

  console.log('\n— phone');
  const ctx = await b.newContext({...devices['iPhone 13']}); const m = await ctx.newPage(); m.on('pageerror',e=>errs.push('M PAGEERR '+e.message));
  await m.goto(URL); await m.waitForTimeout(1500);
  ok('phone: bottom nav with 5 buttons', (await m.$$('#bnav button')).length===5 && await m.isVisible('#bnav'));
  ok('phone: link visible without scrolling', await m.evaluate(()=>{ const r=document.getElementById('hud-link').getBoundingClientRect(); return r.top>0 && r.bottom<innerHeight; }));
  let over=0, small=0, tiny=0;
  for (const g of ['hud','quests','achievements','earnings']) { await m.tap(`#bnav [data-bn="${g}"]`); await m.waitForTimeout(300);
    const r = await m.evaluate(()=>{ const pg=document.querySelector('.page.active'); const vis=e=>{const r=e.getBoundingClientRect(); return r.width>0&&r.height>0;};
      const it=[...pg.querySelectorAll('button,a,input:not([type=range]):not([type=checkbox]),select,[role=button],summary')].filter(vis).filter(e=>!(e.tagName==='SPAN'));
      const fsE=[...pg.querySelectorAll('*')].filter(e=>vis(e)&&[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim().length>2)).filter(e=>parseFloat(getComputedStyle(e).fontSize)<12);
      return {o:document.documentElement.scrollWidth-innerWidth, s:it.filter(e=>{const r=e.getBoundingClientRect(); return r.height<40||r.width<40;}).map(e=>e.textContent.trim().slice(0,20)), t:fsE.map(e=>e.className+':'+e.textContent.trim().slice(0,18)), h:pg.scrollHeight/innerHeight}; });
    over+=Math.max(0,r.o); small+=r.s.length; tiny+=r.t.length; if (r.s.length) console.log('   small on', g, r.s.join(' | ')); if (r.t.length) console.log('   tiny on', g, r.t.slice(0,8).join(' | ')); console.log('   ', g, 'screens:', r.h.toFixed(1)); }
  await m.tap('#bnav [data-bn="achievements"]'); await m.waitForTimeout(300);
  { const r = await m.evaluate(()=>{ const w=document.getElementById('road-wrap'), n=[...w.querySelectorAll('.rd-node')].map(e=>e.getBoundingClientRect()); const ln=w.querySelector('.rd-line').getBoundingClientRect();
      return {scroll:w.scrollWidth-w.clientWidth, stacked:n.every((b,i)=>!i||(b.top>n[i-1].top+40&&Math.abs(b.left-n[0].left)<2)), fits:n.every(b=>b.right<=innerWidth+1), line:ln.height>ln.width*3, n:n.length, hint:getComputedStyle(w.closest('.card').querySelector('.rd-scroll')).display}; });
    ok('phone: rank road is a vertical timeline, nothing to scroll sideways', r.scroll<=1 && r.stacked && r.fits && r.line && r.n===6 && r.hint==='none', JSON.stringify(r)); }
  await m.screenshot({path:path.join(SHOTS, 'm_road.png')});
  ok('desktop: rank road still runs left to right', await p.evaluate(()=>{ document.querySelector('.nav-item[data-page="achievements"]').click(); const n=[...document.querySelectorAll('#road-wrap .rd-node')].map(e=>e.getBoundingClientRect()); return n.length>=6 && n.every((b,i)=>!i||(Math.abs(b.top-n[0].top)<2&&b.left>n[i-1].left)); }));
  ok('phone: no sideways scroll', over===0, over); ok('phone: no text under 12px', tiny===0, tiny); ok('phone: tap targets 40px+', small===0, small+' under');
  await m.tap('#bnav [data-bn="quests"]'); await m.tap('#page-quests .qcard[data-q="q-videos"]'); await m.waitForTimeout(400);
  ok('phone: 12-video requirement fits one screen with its button in view', await m.evaluate(()=>{ const s=document.querySelector('#ov-box .q-btns .sys-btn').getBoundingClientRect(); return document.querySelectorAll('#ov-box [data-link]').length===5 && s.bottom<=innerHeight && s.top>=0; }));
  await m.screenshot({path:path.join(SHOTS, 'm_req.png')});
  await m.keyboard.press('Escape'); await m.evaluate(()=>{ const x=document.querySelector('#ov-box [data-close]'); if (x) x.click(); }); await m.waitForTimeout(300);
  await m.tap('#page-quests .qcard[data-q="q-howto"]'); await m.waitForTimeout(400);
  ok('phone: quest action button in view', await m.evaluate(()=>{ const s=document.querySelector('#ov-box .q-btns .sys-btn').getBoundingClientRect(); return s.bottom<=innerHeight && s.top>=0; }));
  await m.screenshot({path:path.join(SHOTS, 'm_quest.png')});
  console.log('\nconsole/page errors:', JSON.stringify(errs)); console.log(fails ? `\n${fails} FAILED` : '\nALL PASSED');
  await b.close();
  process.exit(fails ? 1 : 0);
})();
