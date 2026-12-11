'use strict';

class StationSound {
  constructor() {
    this.muted=false;
    try { this.muted=localStorage.getItem('brinehook.quiet')==='yes'; } catch {}
  }
  wake() {
    try {
      if (!this.context) {
        this.context=new AudioContext();
        this.master=this.context.createGain();
        this.master.gain.value=.42;
        this.master.connect(this.context.destination);
      }
      if (this.context.state==='suspended') this.context.resume().catch(()=>{});
    } catch {}
  }
  toggle() {
    this.muted=!this.muted;
    try { localStorage.setItem('brinehook.quiet',this.muted?'yes':'no'); } catch {}
    this.wake();
    if (!this.muted) this.chime('buoy',1);
  }
  tone(from,to,seconds,wave,gain,delay=0) {
    const c=this.context;
    if (!c || this.muted || c.state!=='running') return;
    const start=c.currentTime+delay, osc=c.createOscillator(), env=c.createGain();
    osc.type=wave;
    osc.frequency.setValueAtTime(from,start);
    osc.frequency.exponentialRampToValueAtTime(to,start+seconds);
    env.gain.setValueAtTime(.0001,start);
    env.gain.exponentialRampToValueAtTime(gain,start+.008);
    env.gain.exponentialRampToValueAtTime(.0001,start+seconds);
    osc.connect(env); env.connect(this.master);
    osc.start(start); osc.stop(start+seconds+.01);
    osc.onended=()=>{ osc.disconnect(); env.disconnect(); };
  }
  chime(event,side=0) {
    if (event==='bat') this.tone(164,62,.065,'triangle',.28);
    if (event==='sling') this.tone(196,68,.10,'triangle',.24);
    if (event==='launch') { this.tone(78,290,.13,'triangle',.26); this.tone(1410,410,.045,'sine',.055); }
    if (event==='buoy') {
      const note=[329.63,415.30,493.88][side];
      this.tone(note,note*.997,.41,'sine',.34);
      this.tone(note*2.72,note*2.69,.13,'sine',.095);
    }
    if (event==='climb') this.tone(130,545,.24,'sine',.18);
    if (event==='fog') {
      this.tone(98,97,.83,'triangle',.17,.12);
      this.tone(146.83,145.8,.72,'sine',.12,.22);
    }
    if (event==='ramp' || event==='rescue') {
      const notes=event==='rescue'?[293.66,369.99,440,587.33,739.99]:[293.66,440,587.33];
      notes.forEach((f,i)=>this.tone(f,f,.34,'triangle',.20,i*.084));
      if(event==='rescue') this.tone(587.33,587.33,.88,'sine',.15,.42);
    }
    if (event==='drain') { this.tone(146.8,110,.37,'sine',.28); this.tone(110,73.4,.45,'triangle',.18,.13); }
    if (event==='nudge') this.tone(83,39,.14,'triangle',.32);
  }
}
