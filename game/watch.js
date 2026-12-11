'use strict';

class LightStationWatch {
  constructor() {
    this.best = 0;
    try { this.best = Number(localStorage.getItem('brinehook.high-water.v1')) || 0; } catch {}
    this.begin();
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
    this.saveTime = this.saveSpent ? 0 : 7;
    this.signal(power>.82 ? 'Deep-water launch' : 'Watch under way');
  }

  award(points) {
    this.points += points;
    return points;
  }

  hitBuoy(index) {
    if (this.tilt>0) return 0;
    const fresh = !this.lamps[index];
    this.lamps[index] = true;
    const value = this.award((fresh ? 500 : 200)*this.chain);
    if (this.lamps.every(Boolean) && this.beaconTime<=0) {
      this.beaconTime = 30;
      this.signal('Beacon lit · shoot either ramp',2.8);
    } else this.signal(BrineTable.buoys[index].name + (fresh ? ' lit' : ' buoy') + '  +' + value);
    return value;
  }

  runRamp(side) {
    if (this.tilt>0) return 0;
    this.chain = this.chainTime>0 && side!==this.lastRamp ? Math.min(5,this.chain+1) : 1;
    this.lastRamp = side;
    this.chainTime = 14;
    const rescue = this.beaconTime>0;
    const value = this.award((rescue ? 9000 : 1500)*this.chain);
    if (rescue) {
      this.rescues++;
      this.beaconTime=0;
      this.lamps.fill(false);
      this.signal('Ship home  +' + value.toLocaleString('en-US'),3.0);
    } else this.signal(BrineTable.ramps[side].name + ' return  +' + value.toLocaleString('en-US'),2.0);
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
