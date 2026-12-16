// Geometria das notas do modelo: camada, ponto local, posição do rótulo e capítulo de destino.
// Os textos ficam em ./i18n/<idioma>.js, na mesma ordem.
// Layers 0–5: protetor, LCD, estrutura, placa principal, placa de interfaces, tampa traseira.
export const chapters=[
 {icon:'layers',img:'explodida',pins:[[1,[-82,54,1.5],.125,.166,1],[3,[-35,36,3],.418,.074,2],[4,[44,-4,1.7],.787,.884,6]]},
 {icon:'display',img:'protetor',pins:[[0,[-112,73,.72],.23,.075],[1,[74,-46,1.4],.81,.93]]},
 {icon:'chip',img:'principal',pins:[[3,[8,-5,3],.45,.094],[3,[52,31,9],.812,.13,5]]},
 {icon:'wifi',img:'principal',pins:[[3,[52,60,3.4],.77,.082],[3,[-71,-23,2],.20,.904,2]]},
 {icon:'pin',img:'traseira',extra:1,pins:[[5,[-71,-52,-32],.84,.93]]},
 {icon:'bolt',img:'conexoes',extra:3,pins:[[5,[92,-61,-34],.21,.937]]},
 {icon:'plug',img:'conexoes',extra:2,pins:[[5,[38,-61,-34],.29,.935],[5,[-26,-61,-34],.63,.935,7]]},
 {icon:'camera',img:'conexoes',extra:6,pins:[[5,[38,-61,-34],.29,.941,6],[5,[-26,-61,-34],.61,.941]]},
 {icon:'fix',img:'traseira',extra:4,pins:[[5,[0,3,-19],.52,.081]]}
];
export const gallery=['kit','antena','chicotes','energia','suporte','abracadeira','cameras'];
export const rearPins=[[5,[92,-61,-34],.14,.924,5],[5,[38,-61,-34],.36,.924,6],[5,[-26,-61,-34],.613,.924,7],[5,[-71,-52,-32],.84,.924,4],[5,[0,3,-19],.57,.066,8]];
