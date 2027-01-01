const circled = ['□', '①', '②', '③', '④', '⑤', '⑥', '⑦', '⑧'];
const goals = { small: [1,2,3,0], wide: [1,2,3,4,5,0], nine: [1,2,3,4,5,6,7,8,0] };
const seeds = { small: [2,0,1,3], wide: [4,2,3,5,0,1], nine: [2,8,5,0,3,1,4,7,6] };
const el = id => document.getElementById(id);
const same = (a, b) => a.every((v, i) => v === b[i]);
const adjacent = (a, b, cols) => Math.abs(Math.floor(a / cols) - Math.floor(b / cols)) + Math.abs(a % cols - b % cols) === 1;
const exact = target => state => same(state, target);
const topDone = state => state[0] === 1 && state[1] === 2 && state[2] === 3;

const widePhases = [
  { goal:s=>s[3]===1, locked:[], context:'まず左列の①④を作ります。', instruction:'まず①を左下へ。', status:'①を左上へは入れません。' },
  { goal:s=>s[3]===1&&s[4]===4, locked:[3], context:'まず左列の①④を作ります。', instruction:'④を①の右へ。', unlitTile:4, status:'①は左下に残します。' },
  { goal:s=>s[3]===1&&s[4]===4&&s[5]===0, locked:[3,4], context:'横につないだ形を使います。', instruction:'①④がつながりました。右下を空白にします。', status:'①④は動かしません。', demoTo:7 },
  { goal:s=>s[3]===1&&s[4]===4&&s[2]===0, locked:[3,4], context:'横につないだ形を使います。', instruction:'空白を右上へ。', status:'①④は横につないだままです。', demoTo:7 },
  { goal:s=>s[3]===1&&s[4]===4&&s[0]===0, locked:[3,4], context:'横につないだ形を使います。', instruction:'空白を左上まで回り込ませます。', status:'間のパネルを順に動かします。', demoTo:7 },
  { goal:s=>s[0]===1&&s[3]===0&&s[4]===4, locked:[4], context:'横につないだ形を使います。', instruction:'①を上へ。', unlitTile:1, status:'④はそのままです。', demoTo:7 },
  { goal:s=>s[0]===1&&s[3]===4, locked:[0], context:'左列に入れます。', instruction:'④を左へ。', unlitTile:4, status:'これで左列ができます。', demoTo:7 },
  { goal:exact(goals.wide), locked:[0,3], context:'左列は完成した部分です。', instruction:'残りは2×2です。', status:'左列は動かさず、右側だけを回します。' }
];

