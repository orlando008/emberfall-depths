'use strict';

// Beyond the Ashen Throne, each three-floor region previews an attack
// pattern before its guardian changes patterns at half health.
REALMS.push(
  {name:'Drowned Belfry',end:13,color:'#72edff',hazard:'crystal',native:'siren',guardian:'leviathan',track:'bells'},
  {name:'Brass Foundry',end:16,color:'#ffb452',hazard:'vent',native:'rivet',guardian:'colossus',track:'brass'},
  {name:'Moon Orchard',end:19,color:'#ffa6cd',hazard:'spores',native:'moth',guardian:'stag',track:'orchard'},
  {name:'Star Archive',end:22,color:'#9dbbff',hazard:'crystal',native:'scribe',guardian:'oracle',track:'stars'},
  {name:'Hollow Sun',end:25,color:'#ffdf79',hazard:'vent',native:'flare',guardian:'eclipse',track:'sun'}
);

Object.assign(MON,{
  siren:{name:'Bell Siren',minD:11,maxD:13,hp:31,atk:13,def:3,xp:29,
    skill:{name:'Riptide',shape:'wave',range:4,force:15,delay:3}},
  crab:{name:'Anchor Crab',minD:11,maxD:13,hp:46,atk:18,def:6,xp:33,slow:true},
  leviathan:{name:'Bell Leviathan',minD:13,maxD:13,hp:174,atk:21,def:6,xp:145,boss:true,
    skill:{name:'Undertow',shape:'wave',second:'cross',range:5,force:21,delay:2}},
  rivet:{name:'Rivet Drone',minD:14,maxD:16,hp:36,atk:16,def:4,xp:38,
    skill:{name:'Hot rivet',shape:'ray',range:5,force:17,delay:3}},
  smithguard:{name:'Kiln Guard',minD:14,maxD:16,hp:45,atk:18,def:6,xp:42},
  colossus:{name:'Brass Colossus',minD:16,maxD:16,hp:204,atk:24,def:7,xp:175,boss:true,
    skill:{name:'Piston slam',shape:'ray',second:'ring',range:5,force:23,delay:2}},
  moth:{name:'Moon Moth',minD:17,maxD:19,hp:42,atk:17,def:5,xp:48,erratic:true,
    skill:{name:'Petal storm',shape:'petals',range:4,force:18,delay:3}},
  thorn:{name:'Briar Lynx',minD:17,maxD:19,hp:51,atk:20,def:6,xp:51},
  stag:{name:'Winter Stag',minD:19,maxD:19,hp:235,atk:26,def:7,xp:215,boss:true,
    skill:{name:'Antler bloom',shape:'petals',second:'wave',range:5,force:24,delay:2}},
  scribe:{name:'Ink Scribe',minD:20,maxD:22,hp:46,atk:19,def:6,xp:57,
    skill:{name:'Black letter',shape:'cross',range:5,force:20,delay:3}},
  quill:{name:'Quill Knight',minD:20,maxD:22,hp:56,atk:21,def:7,xp:62},
  oracle:{name:'Blind Oracle',minD:22,maxD:22,hp:265,atk:28,def:8,xp:250,boss:true,
    skill:{name:'Falling stars',shape:'cross',second:'petals',range:6,force:26,delay:2}},
  flare:{name:'Sun Kite',minD:23,maxD:25,hp:50,atk:20,def:6,xp:66,
    skill:{name:'Solar wind',shape:'wave',range:5,force:21,delay:3}},
  hollow:{name:'Ashbound Guard',minD:23,maxD:25,hp:64,atk:23,def:8,xp:72},
  eclipse:{name:'Eclipse King',minD:25,maxD:25,hp:320,atk:31,def:9,xp:320,boss:true,
    skill:{name:'Totality',shape:'petals',second:'cross',range:6,force:29,delay:1}}
});
const FOLIOS={
  12:['The missing note','The bell keeper cut the third rope. Now the scouts can call for help, but nobody can signal the all clear.'],
  15:['Casting order 8','For the council, one bronze sun. For the keeper, one hollow crown. No allowance for a door on the inside.'],
  18:['A pressed blossom','The petals still smell of apples. Someone wrote underneath in a child’s hand. “Dad, I saved you the first one.”'],
  21:['The eighth signature','Seven council members signed in ink. The eighth left a green thumbprint and the words “I will keep the watch below.”'],
  24:['A strip of gold','When the crown breaks, take the light home. Leave the throne empty.']
};
Object.assign(CHRONICLES,Object.fromEntries(Object.entries(FOLIOS).map(([n,page])=>['page'+n,page])),{
  leviathan:['The bell rope','A mile of braided copper ran from the creature’s ribs to a little bell over the village gate.'],
  colossus:['The last casting','Inside the giant’s chest, a clay mold still holds the print of a human heart.'],
  stag:['Winter fruit','The stag stood watch for so long that apple branches took root in its antlers.'],
  oracle:['An unwritten day','The last book in the archive is blank except for tomorrow’s date.'],
  eclipse:['A crown of soot','A small brass plate inside the crown reads “For the ninth keeper.” You leave it in the dust.']
});

