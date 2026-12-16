import * as T from 'three';
import {mat,part,box,disc,path,extr,rounded,wire,black,carbon,rubber,alloy,silver,gold,copper,batch} from './forma.js';

const blue=mat(0x073256,.34,.42),mask=mat(0x114570,.32,.41),trace=mat(0x457698,.5,.4),pin=mat(0xc5af78,.65,.27),ceramic=mat(0xddd7c8,.16,.37),ink=mat(0xa2b0ac,.3,.35),red=mat(0xb32427,.24,.3);
const shield=mat(0x90969e,.82,.33);
function pad(p,x,y,r,z=1.05){
 disc(p,alloy,x,y,z,r+.7,.17,16);disc(p,gold,x,y,z+.15,r,.18,16);disc(p,black,x,y,z+.25,.56*r,.15,12)
}
function chip(p,x,y,w,h,z=1,m=carbon){
 box(p,black,x,y,z+.25,w+.4,h+.4,.5);box(p,m,x,y,z+1.05,w,h,1.23);
 const n=Math.floor(Math.min(w,h)*.95);
 for(let i=0;i<n;i++)for(const d of [-1,1]){
  box(p,silver,x+(i+.5-n/2)*.86,y+d*(h/2+.29),z+.55,.37,.87,.39);
  box(p,silver,x+d*(w/2+.29),y+(i+.5-n/2)*.86,z+.55,.87,.37,.39)
 }
 disc(p,alloy,x-w/2+1,y+h/2-1,z+1.69,.3,.09,8)
}
function array(p,x,y,count,hor=true,step=1.75,z=1){
 for(let k=0;k<count;k++){
  let X=x+(hor?step*k:0),Y=y+(hor?0:step*k);
  box(p,silver,X,Y,z+.2,hor?1.14:2.4,hor?2.4:1.14,.38);
  box(p,k%4==0?carbon:k%3==0?ceramic:pin,X,Y,z+.48,hor?.95:1.63,hor?1.63:.95,.5);
 }
}
function can(p,x,y,w,h,z=1){
 rounded(p,alloy,x,y,z+1.15,w,h,2.28,1.1,.26);
 rounded(p,shield,x,y,z+2.27,w-.66,h-.66,.67,.9,.19);
 for(const d of [-1,1]) for(let j=0;j<4;j++)box(p,silver,x+(j-1.5)*(w-4)/4,y+d*(h*.5-.34),z+2.48,1.3,.8,.24)
}
function bus(p,x,y,length,dy,dir,n){
 for(let i=0;i<n;i++){
  let yy=y+i*.77,dx=dir*(length+i*.71);
  box(p,trace,x+dx*.5,yy,.918,Math.abs(dx),.28,.035);
  const a=box(p,trace,x+dx+dir*Math.abs(dy)/2,yy+dy/2,.919,Math.sqrt(2)*Math.abs(dy),.28,.035);a.rotation.z=Math.sign(dy)*dir*Math.PI/4;
  disc(p,pin,x+dx+dir*Math.abs(dy),yy+dy,.95,.31,.11,7);
 }
}
function base(w,h,points){
 const p=new T.Group();
 const sh=path(w,h,3);
 for(const [x,y] of points){const hole=new T.Path();hole.absarc(x,y,1.15,0,Math.PI*2); sh.holes.push(hole)}
 extr(p,blue,sh,-.9,1.8,.09);
 for(const [x,y] of points) pad(p,x,y,2,.93);
 return p;
}
export function placas(){
 const p=base(237,109,[[-115,51],[-115,-51],[-25,51],[-18,-51],[114,-51],[114,51],[82,-51],[23,51],[33,-51]]);
 const io=base(161,31,[[-77,-12],[-77,12],[77,-12],[77,12],[-11,-12],[47,12]]);

 // Small parallel signal runs, pad arrays and ground vias follow the board axes.
 for(let i=0;i<18;i++){
    let x=-109+(i%6)*37, y=-43+Math.floor(i/6)*34;
    bus(p,x,y,12+i%7,i%2===0?7:-5,1,6+i%4)
 }
 for(let j=0;j<95;j++){
    const x=-109+(j*93.1%217), y=-45+(j*73.4%91);
    if((y<22&&x>-43&&x<28)||(x>47&&x<102&&y<9)||(x>25&&y>13))continue;
    disc(p,pin,x,y,1.02,.52,.12,8);
    disc(p,black,x,y,1.10,.24,.07,7);
    if(j%4===0)array(p,x-1,y+1.9,3,true,1.32);
 }
 for(const [x,y,w,h] of [[-25,5,17,3],[18,12,9,5],[-25,-21,10,4],[10,24,14,2],[84,-2,12,5],[102,39,8,3],[-87,36,15,6],[-89,-20,19,2]]){
   for(let k=0;k<3;k++)box(p,ink,x,y-.79*k,1.13,w*(1-k*.21),.25,.07)
 }
 // RF footprints, oscillator, copper clearances and surface-mounted components
 bus(p,8,13,18,9,1,11);bus(p,-68,25,12,-8,1,13);bus(p,26,-26,26,8,1,10);bus(p,-70,-45,26,7,1,8);
 bus(p,108,30,16,-11,-1,8);bus(p,-39,-12,32,-9,-1,11);bus(p,62,26,22,6,-1,10);
 for(const [x,y,w,h] of [[-7,-11,65,65],[-74,9,51,24],[78,-16,47,44],[-39,35,41,25],[9,34,23,21],[-95,-35,20,21]]){
  box(p,ink,x,y,.96,w,h,.1);box(p,mask,x,y,1.01,w-.62,h-.62,.12);
 }
 for(let i=0;i<5;i++)for(let j=0;j<7;j++)box(p,gold,-70+i*5.04,-41+j*4.8,1.13,2.95,2.81,.33);
 for(let i=0;i<2;i++)for(let j=0;j<2;j++){
   let x=64+i*21,y=-26+j*20;
   chip(p,x,y,i?11:14,j?12:13,1.06,i?carbon:black)
   array(p,x-6.5,y-8.7,8);
 }
 for(const j of [-1,1])for(const i of [-1,1])pad(p,75+j*24,-16+20*i,1.8,1.07);
 chip(p,-16,-3,17,17,1.1,black);chip(p,7,-5,13,13);chip(p,5,-29,15,11);
 chip(p,-25,-31,9,10);chip(p,-89,9,11,13);chip(p,-69,9,12,11);
 chip(p,-39,35,14,14);chip(p,-94,-34,10,12);chip(p,10,33,10,10);
 chip(p,40,-22,7,8);chip(p,39,-37,6,7);
 for(const [x,y,n] of [[-35,16,28],[-30,-15,24],[-34,-40,30],[-108,-14,11],[-59,26,10],[8,8,9],[82,46,12],[-61,-3,10],[56,-44,17],[37,-2,12],[84,15,12],[-102,22,20]])array(p,x,y,n);
 for(const [x,y,n] of [[-35,-25,22],[20,-38,25],[48,-42,18],[104,-45,26],[110,14,14],[-53,30,9],[-81,-46,24],[-107,-40,13],[-50,1,12],[-2,28,8],[-3,-31,8]])array(p,x,y,n,false);
 for(const [x,y,w,h] of [[-39,35,25,18],[-68,9,37,16],[-96,-35,13,18],[9,35,17,15],[8,-31,28,15]])can(p,x,y,w,h,1.1);
 // Supercapacitor and the NFC strip along the upper edge.
 const cap=disc(p,red,51,32,5.25,4.15,30,40);cap.rotation.set(0,0,Math.PI/2);
 for(const x of [36.5,65.5]){const d=disc(p,alloy,x,32,5.25,3.98,1,32);d.rotation.set(0,0,Math.PI/2)}
 for(const x of [39,41,62,64]){const d=disc(p,rubber,x,32,5.25,4.22,.6,26);d.rotation.set(0,0,Math.PI/2)}
 for(const y of [30,34])wire(p,silver,[[36,y,6],[33,y,6],[31,y,4],[31,y,1]],.54,9);
 rounded(p,black,36,59,1.4,126,11,3,1.5,.26);rounded(p,carbon,36,59,3,123,8,.83,1,.13);
 for(const s of [-1,1])wire(p,s>0?black:red,[[93,58,2.3],[104,52,3],[100+s,40,3],[94+s,23,2]],.57);
 box(p,ceramic,94,23,1.96,7,5,2.1);
 wire(p,black,[[28,46,1.5],[28,24,3],[31,11,2.8],[47,9,2.8],[50,-24,3],[56,-42,3.2],[78,-42,1.8]],.74,35);
 for(const x of [-117,115]){
  box(p,silver,x,0,2.53,7.8,13,3.3);box(p,black,1.03*x,0,2.6,1,10,2)
 }
 for(const [x,y,w,h] of [[-6,-6,66,88],[66,-17,51,45],[79,19,35,14],[-81,-29,27,24]])rounded(p,alloy,x,y,-1.7,w,h,1.65,1,.14);
 for(let i=0;i<5;i++)box(p,gold,-83+i*39,36,-1.1,10,9,.41);
 for(let j=0;j<2;j++)for(const x0 of [-46,18,72]){
  const count=x0===72?2:6;
  for(let x=0;x<count;x++)for(let y=0;y<(count===2?2:3);y++){
   let pos=x0+(x-(count-1)/2)*4.86;
   disc(io,j?alloy:silver,pos,(y-(count===2?.5:1))*5.1,j?-1.2:1.2,1.59,.79,12);
   disc(io,gold,pos,(y-(count===2?.5:1))*5.1,j?-1.8:1.8,.87,.78,10)
  }
 }
 for(const x of [-25,-6,44]){
  chip(io,x,-2,8,8);array(io,x-6,7.6,9);array(io,x-6,-10,8)
 }
 for(const y of [-11,11])for(const x of [-65,-9])array(io,x,y,13);
 box(io,ceramic,-31,-10,2.6,15,4,3.3);box(io,ceramic,57,10,2.2,21,5,2.8);
 return [batch(p),batch(io)]
}
