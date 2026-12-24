// Decision input contains only own cards and public information.
function botView(x){const i=x.turn,j=1-i;return {hand:x.h[i].map(c=>({...c})),legal:x.h[i].map(c=>canPlay(x,c)),phase:x.phase,attack:x.attack?{n:x.attack.n,count:x.attack.count,color:x.attack.color,reflected:x.attack.reflected}:null,own:x.dirs[i]===1?x.p[i]:SIZE+1-x.p[i],enemy:x.dirs[j]===1?x.p[j]:SIZE+1-x.p[j],gap:Math.abs(x.p[i]-x.p[j]),shield:x.shield[j],enemyCount:x.h[j].length,ownSkip:x.skip[i],enemySkip:x.skip[j]}}
function tacticalScore(v,k){const c=v.hand[k],rest=v.hand.filter((_,i)=>i!==k),same=rest.filter(a=>a.c===c.c).length, danger=v.own<=4,near=v.gap===1;let score=0;
if(v.attack){if(c.n===4)return 16+v.attack.count*2;if(c.n===v.attack.n)return 13+v.attack.count*2;return 12+(danger?8:0)}
if(!rest.length)return 100+(c.n===7||c.n===8?-25:0);
switch(c.n){case 0:score=-4+(v.enemy-v.own)*1.3;break;case 1:score=near&&v.shield?-3:8+(danger?5:0)+(near?4:0);if(near&&!v.shield&&v.enemy===1)return 1000;break;case 2:case 3:case 4:score=1-(danger?3:0);break;case 5:score=near&&v.shield?-3:8+(danger?5:0)+(near?4:0);if(!v.shield&&v.gap<=2&&v.enemy<=3-v.gap)return 1000;score+=v.shield?0:4;break;case 6:score=5+(danger?7:0)+(v.enemyCount<=2?3:0);break;case 7:score=v.shield?0:12+(v.enemy<=2?9:0)+(v.enemyCount<=2?5:0);break;case 8:score=v.shield?0:10+(v.enemySkip? -2:0);break;case 9:score=rest.some(a=>a.c===c.c||a.n===9||a.n===0)?12+same:0;break;case 10:score=4+Math.max(...colors.map(col=>rest.filter(a=>a.c===col).length));break;case 11:score=4+same*6;if(same===rest.length)return 110;break;}
return score+same*.4;}
function botStep(x,tactical=true){const v=botView(x),h=x.h[x.turn],indices=v.legal.map((ok,i)=>ok?i:-1).filter(i=>i>=0);const pick=a=>a[Math.floor(Math.random()*a.length)];
if(x.phase==='swap'){const accept=tactical?v.enemy>v.own:Math.random()<.5;chooseSwap(x,accept);return accept?'Computer tauscht Positionen.':'Computer verzichtet auf Tausch.'}
if(x.phase==='wish'){const col=tactical?colors.reduce((a,b)=>v.hand.filter(c=>c.c===b).length>v.hand.filter(c=>c.c===a).length?b:a):pick(colors);chooseColor(x,col);return 'Computer wählt '+col+'.'}
if(x.phase==='bundle'){x.selected=h.filter(c=>c.c===x.bundle.c);endExtra(x);return 'Computer bestätigt Mehrfachablage.'}
if(x.phase==='attack'&&!indices.length){resolve(x);return 'Computer nimmt Angriff an.'}
if(x.phase==='combo'&&!indices.length){endExtra(x);return 'Computer beendet Kombination.'}
if(indices.length){const i=tactical?indices.reduce((a,b)=>tacticalScore(v,b)>tacticalScore(v,a)?b:a):pick(indices),c=h[i];if(tactical&&x.phase==='combo'&&tacticalScore(v,i)<0){endExtra(x);return 'Computer beendet Kombination.'}if(tactical&&x.phase==='drawn'&&tacticalScore(v,i)<0){keep(x);return 'Computer behält Karte.'}playCard(x,i);return 'Computer spielt '+name(c)+'.'}
if(x.phase==='drawn'){keep(x);return 'Computer behält Karte.'}
drawCard(x);return 'Computer zieht eine Karte.'}