// Each scene is saved at its current line. The closing scene follows the
// recorded victory, so skipping or leaving it cannot pay out a second time.
const CHAPTERS={
  11:{title:'The third note',lines:[
    ['Mara · Scout','Two bells. That means someone is still below. I’ve heard them every night since I was a girl.'],
    ['The Lich','I kept the king beneath my throne. Now the lock hangs around your neck.'],
    ['Mara · Scout','Look at the Amulet. It’s pointing down. Follow the bell rope, and I’ll find us a way back.']]},
  14:{title:'The stolen sun',lines:[
    ['Copper','See the stamp on that chain? My family made it. They built a second sun to warm the orchard through winter.'],
    ['Copper','Then the king chained it to his crown. Every morning he takes a little more daylight from the village.']]},
  17:{title:'An apple in winter',lines:[
    ['Mara · Scout','These are the trees from my grandmother’s stories. She said the keeper left his daughter an apple on the sill every winter.'],
    ['The Lich','I can still see her window. Tell me, are there lights in the village?'],
    ['Mara · Scout','There are. And when this is done, there’ll be a sunrise.']]},
  20:{title:'The eighth chair',lines:[
    ['Copper','Seven names on the council ledger. Hold the Amulet over that empty line.'],
    ['The Lich','The eighth name was mine. I sealed the king away and gave the last of my life to guard the door.'],
    ['Copper','The king needs a new keeper. Whatever he promises, don’t sit on that throne.']]},
  23:{title:'The king’s bargain',lines:[
    ['Eclipse King','Take the crown. Your village will never know winter again.'],
    ['Mara · Scout','He offered my father the same bargain. Break the crown and bring back the Dawn Ember. I’ll be at the bell.']]},
  25:{title:'Morning in Emberfall',lines:[
    ['Mara · Scout','One. Two. Three. That last note is for you, Father. Everyone is home.'],
    ['Copper','I woke up before the lamps went out. For the first time in years, I could see my shadow.'],
    ['Emberfall','On a bright windowsill above the old road, a single apple ripens.']]}
};
function beginChapter() {
  player.storyPage=0;
  openMenu('story');
}
function advanceChapter(skip=false) {
  if (menu!=='story') return;
  if (skip || ++player.storyPage>=CHAPTERS[depth].lines.length) {
    delete player.storyPage;
    closeMenu();
  }
  checkpoint();
}
function validStory(d) {
  const page=d.player.storyPage;
  return page===undefined || (d.depth<MAXD && known(CHAPTERS,String(d.depth)) &&
    !d.player.choices?.length && validCount(page,CHAPTERS[d.depth].lines.length-1));
}
function placeFolio() {
  if (!FOLIOS[depth]) return;
  const candidates=[];
  for (const room of rooms.slice(1,-1)) for(let x=room.x;x<room.x+room.w;x++) {
    for(let y=room.y;y<room.y+room.h;y++) {
      const k=idx(x,y);
      if(map[k]===FLOOR && !monsterAt(x,y) && !itemAt(x,y) && !traps.has(k) && !hazards.has(k)) candidates.push({x,y});
    }
  }
  if(candidates.length)items.push({...pick(candidates),kind:'folio',seen:false});
}
