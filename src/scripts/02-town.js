'use strict';

// Coordinates use the same 432 × 320 space as the painted village.
const BUILDINGS={
  smith:{name:'Blacksmith',x:60,y:148,icon:'anvil',color:'#ff9c63',
    intro:'Temper your next starting weapon or rework spare gear.',upgrade:'Unlock a second tempering rank.'},
  alchemist:{name:'Alchemist',x:164,y:148,icon:'potion',color:'#8af4cd',
    intro:'Brew extra healing potions for your next descent.',upgrade:'Prepare up to three potions per run.'},
  tavern:{name:'Tavern',x:268,y:148,icon:'fox',color:'#ffbc65',
    intro:'Hire a companion for your next run and listen for rumors.',upgrade:'Recruit the dusk owl and hear deeper rumors.'},
  guild:{name:'Guild Hall',x:372,y:148,icon:'weapon',color:'#ff927e',
    intro:'Take a contract and earn timber and Embers over several runs.',upgrade:'Unlock elite and guardian bounties.'},
  library:{name:'Library',x:60,y:282,icon:'scrollMap',color:'#c9a9ff',
    intro:'Study defeated creatures and recover stories from the Depths.',upgrade:'Reveal combat notes and the sealed archives.'},
  temple:{name:'Temple',x:216,y:282,icon:'star',color:'#ffe798',
    intro:'Offer Embers for blessings that last across runs.',upgrade:'Unlock the Blessing of Stone.'},
  treasury:{name:'Treasury',x:372,y:282,icon:'coin',color:'#86d1ff',
    intro:'Keep two spare items safe between descents.',upgrade:'Expand storage to five items.'}
};
const CONTRACTS={
  hunt:{name:'Clear the roads',task:'Slay 10 enemies',goal:10,wood:2,embers:1,rank:1},
  aid:{name:'Bring them home',task:'Rescue a scout',goal:1,wood:3,embers:2,rank:1},
  elite:{name:'Marked for gold',task:'Slay 3 elites',goal:3,wood:4,embers:2,rank:2},
  boss:{name:'Break the seals',task:'Slay 2 floor guardians',goal:2,wood:5,embers:3,rank:2}
};
const COMPANIONS={
  fox:{name:'Pip the fox',effect:'Heals 2 HP every third kill.',rank:1},
  owl:{name:'Vale the owl',effect:'Adds 1 damage to each class power hit.',rank:2}
};
const BLESSINGS={
  life:{name:'Blessing of Life',effect:'+3 starting and maximum HP',cost:3,rank:1},
  stone:{name:'Blessing of Stone',effect:'+1 base defense',cost:6,rank:2}
};
const CHRONICLES={
  descent:['The old road','Before the keep fell, the smiths sent ore up the old road. The last cart came back full of ash.'],
  scout:['The copper bell','Scouts sew bells into their cloaks. Three notes mean the way is clear. Two mean someone is still down there.'],
  puzzle:['The three seals','A gardener, a watchman and a sun priest cut the first passages. Each trusted the others with one part of the key.'],
  warden:['The last guard','The Warden shut the iron gates to keep the darkness away from Emberfall. He was on the wrong side when they closed.'],
  briar:['The orchard','Emberfall once grew apples under glass. When the river sank into the earth, the roots followed it down.'],
  drake:['A mirror of winter','The dragon sees through every crystal in the vault. Only the stones set into the library windows have gone dark.'],
  lich:['The man at the door','The Lich was Bram, Mara’s father. He held the King’s door shut for ten years so that nobody in Emberfall would ever have to.']
};
const townPrice=rank=>[3,5][rank];
const vaultLimit=rank=>[0,2,5][rank];
const brewLimit=rank=>[0,1,3][rank];
const freshStarter=()=>({kind:'weapon',tier:1,rarity:0,found:1});
function freshTown() {
  return {wood:4,ranks:Object.fromEntries(Object.keys(BUILDINGS).map(k=>[k,0])),
    potions:0,companion:null,starter:freshStarter(),vault:[],blessings:[],
    contract:null,bestiary:{},lore:[]};
}
function validTown(t) {
  if (!t || !validCount(t.wood) || Object.keys(t.ranks||{}).length!==Object.keys(BUILDINGS).length ||
      !Object.keys(BUILDINGS).every(k=>validCount(t.ranks?.[k],2))) return false;
  const r=t.ranks,quest=t.contract;
  const unique=(xs,ok)=>listOf(xs,ok) && xs.length===new Set(xs).size;
  return validCount(t.potions,brewLimit(r.alchemist)) &&
    (t.companion===null || (known(COMPANIONS,t.companion) && COMPANIONS[t.companion].rank<=r.tavern)) &&
    validEquipment(t.starter) && t.starter.kind==='weapon' && t.starter.tier===1 && t.starter.rarity===0 &&
    t.starter.found===1 && (t.starter.affixes?.length||0)<=Math.min(1,r.smith) && !t.starter.gem && (t.starter.forge||0)<=r.smith &&
    listOf(t.vault,v=>validEquipment(v?.item) && v.item.tier>0 && validCount(v.item.found,MAXD) &&
      v.item.found>0 && typeof v.packed==='boolean' && typeof v.returnable==='boolean') && t.vault.length<=vaultLimit(r.treasury) &&
    unique(t.blessings,k=>known(BLESSINGS,k) && BLESSINGS[k].rank<=r.temple) &&
    (quest===null || (known(CONTRACTS,quest?.id) && CONTRACTS[quest.id].rank<=r.guild &&
      validCount(quest.progress,CONTRACTS[quest.id].goal))) &&
    t.bestiary && typeof t.bestiary==='object' && !Array.isArray(t.bestiary) &&
    Object.entries(t.bestiary).every(([id,n])=>known(MON,id) && validCount(n) && n>0) &&
    unique(t.lore,k=>known(CHRONICLES,k));
}

