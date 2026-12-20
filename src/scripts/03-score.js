'use strict';

// Original score. Each bar pairs a chord with a line of eighth notes.
// 0–9 climb D natural minor from D4 to F5. x raises C to C#, b raises Bb to B.
// s and S are F#4 and F#5 for D major.
// A dot leaves space for the previous note to ring.
const melodyNotes = {0:62,1:64,2:65,3:67,4:69,5:70,6:72,7:74,8:76,9:77,x:73,b:71,s:66,S:78};
const voicings = {
  d:[38,53,57,62,64], f:[41,53,57,60,67], g:[43,55,58,62,65],
  a:[33,52,57,60,64], A:[33,52,57,61,67], B:[34,53,58,62,69],
  C:[36,52,55,60,62], E:[39,51,55,58,65], G:[43,55,59,62,69],
  D:[38,54,57,62,64], m:[35,54,59,62,69], e:[40,55,59,62,66],
  p:[42,54,57,61,64], F:[41,52,57,60,65], c:[36,51,55,60,62]
};

// Each section can change the lead, rhythm and accompaniment while the
// eighth-note clock stays continuous across the seam.
function themeScore(name,scene,tempo,transpose,instrument,pulse,opening,bridge) {
  const bars=[];
  function section(text,lead,rhythm,answer) {
    for(const token of text.trim().split(/\s+/)){
      bars.push({chord:voicings[token[0]],line:token.slice(1),lead,rhythm,answer});
    }
  }
  section(opening,instrument,pulse,false);
  if(bridge)section(bridge.bars,bridge.lead,bridge.rhythm,true);
  return {name,scene,tempo,transpose,instrument,pulse,bars};
}

