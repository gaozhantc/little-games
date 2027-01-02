// Sound effects for the Little Games, made from scratch with the browser's own
// synthesizer, so there are no sound files to load.
//
//   Sounds.play('lantern', { puff: 520, land: 1700 })
//
// Times are in milliseconds after now, to line up with an animation that starts
// at the same moment. Nothing plays until the player has touched the page (a
// browser rule), or while the sound is off.
window.Sounds = (() => {
  const MUTE_KEY = 'little-games-muted';
  const VOLUME = 1;

  // The instruments. `at` is in seconds on the audio clock.
  function instruments(ctx, out) {
    const hiss = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const samples = hiss.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;

    // Quick rise to `gain`, then fades away over `length` seconds.
    const shape = (at, length, gain, rise) => {
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, at);
      g.gain.exponentialRampToValueAtTime(gain, at + rise);
      g.gain.exponentialRampToValueAtTime(0.0001, at + Math.max(length, rise + 0.01));
      g.connect(out);
      return g;
    };
    // A note sliding from one pitch to another.
    const tone = (at, length, from, to, gain, { wave = 'sine', rise = 0.004 } = {}) => {
      const osc = ctx.createOscillator();
      osc.type = wave;
      osc.frequency.setValueAtTime(from, at);
      osc.frequency.exponentialRampToValueAtTime(to, at + length);
      osc.connect(shape(at, length, gain, rise));
      osc.start(at);
      osc.stop(at + length + 0.05);
    };
    // Rushing air, crackles and bangs: noise through a filter that slides from one pitch to another.
    const noise = (at, length, from, to, gain, { filter = 'bandpass', q = 1, rise = 0.004 } = {}) => {
      const source = ctx.createBufferSource(), f = ctx.createBiquadFilter();
      source.buffer = hiss;
      source.loop = true;
      f.type = filter;
      f.Q.value = q;
      f.frequency.setValueAtTime(from, at);
      f.frequency.exponentialRampToValueAtTime(to, at + length);
      source.connect(f);
      f.connect(shape(at, length, gain, rise));
      source.start(at, Math.random());
      source.stop(at + length + 0.05);
    };
    const some = (from, to) => from + Math.random() * (to - from);

    const boom = (at, size = 1) => {
      tone(at, 0.35 + 0.45 * size, 150, 34, 0.75 * size);
      noise(at, 0.3 + 0.4 * size, 2200, 90, 0.7 * size, { filter: 'lowpass' });
      noise(at, 0.06, 3000, 900, 0.35 * size, { filter: 'highpass' });
    };
    // A firecracker going off: a sharp crack and a puff of air, all noise. Any note in it sounds like a drum.
    const bang = (at, size = 1) => {
      noise(at, 0.035, some(5000, 8000), 2500, 1.5 * size, { q: 0.5, rise: 0.001 });
      noise(at, some(0.07, 0.12), some(2200, 3600), 700, 1.3 * size, { q: 0.6, rise: 0.001 });
      noise(at + 0.01, 0.28, 1800, 500, 0.22 * size, { q: 0.5, rise: 0.01 });   // echo off the walls
    };
    // A real explosion: a crack, a roar that sinks into a rumble, and bits raining down. Also all noise, no note.
    const blast = (at, size = 1) => {
      noise(at, 0.05, 6000, 1800, 0.9 * size, { q: 0.4, rise: 0.001 });
      noise(at, 0.45, 2600, 200, 2 * size, { filter: 'lowpass', q: 0.3, rise: 0.003 });
      noise(at + 0.02, 1.1, 480, 70, 7 * size, { filter: 'lowpass', q: 0.3, rise: 0.02 });
      crackle(at + 0.08, 0.5, 10, 0.18 * size);
    };
    // Gold coins crashing into each other: clashing pitches that don't fit together, and a tick as they touch.
    const clash = (at, gain = 0.15) => {
      const pitch = some(2300, 4300);
      for (const [ratio, part, length] of [[1, 1, 0.3], [1.47, 0.8, 0.22], [2.09, 0.5, 0.14]]) tone(at, length * some(0.7, 1.2), pitch * ratio, pitch * ratio * 0.998, gain * part, { rise: 0.001 });
      noise(at, 0.012, 9000, 7000, gain * 1.5, { q: 1, rise: 0.001 });
    };
    // Lots of them showering down: thickest at the start, then thinning out.
    const shower = (at, length, count, gain) => { for (let i = 0; i < count; i++) clash(at + length * ((i + Math.random()) / count) ** 1.5, gain * some(0.5, 1)); };
    const crackle = (at, length, count, gain = 0.2) => {
      for (let i = 0; i < count; i++) noise(at + length * (i + Math.random()) / count, some(0.015, 0.05), some(2500, 6500), 2000, gain * some(0.4, 1), { q: 2 });
    };
    const clink = (at, gain = 0.12) => {
      const pitch = some(2100, 3100);
      tone(at, 0.22, pitch, pitch * 0.995, gain);
      tone(at, 0.12, pitch * 1.52, pitch * 1.51, gain * 0.6);
    };
    const coins = (at, length, count, gain) => { for (let i = 0; i < count; i++) clink(at + length * (i + Math.random() * 0.8) / count, gain); };
    const bell = (at, pitch, length = 0.9, gain = 0.18) => {
      tone(at, length, pitch, pitch, gain);
      tone(at, length * 0.6, pitch * 2.01, pitch * 2, gain * 0.4);
      tone(at, length * 0.3, pitch * 3.9, pitch * 3.9, gain * 0.2);
    };
    const tune = (at, pitches, gap, length, gain) => pitches.forEach((p, i) => bell(at + i * gap, p, length, gain));
    const gong = (at, gain = 0.3) => [98, 147, 196.5, 263, 331, 410].forEach((p, i) => tone(at, 2.4 - i * 0.28, p * 1.02, p, gain / (1 + i * 0.6), { rise: 0.01 }));
    const whoosh = (at, length, from, to, gain = 0.3) => noise(at, length, from, to, gain, { q: 0.9, rise: length * 0.45 });
    const knock = (at, gain = 0.5) => {
      tone(at, 0.09, 330, 150, gain);
      noise(at, 0.03, 1900, 1100, gain * 0.8, { q: 1.5 });
    };
    const bubble = (at, gain = 0.12) => { const p = some(380, 900); tone(at, 0.07, p, p * 1.9, gain); };
    const bubbles = (at, length, count, gain) => { for (let i = 0; i < count; i++) bubble(at + length * (i + Math.random()) / count, gain); };
    // The disco band.
    const kick = (at, gain = 0.6) => { tone(at, 0.24, 160, 45, gain); noise(at, 0.02, 2500, 1200, gain * 0.5); };
    const clap = (at, gain = 0.4) => { for (const d of [0, 0.012, 0.026]) noise(at + d, 0.11, 1700, 1300, gain, { q: 0.8, rise: 0.001 }); };
    const hat = (at, gain = 0.25) => noise(at, 0.05, 9000, 8000, gain, { filter: 'highpass' });
    const bass = (at, pitch, length = 0.16, gain = 0.2) => { tone(at, length, pitch, pitch, gain, { wave: 'sawtooth' }); tone(at, length, pitch / 2, pitch / 2, gain * 1.4); };
    const chord = (at, pitches, length = 0.2, gain = 0.07) => pitches.forEach((p) => tone(at, length, p, p, gain, { wave: 'sawtooth', rise: 0.008 }));
    // Kick on the beat, clap on every other one, hi-hat in between, and a funky bass line.
    const groove = (at, beats, gap, notes) => {
      for (let i = 0; i < beats; i++) {
        kick(at + i * gap);
        if (i % 2) clap(at + i * gap);
        hat(at + (i + 0.5) * gap);
        bass(at + i * gap, notes[i * 2 % notes.length]);
        bass(at + (i + 0.5) * gap, notes[(i * 2 + 1) % notes.length], 0.11);
      }
    };
    return { kick, clap, hat, bass, chord, groove, tone, noise, boom, bang, blast, shower, some, crackle, clink, coins, bell, tune, gong, whoosh, knock, bubbles };
  }

  // Notes of the Chinese five-note scale, low to high.
  const SCALE = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51];

  // Every sound: k = the instruments, t = now in seconds, o = times from the page, turned into seconds.
  const SOUNDS = {
    move: (k, t) => k.knock(t, 1),
    capture: (k, t, { size = 0.5 }) => { k.knock(t, 0.8); k.boom(t, 0.35 + 0.5 * size); k.crackle(t + 0.05, 0.3, 7, 0.16); },
    check: (k, t) => { k.bell(t, 880, 0.5, 0.2); k.bell(t + 0.13, 698.46, 0.8, 0.2); },
    win: (k, t) => { k.gong(t, 0.28); k.tune(t + 0.15, [0, 2, 3, 5, 3, 5, 7].map((i) => SCALE[i]), 0.13, 0.7, 0.17); k.crackle(t + 1, 0.9, 22, 0.14); },
    lose: (k, t) => { k.tune(t, [659.25, 587.33, 493.88, 392], 0.24, 0.9, 0.18); k.tone(t + 0.96, 1, 130, 98, 0.25); },
    draw: (k, t) => k.tune(t, [587.33, 587.33], 0.22, 0.7, 0.18),
    awake: (k, t) => { k.tune(t, [0, 3, 5, 7].map((i) => SCALE[i]), 0.08, 0.7, 0.13); k.coins(t + 0.3, 0.3, 4, 0.06); },

    // Pawn: the rope whips out, the fire races along it, and a string of bangs.
    fuse: (k, t, { swing, burn }) => {
      k.whoosh(t + swing * 0.15, swing * 0.5, 500, 2200, 0.5);
      k.noise(t + swing * 0.62, 0.05, 3200, 1500, 0.8, { q: 1.2 });
      k.noise(t + 0.05, swing + burn + 0.15, 3600, 7000, 0.3, { q: 0.7, rise: swing });
      k.crackle(t + swing, burn + 0.15, 16, 0.4);
    },
    firecracker: (k, t, { count = 1 }) => {
      k.bang(t, 1.3);
      // The rest of the string goes off in an uneven rush, never on a beat, and thins out.
      const bangs = 13 + Math.min(count, 5);
      for (let i = 1, at = t; i <= bangs; i++) {
        at += k.some(0.012, 0.06) * (1 + (i / bangs) ** 3 * 1.5);
        k.bang(at, k.some(0.35, 0.95));
      }
      k.crackle(t + 0.05, 0.9, 26, 0.3);
    },

    // Knight: two breaths, a soft glowing chord on the way, and a landing with a sigh.
    lantern: (k, t, { puff, land }) => {
      k.whoosh(t, 0.24, 300, 800, 0.3);
      k.whoosh(t + 0.25, puff - 0.22, 380, 1300, 0.4);
      k.tone(t, puff, 180, 420, 0.1, { rise: puff * 0.8 });
      const flight = land - puff;
      [0, 2, 4, 5, 7].forEach((n, i) => k.bell(t + puff + flight * i / 5.5, SCALE[n], 1.1, 0.16));
      k.whoosh(t + puff, flight, 500, 350, 0.1);
      k.knock(t + land, 0.3);
      k.whoosh(t + land + 0.03, 0.35, 900, 250, 0.22);
    },

    // Bishop: fizz, a staggering run, and after the second move the morning.
    beer: (k, t, { fizz, hit, last }) => {
      k.noise(t, fizz + 0.3, 5200, 7500, 0.25, { q: 0.6, rise: fizz * 0.6 });
      k.bubbles(t, hit, 15, 0.18);
      for (let i = 0; i < 4; i++) {
        const at = t + fizz + (hit - fizz) * i / 4;
        k.tone(at, 0.17, i % 2 ? 320 : 250, i % 2 ? 230 : 350, 0.14, { wave: 'triangle', rise: 0.05 });
      }
      k.knock(t + hit, 0.45);
      k.clink(t + hit, 0.14);
      if (last) k.tune(t + hit + 0.1, [0, 2, 3, 5].map((i) => SCALE[i]), 0.09, 0.9, 0.12);
    },

    // Rook: a fuse, a rising whistle, and the sky falls down.
    firework: (k, t, { burn, hit, big }) => {
      k.noise(t, burn, 3800, 7000, 0.14, { q: 0.7, rise: burn * 0.5 });
      k.crackle(t, burn, 12, 0.14);
      k.boom(t + burn, 0.35);
      k.whoosh(t + burn, 0.45, 400, 1800, 0.4);
      k.tone(t + burn, hit - burn, 620, 2300, 0.12, { rise: 0.05 });
      k.boom(t + hit, big ? 1.25 : 1);
      if (big) k.boom(t + hit + 0.12, 1);
      k.crackle(t + hit + 0.12, 0.95, big ? 46 : 32, 0.24);
      for (const [i, d] of [0.26, 0.37, 0.47].entries()) k.boom(t + hit + d, 0.28 + i * 0.03);
      k.tone(t + hit + 0.45, 0.09, 420, 1100, 0.14);   // the new tip pops out
    },
    fueled: (k, t) => { [330, 440, 587, 880].forEach((p, i) => k.tone(t + i * 0.08, 0.16, p, p * 1.06, 0.2, { wave: 'triangle' })); k.bell(t + 0.34, 1174.66, 0.7, 0.13); },
    overfueled: (k, t) => {
      for (let i = 0; i < 4; i++) {
        k.tone(t + i * 0.24, 0.12, 740, 760, 0.2, { wave: 'square' });
        k.tone(t + i * 0.24 + 0.12, 0.12, 554, 560, 0.2, { wave: 'square' });
      }
      k.noise(t, 1, 300, 2600, 0.4, { q: 1, rise: 0.85 });
    },
    fizzle: (k, t) => { k.noise(t, 0.6, 5000, 500, 0.6, { q: 0.8 }); k.tone(t, 0.55, 500, 110, 0.25); },

    // Queen: the lights go out, she rises, three packets, three hits, and it rains money.
    barrage: (k, t, { packets, end }) => {
      k.gong(t, 0.2);
      k.tone(t, packets[0].fire, 70, 210, 0.22, { rise: packets[0].fire * 0.85 });
      k.whoosh(t + 0.1, packets[0].fire, 250, 1800, 0.14);
      packets.forEach((p, i) => {
        k.bell(t + p.pop, SCALE[[0, 3, 5][i]], 0.6, 0.13);
        k.whoosh(t + p.fire, p.hit - p.fire + 0.06, 500, 2600, 0.45);
        k.blast(t + p.hit, i === packets.length - 1 ? 1.1 : 0.9);
      });
      // Gold showers down between the explosions, and the most after the last one.
      const hits = packets.map((p) => p.hit).sort((a, b) => a - b);
      hits.forEach((hit, i) => {
        const isLast = i === hits.length - 1, room = isLast ? 1.1 : hits[i + 1] - hit;
        k.shower(t + hit + 0.07, room, isLast ? 30 : Math.ceil(room * 36), 0.2);
      });
      k.tune(t + end - 0.6, [7, 5, 3, 0].map((i) => SCALE[i]), 0.08, 0.6, 0.08);
    },
// A rook or queen blinded by cash: gold pours down and it breaks into a happy little dance.
    rich: (k, t) => { k.shower(t + 0.1, 1.5, 22, 0.12); k.tune(t + 0.35, [3, 5, 3, 5, 7, 5, 7].map((i) => SCALE[i]), 0.19, 0.45, 0.2); },

    // The disco set.
    // Each beat is higher and louder than the last, and then it drops.
    crank: (k, t, { step, steps }) => {
      const end = t + step * steps;
      k.noise(t, step * steps, 300, 6000, 0.25, { q: 1, rise: step * steps * 0.95 });
      for (let i = 0; i < steps; i++) {
        const loud = 0.4 + 0.6 * i / steps, up = 2 ** (i / 12);
        k.kick(t + i * step, 0.6 * loud);
        k.hat(t + (i + 0.5) * step, 0.25 * loud);
        k.bass(t + i * step, 110 * up, step * 0.7, 0.2 * loud);
        k.chord(t + i * step, [440, 554.37, 659.25].map((p) => p * up), 0.13, 0.07 * loud);
      }
      k.kick(end, 0.8);
      k.clap(end, 0.5);
      k.chord(end, [587.33, 739.99, 880, 1174.66], 0.5, 0.08);
    },
    moonwalk: (k, t, { hit, back, end }) => {
      k.whoosh(t, hit, 400, 1500, 0.3);
      k.groove(t + back, 4, (end - back) / 4, [98, 117, 98, 147, 131, 117, 98, 87]);
      k.noise(t + back, end - back, 900, 500, 0.1, { q: 2, rise: (end - back) / 2 });
      k.chord(t + end, [392, 466.16, 587.33, 698.46], 0.45, 0.07);
    },
    // Two caps pop, smoke hisses out, it goes quiet... bonk, shink, and the smoke takes it all away.
    chaos: (k, t, { pop, smoke, clear, swing, hit, draw, stab, hide, lift, end }) => {
      k.whoosh(t, pop, 300, 1700, 0.3);
      k.bubbles(t + 0.1, clear, 26, 0.1);
      for (const d of [0, 0.06]) { k.tone(t + pop + d, 0.1, 320, 950, 0.4); k.noise(t + pop + d, 0.05, 2500, 1200, 0.5); }
      k.noise(t + smoke, clear - smoke, 2600, 500, 0.4, { q: 0.6, rise: 0.3 });
      for (const p of [55, 58.27, 82.41]) k.tone(t + smoke, hide - smoke + 0.4, p, p, 0.14, { wave: 'sawtooth', rise: 1.2 });
      for (const [d, p] of [[0.1, 311.13], [0.3, 293.66], [0.5, 277.18]]) k.bell(t + clear + d, p, 0.5, 0.16);   // uh-oh
      k.whoosh(t + swing, hit - swing + 0.05, 500, 2200, 0.5);
      k.knock(t + hit, 1);
      k.noise(t + hit, 0.07, 1500, 700, 0.9, { q: 0.8, rise: 0.001 });
      k.tone(t + hit + 0.24, 0.16, 110, 50, 0.6);   // it drops to the floor
      k.noise(t + draw, 0.3, 4200, 8500, 0.22, { q: 5, rise: 0.15 });
      k.tone(t + draw, 0.35, 3100, 3900, 0.07);
      k.noise(t + stab, 0.06, 7000, 2500, 0.7, { q: 0.7, rise: 0.001 });
      k.tone(t + stab, 0.14, 170, 60, 0.6);
      k.whoosh(t + hide, 0.5, 1500, 300, 0.4);
      k.whoosh(t + lift, end - lift, 300, 2400, 0.3);
    },
    bassdrop: (k, t, { drop }) => {
      k.noise(t, drop, 300, 6000, 0.3, { q: 1, rise: drop * 0.9 });
      for (let i = 0; i < 6; i++) k.clap(t + drop * (1 - (1 - i / 6) ** 0.6), 0.1 + i * 0.05);
      k.tone(t + drop, 1.1, 120, 30, 1, { rise: 0.005 });
      k.tone(t + drop, 0.7, 90, 38, 0.3, { wave: 'sawtooth' });
      k.blast(t + drop, 0.5);
      k.kick(t + drop + 0.45, 0.6);
    },
    lightning: (k, t, { drawn, hits, back, sheath, boom }) => {
      k.noise(t + 0.15, drawn - 0.15, 2500, 7500, 0.3, { q: 4, rise: (drawn - 0.15) * 0.7 });   // the blade comes out
      k.tone(t + drawn - 0.12, 0.5, 2960, 3100, 0.08);
      k.crackle(t + drawn - 0.3, 0.3, 10, 0.25);
      hits.forEach(({ hit }, i) => {
        k.whoosh(t + hit - 0.09, 0.1, 700, 3200, 0.4);
        k.noise(t + hit, 0.05, 8000, 3000, 0.7, { q: 0.7, rise: 0.001 });
        k.tone(t + hit, 0.2, 2500 + 120 * i, 3300 + 120 * i, 0.07);
        k.tone(t + hit, 0.09, 900, 120, 0.16, { wave: 'sawtooth' });   // zap
        k.crackle(t + hit + 0.02, 0.14, 4, 0.2);
      });
      k.whoosh(t + back - 0.1, 0.25, 2600, 400, 0.35);
      k.noise(t + sheath - 0.4, 0.38, 6500, 2600, 0.16, { q: 5, rise: 0.25 });   // slowly back in ...
      k.noise(t + sheath, 0.03, 5000, 2500, 0.8, { q: 0.8, rise: 0.001 });   // ... click
      k.tone(t + sheath, 0.3, 2093, 2080, 0.1);
      k.blast(t + boom, 0.6);   // and then all of them at once
      k.tone(t + boom, 1, 110, 28, 0.5);
      k.noise(t + boom, 0.16, 9000, 1500, 0.5, { q: 0.5, rise: 0.001 });
      k.crackle(t + boom + 0.15, 0.7, 14, 0.2);
    },
    swap: (k, t, { end }) => {
      k.whoosh(t, end, 300, 1900, 0.35);
      k.groove(t, 4, end / 4, [131, 165, 196, 262]);
      k.chord(t + end, [523.25, 659.25, 783.99, 1046.5], 0.5, 0.07);
    },

    // King: the hat drops and bounces, he throws his gold, and a pawn pops out of the pile.
    fortune: (k, t, { hat, thrown, flight, rise }) => {
      k.whoosh(t, hat, 1500, 400, 0.2);
      k.knock(t + hat, 0.45);
      k.knock(t + hat + 0.19, 0.2);
      k.whoosh(t + thrown, 0.5, 350, 1500, 0.28);
      k.coins(t + thrown, 0.5, 8, 0.05);
      k.coins(t + thrown + flight, rise - thrown - flight + 0.3, 16, 0.09);
      k.tone(t + rise, 0.16, 260, 780, 0.22);
      k.tune(t + rise + 0.08, [3, 5, 7].map((i) => SCALE[i]), 0.07, 0.8, 0.13);
    },
  };

  // Milliseconds from the page to seconds. Flags and sizes stay as they are.
  const NOT_TIMES = ['size', 'count', 'big', 'last', 'steps'];
  function inSeconds(o) {
    return Object.fromEntries(Object.entries(o).map(([key, v]) => [key,
      NOT_TIMES.includes(key) ? v : Array.isArray(v) ? v.map(inSeconds) : v / 1000]));
  }

  // Everything goes through one volume knob and a limiter, so a big pile-up of bangs can't get harsh.
  function connect(ctx) {
    const volume = ctx.createGain(), limiter = ctx.createDynamicsCompressor();
    volume.gain.value = VOLUME;
    limiter.threshold.value = -14;
    limiter.ratio.value = 12;
    limiter.attack.value = 0.002;
    limiter.release.value = 0.16;
    // The limiter lets the very first instant of a bang through, so round that off: the curve
    // leaves quiet sounds alone and can never go past full volume.
    const half = ctx.createGain(), soften = ctx.createWaveShaper();
    half.gain.value = 0.5;
    soften.curve = Float32Array.from({ length: 2049 }, (_, i) => Math.tanh((i / 1024 - 1) * 2));
    volume.connect(limiter);
    limiter.connect(half);
    half.connect(soften);
    soften.connect(ctx.destination);
    return { volume, tools: instruments(ctx, volume) };
  }

  let ctx = null, desk = null, muted = false;
  try { muted = localStorage.getItem(MUTE_KEY) === '1'; } catch {}   // private windows may refuse

  // Browsers only allow sound once the player has touched the page.
  function wake() {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    if (!ctx) {
      ctx = new AudioContext();
      desk = connect(ctx);
    }
    if (ctx.state !== 'running') ctx.resume().catch(() => {});
  }
  for (const type of ['pointerdown', 'touchend', 'keydown']) addEventListener(type, wake, { capture: true, passive: true });

  function play(name, options = {}) {
    if (!ctx || muted) return;
    const start = () => SOUNDS[name](desk.tools, ctx.currentTime + 0.01, inSeconds(options));
    if (ctx.state === 'running') { start(); return; }
    // Still waking up: play it if that's quick, rather than late.
    const asked = performance.now();
    ctx.resume().then(() => { if (!muted && performance.now() - asked < 250) start(); }).catch(() => {});
  }

  function setMuted(value) {
    muted = value;
    if (desk) desk.volume.gain.value = muted ? 0 : VOLUME;   // also silences what's already playing
    try { localStorage.setItem(MUTE_KEY, muted ? '1' : '0'); } catch {}
  }

  return { play, setMuted, isMuted: () => muted, names: Object.keys(SOUNDS), SOUNDS, connect, inSeconds };
})();