const ninePhases = [
  { goal:s=>s[0]===1, locked:[], context:'まず上の列を作ります。', instruction:'まず①を左上へ。', status:'上の赤い枠に①②③を入れます。' },
  { goal:s=>s[0]===1&&s[1]===2, locked:[0], context:'まず上の列を作ります。', instruction:'次に②を①の右へ。', status:'①は左上に残します。' },
  { goal:s=>s[0]===2&&s[3]===1, locked:[], context:'③は完成位置へ直接入れません。', instruction:'①②をいったん動かします。', status:'②を左上、①をその下にします。', demoTo:8 },
  { goal:s=>s[0]===2&&s[3]===1&&s[1]===3, locked:[0,3], context:'この形を使います。', instruction:'③を②の右へ。', status:'①②は動かしません。', demoTo:8 },
  { goal:s=>s[0]===2&&s[3]===1&&s[1]===3&&s[2]===0, locked:[0,1,3], context:'この形を使います。', instruction:'右上を空白にします。', status:'①②③の形はそのままです。', demoTo:8 },
  { goal:s=>s[0]===2&&s[3]===1&&s[1]===0&&s[2]===3, locked:[0,2,3], context:'①②③を上段へ入れます。', instruction:'③を右へ。', status:'つないだ形を崩さず滑らせます。', demoTo:8 },
  { goal:s=>s[0]===0&&s[1]===2&&s[2]===3&&s[3]===1, locked:[1,2,3], context:'①②③を上段へ入れます。', instruction:'②を右へ。', status:'次に①を上へ動かします。', demoTo:8 },
  { goal:topDone, locked:[1,2], context:'①②③を上段へ入れます。', instruction:'①を上へ。', status:'上の列が完成します。', demoTo:8 },
  { goal:s=>topDone(s)&&s[8]===0, locked:[0,1,2], context:'上の列は完成した部分です。', instruction:'空白を右下へ。', status:'次は下の2×3を使います。' },
  { goal:exact([1,2,3,8,7,5,4,6,0]), locked:[0,1,2], context:'次は左列の④⑦です。', instruction:'まず④を左下へ。', status:'上の列は動かしません。' },
  { goal:s=>topDone(s)&&s[6]===4&&s[7]===7&&s[8]===0, locked:[0,1,2,6], context:'さっきと同じです。', instruction:'⑦を④の右へ。', status:'④は左下に残します。' },
  { goal:s=>topDone(s)&&s[6]===4&&s[7]===7&&s[5]===0, locked:[0,1,2,6,7], context:'横につないだ形を使います。', instruction:'④⑦はそのまま。右の中央を空白にします。', status:'上の列も動かしません。', demoTo:15 },
  { goal:s=>topDone(s)&&s[6]===4&&s[7]===7&&s[3]===0, locked:[0,1,2,6,7], context:'横につないだ形を使います。', instruction:'空白を左の中央まで回り込ませます。', status:'④⑦は横につないだままです。', demoTo:15 },
  { goal:s=>topDone(s)&&s[3]===4&&s[6]===0&&s[7]===7, locked:[0,1,2,7], context:'④⑦を左列へ入れます。', instruction:'④を上へ。', status:'⑦はそのままです。', demoTo:15 },
  { goal:s=>topDone(s)&&s[3]===4&&s[6]===7, locked:[0,1,2,3], context:'④⑦を左列へ入れます。', instruction:'⑦を左へ。', status:'これで左列ができます。', demoTo:15 },
  { goal:exact(goals.nine), locked:[0,1,2,3,6], context:'上と左は完成した部分です。', instruction:'残りは2×2です。', status:'赤い枠の中だけを回します。' }
];

let mode='small', board=[...seeds.small], phase=0, moving=false, playing=false, epoch=0, celebrationTimer=null, boardLayoutKey='';
const pathCache = new Map();
const phasesForMode = () => mode==='wide' ? widePhases : mode==='nine' ? ninePhases : [];

function findPath(start, goal, locked, cols) {
  const keyOf=s=>s.join(','), queue=[[...start]], parents=new Map([[keyOf(start),null]]);
  for (let n=0; n<queue.length; n++) {
    const state=queue[n], key=keyOf(state);
    if (goal(state)) {
      const moves=[]; let current=key;
      while (parents.get(current)) { const {previous,index}=parents.get(current); moves.push(index); current=previous; }
      return moves.reverse();
    }
    const blank=state.indexOf(0);
    for (let i=0; i<state.length; i++) {
      if (locked.includes(i) || !adjacent(i,blank,cols)) continue;
      const next=[...state]; [next[i],next[blank]]=[next[blank],next[i]];
      const nextKey=keyOf(next);
      if (!parents.has(nextKey)) { parents.set(nextKey,{previous:key,index:i}); queue.push(next); }
    }
  }
  return null;
}

function currentRoute() {
  const phases=phasesForMode();
  if (!phases.length || phase>=phases.length) return {moves:[],recovering:false};
  const spec=phases[phase], key=`${mode}:${phase}:${board.join(',')}`;
  if (pathCache.has(key)) return pathCache.get(key);
  let moves=findPath(board,spec.goal,spec.locked,3), recovering=false;
  if (!moves) { moves=findPath(board,spec.goal,[],3); recovering=true; }
  const result={moves:moves||[],recovering}; pathCache.set(key,result); return result;
}

