'use strict';

class PlayfieldRenderer {
  constructor(canvas) {
    this.canvas=canvas;
    this.scale=Math.max(1,Math.min(2,window.devicePixelRatio||1));
    canvas.width=620*this.scale; canvas.height=800*this.scale;
    this.c=canvas.getContext('2d');
    this.c.scale(this.scale,this.scale);
    this.plate=document.createElement('canvas');
    this.plate.width=canvas.width; this.plate.height=canvas.height;
    const back=this.plate.getContext('2d');
    back.scale(this.scale,this.scale);
    Engraving.plate(back);
    this.paintHardware(back);
    this.harbour=new HarbourWeather();
    this.ripples=[];
    this.flash=[0,0,0];
    this.rampGlow=[0,0];
    this.shake=0;
    this.pennant=null;
  }

  paintHardware(c) {
    const {path,line,circle,label,screw,linear}=Engraving;
    const lane=BrineTable.shooter.points;
    line(c,lane,'#0a2029',27);
    line(c,lane,'#4c6867',24);
    line(c,lane,'#162f36',20);
    line(c,lane,'#315053',13);
    for (const track of BrineTable.rails) {
      line(c,track.map(([x,y])=>[x+2,y+4]),'#071d258f',9);
      line(c,track,'#152b2e',7);
      line(c,track,'#c49b65',4.4);
      line(c,track.map(([x,y])=>[x-.6,y-.7]),'#fae4ac',1.3);
    }
    for (const route of BrineTable.ramps) this.paintRamp(c,route);
    BrineTable.slings.forEach((p,side)=>{
      const outline='M '+p.map(pt=>pt.join(',')).join(' L ')+' Z';
      const color=side?'#56a998':'#d97355';
      c.save();c.shadowColor='#071d28';c.shadowBlur=4;c.shadowOffsetY=5;
      path(c,outline,color,'#0a252b',10);c.restore();
      path(c,outline,color,'#f2d5a1',5);
      path(c,outline,null,'#314846',2.0);
      c.save();c.clip(new Path2D(outline));
      for(let y=502;y<592;y+=6) line(c,[[78,y+8],[496,y-38]],'#183d454a',1.4);
      c.restore();
      const inset=p.map(([x,y])=>[(x+(side?433:140)*.34)/1.34,(y+548*.34)/1.34]);
      line(c,[...inset,inset[0]],'#efc18b',1.3);
      p.forEach(([x,y])=>screw(c,x,y,3));
    });
    const aft='M 27,586 Q 68,653 154,683 L 229,708 252,738 253,750 24,734 Z';
    for (let s=0;s<2;s++) {
      c.save();if(s){c.translate(572,0);c.scale(-1,1);}
      path(c,aft,linear(c,0,600,0,750,[[0,'#325755'],[.65,'#1b4148'],[1,'#19343a']]),'#cda46b',2);
      path(c,'M 31,626 Q 91,687 176,704 L 216,716 233,735 M 38,638 Q 93,691 166,708',null,'#7d9b84',1);
      for(let i=0;i<9;i++) line(c,[[60+i*12,704+i*.5],[67+i*12,709+i*.45]],'#a4ae8a',1.4);
      c.restore();
    }
    path(c,'M 247,742 Q 286,729 325,742 L 320,751 251,751 Z','#061b21','#bc945c',1.6);
    label(c,'B A L L   R E T U R N',286,766,9,'#c5ac81');
    line(c,[[34,765],[204,765]],'#8f7958',.8);line(c,[[368,765],[525,765]],'#8f7958',.8);
    for (const x of [223,349]) circle(c,x,765,2,'#d8ac70');
    // Shooter rail sits in a separate inset along the starboard edge.
    path(c,'M 544,724 L 544,212 Q 546,203 550,216 L 550,718 Z','#aa8759');
    c.fillStyle='#0b242c';c.fillRect(550,625,36,128);
    for(let i=0;i<12;i++) {
      const y=446+i*13;
      line(c,[[587,y],[i%3===0?597:592,y]],'#a59065',1);
    }
    c.save();c.translate(584,355);c.rotate(-Math.PI/2);
    label(c,'S P R I N G   L A U N C H',0,0,8,'#c4ad7f');c.restore();
    for(const ramp of BrineTable.ramps){
      const x=ramp.x,y=ramp.y;
      c.save();c.translate(x,y+20);c.rotate(ramp.side?.31:-.31);
      path(c,'M -11,1 L 0,-11 11,1 6,4 0,-2 -6,4 Z',ramp.tint,'#1e393b',1);
      label(c,ramp.name.toUpperCase(),0,15,10,'#fff0c8');c.restore();
    }
  }

