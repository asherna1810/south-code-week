(function(){
  const W=960,H=540,GRAV=2400,SPEED=250,JUMP=-780,PW=34,PH=46,HZ=1/120;
  const LEVELS=[
    {name:"התחלה", width:1150, sky:["#120c33","#3b1b7a","#8b5cf6"],
     start:[70,434], portal:[960,396],
     platforms:[[0,480,260,60],[330,480,220,60],[610,440,220,60],[890,440,240,60]],
     lums:[[350,430],[390,430],[630,390],[680,390],[910,390],[950,390]]},
    {name:"מדרגות", width:1250, sky:["#08142e","#1e3a8a","#38bdf8"],
     start:[70,434], portal:[1090,346],
     platforms:[[0,480,240,60],[310,470,200,60],[570,430,200,60],[830,430,200,60],[1090,390,140,60]],
     lums:[[330,420],[370,420],[590,380],[850,380],[1110,340],[1140,340]]},
    {name:"מעברים", width:1350, sky:["#2b0b3a","#831843","#f472b6"],
     start:[70,434], portal:[1180,336],
     platforms:[[0,480,220,60],[290,460,190,60],[540,420,190,60],[790,420,190,60],[1040,380,230,60]],
     lums:[[310,410],[560,370],[810,370],[1060,330],[1100,330]]},
    {name:"זיגזג", width:1300, sky:["#04212b","#0f766e","#34d399"],
     start:[70,434], portal:[1140,316],
     platforms:[[0,480,220,60],[290,440,190,60],[540,400,180,60],[780,440,180,60],[1020,400,240,60]],
     lums:[[310,390],[560,350],[800,390],[1040,350],[1080,350]]},
    {name:"השער", width:1400, sky:["#1a0b2e","#4c1d95","#a855f7"],
     start:[70,434], portal:[1250,396],
     platforms:[[0,480,200,60],[270,480,180,60],[510,440,180,60],[750,400,180,60],[990,440,180,60],[1230,480,150,60]],
     lums:[[290,430],[530,390],[770,350],[1010,390],[1250,430]]}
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