// The first eight bars carry from the orchard to the rebuilt village.
const appleSong=`
  Ds..47. G8.7b.. D4.s10. A1..4..
  m7.4s.. G3.b7.. e8.73b. A4.x.8.
`;
const SCORE = {
  hall:themeScore('A Lantern Home','Hall of Heroes',82,0,'lute','....s...',`
    d0..24..7 B6.5..4.. f2..34.2. C1...3.1.
    d0..24..7 g9.7..5.. A4.x.8..x d7.......
    B5..47.9. f8.6.4... C3..61..3 a4...2.1.
    g2.35..7. d4..27..4 A1...x..4 d0.......
  `),
  keep:themeScore('Iron and Ash','Cinder Keep',92,0,'reed','D..s.d.s',`
    d0...2.1. d....4..3 B2..0.... C..1.3...
    d0..24... f..6..4.. g3..25.3. A1.......
    d4...7..6 B5..4..2. g3...5..7 A8..x4...
    B5.4..2.. C3.1...3. A4..1x... d0.......
  `,{lead:'lute',rhythm:'d.s...s.',bars:`
    F4..26..8 C6.3..1.. g2.35..7. d..4.2.1.
    B2..057.5 C3..16..8 F9.86..4. A1.x.4...
    g5..37.5. C6..31.3. d4.207..4 B5..42...
    E3.53..1. g2.03..5. A4.x.8..x d7...4.1.
  `}),
  grove:themeScore('Where Roots Drink','Sunken Grove',75,5,'flute','...s..',`
    d4..207 C6..31. B5.42.. G3...b.
    d7..4.2 C1..36. G4.b.3. d0.....
    f2..4.6 C8.6.3. g5..372 B4...5.
    g3.205. d4.7.2. C1..3.1 d0.....
  `,{lead:'lute',rhythm:'d...s.',bars:`
    G3.b74. C8.63.. F4..62. B5.72..
    g3..57. C8.316. F9.86.. A4.x...
    m7.4s.. G3.b7.. C6.13.. g5..32.
    B2.57.. C8.63.. A4..x1. d0..24.
  `}),
  vaults:themeScore('Light Through Stone','Prism Vaults',104,2,'glass','d.s...s.',`
    d4..7..1. B2...5..4 C3.6..8.. a..4..2..
    B7..5..2. g3..7..5. A4.1..x.. d..7.....
    f6..4..9. C8...3.6. g7.5..3.. B..2..5..
    a4..61... g3..5..7. A8..x...4 d7.......
  `,{lead:'flute',rhythm:'..s.d...',bars:`
    e8...b..7 m4..7s... G3.b.7.8. Ds..41...
    e3..b8.7. G4...b..3 A1.4.x..8 D7...s.4.
    F9..64.2. C8.3..6.. g7..53..2 B5.42....
    E3.53..5. c6..35... A4...x.8. d7.4..2.1
  `}),
  throne:themeScore('The Last Stair','Ashen Throne',68,-5,'reed','D...d..s',`
    d0....... E..3.5... d4...2.1. A....x...
    B7..5.... g..3...2. E3.5..3.. A1.......
    d0...4... E5..3.... g2..35... A4...x...
    B7.5...4. E3....2.. A1..x.... d0.......
  `,{lead:'glass',rhythm:'....d...',bars:`
    c6...3..5 E3..5.... B2...7..5 g3...2...
    d0..24.7. c6.5...3. E5..3..5. A4...x...
    m7....4.. G3..b7..8 e3.b.8... A4..x1...
    E3...5.3. B2.05.... A1...x..4 d0.......
  `}),
  bells:bellsScore(),
  brass:brassScore(),
  orchard:themeScore('The Last Apple','Moon Orchard',81,0,'flute','...s..',`
    ${appleSong}
    D7.s.4. p1..4x. G7.b34. Ds..1..
    e3.1b.. A4.x8.. D7..4s. D0.....
  `,{lead:'glass',rhythm:'d...s.',bars:`
    mb.s47. p8..x4. G3.b7.8 D7.4s..
    e1.3b7. G8..b3. A4.18x. A4.....
    GS.87b. D4.s7.. mS.74.. G3..b7.
    e8.73.. A4.x.8. D7..4s. D0..1..
  `}),
  village:themeScore('Windows Open Wide','Emberfall after dawn',90,0,'lute','d..s..',`
    ${appleSong}
    D7.4s1. G3..b7. e8.b3.. A1..4x.
    m7.s47. G8..b3. A4.x18. D7.....
  `,{lead:'flute',rhythm:'...s..',bars:`
    G3.4b.. D7..4s. e1.3b.. A4..8x.
    D7.s47. G8.7b.. m4.s7.. A1..x..
    Ds..47. G8.7b.. D4.s10. A1..4..
    e3..b7. A8.x4.. D7..4s. D0.....
  `}),
  rush:themeScore('Nine Iron Gates','Boss Rush',138,-2,'brass','D.dsD.ds',`
    d0.04.274 B5.52.057 g3.35.732 A1.x48.4.
    d7.40..24 C6.31.368 B9.75.42. A4.x.8.x.
    d0..47024 E5.35.353 g7.53..25 A4.1x..48
    B7.59.752 C6.38.631 A4..x8.4x d7...0.1.
  `,{lead:'reed',rhythm:'D.s.Ds.d',bars:`
    g3..57..9 F6.4..2.. C8..36..8 d7.4..2..
    B5..27.59 g7.53.257 E5.35..3. A4..18.x.
    d7.04.207 c6.35.536 B5.25.027 g3.05.237
    E5.35.3.. A4.14x.8. A4.x48.4x d7.40..4.
  `}),
  stars:themeScore('Ink of the Heavens','Star Archive',96,7,'glass','..s...s.',`
    d0.427..4 a1.468..4 B2.579..5 C3.681..3
    g3..27.53 f2..14.62 E5..35..7 A8...x...
    d7.420..2 C6.310..1 B5.207..5 a4.210..2
    g3.537..5 d4.270..2 A1.48x..4 d7.......
  `,{lead:'lute',rhythm:'...s...s',bars:`
    G7..b3.4. D8.74..s. m7.4s..4. p1...4..x
    e8..b3.7. A4.x.8..4 D7.s.4..7 G3..b7...
    F9...6..4 C8.61..3. B7..25..4 g3.75....
    c6.35..3. B2..57.9. A8.4.x..1 d0..24...
  `}),
  sun:themeScore('Under a Black Sun','Hollow Sun',72,-6,'lute','D...ds..',`
    d0...4... E5...3... d0.24..7. A8...x...
    g3..57... E5..35... d4.2..0.. A1.......
    B5.79..75 C6.81..36 g7...5.3. A4..1x...
    d7.4..2.. E3.5..3.. A4..x8..x d7.......
  `,{lead:'reed',rhythm:'..s.D.s.',bars:`
    F2..46..9 C8.6...3. B7..54.2. g3...5..7
    c6.5..3.. E3...5.3. A1..4x..8 d7.......
    Ds..47..8 G7.b.3..4 m7..4s..7 A8..x4...
    B5...2.0. E3..535.. A4...x..1 d0...4...
  `}),
  eclipse:eclipseScore(),
  guardian:themeScore('Break the Seal','Guardians',128,-2,'brass','D.sD.ds.',`
    d0.024.74 B5.4.2..0 g3..57.53 A4.1.x...
    d0..24.77 f9..64.2. C3.136..3 A4.1.x.4.
    B5.57..95 C6..38.63 d7.47..97 a6.4.2.1.
    g3..57.53 d4.24..70 A1..4x.81 d0...0..1
  `),
  lich:lichScore()
};

