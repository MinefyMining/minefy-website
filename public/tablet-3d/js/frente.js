import * as T from 'three';
import {mat,part,box,disc,path,shell,extr,rounded,frame,black,carbon,rubber,alloy,silver,gold,copper,batch} from './forma.js';

export function frente(logo,tela){
 const visor=new T.Group(),lcd=new T.Group(),chassi=new T.Group();
 const bezel=mat(0x101114,.25,.21,{envMapIntensity:.24}),rim=mat(0x343840,.55,.3);
 const glass=mat(0x101820,.2,.16,{transparent:true,opacity:.072,depthWrite:false,envMapIntensity:.31});
 const edge=mat(0x969eaa,.7,.16,{transparent:true,opacity:.69});
 const s=shell(5.9);s.holes.push(shell(6.48));extr(visor,edge,s,0,.72,.095);
 const gt=extr(visor,glass,shell(6.46),0,.7,.06);gt.renderOrder=4;
 // Bezel and display stay together. The protector moves ahead of the glass.
 extr(lcd,carbon,shell(1.1),-4.3,4.3,.95);
 frame(lcd,rim,1.15,-.15,1.65,2.25,.46);
 frame(lcd,alloy,1.65,1.39,.34,.28,.083);
 frame(lcd,black,3.92,.1,.93,1.61,.15);
 extr(lcd,bezel,shell(5.43),.04,1.14,.38);
 rounded(lcd,black,0,.85,1.22,219,137.75,.22,.95,.08);
 const panel=new T.MeshBasicMaterial({map:tela,toneMapped:false});
 part(lcd,new T.PlaneGeometry(216.8,135.5),panel,0,.85,1.36);
 const ink=new T.MeshBasicMaterial({map:logo,transparent:true,depthWrite:false,toneMapped:false});
 const name=part(lcd,new T.PlaneGeometry(36.9,36.9*logo.image.height/logo.image.width),ink,0,-77.1,1.3);name.renderOrder=2;
 disc(lcd,rubber,-118,-40,1.25,1.63,.21);disc(lcd,alloy,-118,-40,1.36,.94,.21);
 disc(lcd,mat(0x6ec58b,.18,.21,{emissive:0x31753c}),-118,-40,1.47,.48,.14);
 // Metal backing and the two flat flex cables, visible in the reverse exploded view.
 rounded(lcd,alloy,0,0,-4.3,235,151,.8,3,.15);
 for(const [y,h] of [[41,19],[21,4]]){
  box(lcd,copper,41,y,-4.82,117,h,.24);box(lcd,carbon,-19,y,-4.84,7,h,.25);
  for(let i=1;i<h;i++)box(lcd,gold,41,y-h/2+i,-4.952,112,.18,.04)
 }
 for(let i=0;i<2;i++)for(const x of [-106,-67,-20,25,69,106]){
  const y=(i?1:-1)*85;disc(lcd,rubber,x,y,-4.36,3.6,.25);disc(lcd,gold,x,y,-4.6,2.35,.48);disc(lcd,black,x,y,-4.89,1.26,.15);
 }
 // Deep structural rim, gasket, side port covers.
 frame(chassi,rubber,1.25,-6,5.4,7.5,.62);
 frame(chassi,carbon,.84,-1.6,2,8.5,.42);
 frame(chassi,alloy,1,.06,.48,1.17,.18);
 frame(chassi,black,2.72,.21,.61,1.14,.16);
 frame(chassi,rim,7.25,.31,.53,1.49,.19);
 for(const side of [-1,1]){
   for(let n=0;n<4;n++){
    const y=(n>1?-1:1)*(n%2===0?74:65);
    box(chassi,rubber,side*135.72,y,-2.35,.82,4.17,4.7)
   }
   for(const y of [-75,75]){
    disc(chassi,black,side*127,y,.49,3.4,.25);disc(chassi,alloy,side*127,y,.68,2.55,.38);disc(chassi,black,side*127,y,.9,1.27,.12,6);
   }
   const cap=rounded(chassi,rubber,side*132,0,-2.7,6.3,side==1?42:73,1.75,1.6,.19);cap.rotation.y=side*Math.PI/2;
   for(const y of [-1,1]){const a=disc(chassi,alloy,side*133.04,y*(side===1?17:32),-2.7,1.04,.4,12);a.rotation.z=Math.PI/2;a.rotation.x=0;}
 }
 return [batch(visor),batch(lcd),batch(chassi)];
}