function updatePhase() {
  if (mode==='small') return;
  const phases=phasesForMode(), wideLeft=board[0]===1&&board[3]===4;
  const nineTop=topDone(board), nineLeft=nineTop&&board[3]===4&&board[6]===7;
  if (mode==='wide') {
    if (phase>=7&&!wideLeft) phase=0;
    else if (phase>=phases.length&&!same(board,goals.wide)) phase=7;
  } else {
    if (phase>=8&&!nineTop) phase=0;
    else if (phase>=15&&!nineLeft) phase=9;
    else if (phase>=phases.length&&!same(board,goals.nine)) phase=15;
  }
  if (same(board,goals[mode])) phase=phases.length;
  while (phase<phases.length&&phases[phase].goal(board)) phase++;
}

function goalRegionIndices() {
  if (mode==='wide') return phase<7?[0,3]:phase===7?[1,2,4,5]:[];
  if (mode==='nine') return phase<8?[0,1,2]:phase<15?[3,6]:phase===15?[4,5,7,8]:[];
  return [];
}

function render() {
  const cols=mode==='small'?2:3, rows=mode==='nine'?3:2, blank=board.indexOf(0);
  const phases=phasesForMode(), spec=phases[phase], route=currentRoute();
  const remainingTwoByTwo=(mode==='wide'&&phase===7)||(mode==='nine'&&phase===15);
  const unlit=!playing&&spec?.unlitTile&&route.moves.length===1&&board[route.moves[0]]===spec.unlitTile;
  const nextIndex=remainingTwoByTwo||unlit?-1:(route.moves[0]??-1);
  const wideLeft=mode==='wide'&&board[0]===1&&board[3]===4;
  const nineTop=mode==='nine'&&topDone(board), nineLeft=nineTop&&board[3]===4&&board[6]===7;
  el('stage-label').textContent=mode==='small'?'2×2':mode==='wide'?'2×3':'3×3';
  el('board').style.setProperty('--columns',cols); el('board').style.setProperty('--rows',rows);
  el('board').classList.toggle('moving',moving||playing);
  el('board').innerHTML=board.map((value,index)=>{
    const moveable=value&&adjacent(index,blank,cols), sourceGlow=index===nextIndex;
    const settled=value&&((wideLeft&&[0,3].includes(index))||(nineTop&&index<3)||(nineLeft&&[3,6].includes(index)));
    const remaining=(mode==='wide'&&phase===7&&[1,2,4,5].includes(index))||(mode==='nine'&&phase===15&&[4,5,7,8].includes(index));
    const classes=['tile',value?'':'empty',moveable?'movable':'',sourceGlow?'source-glow':'',settled?'settled':'',remaining?'remaining':''].filter(Boolean).join(' ');
    return `<button class="${classes}" data-index="${index}" ${(!moveable||moving||playing)?'disabled':''} aria-label="${value?circled[value]+'を動かす':'空白'}">${value?`<span class="tile-number" aria-hidden="true">${value}</span>`:''}</button>`;
  }).join('');
  if (nextIndex>=0) drawTargetFrame(blank);
  el('reference').style.setProperty('--columns',cols);
  el('reference').innerHTML=goals[mode].map((value,index)=>`<span data-goal-index="${index}" aria-label="${value?circled[value]:'空白'}"><b class="${value?'reference-number':'reference-blank'}" aria-hidden="true">${value||''}</b></span>`).join('');
  let instruction='',status='',actions='';
  if (mode==='small') {
    const complete=same(board,goals.small); el('context').hidden=true;
    instruction=complete?'2×2が完成しました。':'完成形にそろえてください。';
    status=complete?'では次は2×3へ。':'空白の隣のパネルを動かします。';
    if (complete) actions='<button id="next" class="plain primary">次へ</button>';
  } else if (spec) {
    el('context').hidden=false; el('context').textContent=spec.context;
    instruction=spec.instruction;
    status=route.recovering?'形が崩れています。光るパネルを動かして、この形へ戻します。':spec.status;
    if (spec.demoTo) actions='<button id="guide-demo" class="plain">動きを見る</button>';
  } else {
    el('context').hidden=false;
    if (mode==='wide') {
      el('context').textContent='左列を残すと、右側が2×2になります。'; instruction='2×3が完成しました。'; status='では次は3×3へ。'; actions='<button id="nine-next" class="plain primary">3×3へ</button>';
    } else {
      el('context').textContent='上と左を残すと、右下が2×2になります。'; instruction='3×3が完成しました。'; actions='<button id="nine-reset" class="plain">最初から</button>';
    }
  }
  if (playing) { instruction='同じ動きを盤面で見ています。'; status=''; actions=''; }
  el('instruction').textContent=instruction; el('instruction').classList.remove('warn');
  el('status').textContent=status; el('actions').innerHTML=actions; el('note').innerHTML='';
  fitMobileBoard();
}