// The Lich was the eighth keeper. His fight opens with "The Oath": the
// Hall theme, slow and hollow on glass, its fourth chord darkened and its
// second half breaking off. A drum roll turns it into "The Crown", his
// brass battle theme, which then remembers the Hall melody at full tempo.
// Only the Crown and the memory loop. When he falls, two bells answer and
// the third is left unrung until the epilogue.
function lichScore() {
  const bars=(text,lead,rhythm,extra={})=>text.trim().split(/\s+/).map(token=>
    ({chord:voicings[token[0]],line:token.slice(1),lead,rhythm,answer:false,...extra}));
  const memory={double:'reed',snare:.08};
  const oath={name:'The Oath',scene:'The Lich',tempo:64,transpose:0,instrument:'glass',pulse:'........',
    mix:{pad:.42,swell:.5,drone:.05,lead:.095,hold:6,harpFrom:4,harp:.5},
    bars:bars(`
      d0..24..7 B6.5..4.. f2..34.2. E1...3.1.
      d0..2.... B6.5..... A4...x... a........
    `,'glass','........')};
  oath.cue=(synth,output,step,time)=>{ if(step===61) lichBell(synth,output,time,50,.09); };
  oath.roll=(synth,output,time)=>drumRoll(synth,output,time,SCORE.lich);
  return {name:'Crown of Embers',scene:'The Lich',tempo:144,transpose:0,instrument:'brass',pulse:'Dds.Ds',intro:oath,
    farewell:lichFarewell,
    bars:[...bars(`
      d0.40.7 E5.35.. d4.207. A1.x.4.
      B5.72.5 E3.53.. A1.4x.8 d7.4.2.
      g3.57.9 d7.47.. E5.63.5 A4.x.8.
      B7.59.7 g5.32.3 A4.1x.4 d0..0.1
    `,'brass','Dds.Ds'),
    ...bars(`d0.24.7 B6.5.4. f2.34.2 E1.3.1. d0.24.7 g9.7.5.`,'brass','Dds.Ds',memory),
    ...bars(`A4.x.8. A4.x.8.`,'brass','DdsDds',memory)]};
}

