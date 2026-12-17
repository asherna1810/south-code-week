(function(){
  const W=960,H=540,GRAV=2400,SPEED=250,JUMP=-780,PW=34,PH=46,HZ=1/120;
  const LEVELS=[
    {name:"התחלה", width:1400, sky:["#120c33","#3b1b7a","#8b5cf6"],
     start:[70,434], portal:[1220,386],
     platforms:[[0,480,300,60],[400,480,260,60],[760,430,240,60],[1100,430,220,60]],
     lums:[[430,430],[480,430],[790,380],[850,380],[1130,380],[1180,380]]},
    {name:"מדרגות", width:1700, sky:["#08142e","#1e3a8a","#38bdf8"],
     start:[70,434], portal:[1470,316],
     platforms:[[0,480,260,60],[380,480,220,60],[700,420,220,60],[1020,420,200,60],[1320,360,240,60]],
     lums:[[410,430],[450,430],[730,370],[1060,370],[1350,310],[1390,310]]},
    {name:"מעברים", width:2000, sky:["#2b0b3a","#831843","#f472b6"],
     start:[70,434], portal:[1740,316],
     platforms:[[0,480,240,60],[360,470,220,60],[680,420,220,60],[1000,470,220,60],[1320,420,220,60],[1620,360,240,60]],
     lums:[[390,420],[420,420],[710,370],[1030,420],[1350,370],[1660,310]]},
    {name:"זיגזג", width:1900, sky:["#04212b","#0f766e","#34d399"],
     start:[70,434], portal:[1660,286],
     platforms:[[0,480,220,60],[340,430,200,60],[640,380,200,60],[940,430,200,60],[1240,380,200,60],[1540,330,200,60]],
     lums:[[370,380],[400,380],[670,330],[970,380],[1270,330],[1570,280]]},
    {name:"השער", width:2200, sky:["#1a0b2e","#4c1d95","#a855f7"],
     start:[70,434], portal:[1980,376],
     platforms:[[0,480,220,60],[360,480,200,60],[660,420,200,60],[960,360,200,60],[1260,420,200,60],[1560,480,200,60],[1860,420,220,60]],
     lums:[[390,430],[420,430],[690,370],[990,310],[1290,370],[1590,430],[1890,370]]}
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
        const dur=cmd==="W"?0.4:0.3; const vx=cmd==="R"?1:(cmd==="L"?-1:0);
        for(let t=0;t<dur;t+=HZ){ step(s,HZ,{vx:vx,jump:false}); snap(); if(s.win||s.dead)break; }
      }
      if(s.win||s.dead) break;
    }
    return {ok:s.win&&!s.dead,frames:frames,got:s.got,jumps:s.jumps,dead:s.dead,win:s.win};
  }
  window.ENGINE={W:W,H:H,PW:PW,PH:PH,LEVELS:LEVELS,mk:mk,step:step,simulate:simulate,HZ:HZ,SPEED:SPEED};
})();