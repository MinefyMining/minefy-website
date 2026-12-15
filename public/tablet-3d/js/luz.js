// Finish variation in object space keeps fine texture locked to each rigid layer.
export function acabamento(layers) {
 const processed=new Set();
 layers.forEach((parent,i)=>parent.traverse(o=>{
   if(!o.isMesh)return;
   const m=o.material;
   if(!m.isMeshStandardMaterial||processed.has(m)||m.transparent)return;
   processed.add(m);
   const isPCB=i===3||i===4;
   const factor=isPCB?1:0;
   m.customProgramCacheKey=()=> 'acabamento_'+factor;
   m.onBeforeCompile=s=>{
     s.vertexShader='varying vec3 vPiece;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vPiece=position;');
     s.fragmentShader='varying vec3 vPiece;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
       vec3 loc=vPiece;
       float g=loc.x*0.0047+loc.y*0.003;
       float bounce=exp(-pow(abs(g+0.31)*4.7,2.0));
       float gradient=.61+.34*smoothstep(-.42,.61,loc.y/185.0)+.3*bounce;
       float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.005837))));
       gradient*=.955+.09*grain;
       float edgeV=1.-.155*smoothstep(.79,1.,length(loc.xy/vec2(159.,120.)));
       float brdf=clamp(max(max(outgoingLight.r,outgoingLight.g),outgoingLight.b),0.,1.);
       vec3 aura=mix(vec3(.83,.9,1.03),vec3(1.12,1.,.83),smoothstep(-.1,.65,g));
       outgoingLight*=mix(vec3(.49),vec3(.96),smoothstep(.0,.18,brdf)) * (edgeV*gradient)*aura;
       if(${factor}.0>0.5){
         outgoingLight*=1.21;
       }else {
         float soft=exp(-pow(abs(g+.45)*7.,2.));
         float glint=exp(-pow(abs(g-.47)*16.,2.));
         outgoingLight+=vec3(.62,.76,1.)*soft*.012+vec3(1.,.81,.57)*glint*.008;
       }
       #include <opaque_fragment>
     `)
   }
 }));
}