const pitch=note=>440*2**((note-69)/12);
// A struck bell: fundamental, a hum an octave below and a few inharmonic partials.
function lichBell(synth,output,time,note,amp) {
  const partials=[[0,4.5,1,.004,0],[-12,5.5,.55,.01,0],[12,2.4,.35,.003,-.2],
    [15,1.6,.22,.003,.2],[19,1.1,.16,.003,-.1],[24.3,.7,.12,.002,.15]];
  for (const [step,length,level,attack,pan] of partials)
    synth.tone(output,time,pitch(note+step),length,amp*level,'sine',attack,pan);
  synth.noise(output,time,.05,amp*.35,2600);
}
// Twelve timpani strokes swell from a slow intro into battle tempo.
function drumRoll(synth,output,time,score) {
  const stroke=15/score.tempo, low=38+score.transpose;
  for (let k=0;k<12;k++) {
    const t=time+k*stroke;
    synth.tone(output,t,pitch(low),.18,.05+k*.009,'sine',.004,0,pitch(low-4));
    synth.noise(output,t,.07,.02+k*.006,420);
  }
  return 12*stroke;
}
// One hard hit, a held D minor chord, a last echo of the Oath on glass and
// two bells. Returns how long the music should rest afterwards.
function lichFarewell(synth,output,time) {
  synth.tone(output,time,122,.32,.15,'sine',.004,0,49);
  synth.tone(output,time,pitch(26),1.6,.16,'triangle',.004);
  synth.noise(output,time,.4,.09,900);
  const t=time+1.2, chord=voicings.d;
  synth.tone(output,t,pitch(chord[0]),9,.12,'triangle',.8);
  for (let i=1;i<=3;i++) synth.tone(output,t+.01*i,pitch(chord[i]),9,.045,'sine',2,(i-2)*.5);
  for (const [at,note,length,amp] of [[.5,74,3.75,.08],[3.5,69,3.1,.07]]) {
    synth.tone(output,t+at,pitch(note),length,amp,'sine',.012,-.1);
    synth.tone(output,t+at,pitch(note+12),length*.5,amp*.29,'sine',.005,.22);
    synth.tone(output,t+at,pitch(note+28),.16,amp*.13,'sine',.004,.18);
  }
  lichBell(synth,output,t+2,62,.15);
  lichBell(synth,output,t+4.6,62,.15);
  return 12;
}

// The Eclipse King's theme opens with "The Black Sun": his own melody as a
// dirge in low brass, with a heartbeat drum and a thin corona that brightens
// bar by bar. After a drum roll his battle line plays at full tempo, then
// "The Last Apple" breaks through in the parallel major: the sunrise winning
// while the fight goes on. When he falls the eclipse lifts. There are no
// bells here; the third bell belongs to the epilogue.
function eclipseScore() {
  const bars=(text,lead,rhythm,extra={})=>text.trim().split(/\s+/).map(token=>
    ({chord:voicings[token[0]],line:token.slice(1),lead,rhythm,answer:false,...extra}));
  const dawn={double:'flute',harp:1.2,level:13/12,snare:.05,calm:true};
  const black={name:'The Black Sun',scene:'Eclipse King',tempo:84,transpose:-3,instrument:'reed',pulse:'........',
    mix:{pad:.55,swell:.45,drone:.05,lead:.085,hold:8,harp:0},
    bars:bars(`
      d0....... E5....... d4....... A1...x...
      B5...7... C6...3... g7...5... A4.x.8...
    `,'brass','D.......',{double:'reed'})};
  black.cue=(synth,output,step,time)=>{
    if (step%8) return;
    const bar=step/8, chord=black.bars[bar].chord;
    synth.tone(output,time,pitch(chord[4]+24+black.transpose),2.9,.006+bar*.0025,'sine',1.2,bar%2?.4:-.4);
  };
  black.roll=(synth,output,time)=>drumRoll(synth,output,time,SCORE.eclipse);
  return {name:'No Ninth Keeper',scene:'Eclipse King',tempo:152,transpose:-3,instrument:'brass',pulse:'DdsDds',
    intro:black,farewell:eclipseSunrise,
    bars:[...bars(`
      d0.0247 E5.5353 d4.7420 A1..x..
      B5.5797 C6.6863 g7.5375 A4.x.8.
      d7.7420 C6.6310 B5.5202 E3..5..
      g3.57.3 d4.27.4 A1.4x48 d7..0..
    `,'brass','DdsDds'),
    ...bars(appleSong,'lute','D..s..',dawn).map((bar,i)=>i<6?bar:{...bar,rhythm:'D.sD.s'})]};
}

