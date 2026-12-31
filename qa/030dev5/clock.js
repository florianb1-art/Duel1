
let paused=false, pauseAt=0, pausedTotal=0, tasks=new Map(), taskId=0, frozenAnimations=[];
const gameNow=()=> (paused?pauseAt:performance.now())-pausedTotal;
function gameLater(fn,ms){const id=++taskId;tasks.set(id,{fn,due:gameNow()+ms});return id;}
function gameCancel(id){tasks.delete(id);}
setInterval(()=>{if(paused)return;for(const [id,t] of [...tasks])if(!paused&&tasks.has(id)&&t.due<=gameNow()){tasks.delete(id);t.fn()}},20);

