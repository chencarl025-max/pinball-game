'use strict';

// The mist is printed on a separate transparent layer. Cutting the lantern's
// actual scoring direction out of that layer reveals the rails and ink beneath.
class HarbourWeather {
  constructor() {
    this.boundary = new Path2D(Engraving.playShape);
    this.clouds = [0,1,2].map(seed=>this.makeCloud(seed));
    this.fog = document.createElement('canvas');
    this.fog.width = 403; this.fog.height = 520;
    this.fogInk = this.fog.getContext('2d');
    this.fogInk.scale(.65, .65);
  }

  makeCloud(seed) {
    const tile = document.createElement('canvas');
    tile.width = 196; tile.height = 112;
    const c = tile.getContext('2d'), bits = c.createImageData(tile.width, tile.height);
    const smooth = n => n*n*(3-2*n);
    function grain(x,y) {
      let h = Math.imul(x,374761393) + Math.imul(y,668265263);
      h = Math.imul(h ^ (h >>> 13),1274126177);
      return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
    }
    function noise(x,y) {
      const i=Math.floor(x), j=Math.floor(y), u=smooth(x-i), v=smooth(y-j);
      const a=grain(i,j)*(1-u)+grain(i+1,j)*u, b=grain(i,j+1)*(1-u)+grain(i+1,j+1)*u;
      return a*(1-v)+b*v;
    }
    for (let y=0;y<tile.height;y++) for (let x=0;x<tile.width;x++) {
      const u=2*x/tile.width-1, v=2*y/tile.height-1;
      const billow=noise(12+u*2.2+seed*8.1,21+v*2.7+seed*4.4);
      const curl=noise(6+u*4.7+billow+seed*3.2,3+v*6.2-billow);
      const filaments=noise(32+u*9+curl,17+v*14+billow);
      const depth=.56*billow+.32*curl+.12*filaments;
      const edge=Math.max(0,Math.min(1,(1-u*u-v*v+(billow-.5)*.44)*1.8));
      const p=(x+y*tile.width)*4;
      bits.data[p]=104+123*depth; bits.data[p+1]=139+101*depth; bits.data[p+2]=150+84*depth;
      const rim=smooth(Math.min(1,(1-Math.abs(u))*7))*smooth(Math.min(1,(1-Math.abs(v))*7));
      bits.data[p+3]=255*smooth(edge)*rim*Math.min(1,depth*1.48);
    }
    c.putImageData(bits,0,0);
    return tile;
  }

  heading(point) { return Math.atan2(point.y-312,point.x-286); }

  swivel(from,to,fraction) {
    const delta=Math.atan2(Math.sin(to-from),Math.cos(to-from));
    return from+delta*fraction*fraction*(3-2*fraction);
  }

  fogPressure(elapsed) {
    return 1-Math.exp(-Math.max(0,elapsed-.3)/5.4);
  }

  cone(c,angle,spread,fill) {
    c.save();c.translate(286,312);c.rotate(angle);
    c.beginPath();c.moveTo(0,-2);c.lineTo(700,-700*spread);
    c.lineTo(700,700*spread);c.lineTo(0,2);c.closePath();
    c.fillStyle=fill;c.fill();c.restore();
  }

  seaFog(c,clock,pressure,angle) {
    if (pressure<.005) return;
    const fog=this.fogInk;
    fog.clearRect(0,0,620,800);
    fog.save();
    fog.fillStyle='rgba(10,34,54,'+(.32*pressure)+')';fog.fillRect(0,0,620,800);
    fog.globalAlpha=Math.min(.97,pressure*1.4);
    for (let row=0;row<6;row++) {
      const y=64+row*108+17*Math.sin(clock*.19+row*1.4);
      const spread=335+130*pressure+40*Math.sin(row*1.8);
      const penetration=-74+pressure*(110+12*Math.sin(row*2.6));
      const drift=13*Math.sin(clock*.26+row);
      const height=210+30*Math.cos(row*1.7);
      fog.drawImage(this.clouds[row%3],penetration+drift-spread/2,y-height/2,spread,height);
      fog.drawImage(this.clouds[(row+2)%3],568-penetration-drift-spread/2,y-height/2+18,spread,height*.94);
    }
    fog.drawImage(this.clouds[2],28,-164+104*pressure,515,240);
    fog.drawImage(this.clouds[0],19,686-77*pressure,535,199);
    fog.globalCompositeOperation='destination-out';
    fog.globalAlpha=.39;this.cone(fog,angle,.285,'#fff');
    fog.globalAlpha=1;this.cone(fog,angle,.235,'#fff');
    fog.restore();
    c.drawImage(this.fog,0,0,620,800);
  }

  lantern(c,angle,intensity) {
    const {line,circle}=Engraving;
    c.save();c.translate(286,312);c.rotate(angle);c.globalAlpha=intensity;
    const gold=c.createLinearGradient(0,0,470,0);
    gold.addColorStop(0,'#fff2b8c9');gold.addColorStop(.43,'#ffe59b79');gold.addColorStop(1,'#f9d17616');
    c.beginPath();c.moveTo(0,-2);c.lineTo(610,-143);c.lineTo(610,143);c.lineTo(0,2);
    c.closePath();c.fillStyle=gold;c.fill();
    line(c,[[0,-2],[532,-125]],'#fff1b875',1);
    line(c,[[0,2],[532,125]],'#fff1b875',1);
    const glow=c.createRadialGradient(0,0,1,0,0,25);
    glow.addColorStop(0,'#ffefacde');glow.addColorStop(1,'#ffdd7a00');
    circle(c,0,0,25,glow);circle(c,0,0,3.7,'#fff7c9');c.restore();
  }

