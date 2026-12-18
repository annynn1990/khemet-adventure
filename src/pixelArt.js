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
export function PixelArt({kind="coin",label=""}){
 const source=PIXEL_ART[kind]||PIXEL_ART.coin;
 const nodes=[];
 for(let row=0;row<source.length;row++){
  const line=source[row];
  for(let col=0;col<line.length;col++){
   const color=PIXEL_COLORS[line[col]];
   if(line[col]!=="."&&color){
    nodes.push(React.createElement("rect",{key:row+"-"+col,x:col*2,y:row*2,width:2,height:2,fill:color}));
   }
  }
 }
 return React.createElement("svg",{
  className:"pixel-art",role:"img","aria-label":label||kind,
  viewBox:"0 0 24 24",width:"100%",height:"100%",
  preserveAspectRatio:"xMidYMid meet",
  style:{display:"block",width:"100%",height:"100%",imageRendering:"pixelated",shapeRendering:"crispEdges"}
 },nodes);
}
export const RACE_PIXEL={人類:"human",森人:"forest",奧克:"orc"};
export const GEAR_PIXEL={mainWeapon:"sword",offWeapon:"sword",shield:"shield",head:"helmet",body:"armor",mount:"horse"};
export const itemPixel=(category,itemName="")=>{
 const t=String(category||"");
 const n=String(itemName||"");
 if(/頭盔/.test(t))return "helmet";
 if(/鎧甲|護甲/.test(t))return "armor";
 if(/盾/.test(t))return "shield";
 if(/近戰/.test(t)){
  if(/木杖/.test(n))return "staff";
  if(/矛/.test(n))return "spear";
  if(/匕首/.test(n))return "dagger";
  if(/錘/.test(n))return "hammer";
  if(/斧/.test(n))return "axe";
  return "sword";
 }
 if(/遠程/.test(t)){
  if(/投石索/.test(n))return "sling";
  if(/標槍/.test(n))return "spear";
  return "bow";
 }
 if(/坐騎/.test(t))return /駱駝/.test(n)?"camel":/驢/.test(n)?"donkey":"horse";
 if(/火把/.test(n))return "torch";
 if(/袋/.test(n))return "sack";
 if(/毛巾/.test(n))return "cloth";
 if(/玩具/.test(n))return "toy";
 if(/油燈|香爐/.test(n))return "lamp";
 if(/秤/.test(n))return "scale";
 if(/陶罐/.test(n))return "pottery";
 if(/工具組/.test(n))return "toolkit";
 if(/莎草紙|文書/.test(n))return "papyrus";
 if(/印章/.test(n))return "seal";
 if(/戒指|手鐲/.test(n))return "ring";
 if(/項鍊|護身符|神像/.test(n))return "amulet";
 if(/骨笛|手鼓|豎琴/.test(n))return "music";
 if(/書|文書/.test(n))return "book";
 if(/卷軸/.test(n))return "scroll";
 if(/藥水|藥劑/.test(t))return "potion";
 if(/食物/.test(t))return "food";
 if(/材料|植物/.test(t))return "herb";
 return "coin";
};
export const PIXEL_SPRITES={tree:PIXEL_ART.tree,mountain:PIXEL_ART.mountain,house:PIXEL_ART.town,boat:PIXEL_ART.ship};
