// Industrial tablet 3D viewer copy (en, US English).
// Same structure as pt-BR (reference). Claim limits:
// homologation in progress, cameras not included, RTK depends on signal.
export default {
 lang:'en',
 title:'Industrial tablet in 3D · Minefy',
 description:'Explore the display, electronics, interfaces and mounting of the Minefy industrial tablet in an interactive exploded view.',
 ui:{
  division:'Mining',gallery:'Accessories',sheet:'Specifications',explore:'Explore the tablet',modelRegion:'Tablet model',
  cameraGroup:'Camera position',front:'Front',open:'Exploded',back:'Rear',
  reset:'Reset section view',expand:'Expand model',reduce:'Back to page',
  poster:'Illustrative exploded view of the tablet',canvas:'Tablet model',
  fold:'Assemble',foldAria:'Assemble tablet',unfold:'Separate',unfoldAria:'Separate layers',split:'Layer separation',splitValue:'% open',
  drag:'Drag to rotate',fallback:'Static view · select a section to change the image.',
  details:'Product details',field:'Onboard technology',heading:'Industrial tablet',lead:'Explore the tablet’s layers and connections.',
  prev:'Previous section',nextPrefix:'Next section · ',sections:'Features',
  footLeft:'Illustrative 3D view · approximate internal layout',footRight:'Anatel homologation in progress',
  noscript:'Enable JavaScript to explore the tablet in 3D.',close:'Close',see:'See ',
  keys:' Use the arrow keys to rotate and the Home key to reset.',
  prevPhoto:'Previous photo',nextPhoto:'Next photo',
  viewAlt:{front:'Front of the tablet',back:'Tablet connection panel',open:'Tablet in exploded view'},
  sheetFoot:'Declared specifications for this configuration. RTK performance depends on reception conditions and the correction service. Illustrations show the role of each part and the approximate layout of components. Anatel homologation in progress.'
 },
 next:['Overview','See display','Processor','Connections','GNSS and RTK','Power','Port A','Port B','Mounting'],
 related:['','RTK antenna','harnesses','adapter','mounts','','cameras'],
 rear:['Power','Port A','Port B','Antennas','Mounting'],
 chapters:[
  {short:'Overview',title:'Industrial tablet',eyebrow:'Onboard technology',
   text:'The tablet brings the machine’s position, CAN network data and video from compatible cameras together in the cab.',
   facts:[['IPS display','1,200 nits'],['Positioning','GNSS · optional network RTK'],['Integration','2 × CAN · 4 × AHD']],
   alt:'Exploded view with screen protector, display, frame, circuit boards and rear housing.',
   pins:['IPS display','Main board','Interfaces']},
  {short:'Display',title:'Readable in sunlight',eyebrow:'Display and protection',
   text:'The multi-touch IPS panel reaches a declared 1,200 nits of brightness for easier reading in the cab. The IK07 protector sits in front of the glass.',
   facts:[['Resolution','1,280 × 800 px'],['Aspect ratio','16∶10'],['Screen protector','IK07']],
   alt:'Display showing Minefy artwork, with the impact protector separated from the panel.',
   pins:['IK07 protector','IPS panel']},
  {short:'Processor',title:'Main board',eyebrow:'Processing',
   text:'The eight-core processor runs the onboard apps. A microSD card expands storage for maps and local logs.',
   facts:[['Processor','8 cores · up to 2 GHz'],['RAM','4 GB'],['Storage','64 GB · microSD up to 1 TB']],
   alt:'Illustrative detail of the main board, circuitry and supercapacitor.',
   pins:['Onboard circuitry','Supercapacitor']},
  {short:'Connectivity',title:'Connected in the field',eyebrow:'Networks and identification',
   text:'4G with eSIM links the cab to the mobile network. NFC reads compatible cards by proximity, and Bluetooth connects peripherals.',
   facts:[['Mobile network','4G with eSIM'],['Wi-Fi','2.4 and 5 GHz'],['Short range','NFC · Bluetooth']],
   alt:'Detail of the proximity antenna at the top of the board.',
   pins:['NFC antenna','Main board']},
  {short:'GNSS and RTK',title:'Machine position',eyebrow:'GNSS and RTK',
   text:'The GNSS receiver uses network RTK corrections, an optional module in this configuration, to refine the position. Accuracy depends on satellite signal, connectivity and the correction service.',
   facts:[['Corrections','Network RTK · optional'],['Antenna','External'],['Antenna cable','5 m']],
   alt:'Rear view highlighting the two antenna connectors.',
   pins:['Antennas']},
  {short:'Power',title:'Onboard power',eyebrow:'Power and ignition',
   text:'The ACC signal reports when the ignition changes state. If power is interrupted, the supercapacitor helps preserve data.',
   facts:[['Input','8 to 36 V DC'],['Power output','Up to 2 A'],['Adapter','12 V DC']],
   alt:'Dedicated power connector, to the left of the data ports.',
   pins:['Power']},
  {short:'Port A',title:'Vehicle data',eyebrow:'Port A',
   text:'Harness A connects the tablet to the CAN network and serial equipment. Of the seven GPIO lines, four are fixed inputs and three are software-configurable.',
   facts:[['Vehicle network','1 × CAN'],['Serial','2 × RS-232 · 1 × RS-485'],['Digital signals','7 × GPIO']],
   alt:'Rear view with the Port A multi-pin connector highlighted.',
   pins:['Port A','Port B']},
  {short:'Port B',title:'Video and network',eyebrow:'Port B',
   text:'Harness B takes video from up to four compatible AHD cameras, which are not included with the tablet. It also provides a second CAN channel and wired Ethernet.',
   facts:[['Video inputs','4 × AHD · 720p or 1080p'],['Vehicle network','1 × additional CAN'],['Ethernet','1 × RJ45 · 10/100 Mb/s']],
   alt:'Rear view with Port B highlighted between Port A and the antenna terminals.',
   pins:['Port A','Port B']},
  {short:'Mounting',title:'Fit to the cab',eyebrow:'Mounting',
   text:'The rear mount accepts an articulating arm to adjust the screen angle to the operator’s position. The choice of base depends on the cab structure.',
   facts:[['Mount','VESA 75 mm'],['Dimensions','273 × 183 × 49 mm'],['Housing','Declared IP67']],
   alt:'Rear panel, side vents and mounting area for the bracket.',
   pins:['Rear mount']}
 ],
 gallery:[
  ['Installation kit','Illustrative arrangement of the cab accessories. The mounting base varies by installation.'],
  ['RTK antenna','The 5 m cable lets the external antenna be installed at a point with a clear view of the sky.'],
  ['Harnesses A and B','The harness connectors distribute the video, network and machine signal connections.'],
  ['12 V adapter','External 12 V DC power supply. In-vehicle power uses a dedicated harness with input, output and ACC.'],
  ['Round base','Example of an articulating arm with round bases for bolt-on mounting. The base is defined per installation.'],
  ['Pipe mount','Alternative installation with two U-bolts. Both bases represent mounting options.'],
  ['Camera examples','Illustrative examples of peripherals. The configuration includes four AHD video cables; cameras are not included. Ask about availability.']
 ],
 specs:[
  ['Display and system',[
   ['Panel','Multi-touch IPS · 1,280 × 800 px · 1,200 nits declared'],['Front protection','IK07 screen protector'],['Processor','64-bit · 8 cores · up to 2 GHz'],['Memory and storage','4 GB RAM · 64 GB internal · microSD up to 1 TB']]],
  ['Location and communication',[
   ['Positioning','GNSS with optional network RTK module · external antenna with 5 m cable'],['Connections','4G with eSIM · 2.4 and 5 GHz Wi-Fi · Bluetooth · NFC'],['Sensors','Accelerometer, gyroscope, compass and ambient light sensor']]],
  ['Vehicle integration',[
   ['Harness A','2 × RS-232 · 1 × CAN · 1 × RS-485 · 7 × GPIO, with 4 fixed inputs and 3 configurable lines'],['Harness B','4 AHD inputs at 720p or 1080p · 1 × CAN · 1 × RJ45 10/100 Mb/s'],['Side ports','USB-A and USB-C (one at a time) · 3.5 mm audio · microSD and nano-SIM'],['Audio','Built-in microphone and 2 W speaker']]],
  ['Power and mounting',[
   ['Power','8 to 36 V DC · output up to 2 A · ACC · supercapacitor'],['External adapter','12 V DC'],['Body','273 × 183 × 49 mm · 1.6 kg · declared IP67'],['Operating temperature','−10 to 65 °C'],['Mounting','VESA 75 mm and articulating bracket']]]
 ]
};
