'use strict';

// Half-sprites, mirrored across their central seam. Each family shares
// a material, with a brighter silhouette for the guardian.
SPR.crab=crest([
  '...c..c..','..Bs.BE..','..uBuu.cc','..duBggtt','...dtccsB','..gggssBB','..gtgkkkt',
  '.tgggkEEk','..g.gtkku','..g..ggtg','.dt.ugkcs','..g.g.kgg','.g..t..kk'
],20);
SPR.siren=crest([
  '...e.....','....t...E','....et.ET','.....tTEB','.....TBct','....tBkks','....ugEek','....Btgkg',
  '...BuBcts','...gBtetg','..eg.BccB','.tt..uccE','.t..utTEe','...utETtt','..ugttguB','..u.gu..u'
],20);
SPR.leviathan=crest([
  '.E...........','.eE..........','..eT...E....s','..gtE..tE..sB','...gtEgtTEseB',
  '...ugTEtTettE','....uBtETEEBc','.u...uBBeetcB','.uB..uBgtBccB','..uBcugkgtBuc',
  '..uBcuuEEkgBB','...uBBgtEEktg','....ugtkkgBtt','..gttteTgsstB','.gETtggeBccBE',
  '.eTguuutgkccs','.TgtBuBgtkksk','..gEgtEgtkakk','...eEtTgkskkc','....uBtBcsEEc',
  '...uBEtcBTtgg','..uETggtguuBu','..ug..gt..uuB','.....tg....g.'
],28);
SPR.rivet=crest([
  '....o.ooo','...oyoyYY','...oyyobb','.y..oybak','oYo.obkRy','oyoyYbkHw','.omoybbkk','..obmoyyy',
  '...ym.oba','..om..moy','..H...m.R','......R.H','........y'
],20);
SPR.smithguard=crest([
  '.....ooyy','.....yYYb','....obaab','....yokkk','...oomRHy','..oyYYmak','.oYYybboy',
  '.yyomabyY','..mbbayYo','.oymoooma','.yYbmabyY','.obbooyym','.omb.abbk','.....oomk','....oyyba','....maakd'
],20);
SPR.colossus=crest([
  '...a.........','..bbba.......','..yooy....ooy','..a.ba...oYYy','..yoyy..oybcb','..bcca..ybaak',
  '..oyyyboyykkR','..yYYyyomyRHw','.oyYoyyoommba','oyYbbccyybbby','oyybkkabyYoyy','mmobakkayyoao',
  '.bbboyybyoRHY','..aaoYybmyHYw','.oyyymbbmyHYw','oyYYyoabmoRHY','oybbyyamoyoom','oybbyy.bayyyb',
  '.ommo..obabka','.baaa..yYboom','..aa...mobbak','......yYYyya.','......obbbba.','......maaakd.'
],28);
SPR.moth=crest([
  'V.....h..','VP.....h.','PpV....r.','vPPV..Pfh','viiPPpRkY','.pihHPrkY','.vrHHprhk',
  '..vpvrRHh','..PPPprhh','.pVihPrrf','.pvihpvrr','.vPppv..f','..ppv....','..v......'
],20);
SPR.thorn=crest([
  '...L....P','...gL.pLH','....lLlHH','..grfrfhr','..LrpPPVh','...gprffH','..ggrfYYf','..lpPRffh',
  '...pPhhhi','....vpRhp','...vpprrf','..gfrhrrp','..lrrff.v','...rfr...','..ihh....'
],20);
SPR.stag=crest([
  '..V.....V....','..P....P.....','P.p..h.P..L..','p.p..hPp..l..','.Php.h.phhl..',
  '..PphhppL....','...hPhph...V.','.L..hhhp..p..','..l.h.hhpp.Rh','...lh..hfrrhH','....pfrHhhhiY',
  '.....rfpPVHiH','..h....rffPHh','..hh..vPEEffh','..hihhvpffpih','...rhhfpPhiih','....rhprphhif',
  '.....pPpiiiff','....vPhhhPppr','....phifrfpPh','....prhf.frpp','....rhh...vpp','...frhf....vv','...hih.......'
],28);
SPR.scribe=crest([
  '.....B..s','....uBscc','....ubBcb','....bukkk','...uBkeek','..uBcbkkB','...Buabbb','...BkBuEb',
  '.scb.aBcs','..bBbbbuu','..cB.ubbB','.bb.uBcbB','.c.uBbuau','..ubba.Ba','..aa..ua.'
],20);
SPR.quill=crest([
  '..s......','..cB..s.c','...Bcsssc','..aBbbcbb','...abkkkk','....akEeb','..ssccbba','.bccbaBcs',
  '.aba.ubbB','..bu.auBc','.Bcsccsbb','.uaBbBbac','..a..sbbk','.....bBa.','....cBba.','....aaka.'
],20);
SPR.oracle=crest([
  '......E....EE','....e...eee..','...e..s......','..e...cs...s.','..E...Bccsscb','..e..uBsscbbu',
  's.....uBcbbbs','sc...uBbbbbcc','bcB..aBkbcsss','.Bcu.ubkakbbc','..BcbuBckkkkB','..ubbBccBBscc',
  '...bbassbBccc','..sBbc.basEkk','..Bcc..Bcskee','...s..uBcEkee','.....ubBcsEkk','..s.uBBccBscc',
  '.cbuBccbBauBB','.Bubbcbua.ubc','..uBbaaa.ubbB','..uaa....uba.','...a.....a...'
],28);
SPR.flare=crest([
  'y........','oy..H....','.yyoHy..y','.oYyHyyoY','..oYYwyYR','..RHyofHY','...RrrYwk',
  '....rHHYy','..HyyRHyY','.HyrRffRr','.or.f..RH','....r.R.y','......R..'
],20);
SPR.hollow=crest([
  '...Y....y','...yY..yy','...oyYyyY','....oyyyk','....yykkk','...yokYwk','..oyybkkk','.oyoamoyY',
  '.ybmmmyyo','..moRmyom','.yybmyoak','.yob.myYo','.oaa.mooa','.....oobk','....yyaa.','....mmaa.'
],20);
SPR.eclipse=crest([
  '.......YywYYYY','....YYy.......','...Y..Y.....Y.','..y...yY....yY','.Y....oyY..yyY',
  '.y..y..oyyyYYo','Y...oyYyYYyooR','y....oYYooyyyY','Y..Y..ymkkkkkk','y..oyyyokHYwYk',
  'Y..oYYyymkkHRk','.y..oymoyoakkk','.Y..momyYyyymk','..yyYYyooyYYYy','.oyYRRHymmyomm',
  'oyYHrroyybmyYH','yYyrrmbbyyoyYw','omrf.ooabmmyYH','rrf..yoabyyomm','ff..oyymoyYYYY',
  '...oyHoo.oyymm','..oyHro.oyyomm','..yRrf.oyHromk','.oyrf..yHRro.k','.orf..oyrrf..k',
  '.rf..oyrf....k','....orff.....k','...orf.......k'
],30);
SPR.dawn=crest([
  '........Y','...Y....Y','....y..yy','.....yyYY','....yYwYY','...yYwHoo','..oyYHoyY',
  'YYyYYHyYw','..oyYHoyY','...yYYHoo','....oyYYY','.....oyyY','....y..yy','...Y....Y','........y'
],20);
SPR.folio=sprite(['..yyyyyyyyyy..','.yihhhhhhhhyo.','.yiYYYYYYYhyo.','.oiiiiiiiihyo.','.ohmmmmmmmhyo.','.ohiiiiiihhyo.','.ohmmmmihhhyo.','.ohiiiiiiihyo.','.ohmmmiRRrhyo.','.ohiiirHYRryo.','.yYYYYrRRrYYo.','oyhhhhhr.ryyo.','ommnnnnr.rmoo.'],{},16);

