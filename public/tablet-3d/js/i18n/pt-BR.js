// Textos do visualizador 3D do tablet industrial (pt-BR, referência).
// en/es/zh-CN seguem exatamente a mesma estrutura. Limites de alegação:
// homologação em andamento, câmeras não incluídas, RTK dependente de sinal.
export default {
 lang:'pt-BR',
 title:'Tablet industrial em 3D · Minefy',
 description:'Explore a tela, a eletrônica, as interfaces e a montagem do tablet industrial Minefy em uma vista explodida interativa.',
 ui:{
  division:'Mineração',gallery:'Acessórios',sheet:'Ficha técnica',explore:'Explorar tablet',modelRegion:'Modelo do tablet',
  cameraGroup:'Posição da câmera',front:'Frente',open:'Explodida',back:'Traseira',
  reset:'Restaurar vista da seção',expand:'Ampliar modelo',reduce:'Voltar à página',
  poster:'Vista explodida ilustrativa do tablet',canvas:'Modelo do tablet',
  fold:'Montar',foldAria:'Montar tablet',unfold:'Separar',unfoldAria:'Separar camadas',split:'Separação das camadas',splitValue:'% de abertura',
  drag:'Arraste para girar',fallback:'Vista estática · selecione uma seção para mudar de imagem.',
  details:'Detalhes do produto',field:'Tecnologia embarcada',heading:'Tablet industrial',lead:'Explore as camadas e as conexões do tablet.',
  prev:'Seção anterior',nextPrefix:'Próxima seção · ',sections:'Funcionalidades',
  footLeft:'Vista 3D ilustrativa · disposição interna aproximada',footRight:'Homologação na Anatel em andamento',
  noscript:'Ative o JavaScript para explorar o tablet em 3D.',close:'Fechar',see:'Ver ',
  keys:' Use as setas para girar e a tecla Início para restaurar.',
  prevPhoto:'Foto anterior',nextPhoto:'Próxima foto',
  viewAlt:{front:'Frente do tablet',back:'Painel de conexões do tablet',open:'Tablet em vista explodida'},
  sheetFoot:'Especificações declaradas para esta configuração. O desempenho do RTK depende das condições de recepção e do serviço de correção. As ilustrações mostram a função das peças e a disposição aproximada dos componentes. Homologação na Anatel em andamento.'
 },
 next:['Visão geral','Ver tela','Processador','Conexões','GNSS e RTK','Energia','Porta A','Porta B','Montagem'],
 related:['','antena RTK','chicotes','adaptador','suportes','','câmeras'],
 rear:['Energia','Porta A','Porta B','Antenas','Montagem'],
 chapters:[
  {short:'Visão geral',title:'Tablet industrial',eyebrow:'Tecnologia embarcada',
   text:'O tablet reúne na cabine a posição da máquina, os dados da rede CAN e o vídeo de câmeras compatíveis.',
   facts:[['Tela IPS','1.200 nits'],['Posicionamento','GNSS · RTK via rede opcional'],['Integração','2 × CAN · 4 × AHD']],
   alt:'Vista explodida com protetor, tela, estrutura, placas eletrônicas e carcaça traseira.',
   pins:['Tela IPS','Placa principal','Interfaces']},
  {short:'Tela',title:'Leitura sob o sol',eyebrow:'Tela e proteção',
   text:'O painel IPS multitoque alcança 1.200 nits de brilho declarados para facilitar a leitura na cabine. O protetor IK07 fica à frente do vidro.',
   facts:[['Resolução','1.280 × 800 px'],['Formato','16∶10'],['Protetor de tela','IK07']],
   alt:'Tela com a arte da Minefy e protetor de impacto separado do painel.',
   pins:['Protetor IK07','Painel IPS']},
  {short:'Processador',title:'Placa principal',eyebrow:'Processamento',
   text:'O processador de oito núcleos executa os aplicativos de bordo. O cartão microSD permite ampliar o espaço para mapas e registros locais.',
   facts:[['Processador','8 núcleos · até 2 GHz'],['Memória RAM','4 GB'],['Armazenamento','64 GB · microSD até 1 TB']],
   alt:'Detalhe ilustrativo da placa principal, dos circuitos e do supercapacitor.',
   pins:['Circuitos de bordo','Supercapacitor']},
  {short:'Conectividade',title:'Conexão em campo',eyebrow:'Redes e identificação',
   text:'O 4G com eSIM conecta a cabine à rede móvel. O NFC permite ler cartões compatíveis por aproximação, e o Bluetooth conecta periféricos.',
   facts:[['Rede móvel','4G com eSIM'],['Wi-Fi','2,4 e 5 GHz'],['Curta distância','NFC · Bluetooth']],
   alt:'Detalhe da antena de proximidade na parte superior da placa.',
   pins:['Antena NFC','Placa principal']},
  {short:'GNSS e RTK',title:'Posição da máquina',eyebrow:'GNSS e RTK',
   text:'O receptor GNSS usa correções RTK via rede, um módulo opcional desta configuração, para refinar a posição. A precisão depende do sinal de satélite, da conexão e do serviço de correção.',
   facts:[['Correções','RTK via rede · opcional'],['Antena','Externa'],['Cabo da antena','5 m']],
   alt:'Traseira com destaque para as duas conexões de antena.',
   pins:['Antenas']},
  {short:'Energia',title:'Energia de bordo',eyebrow:'Alimentação e ignição',
   text:'O sinal ACC informa quando a ignição muda de estado. Se a alimentação for interrompida, o supercapacitor ajuda a preservar os dados.',
   facts:[['Entrada','8 a 36 V CC'],['Saída de energia','Até 2 A'],['Adaptador','12 V CC']],
   alt:'Conector dedicado à alimentação, à esquerda das portas de dados.',
   pins:['Alimentação']},
  {short:'Porta A',title:'Dados do veículo',eyebrow:'Porta A',
   text:'O chicote A liga o tablet à rede CAN e aos equipamentos seriais. Dos sete pontos GPIO, quatro são entradas fixas e três são configuráveis por software.',
   facts:[['Rede veicular','1 × CAN'],['Seriais','2 × RS-232 · 1 × RS-485'],['Sinais digitais','7 × GPIO']],
   alt:'Traseira com o conector multipinos da porta A em destaque.',
   pins:['Porta A','Porta B']},
  {short:'Porta B',title:'Vídeo e rede',eyebrow:'Porta B',
   text:'O chicote B recebe vídeo de até quatro câmeras AHD compatíveis, que não acompanham o tablet. Também oferece um segundo canal CAN e conexão Ethernet por cabo.',
   facts:[['Entradas de vídeo','4 × AHD · 720p ou 1080p'],['Rede veicular','1 × CAN adicional'],['Ethernet','1 × RJ45 · 10/100 Mb/s']],
   alt:'Traseira com a porta B destacada entre a porta A e os terminais de antena.',
   pins:['Porta A','Porta B']},
  {short:'Montagem',title:'Ajuste na cabine',eyebrow:'Fixação',
   text:'A fixação traseira recebe um braço articulado para ajustar o ângulo da tela ao posto do operador. A escolha da base depende da estrutura da cabine.',
   facts:[['Fixação','VESA 75 mm'],['Dimensões','273 × 183 × 49 mm'],['Carcaça','IP67 declarado']],
   alt:'Painel traseiro, grelhas laterais e área de fixação do suporte.',
   pins:['Fixação traseira']}
 ],
 gallery:[
  ['Kit de instalação','Composição ilustrativa dos acessórios de cabine. A base de fixação varia de acordo com a instalação.'],
  ['Antena RTK','O cabo de 5 m permite instalar a antena externa em um ponto com vista do céu.'],
  ['Chicotes A e B','Os conectores dos chicotes distribuem as ligações de vídeo, rede e sinais da máquina.'],
  ['Adaptador de 12 V','Fonte externa de 12 V CC. A alimentação no veículo usa um chicote dedicado com entrada, saída e ACC.'],
  ['Base circular','Exemplo de braço articulado com bases circulares para fixação por parafusos. A base é definida por instalação.'],
  ['Base para tubo','Alternativa de instalação com dois grampos em U. As duas bases representam opções de montagem.'],
  ['Exemplos de câmeras','Exemplos ilustrativos de periféricos. A configuração contempla quatro cabos de vídeo AHD; as câmeras não estão incluídas. Consulte a disponibilidade.']
 ],
 specs:[
  ['Tela e sistema',[
   ['Painel','IPS multitoque · 1.280 × 800 px · 1.200 nits declarados'],['Proteção frontal','Protetor de tela IK07'],['Processador','64 bits · 8 núcleos · até 2 GHz'],['Memória e armazenamento','4 GB de RAM · 64 GB internos · microSD até 1 TB']]],
  ['Localização e comunicação',[
   ['Posicionamento','GNSS com módulo RTK opcional via rede · antena externa com cabo de 5 m'],['Conexões','4G com eSIM · Wi-Fi de 2,4 e 5 GHz · Bluetooth · NFC'],['Sensores','Acelerômetro, giroscópio, bússola e sensor de luz ambiente']]],
  ['Integração veicular',[
   ['Chicote A','2 × RS-232 · 1 × CAN · 1 × RS-485 · 7 × GPIO, com 4 entradas fixas e 3 linhas configuráveis'],['Chicote B','4 entradas AHD de 720p ou 1080p · 1 × CAN · 1 × RJ45 10/100 Mb/s'],['Portas laterais','USB-A e USB-C de uso alternado · áudio de 3,5 mm · microSD e nano-SIM'],['Áudio','Microfone integrado e alto-falante de 2 W']]],
  ['Alimentação e montagem',[
   ['Alimentação','8 a 36 V CC · saída de até 2 A · ACC · supercapacitor'],['Adaptador externo','12 V CC'],['Corpo','273 × 183 × 49 mm · 1,6 kg · IP67 declarado'],['Temperatura de operação','−10 a 65 °C'],['Montagem','VESA 75 mm e suporte articulado']]]
 ]
};