  paintRamp(c,route) {
    const {line,circle}=Engraving,track=route.track;
    const borders=[[],[]];
    for (let i=0;i<track.points.length;i++) {
      const [x,y]=track.points[i], p=BrineTable.pointOn(track,track.lengths[i]);
      const w=8+1.8*Math.sin(Math.PI*track.lengths[i]/track.length);
      borders[0].push([x-p.dy*w,y+p.dx*w]);borders[1].push([x+p.dy*w,y-p.dx*w]);
    }
    line(c,track.points.map(([x,y])=>[x+3,y+6]),'#061f2999',22);
    line(c,track.points,'#142e35',22);
    line(c,track.points,route.side?'#619c91':'#aa8461',16);
    line(c,track.points,'#183b42',11);
    for(let s=4;s<track.length;s+=17) {
      const p=BrineTable.pointOn(track,s);
      line(c,[[p.x-p.dy*7,p.y+p.dx*7],[p.x+p.dy*7,p.y-p.dx*7]],'#86a49a',1.5);
    }
    for(const edge of borders) {
      line(c,edge,'#17292d',4.8);line(c,edge,'#d7b682',2.5);
      line(c,edge.map(([x,y])=>[x-.5,y-.7]),'#fbe8b8',.85);
    }
    for (const s of [45,195,330,461,600]) {
      if(s>=track.length) continue;
      const p=BrineTable.pointOn(track,s);
      circle(c,p.x+p.dy*10,p.y-p.dx*10,2.4,'#c9ac80','#1f393c',1);
    }
  }

  buoy(c,p,i,lit,time) {
    const {circle,line,label}=Engraving;
    const pulse=this.flash[i], radius=p.r;
    c.save();c.translate(p.x,p.y);
    if (lit || pulse>0) {
      const halo=c.createRadialGradient(0,0,18,0,0,61+pulse*10);
      halo.addColorStop(0,p.color+'e6');halo.addColorStop(.50,p.color+'66');halo.addColorStop(1,p.color+'00');
      circle(c,0,0,61+pulse*10,halo);
    }
    circle(c,2,6,radius+7,'#071e28b8');circle(c,0,0,radius+6,'#172f36','#c7ae81',1.5);
    circle(c,0,0,radius+2,p.color,'#101f26',2);
    circle(c,0,0,radius-3,'#233c40','#ffe1a4',1.3);
    for (let j=0;j<18;j++) {
      const a=Math.PI*2*j/18, r=radius-1;
      line(c,[[Math.cos(a)*r,Math.sin(a)*r],[Math.cos(a)*(r-3.8),Math.sin(a)*(r-3.8)]],'#c8b78c',1.2);
    }
    const enamel=c.createRadialGradient(-7,-10,1,0,1,25);
    enamel.addColorStop(0,lit||pulse ? '#fff8d4' : ['#bd8571','#c4a373','#81a69c'][i]);
    enamel.addColorStop(.56,lit||pulse ? p.color : ['#865349','#8f754e','#52746e'][i]);
    enamel.addColorStop(1,['#733e39','#816032','#345c59'][i]);
    circle(c,0,-1,23,enamel,'#e6c891',1.4);
    circle(c,0,-1,18.6,null,'#263e4199',1.2);
    circle(c,0,-1,15.9,null,'#fff2c099',.85);
    label(c,p.numeral,0,-1,15,'#253a39','center',true);
    for (const side of [-1,1]) circle(c,side*31,0,2.2,'#e9ce96','#233c41',.7);
    const y=radius+15;
    c.fillStyle='#133139';c.fillRect(-28,y-6,56,12);
    label(c,p.name.toUpperCase(),0,y,9,lit?'#ffe6a1':'#e5ddbd');
    if(lit) {
      for(let j=0;j<8;j++) {
        const a=j*Math.PI/4-Math.PI/2;
        circle(c,Math.cos(a)*(radius+4),Math.sin(a)*(radius+4),1.7,'#fff1bb');
      }
    }
    c.restore();
  }

