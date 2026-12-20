'use strict';

// Paired campaign runs. Optional filters: node tools/economy.cjs knight control
const run = require('./balance.cjs');
const builds = {
  knight: ['knight','normal'],
  assassin: ['rogue','normal','assassin'],
  paladin: ['knight','hard','paladin'],
  frost: ['mage','nightmare','frost']
};
const variants = ['control','refresh','final'];
const [buildFilter, variantFilter, routeFilter] = process.argv.slice(2);
const first = Number(process.argv[5] ?? 1100);
const count = Number(process.argv[6] ?? 20);
const routes = ['direct','shop','spend'];
if (routeFilter && !routes.includes(routeFilter)) throw Error('Unknown route');
if (![first,count].every(value => Number.isSafeInteger(value) && value > 0) || first+count > 100000000) throw Error('Invalid seed range');
if (buildFilter && !Object.hasOwn(builds,buildFilter)) throw Error('Unknown build');
if (variantFilter && !variants.includes(variantFilter)) throw Error('Unknown experiment');
let header = true;
for (const [build,[hero,difficulty,path]] of Object.entries(builds)) {
  if (buildFilter && buildFilter !== build) continue;
  for (const variant of variants) {
    if (variantFilter && variantFilter !== variant) continue;
    for (const route of routes) {
      if (routeFilter && routeFilter !== route) continue;
      // Only the spending policy ever asks for a refresh.
      if (variant === 'refresh' && route !== 'spend') continue;
      for (let seed=first; seed<first+count; seed++) {
        const explore = route === 'spend' ? route : route === 'shop';
        const {state,depth,totals,economy,checkpoints} = run(seed,explore,hero,difficulty,false,path,undefined,variant);
        const row = {build,variant,route,seed,state,depth,turns:totals.turns,...economy};
        for (const point of ['lich','entry','king','end']) {
          for (const key of ['gold','map','tele','potions']) row[point+'_'+key] = checkpoints[point]?.[key];
        }
        if (header) console.log(Object.keys(row).join(','));
        header = false;
        console.log(Object.values(row).join(','));
      }
    }
  }
}
