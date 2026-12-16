import {acabamento} from './luz.js';
import * as T from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {frente} from './frente.js';
import {placas} from './placa.js';
import {traseira} from './traseira.js';
export const views=[
 // heading, tilt, explosion, isolated circuit board
 [45,20,1,0], [13,7,.115,0], [22,16,1,1], [-14,21,1,1], [161,12,0,0],
 [201,10,0,0], [192,10,0,0], [171,9,0,0], [150,24,0,0]
];
export async function cena(canvas,assets,exporting=false) {
 const r=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'low-power',preserveDrawingBuffer:exporting});
 const scene=new T.Scene(), cam=new T.OrthographicCamera(-1,1,1,-1,1,4000);
 const pm=new T.PMREMGenerator(r),room=new RoomEnvironment();
 const env=pm.fromScene(room,.04);scene.environment=env.texture;
 scene.environmentIntensity=.92;room.dispose();pm.dispose();
 const key=(col,int,x,y,z)=>{const l=new T.DirectionalLight(col,int);l.position.set(x,y,z);scene.add(l)};
 key(0xfff6e6,2.15,-450,620,330);
 key(0xe1edff,2.55,400,460,-520);
 key(0xffd08c,1.3,-530,-130,-430);
 key(0xe7f1ff,.48,520,-90,500);
 const load=new T.TextureLoader();
 const [logo,tela]=await Promise.all([assets.marca,assets.tela].map(src=>load.loadAsync(src)));
 for(const a of [logo,tela]) {a.colorSpace=T.SRGBColorSpace;a.anisotropy=Math.min(8,r.capabilities.getMaxAnisotropy())}
 const layers=[...frente(logo,tela),...placas(),traseira()];
 acabamento(layers);
 const names=['Protetor','Tela','Estrutura','Placa principal','Interfaces','Traseira'];
 const dims=[[132,86,0,.8],[136.5,91.5,-5,1.7],[136.5,91.5,-6.1,1],[119,61,-2.6,10],[81,16,-2.5,4],[136.5,91.5,-24,0]];
 const z=[14.45,12.75,6.6,1.22,-2.85,0],offset=[207,169,92,-36,-98,-201];
 const group=new T.Group();scene.add(group);
 layers.forEach((g,i)=>{g.name=names[i];group.add(g)});
 layers[3].position.y=12;layers[3].scale.z=.65;layers[4].position.set(20,-61,0);
 let w=0,h=0,space=0;
 const resize=(width,height,dpr=1)=>{w=Math.round(width);h=Math.round(height);r.setPixelRatio(dpr);r.setSize(w,h,false)};
 const v=new T.Vector3(),center=new T.Vector3(),q=new T.Quaternion();
 const pos=(index,xyz)=>{const a=layers[index].localToWorld(new T.Vector3(...xyz)).project(cam);return [(1+a.x)*w/2,(1-a.y)*h/2,a.z]};
 const paint=(pose,config={})=>{
   let [yaw,pitch,split,inspect=0]=pose;
   const {fill=.93,zoom=1,solo=-1,extra=null}=config;
   const phi=yaw*Math.PI/180,theta=pitch*Math.PI/180;
   cam.position.set(Math.sin(phi)*Math.cos(theta),Math.sin(theta),Math.cos(phi)*Math.cos(theta)).multiplyScalar(1300);
   cam.lookAt(0,0,0);q.copy(cam.quaternion).invert();
   const crop=new T.Box3(),pcrop=new T.Box3();
   const add=(box,x,y,z)=>box.expandByPoint(v.set(x,y,z).applyQuaternion(q));
   group.visible=!extra;
   if(extra){
     scene.add(extra);extra.updateWorldMatrix(true,true);
     extra.traverse(obj=>{
       if(!obj.isMesh)return;
       const att=obj.geometry.attributes.position;
       for(let i=0;i<att.count;i++){v.fromBufferAttribute(att,i).applyMatrix4(obj.matrixWorld).applyQuaternion(q);crop.expandByPoint(v)}
     });
   }else{
    layers.forEach((g,i)=>{
     g.visible=solo>=0?i===solo:!(inspect>=.9999&&i!==3);
     if(!g.visible)return;
     g.position.z=z[i]+offset[i]*split;
     if(i===3){g.scale.z=.60+.4*split;g.position.y=12+6*split}
     if(i===4)g.position.y=-61-40*split;
     if(i!==3)g.position.z+=(i<3?1:-1)*415*inspect;
     const [a,b,c,d]=dims[i],p=g.position;
     for(const s of [-1,1])for(const t of [-1,1])for(const k of [c,d]){
      const x=p.x+a*s,y=p.y+b*t,zz=p.z+k;
      if(i===3)add(pcrop,x,y,zz);
      add(crop,x,y,zz-(i===3?0:(i<3?1:-1)*415*inspect));
     }
    });
    if(inspect>0){crop.min.lerp(pcrop.min,inspect);crop.max.lerp(pcrop.max,inspect)}
   }
   crop.getCenter(center);center.z=0;center.applyQuaternion(cam.quaternion);
   cam.position.add(center);
   const bound=crop.getSize(v);
   space=Math.max(bound.y,bound.x*h/w)/(fill*zoom);
   cam.left=-space*w/h/2;cam.right=-cam.left;cam.top=space/2;cam.bottom=-cam.top;
   cam.updateProjectionMatrix();cam.updateMatrixWorld();r.render(scene,cam);
   if(extra)scene.remove(extra);
 };
 return {r,scene,cam,resize,paint,pos,group,layers,env};
}
