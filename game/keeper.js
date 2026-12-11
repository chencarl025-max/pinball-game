'use strict';

class BrinehookCabinet {
  constructor() {
    this.el=Object.fromEntries(Array.from(document.querySelectorAll('[id]'),e=>[e.id,e]));
    this.watch=new LightStationWatch();
    this.audio=new StationSound();
    this.world=new PinballPhysics((kind,index)=>this.onBallContact(kind,index));
    this.view=new PlayfieldRenderer(this.el.field);
    this.held=[new Set(),new Set()];
    this.pointers=new Map();
    this.chargeStart=null;
    this.paused=false;
    this.accumulator=0;
    this.bindControls();
    this.drawInstruments();
    this.lastTick=performance.now();
    requestAnimationFrame(t=>this.frame(t));
  }

  onBallContact(kind,index=0) {
    const w=this.watch;
    if (kind==='crest') { this.audio.chime('ramp'); return; }
    const before=w.rescues, remaining=w.beaconTime;
    let value=0;
    if (kind==='buoy') value=w.hitBuoy(index);
    if (kind==='sling' && !w.tilt) w.award(25*w.chain);
    if (kind==='ramp') value=w.runRamp(index);
    if(kind==='drain') w.drain();
    const rescued=w.rescues>before;
    if(kind!=='bat') this.audio.chime(rescued?'rescue':kind==='ramp'?'climb':kind,index);
    if(remaining===0 && w.beaconTime>0) this.audio.chime('fog');
    this.view.event(kind,index,value,this.world,rescued ? 30-remaining : null);
  }

  flip(side,down,source) {
    const keys=this.held[side],was=keys.size;
    if(down) keys.add(source); else keys.delete(source);
    if(!was && keys.size && !this.paused && this.watch.phase!=='over' && !this.watch.tilt) {
      this.audio.wake();this.audio.chime('bat');
    }
  }
  clearInputs() {
    this.chargeStart=null;
    this.held.forEach(s=>s.clear());
    this.pointers.clear();
    this.world.flippers.forEach(f=>f.held=false);
  }
  power() {
    return this.chargeStart===null ? 0 : Math.min(1,(performance.now()-this.chargeStart)/900);
  }
  startCharge() {
    if(this.paused || this.watch.phase!=='ready' || this.chargeStart!==null) return;
    this.audio.wake();this.chargeStart=performance.now();
  }
  releaseCharge() {
    if(this.chargeStart===null) return;
    const measured=this.power();
    this.chargeStart=null;
    const power=measured<.11 ? .30 : measured;
    if(this.world.launch(power)) {
      this.watch.launch(power);this.audio.chime('launch');
    }
  }
  nudge() {
    if(this.paused || this.world.motion!=='free' || !this.watch.nudge()) return;
    this.audio.wake();this.audio.chime('nudge');
    const b=this.world.ball;
    b.vx += b.x<286?138:-138; b.vy-=155;
    this.view.event('nudge',0,0,this.world);
  }
  pause(on=!this.paused) {
    if(this.watch.phase==='over' || this.paused===on) return;
    this.paused=on;this.clearInputs();this.drawInstruments();
  }
  restart() {
    if(this.watch.phase!=='over') return;
    this.clearInputs();this.watch.begin();this.world.resetBall();
    this.view.ripples=[];this.view.pennant=null;this.paused=false;this.drawInstruments();
  }

  bindControls() {
    const {field,launch}=this.el;
    const sides={ArrowLeft:0,KeyA:0,ArrowRight:1,KeyD:1};
    window.addEventListener('keydown',e=>{
      if(e.ctrlKey || e.metaKey || e.altKey) return;
      if(e.code in sides) {
        e.preventDefault();if(!e.repeat) this.flip(sides[e.code],true,e.code);
      } else if(e.code==='Space') {
        if(e.target.closest?.('button,summary') && e.target!==launch) return;
        e.preventDefault();if(!e.repeat) this.startCharge();
      } else if(!e.repeat) {
        if(e.code==='KeyP' || e.code==='Escape') this.pause();
        if(e.code==='KeyN') this.nudge();
        if(e.code==='KeyM') this.audio.toggle();
        if(e.code==='Enter' && this.watch.phase==='over' && !e.target.closest?.('button')) this.restart();
      }
    });
    window.addEventListener('keyup',e=>{
      if(e.code in sides) this.flip(sides[e.code],false,e.code);
      if(e.code==='Space' && this.chargeStart!==null) {e.preventDefault();this.releaseCharge();}
    });
    field.addEventListener('contextmenu',e=>e.preventDefault());
    field.addEventListener('pointerdown',e=>{
      if(this.paused || this.watch.phase==='over') return;
      e.preventDefault();
      const rect=field.getBoundingClientRect();
      const x=(e.clientX-rect.left)*620/rect.width;
      if(this.watch.phase==='ready' && x>534) {
        this.startCharge();this.pointers.set(e.pointerId,'spring');
      } else {
        const side=e.button===2 || x>=286 ? 1 : 0;
        this.flip(side,true,e.pointerId);this.pointers.set(e.pointerId,side);
      }
      field.setPointerCapture(e.pointerId);
    });
    const lift=(e,cancel)=>{
      const side=this.pointers.get(e.pointerId);
      if(side==='spring') { if(cancel) this.chargeStart=null;else this.releaseCharge(); }
      else if(side!==undefined) this.flip(side,false,e.pointerId);
      this.pointers.delete(e.pointerId);
    };
    field.addEventListener('pointerup',e=>lift(e,false));
    field.addEventListener('pointercancel',e=>lift(e,true));
    launch.addEventListener('pointerdown',e=>{
      if(e.button!==0) return;
      this.startCharge();launch.setPointerCapture(e.pointerId);
    });
    launch.addEventListener('pointerup',()=>this.releaseCharge());
    launch.addEventListener('pointercancel',()=>{this.chargeStart=null;});
    launch.addEventListener('click',e=>{
      if(this.watch.phase==='over') this.restart();
      else if(e.detail===0 && this.watch.phase==='ready') {this.startCharge();this.releaseCharge();}
    });
    this.el.nudge.onclick=()=>this.nudge();
    this.el.pause.onclick=()=>this.pause();
    this.el.sound.onclick=()=>{this.audio.toggle();this.drawInstruments();};
    this.el.resume.onclick=()=>this.watch.phase==='over'?this.restart():this.pause(false);
    const lostFocus=()=>{
      this.clearInputs();
      if(this.watch.phase==='playing') this.pause(true);
    };
    window.addEventListener('blur',lostFocus);
    document.addEventListener('visibilitychange',()=>{if(document.hidden) lostFocus();});
  }