  bat(c,f) {
    const {path,circle,line}=Engraving;
    c.save();c.translate(f.x,f.y);c.rotate(f.angle);
    const body='M -1,-13 Q 27,-12 96,-8 Q 108,-7 109,0 Q 108,7 96,8 L 0,13 A 13,13 0 1,1 -1,-13 Z';
    c.save();c.shadowColor='#071b26';c.shadowBlur=5;c.shadowOffsetY=5;path(c,body,'#122e34');c.restore();
    path(c,body,f.side?'#81d2c0':'#ef8e6e','#172f34',2.7);
    path(c,'M 2,-8 Q 48,-7 96,-4 Q 102,-3 102,0 Q 101,3 96,4 L 2,8 A 8,8 0 1,1 2,-8 Z','#f7deb0','#886b4d',1);
    line(c,[[20,-3],[77,-1],[89,0],[77,1],[20,3]],f.side?'#438f84':'#c46247',1.4);
    circle(c,1,0,5.5,'#c59a5d','#253d3e',1.2);circle(c,0,-1,1.5,'#f9e9b4');
    c.restore();
  }

  ball(c,game,power) {
    const world=game.world;
    if (world.motion==='lost') return;
    const b=world.ball,x=b.x,y=b.y+(world.motion==='cradle'?power*20:0);
    const {circle,line}=Engraving;
    if(world.trail.length>1) {
      for(let i=1;i<world.trail.length;i++) {
        c.globalAlpha=.09+.27*i/world.trail.length;
        line(c,[world.trail[i-1],world.trail[i]],world.motion==='ramp'?'#ffdd93':'#c0edda',1.8+3*i/world.trail.length);
      }
      c.globalAlpha=1;
    }
    circle(c,x+2.5,y+5,b.radius+1,'#061b249c');
    const sphere=c.createRadialGradient(x-3.3,y-4.6,.6,x,y,9.5);
    [[0,'#ffffff'],[.18,'#fff8d9'],[.43,'#dae6dc'],[.56,'#749a9b'],[.61,'#284650'],[.84,'#668687'],[1,'#d0ccad']].forEach(([at,col])=>sphere.addColorStop(at,col));
    circle(c,x,y,b.radius,sphere,'#152e35',1);
    circle(c,x-3.1,y-4.3,1.8,'#fffdf0');
  }

  event(kind,index,value,world,rescueAge=null) {
    if (kind==='buoy') this.flash[index]=1;
    if (kind==='ramp') this.rampGlow[index]=1;
    if (kind==='nudge') this.shake=1;
    if (value>0 && (kind==='buoy' || kind==='ramp')) {
      const p=kind==='buoy'?BrineTable.buoys[index]:BrineTable.ramps[index];
      if(rescueAge!==null) this.pennant={t:0,value,shot:p,fogAtHit:this.harbour.fogPressure(rescueAge)};
      this.ripples.push({x:world.ball.x,y:world.ball.y,t:0,text:'+'+value.toLocaleString('en-US'),color:p.color||p.tint});
    }
  }

