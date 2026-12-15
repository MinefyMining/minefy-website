import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
export const mat=(c,m=.32,r=.38,plus={})=>new T.MeshStandardMaterial({color:c,metalness:m,roughness:r,...plus});
export const carbon=mat(0x1b1e22,.37,.41),rubber=mat(0x0e1012,.07,.52),black=mat(0x08090b,.24,.25),alloy=mat(0x686f77,.81,.28),silver=mat(0xbcc2c9,.83,.25),gold=mat(0xe7ad4e,.74,.25),copper=mat(0xd18c4f,.69,.29);
export function part(p,geo,m,x=0,y=0,z=0){
 const ob=new T.Mesh(geo,m);ob.position.set(x,y,z);p.add(ob);return ob;
}
const unit=new T.BoxGeometry(1,1,1);
export function box(p,m,x,y,z,w,h,d){const a=part(p,unit,m,x,y,z);a.scale.set(w,h,d);return a}
const cylinders={};
export function disc(p,m,x,y,z,r,d,n=24){const geo=cylinders[n]??=new T.CylinderGeometry(1,1,1,n);const a=part(p,geo,m,x,y,z);a.scale.set(r,d,r);a.rotation.x=Math.PI/2;return a;}
export function path(w,h,r,x=0,y=0,P=T.Shape) {
 const a=new P(),l=x-w/2,b=y-h/2,R=x+w/2,t=y+h/2;
 a.moveTo(l+r,b);a.lineTo(R-r,b);a.quadraticCurveTo(R,b,R,b+r);a.lineTo(R,t-r);a.quadraticCurveTo(R,t,R-r,t);
 a.lineTo(l+r,t);a.quadraticCurveTo(l,t,l,t-r);a.lineTo(l,b+r);a.quadraticCurveTo(l,b,l+r,b);return a;
}
export function shell(inset=0) {
 const a=new T.Shape(),w=136.5-inset,h=91.5-inset,r=16-inset*.6;
 a.moveTo(-w+r,h);a.lineTo(w-r,h);a.quadraticCurveTo(w,h,w,h-r);
 a.lineTo(w,61);a.bezierCurveTo(w,56,w-3,55,w-3,51);a.lineTo(w-3,-51);a.bezierCurveTo(w-3,-55,w,-56,w,-61);
 a.lineTo(w,-h+r);a.quadraticCurveTo(w,-h,w-r,-h);a.lineTo(-w+r,-h);a.quadraticCurveTo(-w,-h,-w,-h+r);
 a.lineTo(-w,-61);a.bezierCurveTo(-w,-56,-w+3,-55,-w+3,-51);a.lineTo(-w+3,51);a.bezierCurveTo(-w+3,55,-w,56,-w,61);
 a.lineTo(-w,h-r);a.quadraticCurveTo(-w,h,-w+r,h);return a;
}
export function extr(p,m,shape,z,d,b=.25,x=0,y=0){
 const geo=new T.ExtrudeGeometry(shape,{depth:d-2*b,bevelEnabled:b>0,bevelThickness:b,bevelSize:b,bevelSegments:3,curveSegments:8});
 return part(p,geo,m,x,y,z+b)
}
export function rounded(p,m,x,y,z,w,h,d,r=1,b=.12){return extr(p,m,path(w-2*b,h-2*b,r),z-d/2,d,b,x,y)}
export function frame(p,m,i,z,d,gap,b) {
 let sh=shell(i);sh.holes.push(shell(i+gap));return extr(p,m,sh,z,d,b)
}
export function wire(p,m,xyz,r,n=18){
 return part(p,new T.TubeGeometry(new T.CatmullRomCurve3(xyz.map(v=>new T.Vector3(...v))),n,r,7,false),m);
}
// Batch repeated opaque details by material. Keep animated subassemblies independent.
export function batch(p){
 const groups=new Map(),replace=[];
 p.updateWorldMatrix(true,true);
 const inv=p.matrixWorld.clone().invert();
 p.traverse(o=>{
   if(!o.isMesh||o.material.transparent||Array.isArray(o.material))return;
   const a=groups.get(o.material)??[];a.push(o);groups.set(o.material,a)
 });
 for(const [m,objs] of groups){
   if(objs.length<2) continue;
   const gs=objs.map(ob=>{
     const g=ob.geometry.index?ob.geometry.toNonIndexed():ob.geometry.clone();
     for(const k of Object.keys(g.attributes))if(!['position','normal'].includes(k)&&!(k==='uv'&&m.map))g.deleteAttribute(k);
     g.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,ob.matrixWorld));return g;
   });
   const merged=mergeGeometries(gs,false);
   if(merged){replace.push(...objs);part(p,merged,m)}
   gs.forEach(g=>g.dispose())
 }
 replace.forEach(o=>o.removeFromParent());return p;
}