// "Two Bells Below" is the Drowned Belfry. The keeper cut the third rope,
// so every phrase ends on a low bell struck twice and an empty beat where
// the third would ring. The melody breathes on flute over a drone, with
// drips of high glass in a fixed pattern. A clean electric guitar with a
// long echo picks chord tones from the second phrase and swells under the
// reed in the bell keeper's song; its harmonics chime with the bells.
function bellsScore() {
  const bars=(text,lead,rhythm,extra={})=>text.trim().split(/\s+/).map(token=>
    ({chord:voicings[token[0]],line:token.slice(1),lead,rhythm,answer:false,...extra}));
  const score={name:'Two Bells Below',scene:'Drowned Belfry',tempo:70,transpose:-3,instrument:'glass',pulse:'d.....',
    mix:{drone:.05,hold:6},
    bars:[...bars(`
      d7..4.. B5..2.. g3.5.7. A8.....
      d7..4.. C6.1.3. B5..4.. a2..1..
      g3.57.. B9..7.. C8..6.. f4.2...
      g3.2.0. E5..3.. A4..x.. d0.....
    `,'flute','d.....',{pad:.7,swell:.4,level:.105/.12,harp:.7}),
    ...bars(`
      g3.257. B9..75. F4..26. C8.63..
      d7.42.. g5.73.. E3.53.. A4..x..
      B2.57.9 C8..36. F4.62.. g3..57.
      c6..53. E5.35.. A1.4.x. d7..4..
    `,'reed','D..s..',{double:'lute',pad:.8,swell:.3,level:.11/.12,harp:1,snare:.025})]};
  score.cue=(synth,output,step,time)=>{
    if (step%6) return;
    const i=(step/6)%32, chord=score.bars[i].chord, beat=30/score.tempo, tr=score.transpose;
    const at=note=>pitch(note+tr), echo=1.5*beat;
    const drip=(t,k)=>{
      const note=chord[1+k%4]+24+(k%3===0?12:0);
      synth.tone(output,t,at(note),.5,.012,'sine',.003,[-.6,.4,-.2,.7][k%4]);
      synth.tone(output,t,at(note+19),.12,.004,'sine',.002,0);
    };
    const toll=t=>{ lichBell(synth,output,t,50+tr,.075); lichBell(synth,output,t+3*beat,50+tr,.06); };
    const pick=(t,note,length,amp,pan,swell,bright)=>synth.pluck?.(output,t,at(note),length,amp,pan,swell,bright,echo);
    const harmonic=(t,note,amp,pan)=>{
      pick(t,note+12,1.6,amp,pan,0,.9);
      synth.tone(output,t,at(note+24),1.2,amp*.2,'sine',.003,pan);
    };
    if (i<16) {
      if (i%2===0) drip(time+4*beat,i);
      if (i%4===1) drip(time+beat,i+1);
      if (i%4===3) toll(time+beat);
      if (i>=4) {
        for (const [b,k] of i%4===3 ? [[0,1]] : [[0,2],[2,3],[4,4]]) pick(time+b*beat,chord[k]+12,beat*2.6,.19,.45,0,.4);
        if (i%4===3) { harmonic(time+beat,chord[0]+24,.15,.5); harmonic(time+4*beat,chord[0]+24,.125,.5); }
      }
    } else {
      const j=i-16, root=chord[0]+12;
      if (j%2===1) drip(time+5*beat,j+7);
      if (j===7) toll(time+2*beat);
      if (j===15) toll(time+beat);
      for (const [note,pan] of [[root,-.35],[root+7,-.2],[root+12,-.45]]) pick(time,note,6*beat*1.05,.14,pan,6*beat*.45,.6);
      if (j===7 || j===15) { harmonic(time+2*beat,chord[0]+24,.15,-.4); harmonic(time+5*beat,chord[0]+24,.125,-.4); }
      if (j>=12 && j<15) for (const [b,k] of [[3,4],[4,3],[5,1]]) pick(time+b*beat,chord[k]+12,beat*1.8,.17,.3,0,.7);
    }
  };
  return score;
}

