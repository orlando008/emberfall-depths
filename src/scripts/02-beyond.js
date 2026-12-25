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
// Pages from the journal Bram kept on his way down, in order.
const FOLIOS={
  2:['Bram’s journal · Day 1','Mara cried when I left, so I told her to leave a lamp in the window. That way I can always find my way home.'],
  5:['Bram’s journal · Day 4','The darkness changes anyone who stays down here too long. The Warden was my friend. He looked at me and did not know my name.'],
  8:['Bram’s journal · Day 8','I found the King’s door under the Ashen Throne. The lock is broken. It will only stay shut if someone stands here and holds it.'],
  12:['Bram’s journal · Last page','The King is awake. I can hear him climbing. If I leave now, he reaches the village tonight. So I am staying. Goodnight, Mara.'],
  15:['An order for one crown','“To hold all the light of a stolen sun. Paid in full by the King.” Under it, in smaller writing, “He told us it was a lamp. Forgive us.”'],
  18:['A child’s drawing','A tall man in a green hood holds hands with a small girl. The sun above them has a smiling face. On the back it says “For Dad, when you get home.”'],
  21:['A page from the archive','The Eclipse King was once a farmer who was afraid of winter. He put on the crown to keep his family warm. He has forgotten their names.'],
  24:['Scratched into the wall','Do not take the crown. Do not take the crown. Do not take the crown.']
};
Object.assign(CHRONICLES,Object.fromEntries(Object.entries(FOLIOS).map(([n,page])=>['page'+n,page])),{
  leviathan:['The first light','The Leviathan swallowed a piece of the sun and dragged it to the bottom of the bell tower. It had not seen the surface since.'],
  colossus:['The second light','The King’s smiths built the Colossus around a piece of the sun. It kept their furnace burning for ten years.'],
  stag:['The third light','The Winter Stag used to guard Emberfall’s orchard. With the light gone from its heart, it is only a tired old deer.'],
  oracle:['The fourth light','The Oracle could see every tomorrow. The King gave her a piece of the sun so she would never warn anyone about his.'],
  eclipse:['The empty crown','Without the light inside it, the crown is a ring of soot. You leave it where it fell.']
});

