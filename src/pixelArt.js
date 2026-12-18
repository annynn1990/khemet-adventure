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
 ])
};
import React from "react";
export function PixelArt({kind="coin",label=""}){
 const source=PIXEL_ART[kind]||PIXEL_ART.coin;
 const pattern=source.flatMap(line=>{const row=[...line].map(cell=>[cell,cell]).join("");return [row,row];});
 const cells=pattern.flatMap((line,row)=>[...line].map((cell,col)=>cell==="."?null:
  React.createElement("i",{key:row+"-"+col,style:{gridColumn:col+1,gridRow:row+1,background:PIXEL_COLORS[cell]||"#b08a4a"}})
 ));
 return React.createElement("span",{className:"pixel-art",role:"img","aria-label":label||kind,style:{"--pixel-cols":24}},cells);
}
export const RACE_PIXEL={人類:"human",森人:"forest",奧克:"orc"};
export const GEAR_PIXEL={mainWeapon:"sword",offWeapon:"sword",shield:"shield",head:"helmet",body:"armor",mount:"horse"};
export const itemPixel=(category)=>{
 const t=String(category||"");
 if(/頭盔/.test(t))return "helmet";if(/鎧甲|護甲/.test(t))return "armor";if(/盾/.test(t))return "shield";
 if(/近戰/.test(t))return "sword";if(/遠程|弓/.test(t))return "bow";if(/藥水|藥劑/.test(t))return "potion";
 if(/食物/.test(t))return "food";if(/材料|植物/.test(t))return "herb";if(/背包|袋/.test(t))return "bag";
 if(/書|文書/.test(t))return "book";if(/卷軸/.test(t))return "scroll";return "coin";
};
export const PIXEL_SPRITES={tree:PIXEL_ART.tree,mountain:PIXEL_ART.mountain,house:PIXEL_ART.town,boat:PIXEL_ART.ship};