function drawGoalRegions() {
  const indices=goalRegionIndices();
  for (const [id,attribute] of [['board','data-index'],['reference','data-goal-index']]) {
    const grid=el(id); grid.querySelector('.goal-region')?.remove(); if (!indices.length) continue;
    const first=grid.querySelector(`[${attribute}="${indices[0]}"]`).getBoundingClientRect();
    const last=grid.querySelector(`[${attribute}="${indices.at(-1)}"]`).getBoundingClientRect();
    const bounds=grid.getBoundingClientRect(), frame=document.createElement('i');
    frame.className='goal-region'; frame.setAttribute('aria-hidden','true');
    Object.assign(frame.style,{left:`${first.left-bounds.left-2}px`,top:`${first.top-bounds.top-2}px`,width:`${last.right-first.left+4}px`,height:`${last.bottom-first.top+4}px`});
    grid.append(frame);
  }
}

function drawTargetFrame(index) {
  const grid=el('board'),tile=grid.querySelector(`[data-index="${index}"]`).getBoundingClientRect(),bounds=grid.getBoundingClientRect(),frame=document.createElement('span');
  frame.className='target-frame'; frame.setAttribute('aria-hidden','true'); frame.dataset.targetIndex=index;
  Object.assign(frame.style,{left:`${tile.left-bounds.left}px`,top:`${tile.top-bounds.top}px`,width:`${tile.width}px`,height:`${tile.height}px`}); grid.append(frame);
}

function fitMobileBoard() {
  if (el('game').hidden||moving) return;
  const grid=el('board');
  if (window.matchMedia('(max-width: 700px)').matches) {
    const viewportHeight=window.visualViewport?.height??window.innerHeight,key=`${mode}:${window.innerWidth}:${viewportHeight}`;
    const otherHeight=el('game').getBoundingClientRect().height-grid.getBoundingClientRect().height,cols=mode==='small'?2:3,rows=mode==='nine'?3:2;
    const width=Math.max(180,Math.min(360,(viewportHeight-otherHeight-4)*cols/rows));
    if (boardLayoutKey!==key) { grid.style.setProperty('--mobile-board-width',`${Math.floor(width)}px`); boardLayoutKey=key; }
  } else { grid.style.removeProperty('--mobile-board-width'); boardLayoutKey=''; }
  const tileWidth=grid.querySelector('[data-index]')?.getBoundingClientRect().width;
  if (tileWidth) grid.style.setProperty('--panel-digit-size',`${Math.min(60,tileWidth*.4)}px`);
  const frame=grid.querySelector('.target-frame'); if (frame) { const index=Number(frame.dataset.targetIndex); frame.remove(); drawTargetFrame(index); }
  drawGoalRegions();
}