// "Teeth of the Mill" is the Brass Foundry, where Copper's family machine
// still runs. A tick-tock clock, an anvil and steam keep time; seven ticks
// are even and the eighth lands late and low, like the bent tooth of Gran's
// punch. The reed melody leads over palm-muted overdriven guitar, then the
// guitar takes the second melody with the lute an octave below it.
function brassScore() {
  const bars=(text,lead,rhythm,extra={})=>text.trim().split(/\s+/).map(token=>
    ({chord:voicings[token[0]],line:token.slice(1),lead,rhythm,answer:false,...extra}));
  const score={name:'Teeth of the Mill',scene:'Brass Foundry',tempo:112,transpose:-4,instrument:'reed',pulse:'D.sdd.s.',
    bars:[...bars(`
      d0.02..40 d0.04..70 g3.35..73 A4.x4..1.
      B5..27.54 g3..05.32 E3.55..3. A4....x.8
      d7..47..0 C6..36..1 B5..25..4 a4.212...
      g3.35..73 E5.35..53 A4..1x..4 d0.00....
    `,'reed','D.sdd.s.',{pad:.9,harp:.8}),
    ...bars(`
      c6.36.53. E5.35.35. B2..57.9. A8.x4..1.
      d0..47..4 g3..57..5 C6.3.1.3. F4..62.4.
      B5.25..75 C6.36..86 F9.86.42. A1..x4.1.
      g3..57.32 E3..53.5. A4.x48.x. d7.40..0.
    `,'lute','D..sD.s.',{pad:.9,harp:.6,level:.5,octave:-12})]};
  score.cue=(synth,output,step,time)=>{
    if (step%8) return;
    const i=(step/8)%32, {chord,line}=score.bars[i], beat=30/score.tempo, tr=score.transpose;
    const at=note=>pitch(note+tr);
    const tick=(t,high,amp)=>{
      synth.tone(output,t,at(high?96:91),.05,amp,'sine',.001,high?.35:-.35);
      synth.noise(output,t,.02,amp*.8,high?6200:4800,high?.35:-.35);
    };
    const anvil=(t,amp)=>{
      for (const [ratio,level,length] of [[1,1,.9],[2.76,.5,.5],[5.4,.3,.3],[8.93,.18,.18]])
        synth.tone(output,t,440*ratio,length,amp*level,'sine',.001);
      synth.noise(output,t,.03,amp*.9,3500);
    };
    const steam=(t,amp)=>{ synth.noise(output,t,.9,amp,5200,-.2); synth.noise(output,t+.05,.7,amp*.6,7400,.2); };
    const guitar=(t,note,length,amp,pan,bright)=>synth.pluck?.(output,t,at(note),length,amp,pan,0,bright,3*beat,'crunch');
    const chug=(t,note,amp,pan)=>guitar(t,note,beat*.55,amp,pan,.35);
    // Seven straight teeth and one crooked.
    const clock=amp=>{
      for (let k=0;k<7;k++) tick(time+k*beat,k%2===0,amp);
      const crooked=time+7*beat+beat/3;
      tick(crooked,false,amp*1.3);
      synth.tone(output,crooked,at(79),.09,amp*.7,'sine',.001,-.2);
    };
    if (i<16) {
      clock(i>=8?.023:.018);
      anvil(time,.03);
      if (i%4===3) steam(time+4*beat,.03);
      if (i>=4) for (let k=0;k<8;k++) if ('x.xx.x.x'[k]==='x') chug(time+k*beat,chord[0]+12,.1,-.3);
    } else {
      for (let k=0;k<8;k++) {
        const note=melodyNotes[line[k]];
        if (!note) continue;
        let hold=1;
        while (line[k+hold]==='.') hold++;
        guitar(time+k*beat,note,Math.min(hold,4)*beat*.95,.2,.15,.8);
      }
      clock(.022);
      anvil(time,.03);
      if (i%2===1) anvil(time+4*beat,.02);
      if (i%4===3) steam(time+6*beat,.035);
      for (let k=0;k<8;k++) if ('x..xx.x.'[k]==='x') {
        chug(time+k*beat,chord[0]+12,.15,-.3);
        chug(time+k*beat,chord[0]+19,.08,-.4);
      }
    }
  };
  return score;
}

