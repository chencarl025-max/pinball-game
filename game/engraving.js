'use strict';

// Original artwork, drawn in playfield coordinates like the inks on a printed table.
const Engraving = (() => {
  const ink='#102d34', cream='#f7e4b4', brass='#c48e51';
  function line(c,points,color,width=1) {
    c.beginPath(); points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
    c.strokeStyle=color; c.lineWidth=width; c.lineJoin='round'; c.lineCap='round'; c.stroke();
  }
  function path(c,d,fill,stroke,width=1) {
    const shape=new Path2D(d);
    if (fill) { c.fillStyle=fill; c.fill(shape); }
    if (stroke) { c.lineWidth=width; c.lineJoin='round'; c.strokeStyle=stroke; c.stroke(shape); }
  }
  function circle(c,x,y,r,fill,stroke,width=1) {
    c.beginPath(); c.arc(x,y,r,0,Math.PI*2);
    if (fill) { c.fillStyle=fill; c.fill(); }
    if (stroke) { c.strokeStyle=stroke;c.lineWidth=width;c.stroke(); }
  }
  function label(c,value,x,y,size,color,align='center',serif=false) {
    c.save(); c.textAlign=align; c.textBaseline='middle'; c.fillStyle=color;
    c.font=(serif?'bold '+size+'px Georgia, serif':'bold '+size+'px Menlo, Consolas, monospace');
    c.fillText(value,x,y); c.restore();
  }
  function linear(c,x1,y1,x2,y2,stops) {
    const g=c.createLinearGradient(x1,y1,x2,y2);
    stops.forEach(([t,col])=>g.addColorStop(t,col)); return g;
  }
  function screw(c,x,y,r=5) {
    circle(c,x,y+1,r+1,'#0c2329'); circle(c,x,y,r,brass,'#ffe0a0',.7);
    line(c,[[x-r*.50,y+r*.4],[x+r*.50,y-r*.4]],ink,1.4);
  }
  function seeded(seed) {
    let n=seed;
    return () => { n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296; };
  }
  const playShape='M 23,720 L 23,211 Q 24,58 161,27 Q 255,7 397,23 Q 528,36 542,165 L 542,713 Q 395,765 283,753 Q 107,756 23,720 Z';

  function star(c,x,y,s) {
    line(c,[[x-s,y],[x+s,y]],'#ecdcaa',.8);
    line(c,[[x,y-s*.95],[x,y+s*.95]],'#ecdcaa',.8);
    circle(c,x,y,1.1,'#fff0bd');
  }

  function skyChart(c) {
    const rand=seeded(531);
    c.fillStyle=linear(c,0,29,0,425,[[0,'#202e45'],[.32,'#4a5266'],[.61,'#a87575'],[.84,'#e69c77'],[1,'#efc68b']]);
    c.fillRect(10,10,536,725);
    c.save(); c.strokeStyle='#b6d0a043'; c.lineWidth=.7;
    for (let j=0;j<9;j++) {
      c.beginPath(); c.ellipse(287,435,169+j*21,280+j*16,-.13,3.26,6.10);c.stroke();
    }
    for (let i=0;i<104;i++) {
      const x=43+rand()*486,y=42+rand()*298,r=rand();
      if (r>.94) star(c,x,y,3);
      else circle(c,x,y,r*1.1+.35,'#d7dfb5a8');
    }
    c.restore();
    line(c,[[111,174],[167,131],[215,139],[242,106]],'#d7dbb05c',.9);
    [[111,174],[167,131],[215,139],[242,106]].forEach(([x,y])=>circle(c,x,y,2,'#dfdfb0'));
    path(c,'M 405,94 A 25,25 0 1,0 421,130 Q 393,133 405,94 Z','#e9d5a3');
    for (const [x,y,w] of [[66,309,79],[343,331,109],[108,351,72],[371,370,68],[71,384,57]]) {
      path(c,'M '+x+','+y+' q '+(w*.28)+',-5 '+(w*.55)+',-2 l '+(w*.45)+',2 q -28,3 -'+w+',0 Z','#f2c69c82');
    }
    circle(c,164,394,26,'#ffe1a0');
    c.save(); c.beginPath();c.arc(164,394,26,0,Math.PI*2);c.clip();
    for(let i=0;i<4;i++) line(c,[[132,392+i*4],[176+i*3,392+i*4]],'#e9a37d',1.5+i*.3);
    c.restore();
    for(const [x,y,s] of [[205,181,1],[352,115,.74],[359,286,.9],[220,280,.76],[366,301,.6]]) {
      c.save();c.translate(x,y);c.scale(s,s);
      path(c,'M -9,-2 Q -4,-3 0,2 Q 5,-3 10,-3 Q 4,0 0,5 Q -5,1 -9,-2 Z','#132e34');
      c.restore();
    }
    label(c,'B R I N E H O O K   S O U N D',285,71,9,'#e2d5ab');
    line(c,[[226,82],[264,82]],'#c2ab7b',.8);
    line(c,[[306,82],[344,82]],'#c2ab7b',.8);
    star(c,285,82,3.6);
  }

  function sea(c) {
    const rand=seeded(1706);
    c.fillStyle=linear(c,0,405,0,757,[[0,'#377970'],[.55,'#356b69'],[1,'#163d46']]);c.fillRect(22,409,521,350);
    for(let i=0;i<82;i++) {
      const x=20+rand()*525,y=411+rand()*112,len=5+rand()*32;
      line(c,[[x,y],[x+len,y-rand()*1.5]],i%3?'#a3b79a':'#244f53',.65+rand()*.65);
    }
    // Each breaker has a hooked lip and its own cut lines, like a woodblock print.
    for(let row=0;row<6;row++) {
      const base=457+row*37, offset=(row%2)*-61;
      for(let j=-1;j<6;j++) {
        const x=offset+j*111+Math.sin(row+j)*12, y=base+Math.sin(j*2.2+row)*13;
        c.save();c.translate(x,y);c.scale(1.18, .8+row*.045);
        path(c,'M -44,32 Q -12,20 9,-5 Q 37,-40 55,-26 Q 65,-18 53,-10 Q 56,-17 49,-18 Q 40,-15 43,-5 Q 48,7 76,5 Q 100,4 122,-12 L 122,53 L -44,53 Z',
          ['#437f76','#316b69','#377773','#265e60','#215258','#19444b'][row]);
        path(c,'M -33,27 Q -5,16 14,-8 Q 40,-37 55,-24 Q 60,-19 55,-15 Q 52,-24 45,-21 Q 35,-18 34,-9 Q 35,-20 29,-16 Q 12,6 -12,18 Z',
          row%2?'#8fb6a0':'#c1c6a4');
        for(let k=0;k<5;k++) {
          path(c,'M '+(-27+k*4)+','+(33+k*3)+' Q 12,'+(22+k*2)+' '+(26+k)+','+(-2+k*4)+' Q 38,'+(22+k*3)+' '+(71+k*5)+','+(10+k*4),
            null,k%2?'#173f48':'#88ab95',k%2?1.5:.8);
        }
        c.restore();
      }
    }
  }

  function lighthouse(c) {
    // The working lantern is drawn over the printed tower at (286,312).
    path(c,'M 105,448 L 151,434 174,417 202,410 217,393 240,398 271,385 303,392 322,413 353,421 385,456 421,470 332,464 285,451 235,450 197,442 156,453 Z',ink,'#19383e',2);
    path(c,'M 177,418 L 203,410 217,393 240,398 271,385 304,393 319,410 295,404 276,398 265,403 247,406 223,402 213,411 Z','#ad9a71');
    for (const [x,y] of [[211,413],[228,416],[250,408],[271,406],[289,411],[313,420],[331,433]]) {
      line(c,[[x,y],[x-10,y+15],[x-20,y+24]],'#56837a',1.7);
      line(c,[[x+4,y+3],[x-6,y+17]],'#406669',.8);
    }
    path(c,'M 229,387 L 254,387 254,402 228,405 Z','#ddc899',ink,1.7);
    path(c,'M 224,388 L 240,377 259,386 258,390 241,382 228,391 Z','#cc654e',ink,1.5);
    c.fillStyle=ink;c.fillRect(235,392,4,9); c.fillRect(246,391,4,5);
    const tower='M 274,328 L 296,328 Q 298,363 309,399 Q 287,406 262,399 Q 273,359 274,328 Z';
    path(c,tower,'#f2ddac',ink,2.7);
    c.save();c.clip(new Path2D(tower));
    path(c,'M 258,344 Q 281,353 302,341 L 305,355 Q 284,367 259,358 Z','#d45e49');
    path(c,'M 260,373 Q 283,383 308,368 L 309,383 Q 285,397 259,387 Z','#c65c48');
    path(c,'M 290,326 Q 289,367 281,407 L 315,407 302,325 Z','#15373f41');
    for(let y=331;y<402;y+=4) line(c,[[298+(y-330)*.12,y],[291+(y-330)*.10,y+2]],'#334c497d',.9);
    c.restore();
    for(const [x,y] of [[282,336],[280,364],[277,388]]) {
      path(c,'M '+x+','+(y+4)+' v -4 a 2,2 0 0,1 4,0 v 4 Z',ink);
    }
    path(c,'M 268,320 L 302,320 299,327 272,328 Z',ink,'#e7c28b',1);
    path(c,'M 274,305 L 296,305 296,320 274,320 Z','#f6c265',ink,1.8);
    path(c,'M 270,306 L 284,294 301,305 300,308 269,308 Z','#bd644b',ink,2);
    line(c,[[285,296],[285,288]],ink,2);
    [278,284,291].forEach(x=>line(c,[[x,309],[x,318]],ink,1.5));
    [268,275,284,294,302].forEach(x=>line(c,[[x,316],[x,321]],ink,1.3));
    line(c,[[267,315],[302,315]],'#f6d99b',1.5);
    circle(c,286,312,2.5,'#fff4c7');
    path(c,'M 254,401 Q 286,409 314,401 L 312,406 Q 286,414 254,406 Z','#d0ad76',ink,1.8);
    const vessel=(x,y,scale)=>{
      c.save();c.translate(x,y);c.scale(scale,scale);
      path(c,'M -20,0 L 20,0 11,6 -13,5 Z',ink);
      path(c,'M -5,-1 L -4,-25 9,-5 Z','#f3ddb1',ink,1);
      path(c,'M -7,-2 L -10,-18 -16,-2 Z','#db8060',ink,.8);
      c.restore();
    };
    vessel(185,401,.40);
    path(c,'M 322,421 L 369,427 369,430 322,425 Z',ink);
    for (const x of [339,357,368]) line(c,[[x,420+(x-339)*.12],[x,433+(x-339)*.12]],ink,2);
  }

  function plate(c) {
    c.fillStyle='#10262c';c.fillRect(0,0,620,800);
    const shell=new Path2D(playShape);
    c.save();c.clip(shell);skyChart(c);sea(c);lighthouse(c);
    const rand=seeded(319);
    for (let i=0;i<6700;i++) {
      c.fillStyle=i%3?'#fcdfb012':'#062a3920';
      c.fillRect(20+rand()*525,18+rand()*730,.65+rand(),.65+rand());
    }
    c.restore();
    path(c,playShape,null,'#cfab70',2);
    for(const x of [14,605]) {
      line(c,[[x,21],[x,778]],'#b78b56',1.8);
      line(c,[[x+(x<100?4:-4),23],[x+(x<100?4:-4),778]],'#547875',.8);
    }
    for(const [x,y] of [[14,14],[606,14],[14,784],[606,784],[14,381],[606,381]]) screw(c,x,y,4.1);
  }

  function harbourChart(c,lamps,rescues,beacon,docking,stamps) {
    c.save();c.clearRect(0,0,540,144);c.scale(2,2);
    const pen='#6c725e',light='#b1a789';
    line(c,[[2,10],[267,10]],light,.65);
    for(let i=0;i<=26;i++) line(c,[[4+i*10,10],[4+i*10,10+(i%5?2.5:5)]],light,.65);
    for(let j=0;j<3;j++) {
      const y=48+j*5;
      for(let i=0;i<16;i++) {
        const x=4+i*16+(j%2)*5;
        path(c,'M '+x+','+y+' q 4,2 8,-1 q 2,1 4,0',null,light,.65);
      }
    }
    const shipX=docking===null ? 32+lamps*51+(beacon>0?12*(1-beacon/30):0) : 189+47*docking;
    c.save();c.translate(shipX,44);
    path(c,'M -17,-1 L 16,-1 10,4 -11,4 Z',pen);
    path(c,'M -1,-23 L -1,-3 -13,-3 Z','#b56d50',pen,.7);
    path(c,'M 2,-19 L 13,-4 2,-4 Z','#e8d6ab',pen,.8);
    line(c,[[0,-25],[0,0]],pen,.9);c.restore();
    for (let i=0;i<3;i++) {
      const x=77+51*i,y=44-(i%2)*3;
      circle(c,x,y,2.5,i<lamps?'#b76749':light);
      line(c,[[x-4,y+2],[x+4,y+2]],pen,.7);
    }
    path(c,'M 222,48 Q 230,41 238,43 L 245,39 266,44 266,49 Z',pen);
    path(c,'M 242,40 L 245,22 251,22 254,40 Z','#e9d5a8',pen,1);
    path(c,'M 243,31 L 253,31 252,35 242,35 Z','#ad694b');
    path(c,'M 242,22 L 248,16 254,22 Z',pen);
    label(c,'OPEN SEA',4,65,6.8,pen,'left');
    label(c,rescues>0?'BRINEHOOK  ·  '+rescues+' HOME':'BRINEHOOK HARBOUR',266,65,6.8,pen,'right');
    if(docking!==null && docking>.36) {
      c.save();c.translate(57,36);c.rotate(-.14);
      c.globalAlpha=Math.min(.96,(docking-.36)*7);
      circle(c,0,0,22,'#f0dfb8','#9d5041',1.5);circle(c,0,0,19.8,null,'#9d5041',.6);
      label(c,'KEEPER’S',0,-10,5.5,'#884737');
      label(c,String(stamps).padStart(2,'0'),0,0,15,'#994d3c','center',true);
      label(c,'RESCUE LOG',0,11,5,'#884737');c.restore();
    }
    c.restore();
  }

  return { ink, cream, brass, line, path, circle, label, linear, screw, playShape, plate, harbourChart };
})();