// All village purchases happen in the Hall. Save the town and any changes
// to a suspended backpack in one profile write.
function townAction(action,key,index) {
  if (state==='play') return false;
  const t=profile.town,r=t.ranks,pack=profile.run?.player.pack || [];
  let message,cue='choose';
  switch (action) {
    case 'build': {
      if (!known(BUILDINGS,key) || r[key]>=2 || t.wood<townPrice(r[key])) return false;
      t.wood-=townPrice(r[key]);
      r[key]++;
      message=BUILDINGS[key].name+(r[key]===1?' restored!':' fully upgraded!');
      cue='hammer';break;
    }
    case 'brew':
      if (t.wood<1 || t.potions>=brewLimit(r.alchemist)) return false;
      t.wood--;t.potions++;message='Potion prepared for the next run.';cue='potion';break;
    case 'hire':
      if (!known(COMPANIONS,key) || COMPANIONS[key].rank>r.tavern || t.companion || profile.embers<1) return false;
      t.companion=key;profile.embers--;
      message=COMPANIONS[key].name+' will join the next descent.';break;
    case 'bless': {
      if (!known(BLESSINGS,key) || t.blessings.includes(key)) return false;
      const b=BLESSINGS[key];
      if (r.temple<b.rank || profile.embers<b.cost) return false;
      t.blessings.push(key);profile.embers-=b.cost;
      message=b.name+' is permanent.';cue='blessing';break;
    }
    case 'accept':
      if (t.contract || !known(CONTRACTS,key) || CONTRACTS[key].rank>r.guild) return false;
      t.contract={id:key,progress:0};message='Contract accepted.';break;
    case 'claim': {
      if (!t.contract || t.contract.id!==key) return false;
      const q=CONTRACTS[key];
      if (t.contract.progress!==q.goal) return false;
      t.wood+=q.wood;profile.embers+=q.embers;profile.earned+=q.embers;
      t.contract=null;message='Received '+q.wood+' timber and '+q.embers+' Embers.';cue='achievement';break;
    }
    case 'deposit':
      if (t.vault.length>=vaultLimit(r.treasury) || !pack.includes(key) || !key.tier) return false;
      pack.splice(pack.indexOf(key),1);
      t.vault.push({item:key,packed:false,returnable:true});
      message='Moved from the saved backpack into the Treasury.';cue='gear';break;
    case 'pack':
      if (!t.vault.includes(key)) return false;
      key.packed=!key.packed;
      message=key.packed?'Reserved for your next run.':'Kept in the Treasury.';break;
    case 'return':
      if (!profile.run || !t.vault.includes(key) || !key.returnable) return false;
      t.vault.splice(t.vault.indexOf(key),1);
      pack.push(key.item);message='Returned to the saved backpack.';cue='gear';break;
    case 'temper':
    case 'enchant': {
      if (!r.smith || t.wood<1 || !(key===t.starter || pack.includes(key) || t.vault.some(v=>v.item===key))) return false;
      if (!key.tier || (action==='temper' && (key.forge||0)>=r.smith)) return false;
      if (action==='temper') key.forge=(key.forge||0)+1;
      else if (!rerollAffix(key,index)) return false;
      t.wood--;cue='hammer';
      message=action==='temper'?'Tempered to +'+key.forge+'.':'New enchantment · '+AFFIXES[key.affixes[index]].name;
      break;
    }
    default:return false;
  }
  saveProfile();sfx(cue);
  return message;
}

function applyBlessings() {
  const list=profile.town.blessings;
  if (list.includes('life')) {player.hp+=3;player.maxhp+=3;}
  if (list.includes('stone')) player.baseDef++;
}
function prepareDescent() {
  const t=profile.town;
  player.timber=0;
  player.companion=t.companion;t.companion=null;
  player.potions+=t.potions;t.potions=0;
  applyBlessings();
  wear(t.starter);t.starter=freshStarter();
  // A packed item is transferred once, never copied into successive runs.
  for (const v of t.vault) if (v.packed) player.pack.push(carryGear(v.item));
  t.vault=t.vault.filter(v=>!v.packed);
  for (const v of t.vault) v.returnable=false;
}
function gainTimber(amount) {
  profile.town.wood+=amount;
  player.timber=(player.timber||0)+amount;
  addMsg('Emberfall · +'+amount+' timber.','#e6bf89');
}
function recordLore(id) {
  if (!profile.town.lore.includes(id)) profile.town.lore.push(id);
}
function advanceQuest(id) {
  const q=profile.town.contract;
  if (q?.id!==id || q.progress>=CONTRACTS[id].goal) return;
  if (++q.progress===CONTRACTS[id].goal) {
    addMsg('Contract complete! Collect your reward at the Guild Hall.','#ffdf85');
    spoil(player,'Contract complete!',0,null,'#ffdf85');
    sfx('achievement');
  }
}
function townKill(m) {
  const book=profile.town.bestiary;
  book[m.type]=(book[m.type]||0)+1;
  advanceQuest('hunt');
  if (m.elite) advanceQuest('elite');
  if (m.boss) {
    recordLore(m.type);
    // In the short arenas a complete gauntlet counts as one guardian bounty.
    if (player.journey!=='rush') {
      gainTimber(player.journey ? 2 : 1);
      advanceQuest('boss');
    }
  }
  if (player.companion==='fox' && player.kills%3===0) restoreHealth(2);
}