// Lead voices outside the sequencer: bells ring, reeds and flutes breathe.
function leadVoice(synth,output,time,note,length,level,instrument,transpose=0) {
  const at=n=>pitch(n+transpose);
  const soft=instrument==='flute' || instrument==='reed';
  const bell=instrument==='glass' || instrument==='lute';
  synth.tone(output,time,at(note),length*1.25,.12*level,bell || instrument==='flute'?'sine':'triangle',soft?.075:.012,-.10);
  if (bell) {
    synth.tone(output,time,at(note+12),length*.63,.035*level,'sine',.005,.22);
    synth.tone(output,time,at(note+(instrument==='glass'?28:19)),.16,.016*level,'sine',.004,.18);
  } else {
    synth.tone(output,time+.012,at(note-12),length,.047*level,'triangle',.025,.18);
    synth.tone(output,time+.016,at(note+12),length*.8,.015*level,'sine',.05,.24);
  }
}
// The eclipse lifts: a major chord swells in three overlapping waves while
// the flute sings the last phrase of "The Last Apple".
function eclipseSunrise(synth,output,time) {
  const chord=voicings.D, tr=SCORE.eclipse.transpose, at=n=>pitch(n+tr), beat=30/76;
  for (const [delay,level] of [[0,1],[2.6,.85],[5.2,.7]]) {
    const t=time+delay;
    synth.tone(output,t,at(chord[0]),5.5,.12*level,'triangle',1.6);
    synth.tone(output,t,at(chord[0]-12),5.5,.06*level,'triangle',2);
    for (let k=1;k<=4;k++) synth.tone(output,t+.01*k,at(chord[k]),5.5,.05*level,'sine',2.2,(k-2.5)*.45);
    synth.tone(output,t,at(chord[4]+24),5,.014*level,'sine',2.4,.3);
    synth.tone(output,t+.4,at(chord[3]+24),5,.011*level,'sine',2.4,-.3);
  }
  for (const [note,start,length] of [[74,0,3],[69,3,1],[66,4,2],[62,6,6]])
    leadVoice(synth,output,time+.6+start*beat,note,length*beat,.13/.12,'flute',tr);
  leadVoice(synth,output,time+.6,62,12*beat,.08/.12,'glass',tr);
  return 10;
}