// The story in one breath. A piece of the sun, the Dawn Ember, kept Emberfall
// warm until the Eclipse King stole it. Mara’s father Bram went after it and
// became the Lich while holding the King’s door shut. Beating the Lich frees
// him. Four guardians hold the King’s stolen light, and freeing it makes the
// village brighter and the King mortal. Then the Ember goes home.
//
// Each line is [speaker, words, picture]. A line without a picture keeps the
// last one. Scenes are saved at their current line. The ending follows the
// recorded victory, so leaving it cannot pay out a second time.
const STORY_REVISION=3;
const MARA='Mara',BRAM='Bram · Mara’s father',COPPER='Copper · Trader',KING='The Eclipse King';
const LAST_WORDS='Is the lamp still lit?';
const LIGHTS=[13,16,19,22];
const CHAPTERS={
  1:{title:'The stolen sun',recap:'The Eclipse King stole the Dawn Ember, the piece of the sun that kept Emberfall warm. Mara’s father, Bram, went after it ten years ago and never came back. Mara asked you to bring the Ember home.',lines:[
    ['Emberfall','This is Emberfall, a small village high in the mountains. A piece of the sun called the Dawn Ember hung in its bell tower and kept everyone warm.','village'],
    ['Ten years ago','The Eclipse King came up from deep under the mountain. He stole the Dawn Ember and carried it down into the dark.','theft'],
    ['The next morning','A scout named Bram went after it. He told his little girl, Mara, “Leave a lamp in the window, so I can find my way home.”','father'],
    ['Today','Bram never came back. Every day has been darker and colder than the last. Soon the sun will not rise at all.','dark'],
    [MARA,'You came! I’m Mara. Bram was my father. I’ve asked every fighter in these mountains for help, and you’re the only one who said yes.','place'],
    [MARA,'The King is 25 floors down, but a locked door blocks the way. A monster called the Lich guards it on depth 10. He wears the key, an emerald amulet.','route'],
    [MARA,'So beat the Lich, take his amulet and open the door. Then beat the King and bring the Dawn Ember home.','route'],
    [MARA,'I’ll follow behind you and mark the way back. And if you find any sign of my father, please tell me.','place']]},
  4:{title:'He came this way',recap:'You beat the Iron Warden, once a guard of Emberfall. You found a page of Bram’s journal. The darkness below changes people into monsters.',lines:[
    [MARA,'You beat the Iron Warden! He used to be a guard in our village. He was kind to me when I was small. What happened to him?','place'],
    [MARA,'Wait. This page was by the stairs. That’s my father’s handwriting!','journal'],
    ['Bram’s journal','“The darkness changes anyone who stays down here too long. The Warden was my friend. Today he did not know my name.”','journal'],
    [MARA,'So my father made it this far. Keep going. The Lich and his amulet are on depth 10.','place']]},
  7:{title:'The man in the green hood',recap:'Copper the trader met Bram years ago. Bram was looking for the King’s door, under the Ashen Throne. Nobody saw him again, and soon after that the Lich appeared.',lines:[
    [COPPER,'Oh! A customer! Name’s Copper. I sell potions and gear to anyone brave enough to come down here. That’s mostly you.','place'],
    [COPPER,'A man in a green hood, you say? I met him, years ago. He was looking for the King’s door, under the Ashen Throne.','place'],
    [MARA,'That’s him! That’s my father! Did he find it?','place'],
    [COPPER,'I don’t know. Nobody saw him after that. But it’s a strange thing. That was the same week the Lich showed up.','place']]},
  10:{title:'The face under the crown',recap:'The Lich was Bram. He had held the King’s door shut for ten years, and the darkness turned him into a monster. Beating him set him free. His spirit now lives in the Emerald Amulet.',lines:[
    ['Ashen Throne','The Lich falls to his knees. The darkness drains out of him like smoke, and the monster’s face begins to change.','reveal'],
    ['Ashen Throne','Where the Lich stood, there is a tired old man in a green hood.','bram'],
    [MARA,'...Father?','reunion'],
    [BRAM,'Mara. Look at you. You’re all grown up.','reunion'],
    [BRAM,'I found the King’s door, but the lock was broken. Someone had to hold it shut, or he would have come for the village. So I stayed. For ten years.','bram'],
    [BRAM,'The darkness turned me into that thing you fought. You set me free, friend. Thank you. But my body is gone. What’s left of me lives in this amulet.','bram'],
    [BRAM,'Nobody is holding the door now, and the King knows it. Take me with you. I know the way down, and I know how to beat him.','bram']]},
  11:{title:'Four pieces of light',recap:'Nothing can hurt the King while his four guardians hold the light he stole. Beat the guardians on depths 13, 16, 19 and 22, and each piece of light flies home.',lines:[
    [BRAM,'Here’s the trouble. The King shared his stolen light with four guardians. As long as they hold it, nothing can hurt him.','lights'],
    [BRAM,'They wait on depths 13, 16, 19 and 22. Beat one, and its piece of light flies home to the village. Beat all four, and the King can be hurt.','lights'],
    [MARA,'I’m going back up to watch the sky. I lit my lantern from your amulet, so we can hear each other. Father, please be careful with them.','reunion'],
    [BRAM,'I will. First is the Bell Leviathan, on depth 13. Let’s go get our sun back.','place']]},
  14:{title:'A real morning',recap:'The first piece of light is home. You reached the forge where the King’s crown was made. Copper’s family built it, because the King lied to them.',lines:[
    [MARA,'It worked! A beam of light shot up out of the old well, and then we had a morning. A real one! That’s one of four.','village1'],
    [BRAM,'This is the forge where the King had his crown made. It holds the light he steals.','place'],
    [COPPER,'My family made it. He told my gran it was a lamp for the whole valley. She never forgave herself.','place'],
    [BRAM,'Then let’s put it right. The Brass Colossus is on depth 16. It has the second piece.','place']]},
  17:{title:'The snow is melting',recap:'Two pieces of light are home, and the snow in Emberfall is melting. You reached the village’s lost orchard, where the Winter Stag was once a friend.',lines:[
    [MARA,'Two of four! The snow is melting. People are opening their shutters and just standing in the street, looking up.','village2'],
    [BRAM,'This was our orchard, before the King’s cold took it. Every winter I brought an apple home and left it on your windowsill.','place'],
    [MARA,'I remember. I always knew it was you.','village2'],
    [BRAM,'The Winter Stag used to look after these trees. The King’s light is trapped in his heart. Set him free, on depth 19.','place']]},
  20:{title:'What the King offered',recap:'Three pieces of light are home. Bram warned you that the King will offer you the thing you want most. Ten years ago he offered Bram one more day with Mara, and Bram said no.',lines:[
    [MARA,'Three of four! There are children playing outside. Some of them have never seen their own shadow before!','village3'],
    [BRAM,'Listen, this matters. The King doesn’t only fight. He makes offers. He finds the thing you want most and holds it out to you.','place'],
    [BRAM,'He offered me one more day with Mara. All I had to do was let go of the door.','king'],
    [MARA,'What did you do?','village3'],
    [BRAM,'I held on tighter. When he makes you an offer, say no. Now, the last guardian. The Blind Oracle, on depth 22.','place']]},
  21:{title:'Ten years at the door',recap:'Bram remembered the night he chose to hold the door.',lines:[
    ['Bram remembers','I had both hands on the door when the King spoke. He showed me my own kitchen. Mara was at the table, peeling an apple.','memory'],
    ['Bram remembers','“Let go,” he said, “and you can be home by breakfast.” I have never wanted anything so much in my life.','memory'],
    ['Bram remembers','But the window behind her was black. There was no village out there. If I let go, there would be nothing to go home to.','memory'],
    [MARA,'I was angry with you for so long. I thought you forgot about me.','reunion'],
    [BRAM,'Not for one day. I could see your lamp from down there, you know. It was the only light I had.','reunion']]},
  23:{title:'The King’s offer',recap:'All four pieces of light are home, and the Eclipse King can be hurt at last. He offered you his crown. You said no.',lines:[
    [MARA,'That’s all four! The whole sky is gold around the edges. Only the Dawn Ember is missing. You’re almost there!','village4'],
    [KING,'You have come a long way for people who will forget your name. Take my crown instead. You will never be cold, or tired, or afraid again.','king'],
    [BRAM,'Don’t listen! Whoever wears that crown becomes the next Eclipse King. That’s how he began. He was only a man who was afraid of winter.','king'],
    ['You','Keep your crown. I came for the sun.','king'],
    [KING,'Then come down and take it from me.','king']]},
  25:{title:'Morning in Emberfall',recap:'You brought the Dawn Ember home, and the sun rose over Emberfall.',lines:[
    ['Emberfall','You carry the Dawn Ember up all 25 floors and hang it in the bell tower. For the first time in ten years, the sun rises.','dawn'],
    [MARA,'It’s warm. I’d forgotten what that feels like. Father, can you see it?','farewell'],
    [BRAM,'I see it. And I saw your lamp, Mara. Every night, for ten years.','farewell'],
    [MARA,'I kept it lit so you could find your way home.','farewell'],
    [BRAM,'And I did. You can put it out now, love. It’s morning.','farewell'],
    ['Emberfall','The amulet goes quiet. On the windowsill, next to the little lamp, somebody has left an apple.','sill']]}
};
function storyRun(p) {
  return !p.journey || p.journey==='plus';
}
function chapterFor(d,p) {
  if (!storyRun(p) || (d===21 && p.journey!=='plus')) return;
  if (d===10 && !p.amulet) return;
  return CHAPTERS[d];
}
// Guardians beaten so far, counted from the depth and the boss still standing.
function lightsFreed() {
  return LIGHTS.filter(d=>d<depth || (d===depth && !floorBoss())).length;
}
function campaignGoal() {
  if (depth===MAXD) return floorBoss() ? 'Defeat the Eclipse King.' : 'Pick up the Dawn Ember and take it home.';
  if (depth===10) return player.amulet ? 'Take the stairs. The King’s door is open.' : floorBoss() ? 'Defeat the Lich and take his amulet.' : sealHint();
  if (depth<10) return floorBoss() ? sealHint() : 'Take the Emerald Amulet from the Lich on depth 10.';
  const next=LIGHTS.find(d=>d>depth || (d===depth && floorBoss()));
  if (!next) return 'All the light is free. Defeat the Eclipse King on depth 25.';
  const boss=MON[BEYOND_GUARDIANS[LIGHTS.indexOf(next)]].name;
  return `Free the light from the ${boss} on depth ${next}. ${lightsFreed()} of 4 done.`;
}
const BEYOND_GUARDIANS=['leviathan','colossus','stag','oracle'];
// What has happened so far, one paragraph per scene already reached.
function storySoFar() {
  return Object.entries(CHAPTERS).filter(([d])=>d<=depth && chapterFor(+d,player) && (+d<25 || state==='win'))
    .map(([,scene])=>[scene.title,scene.recap]);
}
function beginChapter() {
  if (!chapterFor(depth,player)) return;
  if (depth===25) playHomecoming();
  player.storyRevision=STORY_REVISION;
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
  if (page===undefined) return revision===undefined;
  if (revision!==undefined && ![2,STORY_REVISION].includes(revision)) return false;
  const scene=chapterFor(d.depth,d.player);
  // A damage-over-time kill may award a level on the Amulet pickup turn.
  const pending=d.depth===10 && page===0;
  return !!scene && d.depth<MAXD && (pending || !d.player.choices?.length) &&
    validCount(page,revision===STORY_REVISION ? scene.lines.length-1 : 7);
}
// A scene suspended in an older telling starts again in the current one.
function resumeStory() {
  if (player.storyPage===undefined || player.storyRevision===STORY_REVISION) return;
  player.storyPage=0;
  player.storyRevision=STORY_REVISION;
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
