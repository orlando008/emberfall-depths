'use strict';

const REALMS = [
  {name:'Cinder Keep',   color:'#ffc076', native:'imp',      guardian:'warden', end:3},
  {name:'Sunken Grove',  color:'#72f5c9', native:'sporecap', guardian:'briar',  end:6},
  {name:'Prism Vaults',  color:'#d9acff', native:'watcher',  guardian:'drake',  end:9},
  {name:'Ashen Throne',  color:'#ff8861', native:'wraith',   guardian:'lich',   end:10}
];
const realm = () => REALMS.find(r => depth <= r.end);
const guardianType = () => depth === realm().end ? realm().guardian : null;
const floorBoss = () => monsters.find(m => m.boss);
const stairsSealed = () => depth < MAXD && !!floorBoss();

// Regional enemies introduce the attack shapes their guardians use later.
Object.assign(MON, {
  imp:      {name:'Cinder Imp', hp:7, atk:3, def:0, xp:5, minD:1, maxD:3,
             skill:{name:'Firebolt', shape:'point', range:3, force:4, delay:4}},
  sporecap: {name:'Sporecap', hp:16, atk:6, def:1, xp:11, minD:4, maxD:6,
             skill:{name:'Spore burst', shape:'cross', range:4, force:7, delay:4}},
  watcher:  {name:'Prism Eye', hp:23, atk:9, def:2, xp:20, minD:7, maxD:9,
             skill:{name:'Ray', shape:'ray', range:5, force:11, delay:3}},
  warden:   {name:'Iron Warden', hp:32, atk:6, def:1, xp:18, minD:3, maxD:3, boss:true,
             skill:{name:'Hammer sweep', shape:'ring', range:1, force:8, delay:2}},
  briar:    {name:'Briar Queen', hp:58, atk:9, def:3, xp:32, minD:6, maxD:6, boss:true,
             skill:{name:'Thorn bloom', shape:'cross', range:5, force:12, delay:2}},
  drake:    {name:'Prism Drake', hp:88, atk:13, def:4, xp:50, minD:9, maxD:9, boss:true,
             skill:{name:'Prism breath', shape:'ray', range:6, force:17, delay:2}}
});
