import * as T from 'three';

// Forma ilustrativa em milímetros baseada nas vistas externa e interna da unidade.
// As coordenadas locais dos elementos usam o ponto de vista da traseira.
// A rotação de 180° é incorporada na geometria antes de devolver o conjunto.
export function traseira() {
  const out = new T.Group();
  out.name = 'Carcaça traseira';
  out.userData.pontos = {
    power: [92,-61,-34], A: [38,-61,-34], B: [-26,-61,-34],
    ant1: [-71,-52,-32], ant2: [-71,-73,-32], fixacao: [0,3,-19],
    liga: [112,32,-21], F1: [112,3,-21], F2: [112,-18,-21]
  };

  const batches = new Map();
  function paint(color, roughness, metalness=0) {
    const m = new T.MeshStandardMaterial({ color, roughness, metalness });
    if (color===0x030405) { m.envMapIntensity=.18; m.metalness=.88; }
    batches.set(m, []);
    return m;
  }
  const shell = paint(0x202328,.43,.36), rim = paint(0x343840,.34,.46);
  const rubber = paint(0x16191e,.61,.08), shadow = paint(0x030405,.86);
  const satin = paint(0x22252b,.36,.16), steel = paint(0xbfc4cd,.28,.9);
  const brass = paint(0xf2b741,.3,.8), gold = paint(0xffcd70,.32,.66);
  const print = paint(0xe0e4e7,.7), blue = paint(0x085685,.46,.06);
  const teal = paint(0x00ae83,.42,.04), copper = paint(0xce895a,.4,.54);
  const red = paint(0xbb2128,.47,.04), gray = paint(0x797c82,.36,.32);
  const signs = [-1,1];
  const V = (x,y) => new T.Vector2(x,y);
  const add = (m,g,x=0,y=0,z=0,turn=0) => {
    if(turn) g.rotateZ(turn);
    g.translate(x,y,z);
    batches.get(m).push(g);
  };
  function rect(w,h,r){
    const a=w/2, b=h/2, p=new T.Shape();
    r=Math.min(a,b,r);
    p.moveTo(-a+r,-b); p.lineTo(a-r,-b);
    p.quadraticCurveTo(a,-b,a,-b+r); p.lineTo(a,b-r);
    p.quadraticCurveTo(a,b,a-r,b); p.lineTo(-a+r,b);
    p.quadraticCurveTo(-a,b,-a,b-r); p.lineTo(-a,-b+r);
    p.quadraticCurveTo(-a,-b,-a+r,-b);
    return p;
  }
  function poly(points,cut=0) {
    if(!cut) return new T.Shape(points.map(([x,y])=>V(x,y)));
    const p = new T.Shape(), l=points.length;
    points.forEach(([x,y],i)=>{
      const shorten = j=>{
        const v=V(...points[j]).sub(V(x,y));
        return v.multiplyScalar(Math.min(.48,cut/v.length())).add(V(x,y));
      };
      const a=shorten((i+l-1)%l), b=shorten((i+1)%l);
      if(i===0)p.moveTo(a.x,a.y);
      else p.lineTo(a.x,a.y);
      p.quadraticCurveTo(x,y,b.x,b.y);
    });
    p.closePath();
    return p;
  }
  function extrude(m,path,x,y,from,to,bevel=0,turn=0){
    const edge=Math.min((to-from)*.48,bevel);
    add(m,new T.ExtrudeGeometry(path,{
      steps:1, curveSegments:bevel>.7?4:2, depth:to-from-2*edge, bevelEnabled:!!bevel,
      bevelSegments:bevel>.7?2:1, bevelThickness:edge, bevelSize:bevel
    }),x,y,from+edge,turn);
  }
  function panel(m,x,y,z0,z1,w,h,r,bevel=0,rimWidth=0){
    const path=rect(w-2*bevel,h-2*bevel,r-bevel);
    if(rimWidth) path.holes.push(rect(w-2*rimWidth+2*bevel,h-2*rimWidth+2*bevel,Math.max(.4,r-rimWidth+bevel)));
    extrude(m,path,x,y,z0,z1,bevel);
  }
  function box(m,x,y,z,w,h,d,turn=0) {
    add(m,new T.BoxGeometry(w,h,d),x,y,z,turn);
  }
  function line(m,x1,y1,x2,y2,z,width,depth){
    const dx=x2-x1, dy=y2-y1;
    box(m,(x1+x2)/2,(y1+y2)/2,z,Math.hypot(dx,dy)+width*.24,width,depth,Math.atan2(dy,dx));
  }
  function disc(m,x,y,z0,z1,r,rt=r,seg=r>10?48:r>5?24:12){
    const g=new T.CylinderGeometry(rt,r,z1-z0,seg);
    g.rotateX(Math.PI/2);
    add(m,g,x,y,(z0+z1)*.5);
  }
  function ring(m,x,y,z,r,s,seg=r>12?60:r>4?20:12) {
    add(m,new T.TorusGeometry(r,s,4,seg),x,y,z);
  }
  function wire(m,path,r) {
    const spline=new T.CatmullRomCurve3(path.map(p=>new T.Vector3(...p)));
    add(m,new T.TubeGeometry(spline,path.length*4,r,7,false));
  }
  function screw(x,y,z,inside=false) {
    const k=inside?-1:1, m=inside?steel:satin;
    disc(shadow,x,y,z-.13,z+.13,3.06);
    disc(m,x,y,...(inside?[z-.73,z]:[z,z+.73]),inside?1.97:2.56,inside?2.56:1.97);
    for(const n of [0,1]) box(shadow,x,y,z+k*.751,2.57,.58,.08,n*Math.PI/2+.32);
  }
  function nut(x,y,z,inside=false) {
    const r=inside?1.7:3.03, k=inside?-1:1;
    disc(shadow,x,y,z-.08,z+.08,r+.35);
    disc(brass,x,y,z-.15,z+.15,r,r,12);
    ring(gold,x,y,z+k*.13,r*.79,r*.17);
    disc(shadow,x,y,z+k*.2-.08,z+k*.2+.08,r*.56,r*.56,8);
    disc(brass,x,y,z+k*.29-.03,z+k*.29+.03,r*.32,r*.32,8);
  }

  // A aba frontal contorna a cavidade. Os cantos passam ligeiramente do corpo.
  panel(satin,0,0,0,2.6,272,182,16,.42,4.9);
  panel(shadow,0,0,1.95,3.1,272.6,182.6,16,.15,2.5);
  panel(shell,0,0,2.98,13.8,269,179,14.4,1.45,6.1);
  panel(shell,0,0,10.5,14.85,268,178,14.5,2.08);
  for(const side of signs) for(const up of signs) {
    const pad=[[87,82],[95,88],[100,90.3],[120,90.3],[128,88.4],[133.4,83],
      [135.3,76],[135.3,57],[132,51],[128,47],[125,74],[119,80]]
      .map(([x,y])=>[side*x,up*y]);
    extrude(rim,poly(pad,2.4),0,0,3.18,14.2,1.2);
    line(rim,side*95,up*36,side*127,up*73,14.89,1.25,.51);
    if(up>0) line(rim,side*81,up*29,side*123,up*77,7.75,1.8,5.95);
  }
  const fixings=[];
  for(const k of signs) {
    for(const x of [-81,-29,29,81]) fixings.push([x,84.5*k]);
    for(const y of [-30,30]) fixings.push([129.5*k,y]);
    for(const j of signs) fixings.push([126.5*k,77*j]);
  }
  for(const [x,y] of fixings) {
    disc(shadow,x,y,14.77,14.99,3.16);
    ring(satin,x,y,14.99,3.22,.29);
    disc(rubber,x,y,.22,11,4.24,5.13);
    ring(rim,x,y,.48,3.75,.42);
    disc(shadow,x,y,.11,.25,2.61);
  }

  // Molduras trapezoidais e saídas de som superiores.
  const hs=[[[-120,82],[-120,74],[-101,47],[101,47],[120,74],[120,82]],
            [[-120,-82],[-120,-72],[-101,-40],[101,-40],[120,-72],[120,-82]]];
  for(const vertices of hs) {
    const cy = vertices[0][1]>0?65:-61;
    const scaled=(dx,dy)=>vertices.map(([x,y])=>[x*dx,(y-cy)*dy+cy]);
    extrude(shadow,poly(vertices,3.5),0,0,14.72,15.58,.52);
    extrude(shell,poly(scaled(.991,.93),3.3),0,0,15.04,16.29,.6);
  }
  for(const x of [-87,87]) {
    for(let row=-2;row<=2;row++) {
      const w=23-5*Math.abs(row), y=65+row*3;
      const s=Math.abs(row)===2?[[0,w]]:signs.map(k=>[k*(w+2)/4,(w-2)/2]);
      for(const [offset,width] of s) {
        panel(rim,x+offset,y-.19,16.22,16.39,width+.49,1.62,.75);
        panel(shadow,x+offset,y,16.27,16.45,width,1.33,.63);
      }
    }
  }
  const service=[[-68,76],[68,76],[51,54],[-51,54]];
  extrude(rubber,poly(service,1.4),0,0,16.22,16.57,.22);
  extrude(satin,poly(service.map(([x,y])=>[x*.98,(y-65)*.9+65]),1.4),0,0,16.48,16.72,.14);

  // Grelhas. Arestas calculadas por interseção para não sobrar aletas fora do perfil.
  const plate=[[-99,34],[-84,40],[-46,40],[-42,38],[42,38],[46,40],[84,40],[99,34],
    [99,-28],[84,-34],[46,-34],[42,-32],[-42,-32],[-46,-34],[-84,-34],[-99,-28]];
  extrude(shadow,poly(plate,2),0,0,14.71,15.56,.87);
  extrude(rim,poly(plate.map(([x,y])=>[x*.988,(y-3)*.97+3]),2),0,0,15.08,17.49,.77);
  const vent=[[30,-16],[41,-26],[89,-26],[94,-21],[94,27],[89,32],[41,32],[30,22],[34,10],[34,-4]];
  for(const side of signs) {
    const edge=vent.map(([x,y])=>[side*x,y]);
    extrude(shadow,poly(edge,1),0,0,17.16,17.58,.31);
    function blade(m,slope,b,z,w,h) {
      const cuts=[];
      for(let i=0;i<vent.length;i++){
        const [x,y]=vent[i], [a,c]=vent[(i+1)%vent.length];
        const u=(b+x*slope-y)/(c-y-(a-x)*slope);
        if(u>=0 && u<1) cuts.push(x+u*(a-x));
      }
      cuts.sort((a,b)=>a-b);
      for(let i=0;i+1<cuts.length;i+=2){
        let a=cuts[i]+.2, c=cuts[i+1]-.2;
        if(slope===-1 && m!==rubber) {
          a=Math.max(a,(b+36)/2);
          c=Math.min(c,(b+85)/2);
        }
        if(c>a) line(m,side*a,slope*a+b,side*c,slope*c+b,z,w,h);
      }
    }
    for(let b=8;b<=125;b+=4) blade(rubber,-1,b,17.74,.62,.43);
    for(let b=6;b<127;b+=5.35) blade(shell,-1,b,18.2,1.41,1.26);
    for(let b=-118;b<=4;b+=5.35) if(b<-85||b>-36) blade(rim,1,b,18.2,1.41,1.26);
    for(const b of [-85,-36]) blade(rim,1,b,18.2,1.64,1.26);
  }
  disc(rubber,0,3,17.41,18.14,34,33.55,72);
  disc(shell,0,3,18.11,19,32.96,32.16,72);
  ring(rim,0,3,18.54,32.69,.35);
  for(const i of signs) for(const j of signs) {
    nut(i*15,3+j*19,19);
    nut(i*38,3+j*38.5,14.95);
  }
  // Pequenos pictogramas e legendas em relevo, sem fontes ou texturas externas.
  // Cada par indica x de 0 a 4 e y de 0 a 4.
  const strokes={
    '1':['132420','1030'], '2':['03143443310040'], P:['000434433202'],
    O:['010314344341301001'], W:['0410223044'], E:['44040040','0232'],
    R:['000434433202','2240'], T:['0444','2420'], A:['002440','1232'],
    N:['00044044'], B:['000434433202','32413000'], F:['000444','0232'], '-':['0242']
  };
  function tag(txt,x,y,z,s=.62){
    const xs=x-((txt.length-1)*6.4+4)*s/2;
    for(let i=0;i<txt.length;i++) for(const p of strokes[txt[i]]) {
      const col=j=>xs+(+p[j]+6.4*i)*s, row=j=>y+(+p[j]-2)*s*1.15;
      for(let j=2;j<p.length;j+=2)
        line(print,col(j-2),row(j-1),col(j),row(j+1),z,.83*s,.09);
    }
  }
  for(const [y,title] of [[32,''],[3,'F1'],[-18,'F2']]){
    disc(shadow,-112,y,14.8,16,8.2,7.6);
    ring(rim,-112,y,16,7.45,.65);
    const cap=title?satin:teal;
    disc(cap,-112,y,15.5,20.32,6.62,6.33);
    disc(cap,-112,y,20.32,20.96,6.33,5.53);
    if(title) tag(title,-112,y,21,.68);
    else {
      add(print,new T.TorusGeometry(1.89,.34,5,22,Math.PI*1.64),-112,y,21,Math.PI*.68);
      line(print,-112,y,-112,y+2.85,21,.69,.09);
    }
  }

  // Os encaixes de dados têm fileiras de seis terminais e chave de alinhamento.
  for(const [x,w,txt] of [[-92,19,'POWER'],[-38,40,'PORT-A'],[26,40,'PORT-B']]){
    const power=w<20, m=power?gray:satin;
    const h=power?21:24;
    panel(shadow,x,-61,16.14,17.31,w+4,h+3,4.5,.48);
    panel(m,x,-61,17,19.7,w+1.7,h+1.7,4,.67);
    panel(shadow,x,-61,19.37,20,w-2,h-2,4);
    panel(m,x,-61,19.23,34,w,h,4.5,.42,1.65);
    for(const sign of signs) {
      if(!power||sign<0){
        const tab=x+sign*(w/2+.61);
        panel(m,tab,-61,19.43,32.89,3.75,10.4,1,.32);
        box(rubber,tab,-61,33.15,2.4,7.3,.6);
      }
      screw(x+sign*(w*.5+6.62),-61,16.47);
    }
    const cols=power?2:6, rows=power?2:3;
    for(let c=0;c<cols;c++) for(let r=0;r<rows;r++) {
      const a=x+(c-(cols-1)/2)*(power?5.7:5.09), b=-61+(r-(rows-1)/2)*(power?9.2:5.18);
      disc(satin,a,b,19.95,22.5,1.69,1.34,9);
      disc(brass,a,b,22.47,30.23,.76,.69,8);
      disc(gold,a,b,30.23,30.94,.69,.39,8);
    }
    tag(txt,x,-43.43,16.33,.54);
  }
  screw(106,-61,16.42);
  for(const [y,title,ty] of [[-52,'ANT1',-44.15],[-73,'ANT2',-78.29]]) {
    disc(shadow,71,y,16.2,16.96,9.37);
    disc(steel,71,y,16.81,19.31,8.81,8.81,6);
    disc(gray,71,y,19.2,29.6,6.66);
    for(let i=0;i<8;i++) ring(steel,71,y,20.28+i*1.17,6.77,.44);
    disc(steel,71,y,29.34,31.78,6.78,6.38);
    ring(steel,71,y,31.34,6.12,.64);
    disc(rubber,71,y,31.73,31.81,5.32);
    disc(print,71,y,31.8,31.87,3.63);
    disc(brass,71,y,31.83,31.95,1.27);
    disc(shadow,71,y,31.94,31.98,.63);
    tag(title,54.05,ty,16.33,.5);
  }

  // Interior. Os assentos da placa de interfaces ficam livres na faixa inferior.
  for(let x=-20;x<=20;x+=8) box(rubber,x,3,8.2,.88,64,5.73);
  for(let y=-22;y<=29;y+=12.5) box(rubber,0,y,8.26,63,.88,5.37);
  for(const sx of signs) {
    const x=sx*59;
    panel(rubber,x,3,5.15,11.13,66,70,3.1,.63);
    panel(satin,x,3,4.28,5.31,63,67.4,2,.39);
    for(const sy of signs) {
      const y=3+sy*15;
      for(const n of signs) panel(gold,x+n*25.7,y,3.45,4.36,8.51,14.25,.71,.16);
      disc(rubber,sx*14,3+sy*18,3.1,10.61,4);
      for(const n of signs) screw(x+n*29.45,3+sy*31,4.1,true);
    }
    for(const n of signs) {
      const xx=x+n*29;
      if(xx===-88) continue;
      disc(rubber,xx,73,3.19,10.62,3.53);
      nut(xx,73,3.19,true);
    }
    screw(29*sx,3,4.07,true);
  }
  for(const [x,w] of [[-92,36],[-38,55],[26,55]]) {
    panel(satin,x,-61,8.21,10.59,w,34.8,4,.62);
    panel(shadow,x,-61,8.04,8.35,w-6.4,22,3.88,.11);
    for(const k of signs) disc(steel,x+k*(w/2-4.7),-61,7.65,8.53,1.3);
  }
  panel(rubber,71,-62,5.8,10.66,18.6,36,7,.7);
  for(const y of [-52,-73]){
    disc(steel,71,y,4.94,5.99,6,6.8,8);
    disc(brass,71,y,3.73,5.04,4.65,4.65,6);
  }
  disc(rubber,-90,59,4.24,10.7,21,22,48);
  disc(shell,-90,59,3.33,4.35,19.68,20.63,48);
  panel(blue,-108,3,5.1,6.21,19,78,3.8,.35);
  for(const y of [-32,12,37]) screw(-110,y,5.03,true);
  box(print,-112,29,4.01,4.13,10.55,2.04);
  wire(red,[[-112,31,3.89],[-117,51,4.38],[-114,75,4.44],[-101,76,4.45]],.58);
  wire(rubber,[[-112,27,3.89],[-122,42,4.2],[-121,72,3.65],[-101,74,4.09]],.7);
  for(const n of signs) {
    wire(n===1?copper:rubber,[[71,-62+n*10.5,3.9],[63,-36+n*1.6,4.78],[23,-33+n*2.12,4.7],[6+n*2.39,-22,5.14],[5+n*2.31,26,4.93],[8+n*3.46,43,5.5],[-15+n*4.7,63,5.37],[-47+n*4.1,79,4.73]],1.06);
    disc(brass,-47+n*4.1,79,3.55,5.93,2.15);
  }

  // Une por material e conserva índices, UV e normais para o renderizador web.
  for(const [material,parts] of batches) {
    const count=parts.reduce((sum,g)=>sum+g.attributes.position.count,0);
    if(!count) continue;
    const merged=new T.BufferGeometry();
    for(const [k,n] of [['position',3],['normal',3],['uv',2]]) {
      const floats=new Float32Array(count*n);
      let start=0;
      for(const g of parts) {
        floats.set(g.attributes[k].array,start);
        start+=g.attributes[k].count*n;
      }
      merged.setAttribute(k,new T.BufferAttribute(floats,n));
    }
    const ids=[];
    let base=0;
    for(const g of parts) {
      const size=g.index?.count??g.attributes.position.count;
      for(let i=0;i<size;i++) ids.push(base+(g.index?g.index.array[i]:i));
      base+=g.attributes.position.count;
      g.dispose();
    }
    merged.setIndex(ids);
    merged.rotateY(Math.PI);
    const mesh=new T.Mesh(merged,material);
    mesh.castShadow=mesh.receiveShadow=true;
    out.add(mesh);
  }
  return out;
}
