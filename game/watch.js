'use strict';

class LightStationWatch {
  constructor() {
    this.best = 0;
    this.stamps = 0;
    try { this.best = Number(localStorage.getItem('brinehook.high-water.v1')) || 0; } catch {}
    this.begin();
  }

  readStamps() {
    try {
      const saved = Number(localStorage.getItem('brinehook.keeper-stamps.v1'));
      if (Number.isSafeInteger(saved) && saved > 0) return saved;
    } catch {}
    return 0;
  }

  begin() {
    this.points = 0;
    this.ballNumber = 1;
    this.lamps = [false,false,false];
    this.rescues = 0;
    this.chain = 1;
    this.chainTime = 0;
    this.lastRamp = -1;
    this.beaconTime = 0;
    this.seaClock = 0;
    this.stamps = Math.max(this.stamps, this.readStamps());
    this.saveSeconds = 7 + Math.min(3, this.stamps);
    this.notice = null;
    this.heat = 0;
    this.tilt = 0;
    this.time = 0;
    this.phase = 'ready';
    this.newRecord = false;
    this.startingBest = this.best;
    this.saveSpent = false;
    this.saveTime = 0;
  }

  signal(text, duration=1.8) {
    this.notice = { text, until:this.time+duration };
  }

  launch(power) {
    this.phase = 'playing';
    this.saveTime = this.saveSpent ? 0 : this.saveSeconds;
    this.signal(power>.82 ? 'Deep-water launch' : 'Watch under way');
  }

  award(points) {
    this.points += points;
    return points;
  }

  get highTideSide() {
    return Math.floor(this.seaClock / 20) % 2;
  }

  get waterLevel() {
    return (1 - Math.cos(Math.PI * this.seaClock / 20)) / 2;
  }

  // The scorekeeper and the lantern use the same stop and the same travel time.
  // A passing beam cannot collect a rescue before it settles on its new target.
  get beam() {
    if (this.beaconTime <= 0) return null;
    const stops = BrineTable.beamStops;
    const elapsed = Math.max(0, 30 - this.beaconTime);
    const slot = Math.min(stops.length - 1, Math.floor(elapsed / 6));
    const index = (slot + this.rescues) % stops.length;
    const turn = slot === 0 ? 1 : Math.min(1, (elapsed - 6 * slot) / .45);
    return { target: stops[index], from: stops[(index + stops.length - 1) % stops.length], turn };
  }

  collectRescue(target, multiplier) {
    const beam = this.beam;
    if (!beam || beam.target !== target || beam.turn < 1) return 0;
    const points = this.award(9000 * multiplier);
    this.rescues++;
    this.beaconTime = 0;
    this.lamps.fill(false);
    this.stamps = Math.min(Number.MAX_SAFE_INTEGER, Math.max(this.stamps, this.readStamps()) + 1);
    try { localStorage.setItem('brinehook.keeper-stamps.v1', String(this.stamps)); } catch {}
    this.signal('Ship saved  +' + points.toLocaleString('en-US'), 3.4);
    return points;
  }

  hitBuoy(index) {
    if (this.tilt>0) return 0;
    const buoy = BrineTable.buoys[index];
    const rescue = this.collectRescue(buoy, this.chain);
    if (rescue) return rescue;
    const fresh = !this.lamps[index];
    this.lamps[index] = true;
    const value = this.award((fresh ? 500 : 200)*this.chain);
    if (this.lamps.every(Boolean) && this.beaconTime<=0) {
      this.beaconTime = 30;
      this.signal('Three lamps lit · follow the beam', 2.8);
    } else this.signal(buoy.name + (fresh ? ' lit' : ' buoy') + '  +' + value);
    return value;
  }

  runRamp(side) {
    if (this.tilt>0) return 0;
    this.chain = this.chainTime>0 && side!==this.lastRamp ? Math.min(5,this.chain+1) : 1;
    this.lastRamp = side;
    this.chainTime = 14;
    const ramp = BrineTable.ramps[side];
    const high = side === this.highTideSide;
    const multiplier = this.chain * (high ? 2 : 1);
    const rescue = this.collectRescue(ramp, multiplier);
    if (rescue) return rescue;
    const value = this.award(1500 * multiplier);
    this.signal(ramp.name + (high ? ' high tide' : ' return') + '  +' + value.toLocaleString('en-US'), 2);
    return value;
  }

  nudge() {
    if (this.phase!=='playing' || this.tilt>0) return false;
    this.heat += 1;
    if (this.heat >= 2.65) {
      this.tilt=2.5; this.heat=0;
      this.signal('Tilt · flippers locked',2.5);
      return false;
    }
    if (this.heat>1.5) this.signal('Easy on the cabinet');
    return true;
  }

  drain() {
    const saved = this.saveTime>0 && !this.saveSpent && this.tilt<=0;
    this.saveTime=0;
    this.phase = saved ? 'saved' : 'drained';
    this.drainTime=1.05;
    if (saved) {
      this.saveSpent=true;
      this.signal('Ball saved · shoot again',2.7);
    } else {
      this.chain=1; this.chainTime=0; this.lastRamp=-1;
      this.signal(this.ballNumber===3 ? 'Watch complete' : 'Ball returned',2.3);
    }
  }

  step(dt) {
    this.time += dt;
    if (this.notice && this.time>=this.notice.until) this.notice=null;
    if (this.phase==='playing') {
      this.seaClock += dt;
      this.saveTime=Math.max(0,this.saveTime-dt);
      this.beaconTime=Math.max(0,this.beaconTime-dt);
      if (this.beaconTime===0 && this.lamps.every(Boolean)) {
        this.lamps.fill(false); this.signal('Fog closed in · relight the buoys');
      }
      this.chainTime=Math.max(0,this.chainTime-dt);
      if (!this.chainTime) this.chain=1;
      this.heat=Math.max(0,this.heat-dt*.54);
      this.tilt=Math.max(0,this.tilt-dt);
    }
    if (this.phase!=='saved' && this.phase!=='drained') return;
    this.drainTime-=dt;
    if (this.drainTime>0) return;
    if (this.phase==='drained') {
      if (this.ballNumber===3) {
        this.phase='over';
        this.newRecord=this.points>this.startingBest;
        this.best=Math.max(this.best,this.points);
        try { localStorage.setItem('brinehook.high-water.v1',String(this.best)); } catch {}
        return;
      }
      this.ballNumber++;
      this.saveSpent=false;
    }
    this.phase='ready';
    this.heat=0; this.tilt=0;
  }
}
