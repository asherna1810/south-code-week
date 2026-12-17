(function(){
  const W=960,H=540,GRAV=1600,SPEED=250,JUMP=-640,PW=34,PH=46,HZ=1/120,TILE=100;
  const LEVELS=[
    {name:"התחלה", width:1300, sky:["#120c33","#3b1b7a","#8b5cf6"],
     start:[66,434], portal:[1200,416],
     platforms:[[0,480,600,60],[700,480,600,60]],
     lums:[[750,430],[850,430],[950,430],[1050,430],[1150,430]]},
    {name:"מדרגות", width:1600, sky:["#08142e","#1e3a8a","#38bdf8"],
     start:[66,434], portal:[1400,316],
     platforms:[[0,480,500,60],[600,480,400,60],[1000,480,300,60],[1300,380,300,60]],
     lums:[[650,430],[750,430],[1050,430],[1350,330],[1450,330]]},
    {name:"מעברים", width:1700, sky:["#2b0b3a","#831843","#f472b6"],
     start:[66,434], portal:[1500,416],
     platforms:[[0,480,400,60],[500,480,400,60],[1000,480,300,60],[1300,480,300,60],[1600,480,100,60]],
     lums:[[550,430],[650,430],[1050,430],[1350,430],[1450,430]]},
    {name:"זיגזג", width:1800, sky:["#04212b","#0f766e","#34d399"],
     start:[66,434], portal:[1550,316],
     platforms:[[0,480,400,60],[500,380,400,60],[900,280,300,60],[1300,380,300,60],[1600,380,200,60]],
     lums:[[550,330],[650,330],[950,230],[1350,330],[1450,330]]},
    {name:"השער", width:1900, sky:["#1a0b2e","#4c1d95","#a855f7"],
     start:[66,434], portal:[1700,416],
     platforms:[[0,480,300,60],[400,480,400,60],[800,380,300,60],[1100,380,300,60],[1400,480,300,60],[1700,480,200,60]],
     lums:[[450,430],[850,330],[1150,330],[1450,430],[1600,430]]}
  ];
  function mk(i){
    const L=LEVELS[i];
    return {li:i,x:L.start[0],y:L.start[1],vx:0,vy:0,ground:true,jumping:false,t:0,
      lums:L.lums.map(function(p){return {x:p[0],y:p[1],w:26,h:26,got:false};}),
      portal:{x:L.portal[0],y:L.portal[1],w:44,h:64},
      got:0,win:false,dead:false,jumps:0,width:L.width};
  }
  function hit(a,b){return a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;}
  function step(s,dt,ctl){
    s.t+=dt;
    if(s.jumping&&!s.ground){ s.vx=SPEED; }
    else { s.vx=(ctl.vx||0)*SPEED; }
    if(ctl.jump&&s.ground){ s.vy=JUMP; s.ground=false; s.jumping=true; s.jumps++; }
    const prevBottom=s.y+PH;
    s.x+=s.vx*dt;
    if(s.x<0)s.x=0;
    if(s.x>s.width-PW)s.x=s.width-PW;
    s.vy+=GRAV*dt;
    s.y+=s.vy*dt;
    s.ground=false;
    const L=LEVELS[s.li];
    for(let i=0;i<L.platforms.length;i++){
      const p=L.platforms[i];
      if(s.vy>=0&&s.x+PW>p[0]+2&&s.x<p[0]+p[2]-2){
        const bottomNow=s.y+PH;
        if(prevBottom<=p[1]+1&&bottomNow>=p[1]){ s.y=p[1]-PH; s.vy=0; s.ground=true; s.jumping=false; }
      }
    }
    const pl={x:s.x,y:s.y,w:PW,h:PH};
    for(let i=0;i<s.lums.length;i++){ const l=s.lums[i]; if(!l.got&&hit(pl,l)){ l.got=true; s.got++; } }
    if(!s.win&&hit(pl,s.portal)) s.win=true;
    if(s.y>H+300) s.dead=true;
    return s;
  }
  function simulate(i,cmds){
    const s=mk(i); const frames=[];
    const snap=function(){frames.push({x:s.x,y:s.y,vx:s.vx,vy:s.vy,ground:s.ground,t:s.t,got:s.got,win:s.win,dead:s.dead,jumping:s.jumping});};
    snap();
    for(let c=0;c<cmds.length;c++){
      const cmd=cmds[c];
      if(cmd==="J"){
        if(!s.ground) return {ok:false,reason:"jump in air",frames:frames,got:s.got,jumps:s.jumps,dead:s.dead,win:s.win};
        step(s,HZ,{vx:0,jump:true}); snap();
        let guard=0;
        while(!s.ground&&guard<600&&!s.win&&!s.dead){ step(s,HZ,{vx:0,jump:false}); snap(); guard++; }
      } else {
        const dur=cmd==="W"?0.4:0.4; const vx=cmd==="R"?1:(cmd==="L"?-1:0);
        for(let t=0;t<dur;t+=HZ){ step(s,HZ,{vx:vx,jump:false}); snap(); if(s.win||s.dead)break; }
      }
      if(s.win||s.dead) break;
    }
    return {ok:s.win&&!s.dead,frames:frames,got:s.got,jumps:s.jumps,dead:s.dead,win:s.win};
  }
  window.ENGINE={W:W,H:H,PW:PW,PH:PH,LEVELS:LEVELS,mk:mk,step:step,simulate:simulate,HZ:HZ,SPEED:SPEED};
})();