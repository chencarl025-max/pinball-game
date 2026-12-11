'use strict';

const BrineTable = (() => {
  const mirror = points => points.map(([x, y]) => [572 - x, y]);
  const width = 620, height = 800, ballRadius = 9;

  // A rail and its ball share the same centreline, measured in playfield pixels.
  function makeTrack(knots) {
    const points = [knots[0]], lengths = [0];
    for (let i = 0; i < knots.length - 1; i++) {
      const a = knots[Math.max(0, i - 1)], b = knots[i];
      const c = knots[i + 1], d = knots[Math.min(knots.length - 1, i + 2)];
      for (let step = 1; step <= 12; step++) {
        const u = step / 12;
        const p = [0, 1].map(k => 0.5 * (2*b[k] + (-a[k]+c[k])*u +
          (2*a[k]-5*b[k]+4*c[k]-d[k])*u*u + (-a[k]+3*b[k]-3*c[k]+d[k])*u*u*u));
        const last = points[points.length - 1];
        points.push(p);
        lengths.push(lengths[lengths.length - 1] + Math.hypot(p[0]-last[0], p[1]-last[1]));
      }
    }
    return { points, lengths, length: lengths[lengths.length - 1] };
  }

  function pointOn(track, distance) {
    const s = Math.max(0, Math.min(distance, track.length));
    let lo = 0, hi = track.lengths.length - 1;
    while (lo + 1 < hi) {
      const mid = (lo + hi) >> 1;
      if (track.lengths[mid] <= s) lo = mid;
      else hi = mid;
    }
    const [ax, ay] = track.points[lo], [bx, by] = track.points[hi];
    const ds = track.lengths[hi] - track.lengths[lo];
    const u = ds ? (s - track.lengths[lo]) / ds : 0;
    return { x: ax+(bx-ax)*u, y: ay+(by-ay)*u, dx: (bx-ax)/ds, dy: (by-ay)/ds };
  }

  const crown = [[31,466],[30,228],[39,157],[67,102],[110,66],[167,45],
    [232,36],[391,36],[440,49],[478,75],[511,115],[530,165],[533,236],[532,466]];
  const lowerGuide = [[31,460],[44,526],[70,581],[100,620],[164,665]];
  const inlane = [[68,460],[74,511],[97,557],[128,596]];
  const sling = [[107,493],[196,584],[134,561]];
  const rails = [crown, lowerGuide, mirror(lowerGuide), inlane, mirror(inlane)];
  const slings = [sling, mirror(sling)];
  const buoys = [
    { x:180, y:242, r:32, color:'#ff775a', name:'Cinder', numeral:'I' },
    { x:286, y:161, r:32, color:'#ffc261', name:'Wick', numeral:'II' },
    { x:392, y:242, r:32, color:'#73dfcf', name:'Foam', numeral:'III' }
  ];
  const outerRamp = [[145,427],[116,391],[91,336],[82,267],[90,203],[112,156],
    [137,128],[140,109],[126,97],[104,101],[81,127],[61,186],[54,266],
    [58,351],[71,432],[91,493],[119,548]];
  const ramps = [
    { name:'West', side:0, x:145, y:427, tint:'#ff8b65', track:makeTrack(outerRamp) },
    { name:'East', side:1, x:427, y:427, tint:'#78d8c8', track:makeTrack(mirror(outerRamp)) }
  ];
  // Neighbouring stops follow the lantern's sweep from east to west.
  const beamStops = [ramps[1], buoys[2], buoys[1], buoys[0], ramps[0]];
  function shotName(target) {
    return target.name + (target.side === undefined ? ' buoy' : ' ramp');
  }
  const shooter = makeTrack([[568,693],[568,358],[566,192],[551,126],[519,78],
    [471,44],[419,29],[353,27],[289,36],[226,55],[178,86],[155,123]]);
  function flippers() {
    return [0,1].map(side => ({
      side, x: side ? 408 : 164, y:665, length:102,
      rest:side ? Math.PI-0.41 : 0.41, up:side ? Math.PI+0.57 : -0.57,
      angle:side ? Math.PI-0.41 : 0.41, omega:0, held:false
    }));
  }
  return { width, height, ballRadius, rails, slings, buoys, ramps, beamStops, shotName, shooter, flippers, pointOn, mirror };
})();
