let s,visible=false,msg='',deadline=0,job=null;
let committedMode;const aiMode=()=> (committedMode??$('mode').value)!=='local';
