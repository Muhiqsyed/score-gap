(function(root) {
  "use strict";
  const limit=200, rowLimit=40;
  function won(a,b) { return Math.max(a,b)>=11 && Math.abs(a-b)>=2; }
  function analyze(rows) {
    if (!Array.isArray(rows) || rows.length<2 || rows.length>rowLimit) return {ok:false,error:"Enter between 2 and 40 checkpoints."};
    const data=[];
    for (let i=0;i<rows.length;i++) {
      const row=rows[i], label=String(row.label??"").trim();
      if (!label || label.length>60) return {ok:false,error:"Checkpoint "+(i+1)+" needs a label of 1–60 characters."};
      const scores=[row.a,row.b].map(v=>/^[0-9]{1,3}$/.test(String(v))?Number(v):NaN);
      const [a,b]=scores;
      if (scores.some(n=>!Number.isInteger(n)||n<0||n>limit)) return {ok:false,error:"Checkpoint "+(i+1)+" needs whole-number scores from 0 to "+limit+"."};
      if ((a>=11 && a-b>2 && a!==11)||(b>=11 && b-a>2 && b!==11)) return {ok:false,error:"Checkpoint "+(i+1)+" is beyond a winning score."};
      if (i && (a<data[i-1].a||b<data[i-1].b)) return {ok:false,error:"Checkpoint "+(i+1)+" goes backward. Scores cannot decrease."};
      if (i && won(data[i-1].a,data[i-1].b)) return {ok:false,error:"Checkpoint "+(i+1)+" follows a recorded win. No points can be played after the win."};
      data.push({label,a,b});
    }
    const gaps=[]; let total=1n;
    for (let i=1;i<data.length;i++) {
      const from=data[i-1], to=data[i], h=to.a-from.a+1,w=to.b-from.b+1;
      const table=Array.from({length:h},()=>Array(w).fill(0n));
      table[0][0]=1n;
      for(let a=0;a<h;a++) for(let b=0;b<w;b++) {
        if (won(from.a+a,from.b+b)) continue;
        if(a+1<h) table[a+1][b]+=table[a][b];
        if(b+1<w) table[a][b+1]+=table[a][b];
      }
      const count=table[h-1][w-1]; total*=count;
      gaps.push({from:i,to:i+1,pointsA:h-1,pointsB:w-1,possibleOrders:String(count)});
    }
    return {ok:true,model:"First to 11, win by 2; no play after a win.",scope:"Only checkpoints and rally orders between first and last recorded checkpoints. No order is asserted to have happened.",checkpoints:data,gaps,possibleOrders:String(total)};
  }
  function audit(result) {
    if (!result.ok) throw new Error("Only valid analyses can be exported.");
    return JSON.stringify({schema:"score-gap-audit-v1",model:result.model,scope:result.scope,observed:{checkpoints:result.checkpoints},inferred:{possibleOrders:result.possibleOrders,gaps:result.gaps}},null,2)+"\n";
  }
  const api={analyze,audit,won,limit,rowLimit};
  if(typeof module==="object" && module.exports) module.exports=api;else root.ScoreGap=api;
})(globalThis);
