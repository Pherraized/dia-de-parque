// Posiciones en píxeles sobre 1300x1445, georreferenciadas con los límites que publica el mapa oficial.
const BOUNDS={n:40.414669,e:-3.745639,s:40.408191,w:-3.753297},W=1300,H=1445;
const Z={maq:['Maquinismo','#D93A2B'],nat:['Naturaleza','#1B7F54'],tra:['Tranquilidad','#A03C8C'],nick:['Nickelodeon','#C96A00'],ser:['Servicios','#2C5D8F'],nav:['Navidad','#B8860B']};
// id, emoji, nombre, zona, x, y, intensidad(1-3), min cm, acompañado hasta cm, max cm, edad/nota, moja
const R=[
['abismo','🎢','Abismo','maq',670,418,3,135,0,200,'Mínimo 12 años.'],
['tarantula','🕷️','Tarántula','maq',699,330,3,120,0,195,''],
['tornado','🌪️','Tornado','maq',891,310,3,120,0,193,''],
['lanzadera','🚀','La Lanzadera','maq',612,480,3,120,0,195,''],
['maquina','🔨','La Máquina','maq',568,376,3,130,140,195,'Mínimo 8 años; de 8 a 10, acompañados.'],
['topspin','🙃','Top Spin','maq',507,435,3,140,0,195,'Mínimo 10 años.'],
['rotor','🎡','Rotor','maq',920,426,3,110,140,0,'Sube a 32 metros.'],
['tifon','🌀','Tifón','maq',862,501,3,120,0,195,'Menores de 8 años, acompañados.'],
['sillas','🪑','Sillas Voladoras','maq',995,451,2,105,120,0,'Mínimo 4 años.'],
['aserradero','🪵','Aserradero','maq',791,393,2,110,140,0,'',1],
['rapidos','🛟','Los Rápidos','nat',276,503,2,110,140,0,'',1],
['fiordos','🏰','Los Fiordos','nat',250,833,2,110,140,0,'Mínimo 8 años.',1],
['vertigo','🐭','Vértigo','nat',345,690,2,110,140,0,'Mínimo 6 años; de 6 a 10, acompañados.'],
['tnt','🧨','TNT Tren de la Mina','nat',217,910,2,100,120,195,'Mínimo 4 años; menores de 6, acompañados.'],
['tiovivo','🎠','Tiovivo','nat',319,778,1,0,110,0,''],
['starflyer','✨','Star Flyer','tra',637,799,3,120,140,0,'Las sillas más altas del parque.'],
['jungla','🦍','La Jungla','tra',674,676,1,0,140,0,'Paseo en barca.'],
['zeppelin','🎈','Zeppelin','tra',520,715,1,0,140,0,'Recorre el parque desde arriba.'],
['splash','💦','Splash Bash','nick',409,765,1,95,120,0,'Mínimo 3 años.',1],
['herospin','🦸','Hero Spin','nick',324,841,1,90,140,0,''],
['patrulla','🐶','Patrulla Canina','nick',258,927,1,90,120,0,''],
['diego','🚌','Al Bosque con Diego','nick',214,973,1,0,105,0,''],
['globos','🎐','Los Globos Locos','nick',258,973,1,0,90,0,'Menores de 4 años, acompañados.'],
['choque','🚗','Coches de Choque Rugrats','nick',168,1013,1,90,100,140,''],
['dora','🚙','La Aventura de Dora','nick',296,1035,1,90,130,0,''],
['magneto','🧲','Magneto de Jimmy Neutron','nick',234,1050,1,0,90,0,'Menores de 1,20 m, en asientos centrales.'],
['padrinos','🛩️','Padrinos Voladores','nick',103,1011,1,0,105,0,''],
['tmnt','🐢','TMNT Licencia para Conducir','nick',176,1115,1,105,0,140,''],
['cazamedusas','🪼','Cazamedusas de Patricio','nick',217,1100,1,0,120,0,''],
['nickexpress','🚂','Nickelodeon Express','nick',258,1180,1,0,120,0,'']
].map(a=>({id:a[0],e:a[1],n:a[2],z:a[3],x:a[4],y:a[5],i:a[6],min:a[7],ac:a[8],max:a[9],t:a[10],wet:!!a[11]}));
const S=[
['principal','🚪','Puerta Principal',444,313],['batan','🚪','Puerta Batán',215,1285],
['atencion','⛑️','Botiquín, información y consignas',345,435],
['wc1','🚻','Aseos de la entrada',330,410],['wc2','🚻','Aseos de Abismo',766,489],['wc3','🚻','Aseos del Simulador',607,574],
['wc4','🚻','Aseos junto a Star Flyer',800,824],['wc6','🚻','Aseos de Los Fiordos',262,745],['wc5','🚻','Aseos de Nickelodeon',231,1009],
['burger','🍔','Burger King',534,807],['dominos','🍕',"Domino's Pizza",862,460],['buffet','🍽️','Buffet Gran Avenida',478,624],['nickcafe','🥪','Nickelodeon Café',229,1163],
['teatro','🎭','Gran Teatro Auditorio',407,915]
].map(a=>({id:a[0],e:a[1],n:a[2],z:'ser',x:a[3],y:a[4],s:1}));
// Horario oficial de diciembre de 2026 (PDF del parque, actualizado el 29/12/2026)
const N=[['escenario','🎤','Escenario Nickelodeon',229,1145],['pina','🍍','Nickelodeon Shop',292,1108],['cascadas','🌌','Avenida de las Cascadas',528,590],['reyes','👑','Reyes Magos, junto a Tifón',815,512],['twd','🧟','Walking Dead, Plaza Star Flyer',734,752],['noel','🎅','Encuentro con Papá Noel',593,530]].map(a=>({id:a[0],e:a[1],n:a[2],z:'nav',x:a[3],y:a[4],s:1}));
const SHOWS=[
['🎅','La Última Carta a Papá Noel','teatro',['16:30','18:00']],
['🌌','Lumina Aeterna','cascadas',['20:40']],
['🎉','Desfile Nickelodeon','starflyer',['15:00']],
['🧟','The Walking Dead Experience','twd',[['16:00','19:30']],'Pasaje de terror. Pregunta allí la edad mínima y si se paga aparte.'],
['👑','El Secreto de los Reyes Magos','reyes',[['13:00','15:00'],['16:00','20:15']]],
['🎤','Meet & Greet Nickelodeon','escenario',['14:00','16:00','17:00','18:00','19:00','20:00']],
['⭐','Piña: Patricio Estrella','pina',[['16:00','17:50']]],
['🧽','Piña: Bob Esponja','pina',[['18:00','20:20']]]
].map(a=>({e:a[0],n:a[1],at:a[2],h:a[3],t:a[4]||''}));
const ALL=[...R,...S,...N];