  drawInstruments() {
    const w=this.watch,e=this.el,charge=this.power(),over=w.phase==='over';
    const put=(id,text)=>{if(e[id].textContent!==text) e[id].textContent=text;};
    const count=w.lamps.filter(Boolean).length, beam=w.beam;
    put('score',String(w.points).padStart(6,'0').replace(/\B(?=(\d{3})+(?!\d))/g,','));
    put('ball-id','Ball '+w.ballNumber+' / 3');put('best',Math.max(w.best,w.points).toLocaleString('en-US'));
    put('chain','×'+w.chain);put('ships',String(w.rescues));put('lamp-count',count+' / 3');
    const docking=this.view.pennant ? Math.min(1,this.view.pennant.t/3) : null;
    const chartState=count+'/'+w.rescues+'/'+Math.ceil(w.beaconTime)+'/'+(docking===null?'sea':Math.round(docking*24));
    if(this.chartState!==chartState) {
      Engraving.harbourChart(e.approach.getContext('2d'),count,w.rescues,w.beaconTime,docking,w.stamps);
      this.chartState=chartState;
    }
    for(let i=0;i<3;i++) {
      e['signal-'+i].classList.toggle('lit',w.lamps[i]);
      e['signal-'+i].setAttribute('aria-label',BrineTable.buoys[i].name+(w.lamps[i]?' lit':' unlit'));
    }
    e.order.hidden=Boolean(beam);
    e['search-call'].hidden=!beam;
    if(beam) {
      put('aim-label',beam.turn<1?'Lantern turning':'Follow the beam');
      put('aim-target',BrineTable.shotName(beam.target));
      put('seconds',Math.ceil(w.beaconTime)+'s');
    } else put('order',docking!==null?'Ship safely in port. A new seal for the keeper’s log.':'Light all three buoys to call a ship through the fog.');
    put('window',beam?'Search in progress':docking!==null?'Ship moored':'Beacon unlit');
    const east=w.highTideSide===1;
    put('tide-arrow',east?'↘':'↗');put('tide-phase',east?'Ebb tide':'Flood tide');
    put('tide-shot',BrineTable.ramps[w.highTideSide].name+' ramp ×2');
    put('tide-turn',Math.ceil(20-w.seaClock%20)+'s');
    put('ledger','Keeper’s log · '+w.stamps+(w.stamps===1?' stamp':' stamps')+' · This watch saves for '+w.saveSeconds+'s');
    let notice='Ball at the spring';
    if(w.phase==='playing') notice=w.saveTime>0?'Ball save · '+Math.ceil(w.saveTime)+'s':w.chainTime>0?'Alternate ramps · '+Math.ceil(w.chainTime)+'s':'Watch under way';
    if(w.notice) notice=w.notice.text;
    if(this.chargeStart!==null) notice='Spring tension · '+Math.round(charge*100)+'%';
    if(over) notice=w.newRecord?'New high water':'Watch complete';
    put('notice',notice);
    put('action-text',over?'Start new watch':w.phase==='ready'?(this.chargeStart===null?'Launch ball':'Release to fire'):w.phase==='playing'?'Ball in play':'Ball return');
    put('action-hint',over?'Enter ↗':w.phase==='ready'?'Space ↗':w.tilt?'Tilt':this.world.motion==='ramp'?'On ramp':'●');
    e.launch.disabled=this.paused || (!over && w.phase!=='ready');
    e.power.style.width=charge*98+'%';
    put('pause',this.paused?'Resume':'Pause');
    put('sound',this.audio.muted?'Sound off':'Sound on');
    e.sound.setAttribute('aria-pressed',String(!this.audio.muted));
    e.curtain.hidden=!this.paused && !over;
    if(!e.curtain.hidden) {
      put('curtain-title',over?'Watch complete':'Watch paused');
      put('curtain-note',over?w.points.toLocaleString('en-US')+' points · '+w.rescues+' ships home':'Your ball is held until you return.');
      put('resume',over?'Start new watch':'Resume watch');
    }
  }

  frame(time) {
    const delta=Math.min(.05,Math.max(0,(time-this.lastTick)/1000));this.lastTick=time;
    if(!this.paused && this.watch.phase!=='over') {
      this.accumulator+=delta;
      const dt=1/240;
      while(this.accumulator>=dt) {
        const before=this.watch.phase;
        this.watch.step(dt);
        if(this.watch.phase==='ready' && before!=='ready') this.world.resetBall();
        this.world.flippers.forEach((f,i)=>f.held=this.held[i].size>0 && this.watch.tilt<=0);
        this.world.step(dt);this.accumulator-=dt;
      }
    }
    this.view.draw(this,this.paused?0:delta);
    this.drawInstruments();
    requestAnimationFrame(t=>this.frame(t));
  }
}

const station = new BrinehookCabinet();
