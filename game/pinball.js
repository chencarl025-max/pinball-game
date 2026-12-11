'use strict';

class PinballPhysics {
  constructor(onEvent) {
    this.emit = onEvent;
    this.flippers = BrineTable.flippers();
    this.bumpTimers = [0,0,0];
    this.slingTimers = [0,0];
    this.resetBall();
  }

  resetBall() {
    this.ball = { x:568, y:693, vx:0, vy:0, spin:0, radius:BrineTable.ballRadius };
    this.motion = 'cradle';
    this.travel = 0;
    this.route = null;
    this.trail = [];
    this.traceTime = 0;
    this.bumpTimers.fill(0);
    this.slingTimers.fill(0);
    this.slingVolley = 0;
  }

  launch(power) {
    if (this.motion !== 'cradle') return false;
    this.motion = 'shooter';
    this.travel = 0;
    this.power = power;
    this.trackSpeed = 760 + power*460;
    this.exitAt = BrineTable.shooter.length * (0.78 + 0.22*power);
    return true;
  }

  followTrack(dt) {
    const ramp = this.motion === 'ramp';
    const track = ramp ? this.route.track : BrineTable.shooter;
    this.travel += this.trackSpeed * dt;
    const end = ramp ? track.length : this.exitAt;
    const p = BrineTable.pointOn(track, Math.min(end,this.travel));
    Object.assign(this.ball, { x:p.x, y:p.y, vx:p.dx*this.trackSpeed, vy:p.dy*this.trackSpeed });
    if (ramp && !this.crest && this.travel > track.length*0.5) {
      this.crest = true;
      this.emit('crest', this.route.side);
    }
    if (this.travel < end) return;
    this.motion = 'free';
    if (ramp) {
      this.ball.vx = this.route.side ? -153 : 153;
      this.ball.vy = 235;
    } else {
      this.ball.y = Math.max(63, p.y+14);
      this.ball.vx = p.dx*(190+105*this.power);
      this.ball.vy = 145+125*this.power;
    }
  }

  stepFlippers(dt) {
    for (const f of this.flippers) {
      const target = f.held ? f.up : f.rest;
      const step = (f.held ? 18 : 11) * dt;
      const delta = Math.max(-step,Math.min(step,target-f.angle));
      f.omega = delta/dt;
      f.angle += delta;
    }
  }

  // Solve the contact in the surface's frame, including the velocity of a moving bat.
  contact(ax, ay, bx, by, radius, restitution, flipper) {
    const b = this.ball, dx = bx-ax, dy = by-ay;
    const t = Math.max(0,Math.min(1,((b.x-ax)*dx+(b.y-ay)*dy)/(dx*dx+dy*dy || 1)));
    const px = ax+dx*t, py = ay+dy*t;
    const dist = Math.hypot(b.x-px,b.y-py);
    const limit = b.radius + radius;
    if (dist >= limit) return null;
    const nx = dist > 0.0001 ? (b.x-px)/dist : 0, ny = dist > 0.0001 ? (b.y-py)/dist : -1;
    b.x += nx*(limit-dist+0.05);
    b.y += ny*(limit-dist+0.05);
    const sx = flipper ? -(py-ay)*flipper.omega : 0;
    const sy = flipper ? (px-ax)*flipper.omega : 0;
    const impact = (b.vx-sx)*nx+(b.vy-sy)*ny;
    if (impact < 0) {
      b.vx -= (1+restitution)*impact*nx;
      b.vy -= (1+restitution)*impact*ny;
    }
    return { nx, ny, impact, t };
  }

  collideTable() {
    const b = this.ball;
    for (const rail of BrineTable.rails) {
      for (let i=1;i<rail.length;i++) this.contact(...rail[i-1], ...rail[i], 3.2, 0.59);
    }
    BrineTable.slings.forEach((poly,side) => {
      for (let i=0;i<poly.length;i++) {
        const hit = this.contact(...poly[i], ...poly[(i+1)%poly.length], 3.5, 0.65);
        // Only the long face trips the coil. After three consecutive kicks the
        // rubber stays passive until a new shot, so the two slings cannot farm points.
        if (i===0 && hit && hit.impact < -55 && this.slingTimers[side] <= 0 && this.slingVolley<3) {
          b.vx += hit.nx*160; b.vy += hit.ny*160;
          this.slingTimers[side] = 0.13;
          this.slingVolley++;
          this.emit('sling', side);
        }
      }
    });
    BrineTable.buoys.forEach((p,i) => {
      const hit = this.contact(p.x,p.y,p.x,p.y,p.r,0.81);
      if (hit && this.bumpTimers[i] <= 0 && hit.impact < 0) {
        const outward = b.vx*hit.nx+b.vy*hit.ny;
        const kick = Math.max(95,370-outward);
        b.vx += hit.nx*kick; b.vy += hit.ny*kick;
        this.bumpTimers[i] = 0.12;
        this.slingVolley = 0;
        this.emit('buoy',i);
      }
    });
    for (const f of this.flippers) {
      const ex = f.x+f.length*Math.cos(f.angle), ey = f.y+f.length*Math.sin(f.angle);
      const hit = this.contact(f.x,f.y,ex,ey,9,0.45,f);
      if (hit && f.held && Math.abs(f.omega)>1 && hit.ny<0 && hit.impact < -35) {
        this.slingVolley = 0;
        this.emit('bat',f.side);
      }
    }
  }

  rollFree(dt) {
    const b = this.ball;
    const oldY = b.y;
    b.vy += 675*dt;
    const drag = Math.exp(-0.075*dt);
    b.vx *= drag; b.vy *= drag;
    b.x += b.vx*dt; b.y += b.vy*dt;
    for (const ramp of BrineTable.ramps) {
      if (oldY >= ramp.y && b.y < ramp.y && Math.abs(b.x-ramp.x)<23 && b.vy < -135) {
        this.motion='ramp'; this.route=ramp; this.travel=0; this.crest=false;
        this.trackSpeed=Math.max(595,Math.min(880,Math.hypot(b.vx,b.vy)));
        // The mouth is the scoring switch. The tide or beam can turn before the crest.
        this.emit('ramp',ramp.side);
        return;
      }
    }
    this.collideTable();
    const speed = Math.hypot(b.vx,b.vy);
    if (speed>1160) { b.vx *= 1160/speed; b.vy *= 1160/speed; }
    if (b.y>738) { this.motion='lost'; this.emit('drain'); }
  }

  step(dt) {
    this.stepFlippers(dt);
    for (let i=0;i<3;i++) this.bumpTimers[i] -= dt;
    for (let i=0;i<2;i++) this.slingTimers[i] -= dt;
    if (this.motion==='shooter' || this.motion==='ramp') this.followTrack(dt);
    else if (this.motion==='free') this.rollFree(dt);
    if (this.motion==='cradle' || this.motion==='lost') return;
    this.ball.spin += (this.ball.vx + this.ball.vy*.42)*dt/16;
    this.traceTime += dt;
    if (this.traceTime>=0.017) {
      this.traceTime=0; this.trail.push([this.ball.x,this.ball.y]);
      if (this.trail.length>10) this.trail.shift();
    }
  }
}