regions.push(
  {wall:'#05617b',floor:'#005b68',light:'#3beeff',banner:'#097b89',leaf:['#122f43','#176073','#18a394','#84ebe3']},
  {wall:'#823817',floor:'#642912',light:'#ff872e',banner:'#b25720',leaf:['#331420','#783823','#d27634','#ffd66b']},
  {wall:'#75296a',floor:'#4c183c',light:'#ff82d5',banner:'#9e3670',leaf:['#371735','#7b245b','#c34b7a','#ffbfca']},
  {wall:'#173979',floor:'#151453',light:'#7c9aff',banner:'#3739a3',leaf:['#140f39','#222769','#5469be','#67dcf9']},
  {wall:'#6e1d13',floor:'#5c1e09',light:'#ffcd48',banner:'#bd3022',leaf:['#311525','#823027','#d37a28','#ffee82']}
);

function beyondStone(box,r,floor,trim) {
  const id=realm().track,c=realm().color;
  if (floor) {
    if(id==='bells'){
      for(let i=0;i<4;i++)box(r(19),r(31),3+r(10),1,'#76f9ff48');
    } else if(id==='brass'){
      for(const x of [2,28])for(const y of [2,28])box(x,y,2,2,'#ffb96788');
      box(2,26,28,1,'#fa923b56');
    } else if(id==='orchard'){
      for(let i=0;i<6;i++)box(r(30),r(31),2,1+r(2),r(2)?'#ff86bb96':'#9ab35688');
    } else if(id==='stars'){
      for(let i=0;i<8;i++)box(r(32),r(32),1,1,'#b6dfff91');
    } else {
      for(let x=0;x<32;x+=4)box(x,r(3),3,1,'#ffb84499');
    }
  }
  if(!trim || !r(4))return;
  const dark='#100f24';
  if(id==='bells'){
    box(15,0,2,13,'#b68455');box(14,19,4,4,'#e09344');
    for(let i=0;i<11;i++){
      const w=3+Math.floor(i*i/22);
      box(15-w,8+i,w*2+2,1,'#935a37');box(15-w,8+i,3,1,'#f5cf7e');
    }
    box(6,18,20,2,'#fabc4a');box(3,29,26,2,'#2debe6ac');
  } else if(id==='brass'){
    for(const x of [5,17]){
      box(x,0,9,29,dark);box(x+1,0,7,29,'#93461d');box(x+2,0,2,29,'#ffb24b');
      for(const y of [6,20])box(x-1,y,11,3,'#f68933');
    }
  } else if(id==='orchard'){
    for(let i=0;i<25;i++){
      const x=r(28),y=r(16);box(x,y,4,3,'#70254f');box(x,y,3,2,r(3)?'#d75f95':'#ffc7ca');
    }
    for(const x of [5,19]){box(x,12,1,8,'#9caa58');box(x-1,18,5,5,'#b72944');box(x,18,2,2,'#ffb561');}
  } else if(id==='stars'){
    box(2,2,28,27,dark);
    for(const y of [5,16]){
      for(let x=4;x<28;x+=3)box(x,y+r(3),2,8,pickBinding(r));
      box(2,y+9,28,2,'#a2754e');
    }
  } else {
    for(let y=-10;y<=10;y++)for(let x=-10;x<=10;x++){
      const q=x*x+y*y;
      if(q<=100)box(16+x,14+y,1,1,q>=72?c:dark);
    }
    box(15,1,2,7,c);box(15,20,2,8,c);box(2,13,6,2,c);box(24,13,6,2,c);
  }
}
function pickBinding(r) {
  return ['#b76252','#415da1','#bfad76','#72568e','#288594'][r(5)];
}
