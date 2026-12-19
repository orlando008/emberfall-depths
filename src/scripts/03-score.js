'use strict';

// Original score. Each bar pairs a chord with a line of eighth notes.
// 0–9 climb D natural minor from D4 to F5. x raises C to C#, b raises Bb to B.
// A dot leaves space for the previous note to ring.
const melodyNotes = {0:62,1:64,2:65,3:67,4:69,5:70,6:72,7:74,8:76,9:77,x:73,b:71};
const voicings = {
  d:[38,53,57,62,64], f:[41,53,57,60,67], g:[43,55,58,62,65],
  a:[33,52,57,60,64], A:[33,52,57,61,67], B:[34,53,58,62,69],
  C:[36,52,55,60,62], E:[39,51,55,58,65], G:[43,55,59,62,69]
};

function themeScore(name, scene, tempo, transpose, instrument, pulse, bars) {
  return {name,scene,tempo,transpose,instrument,pulse,
    bars:bars.trim().split(/\s+/).map(bar=>({chord:voicings[bar[0]],line:bar.slice(1)}))};
}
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
  `),
  grove:themeScore('Where Roots Drink','Sunken Grove',75,5,'flute','...s..',`
    d4..207 C6..31. B5.42.. G3...b.
    d7..4.2 C1..36. G4.b.3. d0.....
    f2..4.6 C8.6.3. g5..372 B4...5.
    g3.205. d4.7.2. C1..3.1 d0.....
  `),
  vaults:themeScore('Light Through Stone','Prism Vaults',104,2,'glass','d.s...s.',`
    d4..7..1. B2...5..4 C3.6..8.. a..4..2..
    B7..5..2. g3..7..5. A4.1..x.. d..7.....
    f6..4..9. C8...3.6. g7.5..3.. B..2..5..
    a4..61... g3..5..7. A8..x...4 d7.......
  `),
  throne:themeScore('The Last Stair','Ashen Throne',68,-5,'reed','D...d..s',`
    d0....... E..3.5... d4...2.1. A....x...
    B7..5.... g..3...2. E3.5..3.. A1.......
    d0...4... E5..3.... g2..35... A4...x...
    B7.5...4. E3....2.. A1..x.... d0.......
  `),
  guardian:themeScore('Break the Seal','Guardians',128,-2,'brass','D.sD.ds.',`
    d0.024.74 B5.4.2..0 g3..57.53 A4.1.x...
    d0..24.77 f9..64.2. C3.136..3 A4.1.x.4.
    B5.57..95 C6..38.63 d7.47..97 a6.4.2.1.
    g3..57.53 d4.24..70 A1..4x.81 d0...0..1
  `),
  lich:themeScore('Crown of Embers','The Lich',144,0,'brass','Dds.Ds',`
    d0.40.7 E5.35.. d4.207. A1.x.4.
    B5.72.5 E3.53.. A1.4x.8 d7.4.2.
    g3.57.9 d7.47.. E5.63.5 A4.x.8.
    B7.59.7 g5.32.3 A4.1x.4 d0..0.1
  `)
};

// The sustained harmony, counterpoint, melody and percussion share one clock.
function scoreStep(synth, output, score, step, time) {
  const {tempo,transpose,instrument,pulse,bars} = score;
  const eighth = 30/tempo, beat = step%pulse.length;
  const bar = Math.floor(step/pulse.length)%bars.length;
  const {chord,line} = bars[bar];
  const battle = instrument==='brass';
  const hz = note => 440*2**((note+transpose-69)/12);
  function voice(note,wave,offset,length,amp,attack,pan=0) {
    synth.tone(output,time+offset,hz(note),length,amp,wave,attack,pan);
  }
  if (!beat) {
    const length = pulse.length*eighth;
    voice(chord[0], 'triangle',0,length*1.07,.15,.06);
    for (let i=1;i<=3;i++) {
      voice(chord[i],'sine',.008*i,length*1.35,.052,length*.24,(i-2)*.55);
    }
  }
  if (battle && (beat===3 || beat===6)) voice(chord[0]+12,'triangle',0,eighth*1.4,.085,.012);
  const harp = beat%2===1 || (bar>=8 && beat===2);
  if (harp && (instrument!=='reed' || bar%2===1)) {
    const pattern=[1,3,2,4,2,3,1,2];
    const note = chord[pattern[(Math.floor(beat/2)+bar*3)%8]];
    voice(note,'triangle',.012,eighth*2.6,.054,.008,beat<4?-.36:.36);
    voice(note+12,'sine',.012,eighth*1.1,.018,.005);
  }
  const note=melodyNotes[line[beat]];
  if (note) {
    let hold=1;
    while (line[beat+hold]==='.') hold++;
    const length=Math.min(hold+1,5)*eighth;
    const soft=instrument==='flute' || instrument==='reed';
    const bell=instrument==='glass' || instrument==='lute';
    voice(note,bell || instrument==='flute'?'sine':'triangle',0,length*1.25,.12,soft?.075:.012,-.10);
    if (bell) {
      voice(note+12,'sine',0,length*.63,.035,.005,.22);
      voice(note+(instrument==='glass'?28:19),'sine',0,.16,.016,.004,.18);
    } else {
      voice(note-12,'triangle',.012,length,.047,.025,.18);
      voice(note+12,'sine',.016,length*.8,.015,.05,.24);
    }
  }
  const drum=pulse[beat];
  if (drum==='D' || drum==='d') {
    synth.tone(output,time,drum==='D'?122:156,.32,drum==='D'?.15:.082,'sine',.004,0,49);
    synth.noise(output,time,.08,.05,540);
  }
  if (drum==='s') synth.noise(output,time,.135,battle?.065:.033,battle?1700:3200);
}