// The sustained harmony, counterpoint, melody and percussion share one clock.
function scoreStep(synth, output, score, step, time, round=1, entrance=false) {
  const {tempo,transpose,pulse,bars} = score;
  const eighth = 30/tempo, beat = step%pulse.length;
  const bar = Math.floor(step/pulse.length)%bars.length;
  const {chord,line,lead:instrument,rhythm,answer,double,snare,calm} = bars[bar];
  const battle = score.instrument==='brass' && !calm;
  // Optional mix settings let one score play softer; the defaults are the
  // levels every other theme uses.
  const mix = score.mix || {};
  const hz = note => 440*2**((note+transpose-69)/12);
  function voice(note,wave,offset,length,amp,attack,pan=0) {
    synth.tone(output,time+offset,hz(note),length,amp,wave,attack,pan);
  }
  if (!beat) {
    const length = pulse.length*eighth, pad = bars[bar].pad ?? mix.pad ?? 1;
    voice(chord[0], 'triangle',0,length*1.07,.15*pad,.06);
    for (let i=1;i<=3;i++) {
      voice(chord[i],'sine',.008*i,length*1.35,.052*pad,length*(bars[bar].swell ?? mix.swell ?? .24),(i-2)*.55);
    }
    if (mix.drone) voice(chord[0]-12,'triangle',0,length*1.05,mix.drone,length*.3);
  }
  if (score===SCORE.rush) {
    // Between gates keep the harmony and clock, leaving space for the seal.
    if (!round) {
      if(beat%2===0)voice(chord[beat===0?1:2],'triangle',0,eighth*2,.074,.02);
      return;
    }
    if (entrance) {
      for(let i=0;i<3;i++){
        const offset=i*eighth/3;
        synth.noise(output,time+offset,.105,.075+i*.018,900+350*i);
        voice(chord[i+1], 'triangle',offset,eighth*2,.115,.009);
      }
    }
    if (round>=4 && beat%2===1)
      voice(chord[0]+12,'triangle',0,eighth*.9,.075,.007);
    if (round>=7 && (beat===0 || beat===4))
      voice(chord[3]+12,'sine',0,eighth*3,.066,.018,.28);
  }
  if (battle && (beat===3 || beat===6)) voice(chord[0]+12,'triangle',0,eighth*1.4,.085,.012);
  // The answering section moves the harp to the downbeats and lets a
  // lower voice answer in the spaces at the end of the lead phrase.
  const harp = answer ? beat%2===0 : beat%2===1 || (bar>=8 && beat===2);
  if (answer && beat>=pulse.length-3 && line[beat]==='.' && beat%2===1) {
    voice(chord[beat===pulse.length-1?2:3],'triangle',0,2*eighth,.07,.035,.25);
  }
  if (harp && (instrument!=='reed' || bar%2===1 || bars[bar].harp) && bar>=(mix.harpFrom || 0) && (bars[bar].harp ?? mix.harp ?? 1)) {
    const pattern=[1,3,2,4,2,3,1,2], level = bars[bar].harp ?? mix.harp ?? 1;
    const note = chord[pattern[(Math.floor(beat/2)+bar*3)%8]];
    voice(note,'triangle',.012,eighth*2.6,.054*level,.008,beat<4?-.36:.36);
    voice(note+12,'sine',.012,eighth*1.1,.018*level,.005);
  }
  const note=melodyNotes[line[beat]];
  if (note) {
    let hold=1;
    while (line[beat+hold]==='.') hold++;
    const length=Math.min(hold+1,mix.hold || 5)*eighth, level=(mix.lead ?? .12)/.12*(bars[bar].level ?? 1);
    leadVoice(synth,output,time,note+(bars[bar].octave || 0),length,level,instrument,transpose);
    // A second instrument can double the line an octave below.
    if (double) leadVoice(synth,output,time,note+(bars[bar].octave || 0)-12,length,level*.55,double,transpose);
  }
  const drum=rhythm[beat];
  if (drum==='D' || drum==='d') {
    synth.tone(output,time,drum==='D'?122:156,.32,drum==='D'?.15:.082,'sine',.004,0,49);
    synth.noise(output,time,.08,.05,540);
  }
  if (drum==='s') synth.noise(output,time,.135,snare ?? (battle?.065:.033),battle?1700:3200);
}
