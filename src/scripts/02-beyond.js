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
  2:['A lamp ledger','One pint of oil, paid in apples. Underneath, in a child’s hand, “If Dad comes back after dark, leave the little lamp in our window. Mara.”'],
  5:['A scout’s first knot','A strip of bell rope is tied through the paper. “Mara can tie it with her eyes shut. Today she taught me how to do it with mittens on.”'],
  8:['A tracing in charcoal','A small hand and a large one overlap on the page. In the palm of each, someone has drawn the same crooked sun. “Mine has one more ray than yours, Dad.”'],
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
const LICH_ECHO='Echo of the Lich · Emerald Amulet';
const KEEPER_MEMORY='The eighth keeper · Memory';
const LAST_WORDS='Leave the little lamp burning.';
const CHAPTERS={
  1:{title:'A lantern at noon',lines:[
    ['Mara · Scout','Hold this a moment. I need both hands to light the wick.'],
    ['Mara · Scout','Hear the noon bell? Last winter we could still see our shadows at noon. Today I can barely see your face.'],
    ['Mara · Scout','Bring the Dawn Ember home from depth 25. First, take the Emerald Amulet from the Lich on depth 10. It opens the way.'],
    ['Mara · Scout','I’ll leave this lantern in the window. You’ll know which house to come to.']]},
  4:{title:'Two notes below',lines:[
    ['Mara · Scout','Hush. There it is again, under the roots. One… two…'],
    ['Sunken Grove','The water goes still. The third bell never sounds.'],
    ['Mara · Scout','Three means everyone’s home. Two means someone’s still down there. My father taught me that signal.'],
    ['Mara · Scout','He went down the year the daylight started fading. I’ve been listening ever since.']]},
  7:{title:'The crooked sun',lines:[
    ['Copper','See that little sun stamped on the chain? Count the rays. Seven straight, one crooked.'],
    ['Copper','Our family punch. Gran bent the last tooth opening a cider barrel. I’d know that mark anywhere.'],
    ['Copper','She said the biggest thing we ever built was still running under the Ashen Throne. Put your hand here. Feel it tick?']]},
  10:{title:'A voice in the stone',lines:[
    ['Ashen Throne','As you fasten the Amulet, the emerald warms against your throat. The Lich’s last words sound again.'],
    [LICH_ECHO,LAST_WORDS],
    ['Mara · Scout','My mother used to leave a lamp in the window. I took over when I was tall enough to reach the sill.'],
    ['Mara · Scout','The light in that stone is pointing down. Take the stairs. I’ll follow the sound of the bells.']]},
  11:{title:'The third note',lines:[
    ['Mara · Scout','Here’s the bell rope. Look where it runs, right through the floor of the tower.'],
    [LICH_ECHO,'I kept the king beneath my throne. Now the lock hangs around your neck.'],
    ['Mara · Scout','A lock needs a key. Follow the rope. I’ll find us a way back.']]},
  14:{title:'The stolen sun',lines:[
    ['Copper','See the stamp on that chain? My family made it. They built a second sun to warm the orchard through winter.'],
    ['Copper','Then the king chained it to his crown. Every morning he takes a little more daylight from the village.']]},
  17:{title:'An apple in winter',lines:[
    ['Mara · Scout','These are the trees from my grandmother’s stories. She said the keeper left his daughter an apple on the sill every winter.'],
    [LICH_ECHO,'I can still see her window. Tell me, are there lights in the village?'],
    ['Mara · Scout','There are. And when this is done, there’ll be a sunrise.']]},
  20:{title:'The eighth chair',lines:[
    ['Copper','Seven names on the council ledger. Hold the Amulet over that empty line.'],
    [LICH_ECHO,'The eighth name was mine. I sealed the king away and gave the last of my life to guard the door.'],
    ['Copper','The king needs a new keeper. Whatever he promises, don’t sit on that throne.']]},
  21:{title:'The night I took the watch',lines:[
    [KEEPER_MEMORY,'I had one hand on the door when the king offered me a morning with my daughter. Just one.'],
    [KEEPER_MEMORY,'I could see her at the table, peeling an apple in one long curl. She always saved the peel for me.'],
    [KEEPER_MEMORY,'Then I saw the window behind her. No village. No road. Just my own face in the glass.'],
    [KEEPER_MEMORY,'I shut the door from the inside. I had time to pull the bell rope twice.'],
    ['Mara · Scout','All those years I thought he was asking us to come and get him. He was telling us he was still at his post.']]},
  23:{title:'The king’s bargain',lines:[
    ['Eclipse King','Take the crown. Your village will never know winter again.'],
    ['Mara · Scout','He offered my father the same bargain. Break the crown and bring back the Dawn Ember. I’ll be at the bell.']]},
  25:{title:'Morning in Emberfall',lines:[
    ['Mara · Scout','One. Two. Three. That last note is for you, Father. Everyone is home.'],
    ['Copper','I woke up before the lamps went out. For the first time in years, I could see my shadow.'],
    ['Emberfall','On a bright windowsill above the old road, a single apple ripens.','sill']]}
};
// Keep the original line arrays above for players suspended in an earlier
// edition. New chapters share unchanged lines, including Mara’s warning.
const [kingOffer,maraWarning]=CHAPTERS[23].lines;
const copperAtChain=[
  ['Copper','Listen, Mara. Seven ticks and a hitch. There’s Gran’s crooked ray, stamped right over the pin.','chain'],
  ['Copper','There. I’ve knocked the pin halfway out. When the crown cracks, pull the bell rope hard. This link will give.','pin']
];
const REVISED_CHAPTERS={
  20:{title:CHAPTERS[20].title,lines:[
    ['Copper','Seven names in the council ledger. Hold the Amulet over that empty line.','ledger'],
    ['Star Archive','A green thumbprint blooms on the eighth line. Letters follow, one by one. “I will keep the watch below.”','signed'],
    [LICH_ECHO,'That’s my mark. Mara was asleep on my arm, so I signed with my thumb. By dawn I’d sealed the King away and taken the eighth watch.'],
    ['Mara · Scout','That was you? I had green ink on my sleeve that morning. Nobody would ever tell me why.','father'],
    [LICH_ECHO,'You couldn’t reach the window yet. Who lights the lamp now?','father'],
    ['Mara · Scout','I do. Every night, Father. I never let it go out.','father'],
    CHAPTERS[20].lines[2]]},
  23:{title:CHAPTERS[23].title,lines:[...copperAtChain,kingOffer,maraWarning]}
};
const PLUS_CHAPTERS={
  17:{title:CHAPTERS[17].title,lines:[
    CHAPTERS[17].lines[0],
    ['Mara · Scout','I still peel mine in one long curl. I leave it on the edge of my plate. Silly habit, I suppose.','peel'],
    ...CHAPTERS[17].lines.slice(1)]},
  23:{title:CHAPTERS[23].title,lines:[...copperAtChain,kingOffer,
    ['Mara · Scout','Then show me the village through that window. Show me the road home. All I see is my own face.','window'],
    maraWarning]}
};
function revisedChapter(d,p) {
  return (p.journey==='plus' && PLUS_CHAPTERS[d]) || REVISED_CHAPTERS[d];
}
function storyRun(p) {
  return !p.journey || p.journey==='plus';
}
function chapterFor(d,p) {
  if (!storyRun(p) || (d===21 && p.journey!=='plus')) return;
  if (d===10 && !p.amulet) return;
  // A missing revision on a suspended page means its original line number.
  if (p.storyPage!==undefined && p.storyRevision===undefined) return CHAPTERS[d];
  return revisedChapter(d,p) || CHAPTERS[d];
}
function campaignGoal() {
  if (depth===MAXD) return floorBoss() ? 'Defeat the Eclipse King.' : 'Pick up the Dawn Ember.';
  if (depth===10) return player.amulet ? 'Take the stairs beneath the throne.' : sealHint();
  if (floorBoss()) return sealHint();
  if (depth<10) return 'Claim the Amulet on depth 10. Bring home the Dawn Ember from depth 25.';
  return 'Find the stairs. Recover the Dawn Ember on depth 25.';
}
function beginChapter() {
  if (!chapterFor(depth,player)) return;
  if (depth===4) sfx('twoBells');
  if (depth===25) playHomecoming();
  if (revisedChapter(depth,player)) player.storyRevision=2;
  player.storyPage=0;
  openMenu('story');
}
function advanceChapter(skip=false) {
  if (menu!=='story') return;
  const scene=chapterFor(depth,player);
  if (skip || ++player.storyPage>=scene.lines.length) {
    delete player.storyRevision;
    delete player.storyPage;
    closeMenu();
    if (state==='win') playVictory();
    if (state==='play') {
      const goal=campaignGoal();
      if (log.at(-1)?.text!==goal) addMsg(goal,'#ffd24a');
    }
  }
  checkpoint();
}
function validStory(d) {
  const page=d.player.storyPage;
  const revision=d.player.storyRevision;
  if (revision!==undefined && (revision!==2 || page===undefined || !revisedChapter(d.depth,d.player))) return false;
  if (page===undefined) return true;
  const scene=chapterFor(d.depth,d.player);
  // A damage-over-time kill may award a level on the Amulet pickup turn.
  const pending=d.depth===10 && page===0;
  return !!scene && d.depth<MAXD && (pending || !d.player.choices?.length) &&
    validCount(page,scene.lines.length-1);
}
function hasFolio(d,p) {
  return !!FOLIOS[d] && (d>=10 || storyRun(p));
}
function placeFolio() {
  if (!hasFolio(depth,player)) return;
  const candidates=[];
  for (const room of rooms.slice(1,-1)) for(let x=room.x;x<room.x+room.w;x++) {
    for(let y=room.y;y<room.y+room.h;y++) {
      const k=idx(x,y);
      if(map[k]===FLOOR && !monsterAt(x,y) && !itemAt(x,y) && !traps.has(k) && !hazards.has(k)) candidates.push({x,y});
    }
  }
  // Place the new pages without drawing from the combat random stream.
  if (!candidates.length) return;
  const pos=depth<10 ? candidates[Math.floor(candidates.length/2)] : pick(candidates);
  items.push({...pos,kind:'folio',seen:false});
}
