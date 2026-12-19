'use strict';

// Shared metal outlines, with a distinct enamel and gem palette for each set.
const accessoryArt={
  helmet:[
    '.......Y.......','....ssYYYss....','..sswBBwBBcss..','.ssBBBuYuBBBcs.',
    '.sBBuubybuuBBc.','cbBuuabobauuBbc','bsYYYYYwYYYYYsb','aabykkcYckkybaa',
    '.cbakkcyckkabc.','.cbaakcyckaabc.','.bcbackykcabcb.','..bsb.kok.bsb..','...ab.....ba...'
  ],
  gloves:[
    '....cw....sw....','..swsscwscssws..','cwsccssbcssccswc','sscbccbbbbbcbcsc',
    'bcbabbbaabbbabcb','asbbbbssssbbbbsa','bcsBBsbkkbsBBscb','.bBewub..buweBb.',
    '.buBBba..abBBub.','..buba....abub..','.yYYyo....oyYYy.','.oyyyo....oyyyo.','..abb......bba..'
  ],
  boots:[
    '..YYYYY..YYYYY..','..yBBBy..yBBBy..','..cuBub..cuBub..',
    '..cuBua..cuBua..','..buuba..buuba..','..byYya..byYya..',
    '.scbYba.scbYba..','cscuubacscuuba..','cbbbbbacbbbbba..','aaaaaaa.aaaaaaa.'
  ],
  ring:[
    '.....EwE.....','....EeetE....','...YeBTtBY...','..wYyBuuyYw..',
    '.YyoyyYyyoyY.','wyob.....boyw','Yyo.......oyY','Yyo.......oyY',
    'yyo.......oyy','.yyob...boyy.','..yYyoooyYy..','...yYYYYYy...','.....ooo.....'
  ],
  pendant:[
    'Y.............Y','oy...........yo','.Yy.........yY.','..yo.......oy..',
    '...Yy.....yY...','....oy.Y.yo....','.....yYYYy.....','....YEEwEEY....',
    '...YwEeeTeBY...','...yeeeTtBBy...','....yTtBBuy....','.....yuBuy.....','......yYy......','.......Y.......'
  ]
};
const finishes={
  cinder:{E:'#fff59a',e:'#ffda78',T:'#ff975a',t:'#fb583f',B:'#e84c31',u:'#8d2435'},
  grove:{E:'#edffbe',e:'#aeff58',T:'#66dd84',t:'#1fae72',B:'#30bb77',u:'#11644d'},
  prism:{E:'#f1ffff',e:'#a5ecff',T:'#78dbfe',t:'#4b9cf6',B:'#6b99fb',u:'#49399f'}
};
for (const [slot,rows] of Object.entries(accessoryArt)) {
  for (const [id,pal] of Object.entries(finishes)) SPR[id+'-'+slot]=sprite(rows,pal,19);
}
SPR.ruby=sprite(['...wwwEE...','..wEEeeTe..','.wEeeTttTB.','wEeeTtttTtB','weTTttttBBu',
  'ETtBBBBBBBu','.TtBBBBBBu.','..ttBBuuu..','...Buubu...','....ubu....','.....u.....'],finishes.cinder,15);
SPR.sapphire=sprite(['....wwE....','...wEeTe...','..wEEeTtB..','.wEeTtBtBu.','.EeeTtBtBu.',
  '.EeeTtBtBu.','.TttBtBuBu.','.TtBtBBuBu.','..tBBBuuu..','...TBBuu...','....uuu....'],finishes.prism,15);
SPR.emerald=sprite(['..wwEEEE..','.wEeeTttB.','wEeeeeeTtB','EeTtttBTtB','EetBBBBTtB','EetBBBBTtu',
  'TtTtttBTtu','TtBBBBBBbu','.tBBuuubu.','..uuuuuu..'],finishes.grove,15);
SPR.anvil=sprite(['.........ssssssc.','scccccccswwwwwws.','.scbbbbbcccccccb.','..csbbbaabbbbba..',
  '...aaaa.bcaab....','........bbaab....','.......abcbbba...','......bcscbcccb..','.....aabbbbbbbba.','.....mmmmmmmmmmm.'],{},19);