function celebrate() {
  clearTimeout(celebrationTimer); const colors=['#9bdee0','#ffd272','#fa818c','#d9b8ff'];
  el('celebration').innerHTML='<span class="cracker left">🎉</span><span class="cracker right">🎉</span>'+Array.from({length:20},(_,i)=>`<span class="confetti" style="--x:${8+((i*37)%84)}%;--delay:${(i%5)*55}ms;--rotation:${180+i*43}deg;--color:${colors[i%colors.length]}"></span>`).join('');
  celebrationTimer=setTimeout(()=>{el('celebration').innerHTML='';},1900);
}

const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms));
async function move(index,automatic=false) {
  const cols=mode==='small'?2:3,blank=board.indexOf(0);
  if (moving||(!automatic&&playing)||!board[index]||!adjacent(index,blank,cols)) return false;
  moving=true; const currentEpoch=epoch,grid=el('board'),source=grid.querySelector(`[data-index="${index}"]`),target=grid.querySelector(`[data-index="${blank}"]`);
  const gridRect=grid.getBoundingClientRect(),from=source.getBoundingClientRect(),to=target.getBoundingClientRect(),clone=source.cloneNode(true);
  clone.removeAttribute('data-index'); clone.classList.add('sliding'); clone.classList.remove('movable');
  Object.assign(clone.style,{left:`${from.left-gridRect.left}px`,top:`${from.top-gridRect.top}px`,width:`${from.width}px`,height:`${from.height}px`});
  source.classList.add('source-hidden'); grid.classList.add('moving'); grid.append(clone);
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const animation=clone.animate([{transform:'translate(0, 0) scale(1)'},{transform:`translate(${(to.left-from.left)*.55}px, ${(to.top-from.top)*.55}px) scale(1.035)`,offset:.55},{transform:`translate(${to.left-from.left}px, ${to.top-from.top}px) scale(1)`}],{duration:485,easing:'ease-in-out',fill:'forwards'});
    await animation.finished.catch(()=>{});
  }
  if (currentEpoch!==epoch) return false;
  const wasComplete=same(board,goals[mode]); [board[index],board[blank]]=[board[blank],board[index]]; moving=false; updatePhase(); render();
  if (!wasComplete&&same(board,goals[mode])) celebrate(); return true;
}

function reset(nextMode=mode) {
  boardLayoutKey=''; epoch++; moving=false; playing=false; mode=nextMode; board=[...seeds[mode]]; phase=0; pathCache.clear();
  clearTimeout(celebrationTimer); el('celebration').innerHTML=''; updatePhase(); render();
}

async function playGuide() {
  const spec=phasesForMode()[phase]; if (!spec?.demoTo||playing) return;
  const stopAt=spec.demoTo,currentEpoch=epoch; playing=true; render(); await pause(350);
  while (phase<stopAt) {
    if (currentEpoch!==epoch) return; const route=currentRoute(); if (!route.moves.length) break;
    await move(route.moves[0],true); if (currentEpoch!==epoch) return; await pause(230);
  }
  if (currentEpoch===epoch) { playing=false; updatePhase(); render(); }
}

el('start').addEventListener('click',()=>{el('landing').hidden=true;el('game').hidden=false;reset('small');el('board').querySelector('.movable')?.focus();});
el('board').addEventListener('click',event=>{const tile=event.target.closest('[data-index]');if(tile)move(Number(tile.dataset.index));});
el('actions').addEventListener('click',event=>{
  if(event.target.id==='next')reset('wide');
  else if(event.target.id==='nine-next')reset('nine');
  else if(event.target.id==='guide-demo')playGuide();
  else if(event.target.id==='nine-reset')reset('nine');
});
el('reset').addEventListener('click',()=>reset());
window.addEventListener('resize',fitMobileBoard); window.visualViewport?.addEventListener('resize',fitMobileBoard); render();