  rescuePennant(c) {
    const p=this.pennant;
    if(!p) return;
    const {path,label,line,circle}=Engraving;
    c.save();c.globalAlpha=Math.max(0,Math.min(1,p.t*7,(4.2-p.t)*3));
    c.translate(286,480-Math.max(0,1-p.t*4)*10);
    path(c,'M -142,-14 L -99,-17 99,-17 142,-14 128,0 139,14 99,10 -99,10 -139,14 -128,0 Z','#bd644c','#213c40',2.5);
    path(c,'M -106,-23 Q 0,-32 106,-23 L 106,16 Q 0,9 -106,16 Z','#fae2a6','#7c5639',2.5);
    line(c,[[-99,-18],[-62,-21],[-30,-22]],'#b17b4f',1);
    line(c,[[30,-22],[62,-21],[99,-18]],'#b17b4f',1);
    label(c,'SHIP SAVED',0,-3,25,'#22403e','center',true);
    for(const x of [-87,87]) circle(c,x,-3,2.5,'#b06442');
    path(c,'M -52,14 Q 0,10 52,14 L 46,37 -46,37 Z','#183b41','#daac6b',1.5);
    label(c,'+'+p.value.toLocaleString('en-US'),0,25,16,'#ffe1a3');
    c.restore();
  }

  draw(game,dt) {
    const c=this.c, w=game.watch, world=game.world;
    const {line,path,label,circle}=Engraving;
    this.shake=Math.max(0,this.shake-dt*4);
    if(this.pennant && (this.pennant.t+=dt)>=4.2) this.pennant=null;
    c.save();
    if(this.shake) c.translate(Math.sin(w.time*102)*2.5*this.shake,0);
    c.drawImage(this.plate,0,0,620,800);
    BrineTable.buoys.forEach((p,i)=>{
      this.flash[i]=Math.max(0,this.flash[i]-dt*3);
      this.buoy(c,p,i,w.lamps[i],w.time);
    });
    for (const r of BrineTable.ramps) {
      this.rampGlow[r.side]=Math.max(0,this.rampGlow[r.side]-dt);
      if (w.beam?.target===r || this.rampGlow[r.side] || world.route===r && world.motion==='ramp') {
        for(let i=0;i<13;i++) {
          const s=(i/13+w.time*.36)%1*r.track.length, p=BrineTable.pointOn(r.track,s);
          circle(c,p.x,p.y,2.5,'#ffe4a1');
        }
      }
    }
    this.harbour.tide(c,w);
    this.harbour.draw(c,w,this.pennant);
    this.harbour.tideMarker(c,w);
    if(!this.pennant || w.beaconTime>0) {
      const live=w.beaconTime>0;
      path(c,'M 199,517 L 216,504 356,504 373,517 356,530 216,530 Z','#183a40',live?'#ffd886':'#b29d71',1.3);
      label(c,live?'FOG WATCH · '+Math.ceil(w.beaconTime)+'s':'B E A C O N   R U N',286,517,live?14:10,live?'#ffe7a4':'#eddbb0');
      w.lamps.forEach((v,i)=>{circle(c,269+i*17,539,4.7,v?BrineTable.buoys[i].color:'#233f44','#c8ac79',1.1);});
    }
    for (const f of world.flippers) this.bat(c,f);
    if(w.beaconTime===0) this.rescuePennant(c);
    const power=game.power();
    const start=704+power*20;
    for(let i=0;i<8;i++){
      const y=start+i*(746-start)/8;
      line(c,[[557,y+2],[578,y-1]],i%2?'#91aa9b':'#c3c6a6',2.6);
    }
    path(c,'M 552,'+(start-4)+' h 32 v 6 h -32 Z','#cf9f68','#1a3338',1.3);
    this.ball(c,game,power);
    for(const hit of this.ripples) {
      hit.t+=dt; c.save(); c.globalAlpha=Math.max(0,1-hit.t/.8);
      circle(c,hit.x,hit.y,12+hit.t*74,null,hit.color,2.4*(1-hit.t/.8)+.2);
      c.shadowColor='#102831';c.shadowBlur=4;
      label(c,hit.text,hit.x,hit.y-29-hit.t*31,16,'#fff4c9');c.restore();
    }
    this.ripples=this.ripples.filter(hit=>hit.t<.78);c.restore();
  }
}
