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

// One silhouette for each unique, so none reads as ordinary gear.
const uniqueArt={
  dawnwall:[['..YY......YY..','.YssYy..yYssY.','YwsssYyyYssscY','YssssswwssssbY','.YssswYYwsscY.','..sswYEEYwsc..','..ssYEwwEYcc..',
    '..sswYEEYwcb..','..ssswYYwscb..','..yssswwsscy..','..yYssssscYy..','..YyssssccyY..','..cYyYYYYyYb..','...cs.cc.sb...'],{E:'#ffd257'}],
  redledger:[['.wR....y....Rw.','wHRr..oYo..rRHw','wHRRr.omo.rRRHw','wHRRRrfmfrRRRHw','wHRRRRfmfRRRRHw','wHRRRrfmfrRRRHw','wHRRr.omo.rRRHw','wHRr...m...rRHw','.wR....o....Rw.','.......m.......','.......o.......','.......m.......','.......o.......','......yYy......','.......y.......'],{}],
  secondshadow:[['...VVVV.......','..VpPpV..pp...','..vPppv.pvv...','..vPpv..pv..p.','..vPpv.pvv.p..','..vEPv..vvp...','..vPppv.v.....',
    '.vPpppPvvv....','.vPPppppPPvv..','.vppppppppPPv.','.kvvvvvvvvvvk.','..k.kkk.kkk...'],{E:'#5effe0'}],
  splitstring:[['..oh.oh.oh.....','..nh.nh.nh.....','..nh.nh.nh..oh.','..nhonhonh.nh..','..nnhnhnhnnhh..','..onnnnnnnhh...','..monnnnnnh....','...monnnno.....','.EeeeeeeeeeeE..','...lLLGLLl.....','...lLLGLLl.....','..lLLLGLLLl....','..yYYYYYYYy....','..lllllllll....'],{}],
  cinderheart:[['Y...........Y','.y.........y.','..y...H...y..','...y.HYH.y...','....yHYHy....','..RRHYwYHRR..','.RHHRYYYRHRr.','.RHYHRHRHRRr.',
    '.RHYYHRHRRRr.','..RHYYYHRRr..','...RHYYHRr...','....RHHRr....','.....RRr.....','......r......'],{}],
  winterglass:[['......E......','.....EwE.....','....EwwBE....','...EwwEBBE...','..E.EwEBE.E..','.EwE.EBE.EBE.','..EBEYbYEBE..','...EbYsYbE...',
    '.....YsY.....','......s......','......b......','......s......','......b......','......s......','.....YsY.....','......u......'],{E:'#b8f1ff',B:'#54aef5'}],
  glasscrown:[['......E......','E....EwE....E','we...wBE...ew','EBE.EwBBE.EBE','EwBEwEBBBEwBE','.EwBwBBBuBBE.','.EwwBBEBBuBE.','.YyYEYYYEYyY.',
    '.yYYyRHRyYYy.','..yyyyryyyy..'],{E:'#d6fbff',B:'#8bd3ef',u:'#5a86c9'}],
  debtorsband:[['.....yYYy.....','....yYwYyo....','....Ywykyo....','....Yyykyo....','....oYyyoo....','...ssoooobb...','..sc......cb..','.sc........cb.',
    '.sc........cb.','.cb........ba.','.cb........ba.','..cb......ba..','...ccbbbbaa...','....bbaaaa....'],{}],
  stillwater:[['....cssscc....','....sBwBuc....','....cBEBuc....','....cBBBub....','....cBEBub....','...ccBBBubb...','..csBwBBBuubb.','..cBBBBBBBuub.',
    '..bbbbbbbbbbb.','E.tTTTTTTTTt.E','.eE........Ee.','...eeEEEEee...'],{}]
};
for (const [id,[rows,pal]] of Object.entries(uniqueArt)) SPR['unique-'+id]=sprite(rows,pal,20);