  targetRing(c,beam,clock) {
    if(beam.turn<1) return;
    const {circle,line}=Engraving, t=beam.target;
    const r=(t.r || 18)+12+1.6*Math.sin(clock*4);
    c.save();c.translate(t.x,t.y);
    for(let i=0;i<4;i++) {
      const a=Math.PI*i/2;
      c.beginPath();c.arc(0,0,r,a+.12,a+.77);c.strokeStyle='#253b3e';c.lineWidth=5;c.stroke();
      c.strokeStyle='#ffeba2';c.lineWidth=2.8;c.stroke();
      const x=Math.cos(a),y=Math.sin(a);
      line(c,[[x*(r+2),y*(r+2)],[x*(r+8),y*(r+8)]],'#ffeaa1',2);
    }
    circle(c,0,-r-8,2,'#fff3c2');c.restore();
  }

  tide(c,w) {
    const {linear,line}=Engraving;
    c.save();c.clip(this.boundary);
    const level=471-37*w.waterLevel, points=[];
    for(let x=27;x<=544;x+=6) {
      points.push([x,level+2.2*Math.sin(x/32+w.seaClock*.75)+.9*Math.sin(x/13-w.seaClock)]);
    }
    c.beginPath();c.moveTo(...points[0]);for(const p of points.slice(1)) c.lineTo(...p);
    c.lineTo(544,level+17);c.lineTo(27,level+17);c.closePath();
    c.fillStyle=linear(c,0,level-3,0,level+17,[[0,'#b0edcc55'],[1,'#72bda700']]);c.fill();
    line(c,points,'#245e60aa',2.6);line(c,points,'#b8ecce',1.25);
    c.restore();
  }

  tideMarker(c,w) {
    const {line,path,label}=Engraving;
    const gate=BrineTable.ramps[w.highTideSide], x=gate.x+(gate.side?25:-25),y=391;
    c.save();
    line(c,[[x,y+8],[x,y+17],[gate.x,gate.y-5]],'#b9ebcd',1.2);
    path(c,'M '+(x-46)+','+(y-8)+' h 89 l 6,8 -6,8 h -89 l -5,-8 Z','#163f42','#9ad7bd',1.4);
    label(c,'HIGH TIDE ×2',x,y,11.5,'#d0f7d5');
    c.restore();
  }

  cutter(c,x,y,clock,scale) {
    const {path,line,circle}=Engraving;
    c.save();c.translate(x,y+1.3*Math.sin(clock*2.8));c.scale(scale,scale);
    for(let i=0;i<3;i++) {
      path(c,'M 15,'+(8+i*3)+' Q 34,'+(11+i*3)+' '+(51+i*6)+','+(6+i*4),null,i===0?'#e6e3bc':'#a4c0a9',1.5-i*.28);
    }
    c.rotate(.024*Math.sin(clock*2.2));
    path(c,'M -37,-3 Q -22,0 0,-1 L 30,-4 24,3 18,9 -20,9 Q -29,6 -37,-3 Z','#142f38','#f2c58b',1.4);
    line(c,[[-28,2],[-15,5],[18,5]],'#c87552',2.2);
    path(c,'M -3,-40 Q -9,-19 -26,-6 Q -15,-10 -5,-6 Z','#e4b57e','#213942',1.1);
    path(c,'M 0,-37 Q 14,-25 20,-10 Q 10,-12 0,-6 Z','#b96146','#263c40',1.3);
    line(c,[[-1,-43],[-2,-2]],'#1c353c',2);
    line(c,[[0,-40],[23,-4]],'#3e4c47',.85);
    path(c,'M -1,-43 L 12,-41 1,-37 Z','#f5d39b');
    circle(c,-26,-2,2.2,'#ffe6a0');c.restore();
  }

  draw(c,w,pennant) {
    const beam=w.beam;
    if(!beam && !pennant) return;
    const clock=w.time, arrival=pennant ? Math.min(1,pennant.t/3) : 0;
    const eased=arrival*arrival*(3-2*arrival);
    const ship={x:469-119*eased,y:414+10*eased-5*Math.sin(arrival*Math.PI)};
    const angle=beam ? this.swivel(this.heading(beam.from),this.heading(beam.target),beam.turn)
      : this.swivel(this.heading(pennant.shot),this.heading(ship),Math.min(1,pennant.t/.95))
        +.08*Math.sin(arrival*Math.PI*2);
    const pressure=beam ? this.fogPressure(30-w.beaconTime)
      : pennant.fogAtHit*Math.max(0,1-pennant.t/2.8);
    c.save();c.clip(this.boundary);
    if(!pennant) this.cutter(c,ship.x,ship.y,clock,.79);
    this.seaFog(c,clock,pressure,angle);
    this.lantern(c,angle,beam?1:Math.min(1,(4.2-pennant.t)*2));
    if(pennant) {
      this.cutter(c,ship.x,ship.y,clock,.79+.45*eased);
      for(const [i,x] of [339,357,368].entries()) {
        if(arrival>.48+i*.13) Engraving.circle(c,x,420+(x-339)*.12,2.5,'#ffdb8d','#956948',.8);
      }
    }
    if(beam) this.targetRing(c,beam,clock);
    c.restore();
  }
}
