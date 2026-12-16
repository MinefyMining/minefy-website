// Textos del visor 3D de la tableta industrial (es, español neutro latinoamericano).
// Misma estructura que pt-BR (referencia). Límites de afirmación:
// homologación en curso, cámaras no incluidas, RTK dependiente de la señal.
export default {
 lang:'es',
 title:'Tableta industrial en 3D · Minefy',
 description:'Explore la pantalla, la electrónica, las interfaces y el montaje de la tableta industrial Minefy en una vista explosionada interactiva.',
 ui:{
  division:'Minería',gallery:'Accesorios',sheet:'Ficha técnica',explore:'Explorar la tableta',modelRegion:'Modelo de la tableta',
  cameraGroup:'Posición de la cámara',front:'Frente',open:'Explosionada',back:'Posterior',
  reset:'Restablecer vista de la sección',expand:'Ampliar modelo',reduce:'Volver a la página',
  poster:'Vista explosionada ilustrativa de la tableta',canvas:'Modelo de la tableta',
  fold:'Ensamblar',foldAria:'Ensamblar la tableta',unfold:'Separar',unfoldAria:'Separar capas',split:'Separación de capas',splitValue:'% de apertura',
  drag:'Arrastre para girar',fallback:'Vista estática · seleccione una sección para cambiar la imagen.',
  details:'Detalles del producto',field:'Tecnología embarcada',heading:'Tableta industrial',lead:'Explore las capas y las conexiones de la tableta.',
  prev:'Sección anterior',nextPrefix:'Siguiente sección · ',sections:'Funcionalidades',
  footLeft:'Vista 3D ilustrativa · disposición interna aproximada',footRight:'Homologación ante Anatel en curso',
  noscript:'Active JavaScript para explorar la tableta en 3D.',close:'Cerrar',see:'Ver ',
  keys:' Use las flechas para girar y la tecla Inicio para restablecer.',
  prevPhoto:'Foto anterior',nextPhoto:'Foto siguiente',
  viewAlt:{front:'Frente de la tableta',back:'Panel de conexiones de la tableta',open:'Tableta en vista explosionada'},
  sheetFoot:'Especificaciones declaradas para esta configuración. El desempeño del RTK depende de las condiciones de recepción y del servicio de corrección. Las ilustraciones muestran la función de las piezas y la disposición aproximada de los componentes. Homologación ante Anatel en curso.'
 },
 next:['Visión general','Ver pantalla','Procesador','Conexiones','GNSS y RTK','Energía','Puerto A','Puerto B','Montaje'],
 related:['','antena RTK','arneses','adaptador','soportes','','cámaras'],
 rear:['Energía','Puerto A','Puerto B','Antenas','Montaje'],
 chapters:[
  {short:'Visión general',title:'Tableta industrial',eyebrow:'Tecnología embarcada',
   text:'La tableta reúne en la cabina la posición de la máquina, los datos de la red CAN y el video de cámaras compatibles.',
   facts:[['Pantalla IPS','1.200 nits'],['Posicionamiento','GNSS · RTK por red opcional'],['Integración','2 × CAN · 4 × AHD']],
   alt:'Vista explosionada con protector, pantalla, estructura, placas electrónicas y carcasa posterior.',
   pins:['Pantalla IPS','Placa principal','Interfaces']},
  {short:'Pantalla',title:'Legible bajo el sol',eyebrow:'Pantalla y protección',
   text:'El panel IPS multitáctil alcanza 1.200 nits de brillo declarados para facilitar la lectura en la cabina. El protector IK07 se ubica delante del vidrio.',
   facts:[['Resolución','1.280 × 800 px'],['Formato','16∶10'],['Protector de pantalla','IK07']],
   alt:'Pantalla con el arte de Minefy y el protector de impacto separado del panel.',
   pins:['Protector IK07','Panel IPS']},
  {short:'Procesador',title:'Placa principal',eyebrow:'Procesamiento',
   text:'El procesador de ocho núcleos ejecuta las aplicaciones a bordo. La tarjeta microSD permite ampliar el espacio para mapas y registros locales.',
   facts:[['Procesador','8 núcleos · hasta 2 GHz'],['Memoria RAM','4 GB'],['Almacenamiento','64 GB · microSD hasta 1 TB']],
   alt:'Detalle ilustrativo de la placa principal, los circuitos y el supercapacitor.',
   pins:['Circuitos a bordo','Supercapacitor']},
  {short:'Conectividad',title:'Conexión en campo',eyebrow:'Redes e identificación',
   text:'El 4G con eSIM conecta la cabina a la red móvil. El NFC permite leer tarjetas compatibles por proximidad, y el Bluetooth conecta periféricos.',
   facts:[['Red móvil','4G con eSIM'],['Wi-Fi','2,4 y 5 GHz'],['Corto alcance','NFC · Bluetooth']],
   alt:'Detalle de la antena de proximidad en la parte superior de la placa.',
   pins:['Antena NFC','Placa principal']},
  {short:'GNSS y RTK',title:'Posición de la máquina',eyebrow:'GNSS y RTK',
   text:'El receptor GNSS usa correcciones RTK por red, un módulo opcional de esta configuración, para refinar la posición. La precisión depende de la señal satelital, de la conexión y del servicio de corrección.',
   facts:[['Correcciones','RTK por red · opcional'],['Antena','Externa'],['Cable de antena','5 m']],
   alt:'Parte posterior con las dos conexiones de antena destacadas.',
   pins:['Antenas']},
  {short:'Energía',title:'Energía a bordo',eyebrow:'Alimentación y encendido',
   text:'La señal ACC indica cuándo cambia el estado del encendido. Si se interrumpe la alimentación, el supercapacitor ayuda a preservar los datos.',
   facts:[['Entrada','8 a 36 V CC'],['Salida de energía','Hasta 2 A'],['Adaptador','12 V CC']],
   alt:'Conector dedicado a la alimentación, a la izquierda de los puertos de datos.',
   pins:['Alimentación']},
  {short:'Puerto A',title:'Datos del vehículo',eyebrow:'Puerto A',
   text:'El arnés A conecta la tableta a la red CAN y a los equipos seriales. De los siete puntos GPIO, cuatro son entradas fijas y tres se configuran por software.',
   facts:[['Red vehicular','1 × CAN'],['Seriales','2 × RS-232 · 1 × RS-485'],['Señales digitales','7 × GPIO']],
   alt:'Parte posterior con el conector multipín del puerto A destacado.',
   pins:['Puerto A','Puerto B']},
  {short:'Puerto B',title:'Video y red',eyebrow:'Puerto B',
   text:'El arnés B recibe video de hasta cuatro cámaras AHD compatibles, que no se incluyen con la tableta. También ofrece un segundo canal CAN y conexión Ethernet por cable.',
   facts:[['Entradas de video','4 × AHD · 720p o 1080p'],['Red vehicular','1 × CAN adicional'],['Ethernet','1 × RJ45 · 10/100 Mb/s']],
   alt:'Parte posterior con el puerto B destacado entre el puerto A y los terminales de antena.',
   pins:['Puerto A','Puerto B']},
  {short:'Montaje',title:'Ajuste en la cabina',eyebrow:'Fijación',
   text:'La fijación posterior admite un brazo articulado para ajustar el ángulo de la pantalla al puesto del operador. La elección de la base depende de la estructura de la cabina.',
   facts:[['Fijación','VESA 75 mm'],['Dimensiones','273 × 183 × 49 mm'],['Carcasa','IP67 declarado']],
   alt:'Panel posterior, rejillas laterales y área de fijación del soporte.',
   pins:['Fijación posterior']}
 ],
 gallery:[
  ['Kit de instalación','Composición ilustrativa de los accesorios de cabina. La base de fijación varía según la instalación.'],
  ['Antena RTK','El cable de 5 m permite instalar la antena externa en un punto con vista al cielo.'],
  ['Arneses A y B','Los conectores de los arneses distribuyen las conexiones de video, red y señales de la máquina.'],
  ['Adaptador de 12 V','Fuente externa de 12 V CC. La alimentación en el vehículo usa un arnés dedicado con entrada, salida y ACC.'],
  ['Base circular','Ejemplo de brazo articulado con bases circulares para fijación con tornillos. La base se define según la instalación.'],
  ['Base para tubo','Alternativa de instalación con dos abrazaderas en U. Ambas bases representan opciones de montaje.'],
  ['Ejemplos de cámaras','Ejemplos ilustrativos de periféricos. La configuración contempla cuatro cables de video AHD; las cámaras no están incluidas. Consulte la disponibilidad.']
 ],
 specs:[
  ['Pantalla y sistema',[
   ['Panel','IPS multitáctil · 1.280 × 800 px · 1.200 nits declarados'],['Protección frontal','Protector de pantalla IK07'],['Procesador','64 bits · 8 núcleos · hasta 2 GHz'],['Memoria y almacenamiento','4 GB de RAM · 64 GB internos · microSD hasta 1 TB']]],
  ['Localización y comunicación',[
   ['Posicionamiento','GNSS con módulo RTK opcional por red · antena externa con cable de 5 m'],['Conexiones','4G con eSIM · Wi-Fi de 2,4 y 5 GHz · Bluetooth · NFC'],['Sensores','Acelerómetro, giroscopio, brújula y sensor de luz ambiental']]],
  ['Integración vehicular',[
   ['Arnés A','2 × RS-232 · 1 × CAN · 1 × RS-485 · 7 × GPIO, con 4 entradas fijas y 3 líneas configurables'],['Arnés B','4 entradas AHD de 720p o 1080p · 1 × CAN · 1 × RJ45 10/100 Mb/s'],['Puertos laterales','USB-A y USB-C de uso alternado · audio de 3,5 mm · microSD y nano-SIM'],['Audio','Micrófono integrado y altavoz de 2 W']]],
  ['Alimentación y montaje',[
   ['Alimentación','8 a 36 V CC · salida de hasta 2 A · ACC · supercapacitor'],['Adaptador externo','12 V CC'],['Cuerpo','273 × 183 × 49 mm · 1,6 kg · IP67 declarado'],['Temperatura de operación','−10 a 65 °C'],['Montaje','VESA 75 mm y soporte articulado']]]
 ]
};
