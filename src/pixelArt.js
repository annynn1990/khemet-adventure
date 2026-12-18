const px12=(rows)=>Array.from({length:12},(_,i)=>{
 const raw=String(rows[i]||"").replace(/ /g,".");
 const start=Math.max(0,Math.floor((raw.length-12)/2));
 const row=raw.slice(start,start+12);
 const left=Math.max(0,Math.floor((12-row.length)/2));
 return ".".repeat(left)+row+".".repeat(12-left-row.length);
});
export const PIXEL_COLORS={
 K:"#252531",H:"#493027",h:"#89533b",S:"#e9b783",s:"#b76e54",E:"#fff2d4",e:"#29212b",
 B:"#2e5876",b:"#75a5b5",G:"#946127",g:"#e8bd60",W:"#647780",w:"#cbd7d4",I:"#f4ead0",
 R:"#7e3d39",r:"#c76b51",L:"#254b37",l:"#6e9b59",T:"#5b3e2d",t:"#ae7b4b",
 P:"#59457a",p:"#b28dc9",D:"#bd9458",d:"#f0d5a1",C:"#286f86",c:"#88c9d3",
 Q:"#537e45",q:"#a4c276",O:"#ad622f",o:"#e99b4a",Y:"#b87f30",y:"#f3d36e",
 V:"#703a2b",v:"#d29b63"
};
export const PIXEL_ART={
 human:px12([
  "....KKKK....","...KHHHHK...","..KHHHHHHK..","..KHHHHHHK..",
  "..KSSSSSSK..","..KSEKSESK..","..KSSSSSSK..","...KSSSSK...",
  "..KKKBBKKK..",".KKBBgbBBKK.",".KBBBBBBBBK.","..KKK..KKK.."
 ]),
 forest:px12([
  "...LLLLLL...","..LLlLLlLL..",".LLHHHHHHLL.",".LHHHHHHHHL.",
  "LLKSSSSSSKLL","LKKSEKSESKKL","LKKSSSSSSKKL",".LLKSSSSKLL.",
  "..LLBBBBLL..",".LBBGGGGBBL.",".LBBBBBBBBL.","..LLL..LLL.."
 ]),
 orc:px12([
  "..KKKKKKKK..",".KHHHHHHHHK.","KKHHHHHHHHKK","KKQQQQQQQQKK",
  "KKQEEQQEEQKK","KKQQQQQQQQKK","..KQQQQQQK..","..KKQEEQKK..",
  ".KKRRRRRRKK.",".KRRRggRRRK.",".KRRRRRRRRK.","..KKK..KKK.."
 ]),
 helmet:px12([
  "....KKKK....","...KWWWWK...","..KWWwwWWK..",".KWWwwwwWWK.",
  ".KWwwKKwwWK.",".KWWwwwwWWK.","..KWWWWWWK..","...KKWWKK...",
  "....K..K....","....K..K....","....KKKK....","............"
 ]),
 sword:px12([
  "..........WW",".........WWw","........WWw.",".......WWw..",
  "......WWw...",".....WWw....","....WWw.....","...WWw......",
  "..WWw.......",".KKK........","..KGGK......","...KKK......"
 ]),
 shield:px12([
  "...KKKKKK...","..KWWWWWWK..",".KWWgggWWK.",".KWWgGgWWK.",
  ".KWWGGGWWK.",".KWWgGgWWK.",".KWWgggWWK.","..KWWWWWWK..",
  "...KWWWWK...", "....KWWK....",".....KK.....","............"
 ]),
 armor:px12([
  "...KKKKKK...","..KWWWWWWK..",".KWWggggWWK.",".KWWggggWWK.",
  ".KKWWWWWWKK.","..KWWKKWWK..","..KWWKKWWK..",".KWWK..KWWK.",
  ".KWWK..KWWK.","..KK....KK..","...K....K...","............"
 ]),
 bow:px12([
  "....KK......","...KLLK.....","..KL..LK....",".KL....LK...",
  "K.L....L.K..","KL......LK..","KL......LK..","K.L....L.K..",
  ".KL....LK...","..KL..LK....","...KLLK.....","....KK......"
 ]),
 potion:px12([
  "....KKKK....","...KWWWWK...","...KWWWWK...","..KWWCcWWK..",
  "..KWCccWWK..","..KWCccWWK..","..KWCccWWK..","..KWWccWWK..",
  "...KWWWWK...","....KWWK....",".....KK.....","............"
 ]),
 food:px12([
  "............","....KKKK....","..KKddddKK..",".KddttttddK.",
  "KddttttttddK","KddttttttddK","KddttttttddK",".KddttttddK.",
  "..KKddddKK..","....KTTK....","....KKKK....","............"
 ]),
 herb:px12([
  ".....L......","....LLl.....","...LLllL....","..LLllLLL...",
  "...LLlLLL...","....LLl.....","..LLllLL....",".LLllLLlL...",
  "..LLLLlL....",".....L......",".....T......","....TTT....."
 ]),
 bag:px12([
  "...KKKKKK...","..KTTTTTTK..",".KTtTTTTtTK.",".KTtBBBtTTK.",
  ".KTTTGGTTTK.",".KTTTggTTTK.",".KTTTTTTTTK.",".KTTTTTTTTK.",
  "..KTTTTTTK..","...KTTTTK...","....KKKK....","............"
 ]),
 coin:px12([
  "....KKKK....","..KKggggKK..",".KggyyyyggK.","KggyyyyyyggK",
  "KggyYyYyyggK","KggyyyyyyggK",".KggyyyyggK.","..KKggggKK..",
  "....KKKK....","............","............","............"
 ]),
 scroll:px12([
  "..KKKKKKKK..",".KWWWWWWWWK.",".KWWGGGGWWK.",".KWWWWWWWWK.",
  ".KWWGGGGWWK.",".KWWWWWWWWK.",".KWWWWWWWWK.",".KWWWWWWWWK.",
  ".KWWWWWWWWKK","..KKKKKKKKKK","....K..K.....","....KKKK....."
 ]),
 book:px12([
  "............","..KKK..KKK..",".KWWKK.KKWWK.",".KWWwK.KwWWK.",
  ".KWWwK.KwWWK.",".KWWwK.KwWWK.",".KWWwK.KwWWK.",
  ".KWWKK.KKWWK.","..KKKK.KKKK..","...KGGGGK....","....KGGK.....",".....KK......"
 ]),
 horse:px12([
  "............","..KKK.......",".KHHHK......","KHHHSSKK....",
  "KHSSESKKK...",".KSSSQQQK...","..KQQQQQQKK.",
  "...KTTQQQQK.","....KTTKKKKK.","...KK..K...K.",
  "..K.K..K....","..KK...KK..."
 ]),
 map:px12([
  ".KKKKKKKKKK.","KDDDDDDDDDDK","KDDccDDDDDDK","KDLccLLLDDDK",
  "KDLLcLLLDDDK","KLLLccLLDDDK","KLLLLcLLDDDK","KDDLLcLLDDDK",
  "KDDDLLcLLDDK","KDDDDLLLDDDK","KDDDDDDDDDDK",".KKKKKKKKKK."
 ]),
 market:px12([
  "............","....KKKK....","...KGGGGK...","..KggggggK..",
  ".KRRRRRRRRK.","KRRrRRrRRrRK","KKKKKKKKKKKK",
  "..KTTTTTTK..","..KTWWWWTK..","..KTWGGWTK..","..KTTTTTTK..","...KK..KK..."
 ]),
 battle:px12([
  "KK........KK",".KK......KK.","..KK....KK..","...KK..KK...",
  "....KGGK.....",".....KK......","....KGGK.....",
  "...KK..KK...","..KK....KK..",".KK......KK.","KK........KK","............"
 ]),
 party:px12([
  "............","...KK..KK...","..KHHK.KhhK..",".KSSSK.KSSSK.",
  ".KSESK.KSESK.","..KSSK.KSSK..","....KKKK.....",
  "..KKBBBBKK...",".KBBGGGGBK..",".KBBBBBBBBK.","..KKK..KKK..","............"
 ]),
 journal:px12([
  "...KKK..KKK..","..KWWKK.KKWWK.",".KWWwK.KwWWK.","KWWGGK.KGGWWK.",
  "KWWwwK.KwwWWK.","KWWGGK.KGGWWK.","KWWwwK.KwwWWK.",
  "KWWwwK.KwwWWK.",".KWWKK.KKWWK..","..KKKK.KKKK...",
  ".....KK.......","....KKKK......"
 ]),
 dice:px12([
  "....KKKK....","...KWWWWK...","..KWWwWWWK..",".KWWwKWWWWK.",
  "KWWwKWWWWWWK","KWWKKWWWWWWK","KWWWWWWWWWWK",
  "KWWWWWWWWWWK",".KWWWWWWWK..","..KKKKKKKK..","....KKKK....","............"
 ]),
 town:px12([
  "....gggg....","...KGGGGK...","..KGGGGGGK..",".KKKKKKKKKKK.",
  ".KRRRRRRRRK..","KKrrRRrrRRKK","KKKKKKKKKKKK",
  ".KTTTTTTTK..",".KTWWKTWWTK.",".KTWWKTWWTK.",".KTTTTTTTK..","..KKK..KKK..."
 ]),
 capital:px12([
  "..g..g..g...","..G..G..G...","..KKKKKKKK..",".KGGGGGGGGK.",
  "KKGGGGGGGGKK","KRRRRRRRRRRK","KRRrRRRRrRRK",
  "KKKKKKKKKKKK",".KTTTTTTTTK.",".KTWWKTWWTK.",".KTWWKTWWTK.","..KKK..KKK..."
 ]),
 holyCity:px12([
  ".....p......","....pKp.....","...pKKKp....","..pKGGGKp...",
  ".pKGGGGGKp..","pKKKKKKKKKp.","KPPPPPPPPPKK",
  "KRRrRRrRRrRK","KKKKKKKKKKKK",".KTTTTTTTTK.",
  ".KTWWWWWWTK.","..KKK..KKK..."
 ]),
 ship:px12([
  ".....KK.....",".....Kw.....",".....Kww....","....KwwW....",
  "...KwwWWW....","..KwwWWWWW...",".....K.......",".....K.......",
  "....KKKK.....",".KKKTTTTKKK..","KKTTTTTTTTKK.","..KKKKKKKK..."
 ]),
 tree:px12([
  ".....LL......","....LllL.....","...LLlllL....","..LLllllLL...",
  ".LLllllllLL..","LLllllllLLL.","LLLllllllLLL.","LLLllllllLLL.",
  ".LLLllllLLL..","..LLLllLLL...","....TTTT.....","....TTTT....."
 ]),
 mountain:px12([
  ".....KK......","....KwwK.....","...KwwwwK....","..KwwwwwwK...",
  ".KwwwwwwwwK..","KwwwwwwwwwwK.","KWWwwwwwwWWK.","KKWWwwwwWWKK.",
  ".KKWWwwWWKK..","..KKWWWWKK...","....KKKK......","............"
 ]),

  staff:px12([".....KK.....",".....KT.....","....KTTK....","....KTTK....","...KTTK.....","...KTTK.....","..KTTK......","..KTTK......",".KTTK.......",".KTTK.......","..KK........","............"]),
  spear:px12(["..........WW",".........WWW","........WWw.",".......WWw..","......WWw...",".....WWw....","....WWw.....","...WWw......","..WWw.......",".KWW........","..KK........","............"]),
  dagger:px12(["............","......WW....",".....WWw....","....WWw.....","...WWw......","..WWw.......",".KKK........","..KGGK......","...KK.......","............","............","............"]),
  axe:px12(["............","..KKK.......",".KWWWWK.....","KWWWWWK.....","KWWWWWK.....",".KWWWWK.....","..KKK.......","...K........","...K........","...K........","...KK.......","............"]),
  hammer:px12(["............","..KKKKKK....",".KWWWWWWK...","..KKKKKK....","....K.......","....K.......","....K.......","....K.......","....K.......","....K.......","...KKK......","............"]),
  camel:px12(["............","..KKK.......",".KHHHK.......","KHHHSSKK....","KHSSESKKK...","KKSSSSSSKK..",".KQQKQQQQK..",".KQQKQQQQK..","..KTTK..KTTK.","..KTTK..KTTK.","..KK....KK..","............"]),
  donkey:px12(["............","...KKK......","..KHHHK.....",".KHHSSKK....","KHSSESKK....",".KSSQQQKK...","..KQQQQQK...","...KTTQKKK..","...K..K..K...","..KK..KK.....","............","............"]),
  sling:px12(["............","..KK......KK","...K......K.","....K....K..",".....K..K...","......KK....",".....K..K...","....K....K..","...K......K.","..K........K","............","............"]),
  torch:px12([".....oo.....","....ooyy....","...oyyyyo...","....ooyy....",".....KK.....",".....Kt.....",".....Kt.....",".....Kt.....",".....Kt.....",".....Kt.....",".....KK.....","............"]),
  sack:px12(["...KKKKKK...","..KTTTTTTK..",".KTTtTTtTTK.",".KTTTTTTTTK.",".KTTTGGTTTK.",".KTTTTTTTTK.",".KTTTTTTTTK.","..KTTTTTTK..","...KTTTTK...","....KKKK....","............","............"]),
  lamp:px12(["....KKKK....","...KggggK...","..KyyyyyyK..","..KggggggK..","...KGGGGK...","....KTTK....","...KTTTTK...","..KTTTTTTK..","..KKKKKKKK..","............","............","............"]),
  pottery:px12(["....KKKK....","...KTTTTK...","..KTTTTTTK..",".KTTtTTtTTK.",".KTTTTTTTTK.",".KTTTTTTTTK.",".KTTTTTTTTK.","..KTTTTTTK..","...KTTTTK...","....KKKK....","............","............"]),
  toolkit:px12(["............","..KKKKKKKK..",".KTTTTTTTTK.",".KTTGGGGTTK.",".KTTTTTTTTK.",".KTTTWWTTTK.",".KTTTTTTTTK.","..KKKKKKKK..","...K....K...","...KKKKKK....","............","............"]),
  papyrus:px12(["..KKKKKKKK..",".KWWWWWWWWK.",".KWWGGGGWWK.",".KWWWWWWWWK.",".KWWGGGGWWK.",".KWWWWWWWWK.",".KWWWWWWWWK.",".KWWWWWWWWK.","..KKKKKKKK..","...K....K...","....KKKK....","............"]),
  seal:px12(["....KKKK....","...KGGGGK...","..KGGggGGK..","...KGGGGK...","....KTTK....","....KTTK....","....KTTK....","....KTTK....","...KTTTTK...","...KK..KK...","............","............"]),
  ring:px12(["............","....KKKK....","...KyyyyK...","..KyyGGyyK..","..KyyGGyyK..","...KyyyyK...","....KKKK....","............","............","............","............","............"]),
  amulet:px12([".....KK.....","....KYYK....","...KYYYYK...","..KYYGGYYK..","...KYYYYK...","....KYYK....",".....K......",".....K......",".....K......",".....KK.....","............","............"]),
  music:px12(["............","....KKK.....","...KWWK.....","...KWWK.....","...KWWK.....","...KWWK.....","...KWWK.....","...KWWK.....","..KWWK.......",".KWWK........","KWWK.........","............"]),
  cloth:px12(["............","..KKKKKKKK..",".KWWWWWWWWK.",".KWWwWWwWWK.",".KWWWWWWWWK.",".KWWWWWWWWK.",".KWWwWWwWWK.",".KWWWWWWWWK.","..KKKKKKKK..","............","............","............"]),
  toy:px12(["............","...KKKK.....","..KooooK....",".KooOooook...",".KooooooK....","..KooooK....","...KTTK.....","..KTTTTK....","..KTTTTK....","...KKKK.....","............","............"]),
  scale:px12(["............","....KKKK....","....KWWK....","....KWWK....","KKKKKWWKKKKK",".K..K..K..K..","..K.K..K.K...","...K....K....","..K......K...","............","............","............"]),
};
import React from "react";
const P = (key,d,fill,stroke="#33291f",width=2.1) => React.createElement("path",{key,d,fill,stroke,strokeWidth:width,strokeLinejoin:"round",strokeLinecap:"round"});
const C = (key,cx,cy,r,fill,stroke="#33291f") => React.createElement("circle",{key,cx,cy,r,fill,stroke,strokeWidth:2});
const R = (key,x,y,w,h,fill) => React.createElement("rect",{key,x,y,width:w,height:h,rx:2,fill,stroke:"#33291f",strokeWidth:2});
const SHAPES = {
 sword:[["M43 5L56 17L24 49L15 40Z","url(#G-metal)"],["M44 9L51 16L23 44L20 41Z","#f4f6e7","none",0],["M9 34L15 28L35 48L29 54Z","url(#G-gold)"],["M6 46L18 58L13 63L1 51Z","url(#G-leather)"],["M4 48L10 42L17 49L11 55Z","url(#G-gold)"]],
 dagger:[["M40 7L52 19L28 42L18 32Z","url(#G-metal)"],["M42 10L48 18L27 38L24 34Z","#f4f6e7","none",0],["M14 30L31 47L26 52L9 35Z","url(#G-gold)"],["M7 39L23 55L17 61L1 45Z","url(#G-leather)"]],
 spear:[["M16 57L18 61L53 10L50 7Z","url(#G-leather)"],["M49 4L61 2L57 20L50 27L45 18Z","url(#G-metal)"],["M52 6L58 5L55 16L51 20Z","#fff8db","none",0],["M42 20L49 25L46 30L39 25Z","url(#G-gold)"]],
 staff:[["M19 14L24 11L45 57L39 60Z","url(#G-leather)"],["M15 12L28 4L36 14L24 24Z","url(#G-gold)"],["M17 13Q23 4 29 13Q29 21 23 21Q16 20 17 13Z","url(#G-blue)"],["M20 10L24 8L26 11Z","#fff","none",0]],
 axe:[["M26 24L32 26L24 61L18 59Z","url(#G-leather)"],["M27 7Q12 4 7 19L8 36Q20 34 30 25L40 13Z","url(#G-metal)"],["M24 11L12 14L12 25L27 21Z","#f7f4df","none",0]],
 hammer:[["M28 19L35 21L29 60L22 59Z","url(#G-leather)"],["M8 9L52 8L56 21L49 29L12 27L6 20Z","url(#G-metal)"],["M11 11L49 11L49 18L11 18Z","#eaf0e8","none",0],["M25 8L38 8L38 28L25 28Z","url(#G-gold)"]],
 shield:[["M32 4L55 12L53 36Q49 51 32 61Q15 51 11 36L9 12Z","url(#G-metal)"],["M32 10L49 16L47 35Q43 46 32 54Q21 46 17 35L15 16Z","url(#G-blue)","#e7d29c"],["M32 16L37 27L48 28L39 36L42 47L32 41L22 47L25 36L16 28L27 27Z","url(#G-gold)"]],
 helmet:[["M9 34V27Q9 8 32 6Q55 8 55 27V39L47 45H17L9 39Z","url(#G-metal)"],["M13 30L51 30L48 39L16 39Z","#253541"],["M29 28L35 28L37 45L27 45Z","url(#G-gold)"],["M26 6Q32 -1 39 6L35 13L28 13Z","url(#G-red)"]],
 armor:[["M19 7L29 12H35L45 7L57 18L49 31L46 55L32 61L18 55L15 31L7 18Z","url(#G-metal)"],["M22 14L32 19L42 14L46 31L42 48L32 54L22 48L18 31Z","url(#G-blue)"],["M29 19H35V48H29Z","url(#G-gold)"],["M10 18L20 13L24 25L15 30ZM54 18L44 13L40 25L49 30Z","url(#G-gold)"]],
 bow:[["M15 5Q58 32 15 59L11 54Q44 32 11 10Z","url(#G-leather)"],["M15 7L15 57","none","#fff0c8",1.5]],
 potion:[["M25 7H39V17L43 22V49Q32 60 21 49V22L25 17Z","url(#G-glass)"],["M23 33H41V48Q32 57 23 48Z","url(#G-red)","#e8d9b5"],["M24 3H40V10H24Z","url(#G-gold)"],["M27 24V37","none","#fff",2.5]],
 food:[["M8 30Q7 15 20 14Q25 5 37 12Q52 9 56 24L54 45Q49 55 32 54Q13 55 8 43Z","url(#G-gold)"],["M12 28Q17 18 25 21Q31 11 38 20Q48 15 51 27L49 42Q33 49 14 42Z","#d98d3b","none",0],["M22 22L26 30M35 18L40 27M44 29L47 37","none","#fff0b4",1.7]],
 herb:[["M29 59Q28 39 39 11L43 12Q34 39 34 60Z","url(#G-leather)"],["M36 30Q14 28 12 13Q30 8 39 24ZM36 42Q53 42 57 28Q42 21 34 37Z","url(#G-green)"],["M17 17L35 27M39 37L52 31","none","#e2efb0",1.5]],
 bag:[["M20 14Q32 20 44 14L53 25L49 55Q32 63 15 55L11 26Z","url(#G-leather)"],["M21 9Q32 16 43 9L46 19Q32 25 18 19Z","url(#G-cloth)"],["M25 18L39 18L37 25L27 25Z","url(#G-gold)"],["M23 33L41 31L43 46L22 47Z","#98643a","#d8b77a"]],
 coin:[["M31 30A24 24 0 1 0 31 29Z","url(#G-gold)","#66431f"],["M31 30A17 17 0 1 0 31 29Z","#eac35d","#fff0ae"],["M32 15L39 25L34 25L40 37L27 30L31 30L23 20L30 22Z","#936024","#fff2bc",1.2]],
 scroll:[["M16 8Q11 8 11 15V50Q11 57 18 56H48Q54 56 54 49V14Q54 8 47 8Z","url(#G-paper)"],["M10 10Q3 10 4 19V48Q4 56 12 56L16 51V15Z","url(#G-gold)"],["M51 10Q59 10 59 19V48Q59 56 50 56L46 51V15Z","url(#G-cloth)"],["M20 22H44M20 30H42M20 38H44","none","#936f42",1.7]],
 book:[["M8 13Q21 7 31 15V55Q18 47 8 54Z","url(#G-leather)"],["M56 13Q43 7 33 15V55Q46 47 56 54Z","url(#G-red)"],["M13 17Q22 13 29 19V49Q20 44 13 48ZM51 17Q42 13 35 19V49Q44 44 51 48Z","url(#G-paper)"],["M17 25L26 27M17 32L26 34M38 27L47 25M38 34L47 32","none","#9f845c",1.2]],
 horse:[["M19 25L27 15L42 17L49 30L43 39L30 35L27 55L20 55L19 38L12 38Z","url(#G-leather)"],["M13 29Q29 21 47 31L52 42Q44 51 21 47L10 41Z","#95603b"],["M40 17L47 10L54 12L57 25L48 31L42 27Z","url(#G-skin)"],["M35 13L40 6L44 16L41 24L35 22Z","#392b25"],["M18 42L24 44L20 61L14 61ZM39 44L45 42L48 60L42 60Z","url(#G-leather)"]],
 camel:[["M12 31Q11 10 24 14Q30 16 30 29Q36 9 47 14Q56 17 49 35L53 43Q34 52 11 42Z","#c39a53"],["M19 29L26 16L32 29L39 18L45 33Z","#e2c58c"],["M21 39L18 59H25L29 42M40 41L43 59H50L47 37","url(#G-leather)"]],
 donkey:[["M13 28L18 4L27 23Q38 12 45 24L55 31L49 45L18 47Z","#9a7752"],["M18 11L22 24L27 23L25 8Z","#d8b98e"],["M43 43L45 59H51L49 40M19 43L17 59H24L27 42","url(#G-leather)"]],
 map:[["M8 15L24 8L40 14L56 7V49L40 56L24 50L8 57Z","url(#G-paper)"],["M18 21L28 17L36 24L32 33L22 34Z","url(#G-green)"],["M18 43Q27 34 33 40T49 23","none","#a64e42",3]],
 market:[["M12 28H52V57H12Z","url(#G-leather)"],["M8 27L14 10H50L57 27L52 34H13Z","url(#G-red)"],["M18 10H26L28 32H15ZM37 10H45L50 32H36Z","url(#G-cloth)"],["M17 37H47V42H17Z","url(#G-gold)"]],
 battle:[["M10 8L17 5L51 46L45 52ZM54 8L47 5L13 46L19 52Z","url(#G-metal)"],["M5 36L21 31L24 36L9 43ZM59 36L43 31L40 36L55 43Z","url(#G-gold)"],["M32 50A6 6 0 1 0 32 49Z","url(#G-red)"]],
 party:[["M20 18A9 9 0 1 0 20 17ZM44 18A9 9 0 1 0 44 17Z","url(#G-skin)"],["M6 53Q7 31 20 31Q33 31 34 53ZM30 53Q31 31 44 31Q57 31 58 53Z","url(#G-blue)"],["M11 17Q12 5 22 7Q31 9 28 20L24 14L14 15ZM35 16Q38 5 48 8Q55 10 53 20L47 14L37 16Z","url(#G-leather)"]],
 journal:[["M10 9H54V57H10Z","url(#G-leather)"],["M16 14H48V52H16Z","url(#G-paper)"],["M22 23H42M22 31H42M22 39H39","none","#9b8055",1.7],["M32 15L35 22L43 23L37 29L39 37L32 33L25 37L27 29L21 23L29 22Z","url(#G-gold)"]],
 town:[["M9 29L32 12L55 29V56H9Z","url(#G-stone)"],["M5 30L32 8L59 30L53 34L32 17L11 34Z","url(#G-red)"],["M27 37H38V56H27Z","url(#G-leather)"],["M15 35H22V43H15ZM42 35H49V43H42Z","url(#G-blue)","#f0dda9"]],
 capital:[["M8 25L32 10L56 25V57H8Z","url(#G-stone)"],["M4 27L32 5L60 27L55 31L32 14L9 31Z","url(#G-gold)"],["M11 16V7H20V20ZM44 20V7H53V16Z","url(#G-red)"],["M25 35H39V57H25Z","url(#G-leather)"]],
 holyCity:[["M11 55V29L32 11L53 29V55Z","url(#G-stone)"],["M19 25Q19 10 32 7Q45 10 45 25Z","url(#G-gold)"],["M29 7L32 1L35 7Z","url(#G-red)"],["M27 36H37V55H27Z","url(#G-leather)"]],
 ship:[["M5 40H58L49 54Q32 62 14 54Z","url(#G-leather)"],["M17 9L48 14V37H17Z","url(#G-paper)"],["M30 5H34V45H30Z","url(#G-gold)"],["M34 5L48 10L34 15Z","url(#G-red)"]],
 tree:[["M32 4L50 25H42L56 42H8L22 25H14Z","url(#G-green)"],["M32 11L44 27H20Z","#a3c76a","none",0],["M28 41H37V58H28Z","url(#G-leather)"]],
 mountain:[["M3 54L20 25L30 40L43 12L62 54Z","url(#G-stone)"],["M34 30L43 12L55 36L47 31L43 37L38 29Z","#f6f2df"]],
 torch:[["M28 26H37L34 61H27Z","url(#G-leather)"],["M25 30H39L37 38H24Z","url(#G-gold)"],["M31 31Q11 17 29 2Q28 15 42 10Q57 25 39 35Z","url(#G-red)"],["M33 30Q22 21 33 11Q34 20 40 22Q43 29 33 30Z","url(#G-gold)","#fff2bc"]],
 lamp:[["M14 44H50L46 56H18Z","url(#G-gold)"],["M20 41L22 25Q32 17 42 25L44 41Z","url(#G-glass)"],["M27 22L29 15H35L37 22Z","url(#G-gold)"],["M32 16Q22 8 32 1Q41 9 32 16Z","url(#G-red)"]],
 pottery:[["M23 8H41L39 18Q52 31 47 49Q42 60 32 59Q22 60 17 49Q12 31 25 18Z","url(#G-leather)"],["M24 7H40V17H24Z","url(#G-gold)"],["M18 34Q32 40 46 34L47 40Q32 46 17 40Z","url(#G-red)"]],
 toolkit:[["M8 23H56V56H8Z","url(#G-leather)"],["M8 17H56V29H8Z","url(#G-gold)"],["M23 8H41V20H23Z","#51402d"],["M27 28H37V42H27Z","url(#G-metal)"]],
 seal:[["M22 6H42V17L47 24V34H17V24L22 17Z","url(#G-gold)"],["M14 30Q32 20 50 30L49 49Q32 63 15 49Z","url(#G-red)"],["M32 33L37 41L32 49L27 41Z","url(#G-gold)"]],
 ring:[["M32 36A18 18 0 1 0 32 35Z","none","url(#G-gold)",7],["M32 4L43 14L40 25L32 29L24 25L21 14Z","url(#G-red)","url(#G-gold)"]],
 amulet:[["M17 9Q32 1 47 9L44 14Q32 7 20 14Z","url(#G-gold)"],["M32 17L49 34L32 57L15 34Z","url(#G-gold)"],["M32 23L42 34L32 49L22 34Z","url(#G-blue)","#fff0c8"]],
 music:[["M18 13Q30 5 46 12L48 49Q41 58 27 54L18 48Z","url(#G-leather)"],["M28 31Q34 25 40 31Q34 39 28 31Z","url(#G-gold)"],["M25 16L29 50M31 15L34 51M37 16L39 50","none","#f2dfbb",1.2]],
 cloth:[["M15 8L29 13L36 9L50 14L56 52L42 57L31 51L17 57L8 49Z","url(#G-blue)"],["M22 15L31 48L20 52L14 19Z","#b5d8d7","none",0],["M37 13L46 51L37 49L31 16Z","#316e84","none",0]],
 toy:[["M32 18A13 13 0 1 0 32 17Z","url(#G-gold)"],["M20 13L15 3L27 9ZM44 13L49 3L37 9Z","url(#G-red)"],["M27 18A1.8 1.8 0 1 0 27 17ZM37 18A1.8 1.8 0 1 0 37 17Z","#302c2a","none",0],["M18 35Q32 28 46 35L49 54H15Z","url(#G-red)"],["M24 38Q32 33 40 38L42 50H22Z","url(#G-cloth)"]],
 scale:[["M14 53H50L46 60H18Z","url(#G-gold)"],["M29 10H35V53H29Z","url(#G-metal)"],["M9 11H55V16H9Z","url(#G-gold)"],["M15 16L17 28H28L30 16M34 16L36 28H47L49 16","none","#805b35",2],["M13 28H30Q27 38 22 38Q16 38 13 28ZM34 28H51Q48 38 42 38Q37 38 34 28Z","url(#G-metal)"]]
};
const defs = (id) => React.createElement("defs",null,
  ...[["metal","#f7fbf7","#aabcc2","#405362"],["gold","#fff3b7","#d7a74f","#82501f"],["leather","#d1a06a","#87552f","#493021"],["green","#d4e59a","#6e9f56","#31583e"],["blue","#c4ebeb","#5798a9","#274e60"],["cloth","#fff0cb","#c7a36b","#795336"],["glass","#efffff","#80c3ce","#35788a"],["paper","#fff9df","#e2cd9b","#ae8855"],["stone","#f4ecda","#aaa99a","#5f6664"],["red","#f6bb88","#b85b49","#653b3b"],["skin","#ffe0b6","#d39469","#8f5544"]].map(([n,a,b,c])=>React.createElement("linearGradient",{key:n,id:id+"-"+n,x1:"0%",y1:"0%",x2:"100%",y2:"100%"},React.createElement("stop",{offset:"0%",stopColor:a}),React.createElement("stop",{offset:"52%",stopColor:b}),React.createElement("stop",{offset:"100%",stopColor:c})))
);
export function PixelArt({kind="coin",label=""}) {
  const id=React.useId().replace(/[^a-zA-Z0-9_-]/g,"");
  const shapes=SHAPES[kind]||SHAPES.coin;
  const nodes=shapes.map(([d,fill,stroke,width],i)=>P(kind+"-"+i,d,String(fill).replace(/url\(#G-/g,"url(#"+id+"-"),stroke&&stroke.startsWith("url(#G-")?stroke.replace(/url\(#G-/g,"url(#"+id+"-"):stroke||"#33291f",Number(width||2.1)));
  return React.createElement("svg",{className:"pixel-art",role:"img","aria-label":label||kind,viewBox:"0 0 64 64",width:"100%",height:"100%",preserveAspectRatio:"xMidYMid meet",style:{display:"block",width:"100%",height:"100%",overflow:"visible"}},defs(id),React.createElement("ellipse",{cx:32,cy:61,rx:18,ry:2.5,fill:"#17252c",opacity:.16}),...nodes);
}
export const RACE_PIXEL={人類:"human",森人:"forest",奧克:"orc"};
export const GEAR_PIXEL={mainWeapon:"sword",offWeapon:"dagger",shield:"shield",head:"helmet",body:"armor",mount:"horse"};
export const itemPixel=(category,itemName="")=>{
  const t=String(category||""),n=String(itemName||"");
  if(/頭盔/.test(t))return "helmet";
  if(/鎧甲|護甲/.test(t))return "armor";
  if(/盾/.test(t))return "shield";
  if(/近戰/.test(t)){if(/木杖/.test(n))return "staff";if(/矛/.test(n))return "spear";if(/匕首/.test(n))return "dagger";if(/錘/.test(n))return "hammer";if(/斧/.test(n))return "axe";return "sword";}
  if(/遠程/.test(t)){if(/投石索/.test(n))return "sling";if(/標槍/.test(n))return "spear";return "bow";}
  if(/坐騎/.test(t))return /駱駝/.test(n)?"camel":/驢/.test(n)?"donkey":"horse";
  if(/火把/.test(n))return "torch";if(/袋|背包/.test(n))return "bag";if(/毛巾|布/.test(n))return "cloth";
  if(/玩具/.test(n))return "toy";if(/油燈|香爐/.test(n))return "lamp";if(/秤/.test(n))return "scale";
  if(/陶罐/.test(n))return "pottery";if(/工具組/.test(n))return "toolkit";if(/莎草紙|文書/.test(n))return "scroll";
  if(/印章/.test(n))return "seal";if(/戒指|手鐲/.test(n))return "ring";if(/項鍊|護身符|神像/.test(n))return "amulet";
  if(/骨笛|手鼓|豎琴/.test(n))return "music";if(/書/.test(n))return "book";if(/卷軸/.test(n))return "scroll";
  if(/藥水|藥劑/.test(t))return "potion";if(/食物/.test(t))return "food";if(/材料|植物/.test(t))return "herb";
  if(/地圖/.test(n))return "map";return "coin";
};
export const PIXEL_SPRITES={tree:PIXEL_ART.tree,mountain:PIXEL_ART.mountain,house:PIXEL_ART.town,boat:PIXEL_ART.ship};
