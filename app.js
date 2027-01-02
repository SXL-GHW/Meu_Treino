const $ = (selector) => document.querySelector(selector);
const safeRead = (key, fallback) => {
  try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : fallback; }
  catch { return fallback; }
};
const uid = (prefix='ex') => `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2,7)}`;

// Integração Google Drive adiada na PWA; será retomada na versão nativa Android.
const GOOGLE_DRIVE_BACKUP_ENABLED = false;

const ex = (uidValue, name, series, reps, muscle, rest, tip, image, kind='strength') => ({uid:uidValue,name,series,reps,muscle,rest,tip,image,kind,individual:false});
const day = (id,name,sub,focus,items,color='#55a8ff') => ({id,name,sub,focus,items,color,duration:'~ 60 min'});

const DEFAULT_WORKOUTS = [
 day(1,'Superiores A','Peito, costas, ombros, bíceps e tríceps','Força e volume de membros superiores.',[
  ex('d1-e1','Supino reto (máquina)',3,'10–12','Peito','45–75 s','Mantenha as escápulas apoiadas e empurre sem travar os cotovelos.','chest-press'),
  ex('d1-e2','Puxada frontal (pegada aberta)',3,'10–12','Costas','45–75 s','Puxe a barra em direção à parte alta do peito, sem balançar o tronco.','lat-pulldown'),
  ex('d1-e3','Remada baixa (cabo)',3,'12','Costas','45–75 s','Puxe os cotovelos para trás e controle a volta.','seated-row'),
  ex('d1-e4','Supino inclinado (halteres)',3,'12','Peito','45–75 s','Desça os halteres com controle e mantenha os punhos alinhados.','incline-press'),
  ex('d1-e5','Elevação lateral (ombros)',3,'15','Ombros','45–75 s','Eleve até a linha dos ombros sem impulso.','lateral-raise'),
  ex('d1-e6','Tríceps na polia (corda)',3,'12','Tríceps','45–75 s','Mantenha os cotovelos próximos ao tronco.','triceps-pushdown'),
  ex('d1-e7','Rosca direta (bíceps)',3,'12','Bíceps','45–75 s','Evite balançar o corpo e controle a descida.','barbell-curl'),
  ex('d1-e8','Rosca de punho (barra ou halteres)',3,'15','Antebraço • flexores','45–60 s','Apoie os antebraços nas coxas, deixe os punhos livres e flexione somente os punhos.','wrist-curl')
 ],'#55a8ff'),
 day(2,'Inferiores A','Ênfase em quadríceps','Fortalecimento de quadríceps e membros inferiores.',[
  ex('d2-e1','Agachamento (Smith)',3,'10','Quadríceps','60–90 s','Mantenha os pés firmes e desça até a amplitude confortável.','smith-squat'),
  ex('d2-e2','Leg press 45°',3,'12','Quadríceps','60–90 s','Não tire o quadril do encosto nem trave os joelhos.','leg-press'),
  ex('d2-e3','Cadeira extensora',3,'12','Quadríceps','60–90 s','Suba e desça de forma controlada.','leg-extension'),
  ex('d2-e4','Mesa flexora',3,'12','Posteriores','60–90 s','Mantenha o quadril apoiado e flexione os joelhos levando os calcanhares em direção aos glúteos.','leg-curl'),
  ex('d2-e5','Cadeira abdutora',3,'15','Glúteos','60–90 s','Abra as pernas sem usar impulso.','hip-abduction'),
  ex('d2-e6','Panturrilha (em pé)',3,'15','Panturrilhas','60–90 s','Faça amplitude completa, com pausa no alto.','calf-raise')
 ],'#35d49a'),
 day(3,'Cardio + Abdômen A','Condicionamento, queima de gordura e core','Ritmo moderado e fortalecimento do core.',[
  ex('d3-e1','Esteira — caminhada acelerada',1,'20 min','Cardio','—','Mantenha um ritmo que permita sustentar o esforço.','treadmill','cardio'),
  ex('d3-e2','Bicicleta',1,'15 min','Cardio','—','Pedale em ritmo moderado.','stationary-bike','cardio'),
  ex('d3-e3','Abdominal na polia',3,'15','Abdômen','45 s','Flexione o tronco contraindo o abdômen, sem puxar com os braços.','cable-crunch','core'),
  ex('d3-e4','Abdominal infra (elevação de pernas)',3,'15','Abdômen','45 s','Evite arquear a lombar durante a descida.','reverse-crunch','core'),
  ex('d3-e5','Prancha (isométrica)',3,'40 s','Core','45 s','Mantenha o corpo alinhado e contraia o abdômen.','plank','core'),
  ex('d3-e6','Abdominal bicicleta',3,'20','Abdômen','45 s','Alterne os lados sem puxar a cabeça.','bicycle-crunch','core')
 ],'#ff9c53'),
 day(4,'Superiores B','Variação de estímulos para membros superiores','Variação e definição da parte superior.',[
  ex('d4-e1','Desenvolvimento (máquina)',3,'12','Ombros','45–75 s','Empurre mantendo as costas apoiadas e sem hiperestender a lombar.','shoulder-press'),
  ex('d4-e2','Remada articulada (máquina)',3,'10–12','Costas','45–75 s','Puxe com os cotovelos e controle o retorno.','chest-supported-row'),
  ex('d4-e3','Puxada neutra (polia)',3,'12','Costas','45–75 s','Puxe em direção à parte alta do peito.','lat-pulldown'),
  ex('d4-e4','Crucifixo (máquina)',3,'12','Peito','45–75 s','Aproxime os braços sem perder o controle da carga.','pec-deck'),
  ex('d4-e5','Elevação lateral (ombros)',3,'15','Ombros','45–75 s','Evite elevar os ombros em direção às orelhas.','lateral-raise'),
  ex('d4-e6','Rosca martelo (bíceps)',3,'12','Bíceps','45–75 s','Mantenha as palmas voltadas uma para a outra.','hammer-curl'),
  ex('d4-e7','Tríceps francês (halter)',3,'12','Tríceps','45–75 s','Mantenha os cotovelos apontados para frente e controle a descida do halter.','overhead-triceps'),
  ex('d4-e8','Rosca inversa (barra ou halteres)',3,'12','Antebraço • braquiorradial','45–60 s','Use pegada pronada (palmas para baixo), mantenha os cotovelos junto ao corpo e evite embalar.','reverse-curl')
 ],'#55a8ff'),
 day(5,'Inferiores B','Ênfase em glúteos e posteriores','Fortalecimento de glúteos e cadeia posterior.',[
  ex('d5-e1','Elevação pélvica (hip thrust)',3,'10–12','Glúteos','60–90 s','Finalize contraindo os glúteos sem hiperestender a lombar.','hip-thrust'),
  ex('d5-e2','Stiff (com halteres)',3,'10–12','Posteriores','60–90 s','Leve o quadril para trás mantendo a coluna neutra.','romanian-deadlift'),
  ex('d5-e3','Mesa flexora',3,'12','Posteriores','60–90 s','Controle a volta sem soltar a carga.','leg-curl'),
  ex('d5-e4','Cadeira abdutora',3,'15','Glúteos','60–90 s','Abra as pernas com controle.','hip-abduction'),
  ex('d5-e5','Agachamento sumô (com halter)',3,'12','Glúteos e adutores','60–90 s','Mantenha os joelhos acompanhando a direção dos pés.','goblet-squat'),
  ex('d5-e6','Panturrilha (sentada)',3,'15','Panturrilhas','60–90 s','Faça a amplitude completa sem quicar.','seated-calf-raise')
 ],'#35d49a'),
 day(6,'Cardio + Abdômen B','Alta queima calórica e fortalecimento do core','Cardio intervalado e controle do core.',[
  ex('d6-e1','Esteira — intervalado',1,'35 min','Cardio','—','5 min de aquecimento; alterne 2 min de caminhada rápida e 1 min de ritmo mais intenso até completar 35 min.','treadmill','cardio'),
  ex('d6-e2','Abdominal na polia',3,'12','Abdômen','45 s','Flexione o tronco contraindo o abdômen.','cable-crunch','core'),
  ex('d6-e3','Elevação de joelhos (cadeira romana)',3,'12','Abdômen','45 s','Eleve os joelhos sem balançar o corpo.','captains-chair','core'),
  ex('d6-e4','Prancha lateral',3,'30 s (cada lado)','Core','45 s','Mantenha quadril elevado e corpo alinhado.','side-plank','core'),
  ex('d6-e5','Dead bug',3,'12 (cada lado)','Core','45 s','Estenda braço e perna opostos sem tirar a lombar do chão.','dead-bug','core')
 ],'#ff9c53')
];

const CATALOG_META = {
 'chest-press':{equipment:'Máquina articulada',equipmentGroup:'Máquina',secondary:'Tríceps e deltoide anterior',difficulty:'Iniciante'},
 'incline-press':{equipment:'Halteres e banco inclinado',equipmentGroup:'Halteres',secondary:'Tríceps e deltoide anterior',difficulty:'Intermediário'},
 'pec-deck':{equipment:'Máquina peck-deck',equipmentGroup:'Máquina',secondary:'Deltoide anterior',difficulty:'Iniciante'},
 'lat-pulldown':{equipment:'Polia alta / puxador',equipmentGroup:'Polia',secondary:'Bíceps e braquial',difficulty:'Iniciante'},
 'seated-row':{equipment:'Polia baixa e puxador',equipmentGroup:'Polia',secondary:'Bíceps e deltoide posterior',difficulty:'Iniciante'},
 'chest-supported-row':{equipment:'Máquina articulada',equipmentGroup:'Máquina',secondary:'Bíceps e deltoide posterior',difficulty:'Iniciante'},
 'shoulder-press':{equipment:'Máquina de desenvolvimento',equipmentGroup:'Máquina',secondary:'Tríceps e deltoide lateral',difficulty:'Iniciante'},
 'lateral-raise':{equipment:'Halteres',equipmentGroup:'Halteres',secondary:'Trapézio superior',difficulty:'Iniciante'},
 'triceps-pushdown':{equipment:'Polia alta e corda',equipmentGroup:'Polia',secondary:'Ancôneo',difficulty:'Iniciante'},
 'overhead-triceps':{equipment:'Halter e banco',equipmentGroup:'Halteres',secondary:'Deltoide estabilizador',difficulty:'Intermediário'},
 'barbell-curl':{equipment:'Barra reta',equipmentGroup:'Barra / anilhas',secondary:'Braquial e antebraço',difficulty:'Iniciante'},
 'hammer-curl':{equipment:'Halteres',equipmentGroup:'Halteres',secondary:'Braquial e braquiorradial',difficulty:'Iniciante'},
 'reverse-curl':{equipment:'Barra ou halteres',equipmentGroup:'Barra / anilhas',secondary:'Braquial e extensores do punho',difficulty:'Intermediário'},
 'wrist-curl':{equipment:'Barra ou halteres',equipmentGroup:'Barra / anilhas',secondary:'Flexores do punho',difficulty:'Intermediário'},
 'smith-squat':{equipment:'Máquina Smith',equipmentGroup:'Máquina',secondary:'Glúteos e adutores',difficulty:'Intermediário'},
 'leg-press':{equipment:'Leg press 45°',equipmentGroup:'Máquina',secondary:'Glúteos e posteriores',difficulty:'Iniciante'},
 'leg-extension':{equipment:'Cadeira extensora',equipmentGroup:'Máquina',secondary:'Vasto medial e reto femoral',difficulty:'Iniciante'},
 'leg-curl':{equipment:'Mesa flexora',equipmentGroup:'Máquina',secondary:'Gastrocnêmio',difficulty:'Iniciante'},
 'hip-abduction':{equipment:'Cadeira abdutora',equipmentGroup:'Máquina',secondary:'Glúteo médio e mínimo',difficulty:'Iniciante'},
 'hip-thrust':{equipment:'Barra, anilhas e banco',equipmentGroup:'Barra / anilhas',secondary:'Posteriores e core',difficulty:'Intermediário'},
 'romanian-deadlift':{equipment:'Barra ou halteres',equipmentGroup:'Barra / anilhas',secondary:'Glúteos e eretores da coluna',difficulty:'Intermediário'},
 'goblet-squat':{equipment:'Halter ou kettlebell',equipmentGroup:'Halteres',secondary:'Glúteos e core',difficulty:'Iniciante'},
 'calf-raise':{equipment:'Peso corporal ou máquina',equipmentGroup:'Peso corporal',secondary:'Sóleo',difficulty:'Iniciante'},
 'seated-calf-raise':{equipment:'Máquina de panturrilha sentada',equipmentGroup:'Máquina',secondary:'Sóleo',difficulty:'Iniciante'},
 'treadmill':{equipment:'Esteira',equipmentGroup:'Cardio',secondary:'Sistema cardiorrespiratório',difficulty:'Iniciante'},
 'stationary-bike':{equipment:'Bicicleta ergométrica',equipmentGroup:'Cardio',secondary:'Quadríceps e glúteos',difficulty:'Iniciante'},
 'cable-crunch':{equipment:'Polia alta e corda',equipmentGroup:'Polia',secondary:'Flexores do quadril',difficulty:'Intermediário'},
 'reverse-crunch':{equipment:'Peso corporal',equipmentGroup:'Peso corporal',secondary:'Flexores do quadril',difficulty:'Iniciante'},
 'plank':{equipment:'Peso corporal',equipmentGroup:'Peso corporal',secondary:'Glúteos e ombros',difficulty:'Iniciante'},
 'bicycle-crunch':{equipment:'Peso corporal',equipmentGroup:'Peso corporal',secondary:'Oblíquos e flexores do quadril',difficulty:'Iniciante'},
 'captains-chair':{equipment:'Cadeira romana',equipmentGroup:'Máquina',secondary:'Flexores do quadril',difficulty:'Intermediário'},
 'side-plank':{equipment:'Peso corporal',equipmentGroup:'Peso corporal',secondary:'Glúteo médio e ombro',difficulty:'Intermediário'},
 'dead-bug':{equipment:'Peso corporal',equipmentGroup:'Peso corporal',secondary:'Multífidos e flexores do quadril',difficulty:'Iniciante'}
};

const CATALOG = [
 ['chest-press','Supino reto (máquina)','Peito','strength','chest-press','60–90 s','Mantenha as costas apoiadas e empurre com controle.','10–12'],
 ['incline-press','Supino inclinado (halteres)','Peito','strength','incline-press','60–90 s','Desça os halteres com controle.','10–12'],
 ['pec-deck','Crucifixo (máquina)','Peito','strength','pec-deck','60–90 s','Aproxime os braços sem tirar as costas do encosto.','10–12'],
 ['lat-pulldown','Puxada frontal (polia)','Costas','strength','lat-pulldown','60–90 s','Puxe em direção à parte alta do peito.','10–12'],
 ['seated-row','Remada baixa (cabo)','Costas','strength','seated-row','60–90 s','Puxe os cotovelos para trás sem embalar.','10–12'],
 ['chest-supported-row','Remada articulada (máquina)','Costas','strength','chest-supported-row','60–90 s','Mantenha o peito apoiado e controle o retorno.','10–12'],
 ['shoulder-press','Desenvolvimento (máquina)','Ombros','strength','shoulder-press','60–90 s','Empurre sem hiperestender a lombar.','10–12'],
 ['lateral-raise','Elevação lateral','Ombros','strength','lateral-raise','45–75 s','Eleve os braços até a linha dos ombros.','12–15'],
 ['triceps-pushdown','Tríceps na polia (corda)','Tríceps','strength','triceps-pushdown','45–75 s','Mantenha os cotovelos próximos ao tronco.','10–12'],
 ['overhead-triceps','Tríceps francês (halter)','Tríceps','strength','overhead-triceps','45–75 s','Mantenha os cotovelos apontados para cima.','10–12'],
 ['barbell-curl','Rosca direta (barra)','Bíceps','strength','barbell-curl','45–75 s','Não balance o tronco.','10–12'],
 ['hammer-curl','Rosca martelo','Bíceps','strength','hammer-curl','45–75 s','Mantenha as palmas voltadas uma para a outra.','10–12'],
 ['reverse-curl','Rosca inversa','Antebraço','strength','reverse-curl','45–60 s','Use pegada pronada e evite embalar.','10–12'],
 ['wrist-curl','Rosca de punho','Antebraço','strength','wrist-curl','45–60 s','Flexione somente os punhos.','12–15'],
 ['smith-squat','Agachamento (Smith)','Quadríceps','strength','smith-squat','90 s','Desça até uma amplitude confortável.','10–12'],
 ['leg-press','Leg press 45°','Quadríceps','strength','leg-press','90 s','Não tire o quadril do encosto.','10–12'],
 ['leg-extension','Cadeira extensora','Quadríceps','strength','leg-extension','60–90 s','Suba e desça de forma controlada.','10–12'],
 ['leg-curl','Mesa flexora','Posteriores','strength','leg-curl','60–90 s','Flexione os joelhos sem tirar o quadril do apoio.','10–12'],
 ['hip-abduction','Cadeira abdutora','Glúteos','strength','hip-abduction','60–90 s','Abra as pernas sem usar impulso.','12–15'],
 ['hip-thrust','Elevação pélvica (hip thrust)','Glúteos','strength','hip-thrust','90 s','Finalize contraindo os glúteos sem hiperestender a lombar.','10–12'],
 ['romanian-deadlift','Stiff / levantamento romeno','Posteriores','strength','romanian-deadlift','90 s','Leve o quadril para trás e mantenha a coluna neutra.','10–12'],
 ['goblet-squat','Agachamento sumô (halter)','Glúteos e adutores','strength','goblet-squat','90 s','Mantenha os joelhos alinhados aos pés.','10–12'],
 ['calf-raise','Panturrilha em pé','Panturrilhas','strength','calf-raise','60 s','Faça amplitude completa com pausa no alto.','12–15'],
 ['seated-calf-raise','Panturrilha sentada','Panturrilhas','strength','seated-calf-raise','60 s','Faça a amplitude completa sem quicar.','12–15'],
 ['treadmill','Esteira — caminhada','Cardio','cardio','treadmill','—','Mantenha ritmo sustentável e postura confortável.','20 min'],
 ['stationary-bike','Bicicleta ergométrica','Cardio','cardio','stationary-bike','—','Pedale em intensidade moderada.','15 min'],
 ['cable-crunch','Abdominal na polia','Abdômen','core','cable-crunch','45 s','Flexione o tronco contraindo o abdômen.','12–15'],
 ['reverse-crunch','Abdominal infra (elevação de pernas)','Abdômen','core','reverse-crunch','45 s','Evite arquear a lombar durante a descida.','12–15'],
 ['plank','Prancha','Core','core','plank','45 s','Mantenha o corpo alinhado.','30–40 s'],
 ['bicycle-crunch','Abdominal bicicleta','Abdômen','core','bicycle-crunch','45 s','Alterne os lados sem puxar a cabeça.','16–20'],
 ['captains-chair','Elevação de joelhos (cadeira romana)','Abdômen','core','captains-chair','45 s','Eleve os joelhos sem balançar o corpo.','10–12'],
 ['side-plank','Prancha lateral','Core','core','side-plank','45 s','Mantenha o quadril elevado.','20–30 s'],
 ['dead-bug','Dead bug','Core','core','dead-bug','45 s','Estenda braço e perna opostos sem tirar a lombar do chão.','10–12 cada lado'],
 ['barbell-bench-press','Supino reto com barra','Peito','strength','barbell-bench-press','90–120 s','Deite no banco, mantenha os pés firmes e as escápulas estáveis. Desça a barra de forma controlada até a região média do peito e empurre sem perder o alinhamento dos punhos.','6–10','Barra e anilhas','Barra / anilhas','Tríceps e deltoide anterior','Intermediário',true,['chest-press','incline-press']],
 ['incline-bench-press','Supino inclinado com barra','Peito','strength','incline-bench-press','90–120 s','Ajuste o banco em inclinação moderada. Mantenha os pés apoiados, desça a barra em direção à parte alta do peito e empurre com controle.','8–12','Barra, anilhas e banco inclinado','Barra / anilhas','Tríceps e deltoide anterior','Intermediário',true,['incline-press','chest-press']],
 ['dumbbell-fly','Crucifixo reto com halteres','Peito','strength','dumbbell-fly','60–90 s','Com os cotovelos levemente flexionados, abra os braços até uma amplitude confortável e aproxime os halteres sem bater um no outro.','10–15','Halteres e banco reto','Halteres','Deltoide anterior', 'Intermediário',true,['pec-deck','cable-crossover']],
 ['cable-crossover','Crossover na polia','Peito','strength','cable-crossover','60–90 s','Posicione as polias na altura adequada, mantenha o tronco estável e traga as mãos à frente do corpo sem usar impulso.','10–15','Duas polias ajustáveis','Polia','Deltoide anterior', 'Intermediário',true,['pec-deck','dumbbell-fly']],
 ['push-up','Flexão de braços','Peito','strength','push-up','60–90 s','Alinhe cabeça, tronco e quadril. Flexione os cotovelos controladamente e empurre o chão mantendo o abdômen contraído.','8–15','Peso corporal','Peso corporal','Tríceps, deltoide anterior e core','Iniciante',true,['chest-press','barbell-bench-press']],
 ['barbell-row','Remada curvada com barra','Costas','strength','barbell-row','90 s','Incline o tronco com coluna neutra, mantenha os joelhos levemente flexionados e puxe a barra em direção ao abdômen. Evite usar impulso.','8–12','Barra e anilhas','Barra / anilhas','Bíceps, deltoide posterior e eretores da coluna','Intermediário',true,['seated-row','chest-supported-row']],
 ['one-arm-dumbbell-row','Remada unilateral com halter','Costas','strength','one-arm-dumbbell-row','60–90 s','Apoie uma mão e um joelho no banco. Puxe o halter em direção ao quadril mantendo o tronco estável e controle a descida.','8–12 cada lado','Halter e banco','Halteres','Bíceps e deltoide posterior','Iniciante',true,['chest-supported-row','seated-row']],
 ['t-bar-row','Remada cavalinho (T-bar)','Costas','strength','t-bar-row','90 s','Posicione os pés afastados, deixando o eixo da barra passar entre as pernas. Flexione o quadril com a coluna neutra, segure o triângulo e puxe em direção ao abdômen, mantendo o tronco estável e sem impulso.','8–12','Barra ancorada (landmine), anilhas e puxador triângulo','Barra / anilhas','Bíceps, romboides, trapézio e deltoide posterior','Intermediário',true,['barbell-row','chest-supported-row']],
 ['pull-up','Barra fixa pronada','Costas','strength','pull-up','90–120 s','Segure a barra um pouco além da largura dos ombros. Inicie o movimento aproximando as escápulas e suba sem balançar o corpo.','5–10','Barra fixa','Peso corporal','Bíceps, braquial e abdômen','Avançado',true,['lat-pulldown','seated-row']],
 ['barbell-overhead-press','Desenvolvimento militar com barra','Ombros','strength','barbell-overhead-press','90 s','Em pé, contraia o abdômen e mantenha os glúteos ativos. Empurre a barra acima da cabeça sem compensar com a lombar.','6–10','Barra e anilhas','Barra / anilhas','Tríceps e trapézio superior','Intermediário',true,['shoulder-press','arnold-press']],
 ['arnold-press','Desenvolvimento Arnold','Ombros','strength','arnold-press','60–90 s','Comece com os halteres à frente dos ombros e palmas voltadas para o corpo. Gire os braços durante a subida, sem forçar a amplitude.','8–12','Halteres e banco','Halteres','Tríceps e deltoide anterior','Intermediário',true,['shoulder-press','lateral-raise']],
 ['rear-delt-fly','Crucifixo inverso na máquina','Ombros','strength','rear-delt-fly','60–75 s','Sente-se de frente para o encosto, segure as manoplas e abra os braços até a linha do tronco, mantendo os cotovelos levemente flexionados e os ombros baixos.','12–15','Máquina peck deck inversa','Máquina','Romboides e trapézio médio','Iniciante',true,['chest-supported-row','lateral-raise']],
 ['face-pull','Face pull na polia','Ombros','strength','face-pull','60–75 s','Ajuste a polia na altura do rosto. Puxe a corda em direção à testa, separando as mãos e mantendo os cotovelos elevados.','12–15','Polia alta e corda','Polia','Trapézio médio e rotadores externos','Intermediário',true,['chest-supported-row','lateral-raise']],
 ['plate-front-raise','Elevação frontal com anilha','Ombros','strength','plate-front-raise','45–60 s','Segure a anilha com as duas mãos e eleve à frente até próximo da altura dos ombros, sem balançar o tronco.','10–15','Anilha','Barra / anilhas','Peitoral superior e trapézio','Iniciante',true,['lateral-raise','shoulder-press']],
 ['preacher-curl','Rosca Scott','Bíceps','strength','preacher-curl','60–75 s','Apoie os braços no banco Scott, mantenha os ombros estáveis e flexione os cotovelos sem tirar os braços do apoio.','8–12','Banco Scott e barra W ou halteres','Barra / anilhas','Braquial e braquiorradial','Intermediário',true,['barbell-curl','hammer-curl']],
 ['concentration-curl','Rosca concentrada','Bíceps','strength','concentration-curl','45–60 s','Sentado, apoie o cotovelo na parte interna da coxa. Flexione o braço sem movimentar o ombro e retorne lentamente.','10–12 cada lado','Halter','Halteres','Braquial','Iniciante',true,['hammer-curl','barbell-curl']],
 ['cable-biceps-curl','Rosca direta na polia','Bíceps','strength','cable-biceps-curl','45–75 s','Mantenha os cotovelos ao lado do tronco e puxe a barra ou o acessório em direção aos ombros. Controle a volta.','10–15','Polia baixa e barra reta','Polia','Braquial e antebraço','Iniciante',true,['barbell-curl','hammer-curl']],
 ['ez-bar-skullcrusher','Tríceps testa com barra W','Tríceps','strength','ez-bar-skullcrusher','60–90 s','Deite-se no banco reto com os pés firmes. Comece com a barra W acima do peito; flexione somente os cotovelos, levando a barra de forma controlada em direção à testa ou ligeiramente atrás dela. Mantenha os cotovelos estáveis e estenda sem travá-los.','8–12','Barra W e banco reto','Barra / anilhas','Tríceps braquial (cabeças longa, lateral e medial)','Intermediário',true,['overhead-triceps','triceps-pushdown']],
 ['assisted-triceps-dip','Mergulho nas paralelas assistido','Tríceps','strength','assisted-triceps-dip','60–90 s','Use a assistência da máquina ou apoio dos pés. Mantenha o tronco estável e desça apenas até a amplitude confortável antes de empurrar.','8–12','Máquina assistida ou paralelas','Máquina','Peitoral inferior e deltoide anterior','Intermediário',true,['triceps-pushdown','overhead-triceps']],
 ['overhead-cable-triceps','Tríceps acima da cabeça na polia','Tríceps','strength','overhead-cable-triceps','60–75 s','De costas para a polia, mantenha os cotovelos próximos à cabeça. Estenda os braços sem arquear a lombar.','10–15','Polia e corda','Polia','Ancôneo','Intermediário',true,['overhead-triceps','triceps-pushdown']],
 ['barbell-back-squat','Agachamento livre com barra','Quadríceps','strength','barbell-back-squat','90–150 s','Apoie a barra com segurança na parte alta das costas. Desça flexionando quadris e joelhos, mantendo os pés firmes e a coluna neutra.','6–10','Rack, barra e anilhas','Barra / anilhas','Glúteos, adutores e core','Avançado',true,['smith-squat','leg-press']],
 ['front-squat','Agachamento frontal com barra','Quadríceps','strength','front-squat','90–150 s','Apoie a barra à frente dos ombros, mantenha os cotovelos elevados e desça com o tronco o mais ereto possível.','6–10','Rack, barra e anilhas','Barra / anilhas','Glúteos, adutores e core','Avançado',true,['barbell-back-squat','leg-press']],
 ['bulgarian-split-squat','Agachamento búlgaro com halteres','Quadríceps','strength','bulgarian-split-squat','75–90 s','Apoie o pé de trás em um banco. Flexione o joelho da frente mantendo o equilíbrio e desça somente até a amplitude controlada.','8–12 cada perna','Halteres e banco','Halteres','Glúteos e adutores','Intermediário',true,['goblet-squat','leg-press']],
 ['walking-lunge','Avanço caminhando com halteres','Quadríceps','strength','walking-lunge','75–90 s','Dê um passo à frente e flexione os joelhos de forma controlada. Mantenha o tronco estável e alterne as pernas.','10–12 cada perna','Halteres e espaço livre','Halteres','Glúteos e posteriores','Intermediário',true,['bulgarian-split-squat','goblet-squat']],
 ['seated-leg-curl','Flexora sentada','Posteriores','strength','seated-leg-curl','60–90 s','Ajuste os apoios para manter as coxas firmes. Flexione os joelhos sem tirar o quadril do encosto e retorne lentamente.','10–15','Cadeira flexora','Máquina','Gastrocnêmio','Iniciante',true,['leg-curl','romanian-deadlift']],
 ['hip-adductor-machine','Cadeira adutora','Adutores','strength','hip-adductor-machine','60–75 s','Ajuste a amplitude inicial e aproxime as pernas contra a resistência sem impulsionar ou deixar os pesos baterem.','12–15','Cadeira adutora','Máquina','Estabilizadores do quadril','Iniciante',true,['hip-abduction','leg-press']],
 ['cable-glute-kickback','Coice de glúteo na polia','Glúteos','strength','cable-glute-kickback','60–75 s','Com o tornozeleiro preso, estenda a perna para trás sem girar o quadril nem arquear a lombar.','12–15 cada perna','Polia baixa e tornozeleira','Polia','Posteriores e core','Iniciante',true,['hip-thrust','hip-abduction']],
 ['hack-squat','Agachamento no hack machine','Quadríceps','strength','hack-squat','90 s','Apoie as costas no encosto e os pés na plataforma. Desça de forma controlada sem perder o contato do quadril com o apoio.','8–12','Máquina hack squat','Máquina','Glúteos e adutores','Intermediário',true,['leg-press','smith-squat']],
 ['calf-press-leg-press','Panturrilha no leg press','Panturrilhas','strength','calf-press-leg-press','45–60 s','Com a ponta dos pés apoiada na plataforma, faça flexão plantar e desça os calcanhares sem perder o controle.','12–20','Leg press','Máquina','Sóleo','Iniciante',true,['calf-raise','seated-calf-raise']],
 ['ab-wheel-rollout','Abdominal com roda (ab wheel)','Core','core','ab-wheel-rollout','45–75 s','Ajoelhe-se, contraia o abdômen e deslize a roda à frente somente até onde consiga manter a lombar estável. Retorne sem impulso.','6–12','Roda abdominal','Peso corporal','Reto abdominal e dorsais','Avançado',true,['plank','dead-bug']],
 ['pallof-press','Pallof press na polia','Core','core','pallof-press','45–60 s','Fique de lado para a polia, segure o acessório junto ao peito e estenda os braços sem permitir que o tronco gire.','10–12 cada lado','Polia ajustável','Polia','Oblíquos e glúteos','Intermediário',true,['plank','side-plank']],
 ['cable-woodchop','Lenhador na polia (woodchop)','Core','core','cable-woodchop','45–60 s','Com a polia alta ou baixa, conduza o acessório na diagonal usando rotação controlada do tronco e mantendo o quadril estável.','10–12 cada lado','Polia ajustável','Polia','Oblíquos e estabilizadores do quadril','Intermediário',true,['cable-crunch','bicycle-crunch']],
 ['hanging-leg-raise','Elevação de pernas na barra fixa','Abdômen','core','hanging-leg-raise','60–90 s','Pendure-se com pegada firme, estabilize o tronco e eleve as pernas à frente sem embalar. Mantenha os joelhos estendidos ou levemente flexionados, conforme o controle do movimento.','8–12','Barra fixa','Peso corporal','Flexores do quadril e antebraços','Avançado',true,['captains-chair','reverse-crunch']],
 ['back-extension','Extensão lombar no banco 45°','Posteriores','strength','back-extension','60–90 s','Ajuste o apoio abaixo do quadril. Flexione o tronco e retorne até alinhar o corpo, sem hiperestender a lombar.','10–15','Banco romano 45°','Peso corporal','Glúteos e eretores da coluna','Intermediário',true,['romanian-deadlift','dead-bug']],
 ['kettlebell-swing','Swing com kettlebell','Glúteos','strength','kettlebell-swing','60–90 s','Inicie o movimento levando o quadril para trás. Impulsione o kettlebell com a extensão do quadril, mantendo os braços relaxados e a coluna neutra.','10–15','Kettlebell','Kettlebell','Posteriores, core e dorsais','Avançado',true,['romanian-deadlift','hip-thrust']],
 ['barbell-good-morning','Good morning com barra','Posteriores','strength','barbell-good-morning','90 s','Com a barra apoiada de forma segura nas costas, destrave levemente os joelhos e leve o quadril para trás mantendo a coluna neutra.','8–12','Barra e anilhas','Barra / anilhas','Glúteos e eretores da coluna','Avançado',true,['romanian-deadlift','hip-thrust']],

 ['bodyweight-squat','Agachamento livre sem carga','Quadríceps','strength','bodyweight-squat','60–90 s','Afaste os pés aproximadamente na largura dos ombros. Flexione quadris e joelhos, mantenha o tronco firme e desça até uma amplitude confortável antes de retornar.','12–15','Peso corporal','Peso corporal','Glúteos, adutores e core','Iniciante',true,['goblet-squat','smith-squat']],
 ['reverse-lunge','Avanço reverso sem carga','Quadríceps','strength','reverse-lunge','60–90 s','Dê um passo para trás, flexione os dois joelhos com controle e mantenha o tronco estável. Retorne à posição inicial e alterne as pernas.','10–12 cada perna','Peso corporal','Peso corporal','Glúteos, posteriores e estabilizadores do quadril','Iniciante',true,['walking-lunge','bulgarian-split-squat']],
 ['glute-bridge','Ponte de glúteos','Glúteos','strength','glute-bridge','45–75 s','Deite-se com os joelhos flexionados e os pés apoiados. Contraia os glúteos, eleve o quadril até alinhar tronco e coxas e desça sem relaxar completamente.','12–15','Peso corporal','Peso corporal','Posteriores e core','Iniciante',true,['hip-thrust','cable-glute-kickback']],
 ['step-up','Subida no step sem carga','Quadríceps','strength','step-up','60–90 s','Apoie todo o pé sobre uma plataforma firme e estável. Suba empurrando pelo pé apoiado, mantenha o joelho alinhado e desça lentamente. Alterne as pernas.','10–12 cada perna','Peso corporal e step/plataforma firme','Peso corporal','Glúteos e panturrilhas','Iniciante',true,['walking-lunge','bulgarian-split-squat']],
 ['single-leg-calf-raise','Panturrilha unilateral sem carga','Panturrilhas','strength','single-leg-calf-raise','45–60 s','Em pé, apoie uma mão para equilíbrio. Eleve o calcanhar de uma perna, faça uma pausa no alto e desça lentamente. Complete as repetições e troque o lado.','12–20 cada perna','Peso corporal e apoio para equilíbrio','Peso corporal','Sóleo e estabilizadores do tornozelo','Iniciante',true,['calf-raise','calf-press-leg-press']],
 ['wall-sit','Agachamento isométrico na parede','Quadríceps','strength','wall-sit','45–75 s','Apoie as costas na parede e caminhe com os pés à frente. Flexione os joelhos até uma posição confortável, mantenha o abdômen firme e sustente sem prender a respiração.','30–45 s','Peso corporal e parede livre','Peso corporal','Glúteos e core','Iniciante',true,['bodyweight-squat','smith-squat']],
 ['paused-barbell-squat','Agachamento livre com pausa','Quadríceps','strength','paused-barbell-squat','90–120 s','Apoie a barra com segurança na parte superior das costas. Desça com controle, faça uma pausa breve na posição mais baixa que consiga manter com boa técnica e suba empurrando o chão, sem perder o alinhamento dos joelhos.','6–10','Barra, anilhas e suporte de agachamento','Barra / anilhas','Glúteos, adutores e core','Intermediário',true,['barbell-back-squat','bodyweight-squat','smith-squat']],
 ['stair-climber','Simulador de escada','Cardio','cardio','stair-climber','—','Comece em ritmo leve e aumente gradualmente. Apoie os pés inteiros nos degraus, mantenha o tronco ereto e evite descarregar o peso nos apoios das mãos.','10–20 min','Simulador de escada','Cardio','Quadríceps, glúteos e panturrilhas','Iniciante',true,['treadmill','stationary-bike']],
 ['conventional-deadlift','Levantamento terra convencional','Posteriores','strength','conventional-deadlift','90–120 s','Posicione os pés sob a barra, flexione quadris e joelhos e segure a barra próximo às pernas. Mantenha a coluna neutra e levante estendendo quadris e joelhos juntos; desça com controle.','6–10','Barra e anilhas','Barra / anilhas','Glúteos, quadríceps, dorsais e core','Avançado',true,['romanian-deadlift','barbell-good-morning']],
 ['sumo-deadlift','Levantamento terra sumô','Glúteos e adutores','strength','sumo-deadlift','90–120 s','Afaste os pés além da largura dos ombros, com pontas levemente voltadas para fora. Segure a barra entre as pernas, mantenha o peito aberto e suba estendendo quadris e joelhos sem arredondar as costas.','6–10','Barra e anilhas','Barra / anilhas','Quadríceps, posteriores e core','Avançado',true,['conventional-deadlift','hip-thrust']],
 ['unilateral-leg-extension','Cadeira extensora unilateral','Quadríceps','strength','unilateral-leg-extension','60–75 s','Ajuste o encosto e alinhe o eixo da máquina ao joelho. Estenda uma perna sem dar impulso, pause brevemente e retorne devagar; complete os dois lados.','10–15 cada perna','Cadeira extensora','Máquina','Vasto medial e reto femoral','Iniciante',true,['leg-extension','leg-press']],
 ['machine-glute-kickback','Coice de glúteo na máquina','Glúteos','strength','machine-glute-kickback','60–75 s','Apoie o tronco e posicione o pé na plataforma. Leve a perna para trás contraindo o glúteo, sem arquear a lombar, e retorne lentamente.','10–15 cada perna','Máquina de glúteo','Máquina','Posteriores da coxa e core','Iniciante',true,['cable-glute-kickback','hip-thrust']],
 ['cable-hip-abduction','Abdução de quadril na polia','Glúteos','strength','cable-hip-abduction','45–60 s','Prenda a tornozeleira na polia baixa e fique de lado para a máquina. Afaste a perna lateralmente sem inclinar o tronco e retorne com controle.','12–15 cada perna','Polia baixa e tornozeleira','Polia','Glúteo médio e mínimo','Intermediário',true,['hip-abduction','machine-glute-kickback']],
 ['decline-bench-press','Supino declinado com barra','Peito','strength','decline-bench-press','90–120 s','Ajuste o banco declinado e fixe os pés nos apoios. Desça a barra em direção à parte inferior do peito com controle e empurre sem perder a estabilidade dos ombros.','8–12','Banco declinado, barra e anilhas','Barra / anilhas','Tríceps e deltoide anterior','Intermediário',true,['barbell-bench-press','chest-press']],
 ['close-grip-bench-press','Supino fechado com barra','Tríceps','strength','close-grip-bench-press','90 s','Use pegada um pouco mais estreita que a largura dos ombros. Mantenha os punhos alinhados, cotovelos próximos ao tronco e desça a barra de forma controlada.','8–12','Banco reto, barra e anilhas','Barra / anilhas','Peitoral e deltoide anterior','Intermediário',true,['ez-bar-skullcrusher','triceps-pushdown']],
 ['dumbbell-pullover','Pullover com halter','Peito e costas','strength','dumbbell-pullover','60–90 s','Deite-se no banco com os pés firmes. Segure um halter com as duas mãos, leve-o em arco para trás da cabeça mantendo os cotovelos levemente flexionados e retorne até acima do peito.','10–12','Halter e banco','Halteres','Dorsais, serrátil e tríceps','Intermediário',true,['lat-pulldown','cable-crossover']],
 ['supinated-lat-pulldown','Puxada frontal com pegada supinada','Costas','strength','supinated-lat-pulldown','60–90 s','Segure a barra com as palmas voltadas para você, aproximadamente na largura dos ombros. Puxe em direção à parte alta do peito sem balançar o tronco e controle a subida.','10–12','Polia alta e barra','Polia','Bíceps e braquial','Iniciante',true,['lat-pulldown','pull-up']],
 ['straight-arm-pulldown','Pulldown com braços estendidos','Costas','strength','straight-arm-pulldown','60–75 s','Com a polia alta e os cotovelos levemente flexionados, leve a barra até as coxas sem movimentar o tronco. Retorne lentamente mantendo a tensão nos dorsais.','12–15','Polia alta e barra reta','Polia','Tríceps cabeça longa e core','Intermediário',true,['lat-pulldown','pull-up']],
 ['single-arm-cable-row','Remada unilateral na polia','Costas','strength','single-arm-cable-row','60–90 s','Ajuste a polia na altura do abdômen. Puxe o acessório em direção ao quadril sem girar o tronco e estenda o braço devagar. Alterne os lados.','10–12 cada lado','Polia ajustável e puxador individual','Polia','Bíceps e deltoide posterior','Intermediário',true,['one-arm-dumbbell-row','seated-row']],
 ['barbell-shrug','Encolhimento de ombros com barra','Trapézio','strength','barbell-shrug','60–75 s','Segure a barra à frente do corpo, mantenha os braços estendidos e eleve os ombros verticalmente. Faça uma pausa no alto e desça sem girar os ombros.','10–15','Barra e anilhas','Barra / anilhas','Antebraços e estabilizadores escapulares','Iniciante',true,['face-pull','barbell-row']],
 ['cable-lateral-raise','Elevação lateral unilateral na polia','Ombros','strength','cable-lateral-raise','45–75 s','Fique ao lado da polia baixa e eleve o braço lateralmente até próximo da altura do ombro. Mantenha o cotovelo levemente flexionado e evite inclinar o tronco.','12–15 cada lado','Polia baixa e manopla','Polia','Trapézio superior','Intermediário',true,['lateral-raise','shoulder-press']],
 ['incline-dumbbell-curl','Rosca inclinada com halteres','Bíceps','strength','incline-dumbbell-curl','60–75 s','Sente-se em banco inclinado com as costas apoiadas e braços pendentes. Flexione os cotovelos sem levar os ombros para frente e desça lentamente.','10–12','Halteres e banco inclinado','Halteres','Braquial e braquiorradial','Intermediário',true,['barbell-curl','concentration-curl']],
 ['spider-curl','Rosca spider','Bíceps','strength','spider-curl','60–75 s','Apoie o peito em um banco inclinado e deixe os braços apontados para baixo. Flexione os cotovelos sem tirar os braços da posição e retorne devagar.','10–12','Banco inclinado e barra W ou halteres','Halteres','Braquial e antebraços','Intermediário',true,['preacher-curl','barbell-curl']],
 ['21s-curl','Rosca 21','Bíceps','strength','21s-curl','60–75 s','Faça sete repetições da parte inferior até a metade, sete da metade até o alto e sete com amplitude completa. Use carga leve o bastante para manter o controle.','21 repetições (7+7+7)','Barra reta ou barra W','Barra / anilhas','Braquial e antebraços','Intermediário',true,['barbell-curl','hammer-curl']],
 ['cross-body-triceps-extension','Extensão cruzada de tríceps na polia','Tríceps','strength','cross-body-triceps-extension','45–60 s','Fique de lado para a polia alta e segure o acessório com a mão oposta. Estenda o cotovelo em direção ao quadril, mantendo o braço próximo ao corpo e controlando o retorno.','10–15 cada lado','Polia alta e puxador individual','Polia','Ancôneo e estabilizadores do ombro','Intermediário',true,['triceps-pushdown','overhead-triceps']],
 ['dumbbell-triceps-kickback','Coice de tríceps com halter','Tríceps','strength','dumbbell-triceps-kickback','45–60 s','Incline o tronco com coluna neutra e mantenha o braço junto ao corpo. Estenda o cotovelo levando o halter para trás e retorne sem movimentar o ombro.','12–15','Halteres e banco de apoio','Halteres','Deltoide posterior','Iniciante',true,['triceps-pushdown','overhead-triceps']],
 ['russian-twist','Rotação russa','Core','core','russian-twist','45–60 s','Sente-se com os joelhos flexionados e o tronco levemente inclinado. Gire o tórax de um lado para o outro mantendo o abdômen contraído; use os pés apoiados se necessário.','12–16 cada lado','Peso corporal ou anilha leve','Peso corporal','Oblíquos e flexores do quadril','Intermediário',true,['cable-woodchop','bicycle-crunch']],
 ['mountain-climber','Escalador (mountain climber)','Core','core','mountain-climber','45–60 s','Comece em posição de prancha alta, com mãos sob os ombros. Traga um joelho em direção ao peito de cada vez, alternando sem deixar o quadril oscilar.','20–30 alternâncias','Peso corporal','Peso corporal','Abdômen, ombros e flexores do quadril','Intermediário',true,['plank','dead-bug']],
 ['plank-shoulder-tap','Prancha com toque nos ombros','Core','core','plank-shoulder-tap','45–60 s','Em posição de prancha alta, afaste os pés para melhorar a estabilidade. Toque a mão direita no ombro esquerdo e alterne, evitando girar o quadril.','10–16 toques cada lado','Peso corporal','Peso corporal','Ombros, glúteos e oblíquos','Intermediário',true,['plank','dead-bug']],
 ['elliptical','Elíptico','Cardio','cardio','elliptical','—','Ajuste a resistência para um esforço sustentável. Mantenha os pés apoiados nos pedais, postura ereta e movimento contínuo, sem travar os joelhos.','15–25 min','Transport / elíptico','Cardio','Quadríceps, glúteos e sistema cardiorrespiratório','Iniciante',true,['stationary-bike','treadmill']],
 ['rowing-machine','Remo ergométrico','Cardio','cardio','rowing-machine','—','Comece com as pernas, incline o tronco levemente e finalize puxando a alça em direção ao abdômen. Retorne na ordem inversa, com movimento fluido e sem arredondar as costas.','10–20 min','Remo ergométrico','Cardio','Costas, pernas, braços e sistema cardiorrespiratório','Intermediário',true,['stationary-bike','treadmill'] ],

 ['abdominal-machine-crunch','Abdominal na máquina','Abdômen','core','abdominal-machine-crunch','45–60 s','Ajuste o assento para alinhar o eixo da máquina ao tronco. Flexione o tronco contra a resistência, aproximando as costelas da pelve, e retorne devagar sem puxar com os braços.','12–15','Máquina abdominal','Máquina','Reto abdominal e oblíquos','Iniciante',true,['cable-crunch','decline-bench-crunch']],
 ['decline-bench-crunch','Abdominal no banco declinado','Abdômen','core','decline-bench-crunch','45–60 s','Prenda os pés nos apoios e mantenha a lombar controlada. Eleve o tronco contraindo o abdômen, sem puxar a cabeça, e desça lentamente até a posição inicial.','10–15','Banco declinado com apoio para os pés','Banco / peso corporal','Reto abdominal e flexores do quadril','Intermediário',true,['cable-crunch','abdominal-machine-crunch']],
 ['swiss-ball-crunch','Abdominal na bola suíça','Abdômen','core','swiss-ball-crunch','45–60 s','Apoie a região lombar na bola, mantenha os pés firmes e as mãos junto ao peito. Flexione o tronco elevando as escápulas e retorne sem perder o equilíbrio.','12–15','Bola suíça / bola de estabilidade','Peso corporal','Reto abdominal e estabilizadores do core','Iniciante',true,['bicycle-crunch','decline-bench-crunch']],
 ['lying-leg-raise','Elevação de pernas deitado no banco','Abdômen','core','lying-leg-raise','45–60 s','Deite-se no banco e segure as bordas para estabilizar o tronco. Eleve as pernas mantendo-as controladas; desça sem deixar a lombar arquear ou perder contato com o apoio.','10–15','Banco reto','Banco / peso corporal','Reto abdominal e flexores do quadril','Intermediário',true,['reverse-crunch','hanging-leg-raise']],
 ['alternating-dumbbell-curl','Rosca simultânea com halteres','Bíceps','strength','alternating-dumbbell-curl','45–60 s','Em pé, mantenha os cotovelos próximos ao tronco. Flexione os dois braços ao mesmo tempo, sem balançar o corpo, e desça os halteres de forma controlada.','10–12','Dois halteres','Halteres','Braquial e braquiorradial','Iniciante',true,['barbell-curl','concentration-curl']],
 ['cross-body-hammer-curl','Rosca martelo cruzada','Bíceps','strength','cross-body-hammer-curl','45–60 s','Segure os halteres com pegada neutra. Flexione um cotovelo levando o halter em direção ao ombro oposto, mantendo o punho neutro e o cotovelo próximo ao corpo; alterne os lados.','10–12 cada braço','Halteres','Halteres','Braquial e braquiorradial','Intermediário',true,['hammer-curl','alternating-dumbbell-curl']],
 ['straight-bar-triceps-pushdown','Tríceps na polia com barra reta','Tríceps','strength','straight-bar-triceps-pushdown','45–60 s','Com a barra reta na polia alta, mantenha os cotovelos junto ao tronco. Estenda os braços até próximo da extensão completa sem inclinar o corpo e retorne devagar.','10–15','Polia alta e barra reta','Polia','Ancôneo e estabilizadores do ombro','Iniciante',true,['triceps-pushdown','overhead-cable-triceps']],
].map(([id,name,muscle,kind,image,rest,tip,reps,equipment='',equipmentGroup='',secondary='',difficulty='Intermediário',visualExact=true,alternatives=[]])=>{
 const meta=CATALOG_META[id]||{};
 return {id,name,muscle,kind,image,rest,tip,reps,equipment:equipment||meta.equipment||'Equipamento não especificado',equipmentGroup:equipmentGroup||meta.equipmentGroup||'Outros',secondary:secondary||meta.secondary||'Músculos estabilizadores',difficulty:difficulty||meta.difficulty||'Intermediário',visualExact:visualExact!==false,alternatives:Array.isArray(alternatives)?alternatives:[]};
});
const CATALOG_BY_ID = Object.fromEntries(CATALOG.map(item=>[item.id,item]));

const defaultPrefs={dailyActivityGoals:{steps:8000,activeMinutes:60,activeCalories:500},hydrationGoalMl:2500,hydrationReminder:{enabled:false,startTime:'08:00',endTime:'20:00',intervalMinutes:60,confirmationMl:250},homeCardsVisibility:{},theme:'dark',accent:'red',series:3,reps:12,customSeries:true,restPattern:'short',gender:'',age:0,birthDate:'',displayName:'',photo:'',photoZoom:1.12,goal:'emagrecimento',level:'iniciante',days:4,sessionMinutes:60,equipmentAccess:'complete',trainingStyle:'mixed',cardioPreference:'moderado',advancedCardioDays:2};
const prefs={...defaultPrefs,...safeRead('prefsV3',{}),...safeRead('prefsV4',{})};
if(!['blue','green','purple','orange','red'].includes(prefs.accent)) prefs.accent='blue';
if(!['light','dark'].includes(prefs.theme)) prefs.theme='dark';
if(!['short','standard','long'].includes(prefs.restPattern)) prefs.restPattern='short';
const palettes={
 blue:{main:'#55a8ff',soft:'#17365a',glow:'#1d4b7a',ink:'#1764a8',lightSoft:'#e8f3ff'},
 green:{main:'#35d49a',soft:'#123d35',glow:'#155d49',ink:'#08734c',lightSoft:'#e5f7ef'},
 purple:{main:'#b18aff',soft:'#35245c',glow:'#4b2f7b',ink:'#7041b7',lightSoft:'#f1eaff'},
 orange:{main:'#ff9c53',soft:'#54301b',glow:'#7b421c',ink:'#a64b08',lightSoft:'#fff0e2'},
 red:{main:'#ff4655',soft:'#511c28',glow:'#7c2434',ink:'#b42332',lightSoft:'#ffeaed'}
};
let workouts=safeRead('workoutsV4',null)||JSON.parse(JSON.stringify(DEFAULT_WORKOUTS));
// V22.2 migration: refresh only catalogue image keys in existing workout items.
// User-specific series, repetitions, loads, order and set history remain untouched.
let workoutImageMigration=false;
workouts.forEach(day=>{(day.items||[]).forEach(item=>{
 const catalog=CATALOG_BY_ID[item.catalogId]||CATALOG.find(entry=>entry.name===item.name);
 if(catalog&&item.image!==catalog.image){item.image=catalog.image;item.visualExact=true;workoutImageMigration=true;}
 else if(catalog&&item.visualExact===false){item.visualExact=true;workoutImageMigration=true;}
});});
if(workoutImageMigration)localStorage.setItem('workoutsV4',JSON.stringify(workouts));
workouts.forEach(w=>w.items.forEach((item,i)=>{if(!item.uid)item.uid=`d${w.id}-e${i+1}`;if(!item.kind)item.kind='strength';if(item.individual===undefined)item.individual=false;}));
const WEEKDAY_NAMES=['Domingo','Segunda-feira','Terça-feira','Quarta-feira','Quinta-feira','Sexta-feira','Sábado'];
const WORKOUT_WEEK_ORDER_KEY='workoutWeekOrderV2';
function rotateLegacyWeekScheduleToSunday(schedule){
 if(!Array.isArray(schedule)||schedule.length!==7)return schedule;
 return [schedule[6],...schedule.slice(0,6)];
}
function createDefaultWeekSchedule(list=workouts){
 const count=Math.min(7,list.length);
 // Mantém a atribuição histórica dos treinos aos mesmos dias da semana,
 // apenas rotacionando a apresentação de segunda–domingo para domingo–sábado.
 const legacyPositionsByCount={
  1:[2],2:[1,5],3:[0,2,4],4:[0,2,4,6],
  5:[0,1,3,5,6],6:[0,1,2,4,5,6]
 };
 const legacyPositions=legacyPositionsByCount[count]||Array.from({length:count},(_,index)=>index);
 const legacy=Array(7).fill(null);
 list.slice(0,7).forEach((workout,index)=>{legacy[legacyPositions[index]??index]=workout.id;});
 return rotateLegacyWeekScheduleToSunday(legacy);
}
function normalizeWeekSchedule(saved,list=workouts){
 if(!Array.isArray(saved))return createDefaultWeekSchedule(list);
 const normalized=Array(7).fill(null),used=new Set();
 saved.slice(0,7).forEach((candidate,index)=>{
  const raw=candidate&&typeof candidate==='object'?candidate.workoutId:candidate;
  const workout=list.find(item=>String(item.id)===String(raw));
  if(workout&&!used.has(workout.id)){normalized[index]=workout.id;used.add(workout.id);}
 });
 list.slice(0,7).forEach(workout=>{
  if(used.has(workout.id))return;
  const empty=normalized.indexOf(null);
  if(empty>=0){normalized[empty]=workout.id;used.add(workout.id);}
 });
 return normalized;
}
const workoutWeekOrderNeedsMigration=localStorage.getItem(WORKOUT_WEEK_ORDER_KEY)!=='sunday-first-v1';
const savedWeekScheduleRaw=safeRead('weekScheduleV1',null);
const savedWeekSchedule=workoutWeekOrderNeedsMigration?rotateLegacyWeekScheduleToSunday(savedWeekScheduleRaw):savedWeekScheduleRaw;
let weekSchedule=normalizeWeekSchedule(savedWeekSchedule,workouts);
if(JSON.stringify(savedWeekScheduleRaw)!==JSON.stringify(weekSchedule))localStorage.setItem('weekScheduleV1',JSON.stringify(weekSchedule));
// Até quatro cópias independentes da programação semanal; gerar/editar o plano atual não as altera.
function normalizeFavoritePlans(saved){
 const slots=Array(4).fill(null);
 if(!Array.isArray(saved))return slots;
 saved.slice(0,4).forEach((candidate,index)=>{
  if(!candidate||!Array.isArray(candidate.workouts)||!candidate.workouts.length||!Array.isArray(candidate.weekSchedule))return;
  const validWorkouts=candidate.workouts.filter(item=>item&&item.id!==undefined&&Array.isArray(item.items));
  if(!validWorkouts.length)return;
  slots[index]={
   name:String(candidate.name||`Meu favorito ${index+1}`).slice(0,70),
   savedAt:String(candidate.savedAt||new Date().toISOString()),
   planWeeks:Math.max(1,Number(candidate.planWeeks)||12),
   planStartDate:/^\d{4}-\d{2}-\d{2}$/.test(String(candidate.planStartDate||''))?String(candidate.planStartDate):localDateValue(),
   workouts:validWorkouts,
   weekSchedule:candidate.weekSchedule.slice(0,7)
  };
 });
 return slots;
}
const savedFavoritePlansRaw=safeRead('favoriteWeeklyPlansV1',[]);
const savedFavoritePlans=workoutWeekOrderNeedsMigration&&Array.isArray(savedFavoritePlansRaw)?savedFavoritePlansRaw.map(item=>item&&Array.isArray(item.weekSchedule)?{...item,weekSchedule:rotateLegacyWeekScheduleToSunday(item.weekSchedule)}:item):savedFavoritePlansRaw;
let favoritePlans=normalizeFavoritePlans(savedFavoritePlans);
if(workoutWeekOrderNeedsMigration){
 localStorage.setItem('favoriteWeeklyPlansV1',JSON.stringify(favoritePlans));
 localStorage.setItem(WORKOUT_WEEK_ORDER_KEY,'sunday-first-v1');
}
let completed=safeRead('doneDays',[]);
const oldChecks=safeRead('sets',{}); let checks={};
workouts.forEach(w=>w.items.forEach((item,i)=>{const oldKey=`${w.id}-${i}`;checks[item.uid]=Array.isArray(oldChecks[item.uid])?oldChecks[item.uid]:(Array.isArray(oldChecks[oldKey])?oldChecks[oldKey]:[]);}));
let exerciseLoads=safeRead('exerciseLoadsV4',safeRead('exerciseLoadsV3',{}));
let setDetails=safeRead('setDetailsV1',{});
workouts.forEach(w=>w.items.forEach((item,i)=>{const oldKey=`${w.id}-${i}`;if(exerciseLoads[item.uid]===undefined&&exerciseLoads[oldKey]!==undefined)exerciseLoads[item.uid]=exerciseLoads[oldKey];}));
let bodyProfile=safeRead('bodyProfileV3',{height:0,weight:0});
let weightLog=safeRead('weightLogV3',[]);
let measureLog=safeRead('measureLogV1',[]);
// Medidas atuais ficam separadas do histórico semanal. Valores já salvos no
// Perfil prevalecem; campos ainda não migrados são preenchidos pelo registro
// semanal mais recente de cada medida, sem modificar o histórico existente.
const bodyMeasureKeys=['waist','abdomen','hip','chest','arm','thigh','armLeft','armRight','thighLeft','thighRight','calfLeft','calfRight'];
// A ordem visual começa pelo lado esquerdo do usuário, para que os campos
// correspondam à posição de leitura na tela.
const PROFILE_MEASURE_KEYS=[['waist','Cintura'],['abdomen','Abdômen'],['hip','Quadril'],['chest','Peito'],['armLeft','Braço esquerdo'],['armRight','Braço direito'],['thighLeft','Coxa esquerda'],['thighRight','Coxa direita'],['calfLeft','Panturrilha esquerda'],['calfRight','Panturrilha direita']];
const storedBodyMeasures=safeRead('bodyMeasuresV1',null);
const measuresFromHistory=Object.fromEntries(bodyMeasureKeys.flatMap(key=>{
 const latestMeasure=[...measureLog].filter(row=>Number(row[key])>0).sort((a,b)=>(Number(b.week)||0)-(Number(a.week)||0))[0];
 return latestMeasure?[[key,Number(latestMeasure[key])]]:[];
}));
const currentMeasureStoreKeys=[...new Set([...bodyMeasureKeys,...PROFILE_MEASURE_KEYS.map(([key])=>key)])];
const validStoredMeasures=storedBodyMeasures&&typeof storedBodyMeasures==='object'&&!Array.isArray(storedBodyMeasures)
 ?Object.fromEntries(currentMeasureStoreKeys.filter(key=>Number(storedBodyMeasures[key])>0).map(key=>[key,Number(storedBodyMeasures[key])])):{};
let bodyMeasures={...measuresFromHistory,...validStoredMeasures};
// Migra os campos únicos antigos para os dois lados sem descartar os valores.
if(Number(bodyMeasures.arm)>0){if(!(Number(bodyMeasures.armRight)>0))bodyMeasures.armRight=Number(bodyMeasures.arm);if(!(Number(bodyMeasures.armLeft)>0))bodyMeasures.armLeft=Number(bodyMeasures.arm);}
if(Number(bodyMeasures.thigh)>0){if(!(Number(bodyMeasures.thighRight)>0))bodyMeasures.thighRight=Number(bodyMeasures.thigh);if(!(Number(bodyMeasures.thighLeft)>0))bodyMeasures.thighLeft=Number(bodyMeasures.thigh);}
let measureLogMigration=false;
measureLog.forEach(row=>{
 if(Number(row.arm)>0){if(!(Number(row.armLeft)>0)){row.armLeft=Number(row.arm);measureLogMigration=true;}if(!(Number(row.armRight)>0)){row.armRight=Number(row.arm);measureLogMigration=true;}}
 if(Number(row.thigh)>0){if(!(Number(row.thighLeft)>0)){row.thighLeft=Number(row.thigh);measureLogMigration=true;}if(!(Number(row.thighRight)>0)){row.thighRight=Number(row.thigh);measureLogMigration=true;}}
});
if(measureLogMigration)localStorage.setItem('measureLogV1',JSON.stringify(measureLog));
let bodyProfileEditing=safeRead('bodyProfileEditV1',!(Number(bodyProfile.height)>0&&Number(bodyProfile.weight)>0));
let activityLog=safeRead('activityLogV1',[]);
let runLog=safeRead('runLogV1',[]);
let freeActivityLog=safeRead('freeActivityLogV1',[]);
let activityStopwatchSession=safeRead('activityStopwatchV1',null);
let gpsTrackingSession=safeRead('gpsTrackingSessionV1',null);
let pendingGpsActivityType=null,gpsTrackingUiInterval=null;
let gpsTrackingStartedFromWatch=false,gpsTrackingAutoSaveFromWatch=false;
if(!activityStopwatchSession||typeof activityStopwatchSession!=='object'||!Number.isFinite(Number(activityStopwatchSession.startedAtMs)))activityStopwatchSession=null;
let activityStopwatchInterval=null;
function gpsActivityLabel(type){
 const labels={corrida:'Corrida',caminhada:'Caminhada',bicicleta:'Ciclismo',trilha:'Trilha',patins:'Patins',passeio_pet:'Passeio com pet'};
 return labels[type]||'Atividade monitorada';
}
function gpsTrackingElapsedSeconds(session=gpsTrackingSession){
 if(!session)return 0;
 const stored=Math.max(0,Number(session.elapsedMs)||((Number(session.elapsedSeconds)||0)*1000));
 const runningSince=Number(session.runningSinceMs)||0;
 const elapsed=String(session.status)==='running'&&runningSince>0?stored+Math.max(0,Date.now()-runningSince):stored;
 return Math.max(0,Math.floor(elapsed/1000));
}
function gpsTrackingDistanceKm(session=gpsTrackingSession){
 return Math.max(0,Number(session?.distanceMeters)||0)/1000;
}
function gpsTrackingAverageSpeed(session=gpsTrackingSession){
 const seconds=gpsTrackingElapsedSeconds(session),km=gpsTrackingDistanceKm(session);
 return seconds>0?km/(seconds/3600):0;
}
function updateGpsActivityCard(){
 const session=gpsTrackingSession,card=document.querySelector('#gpsActivityCard');
 if(!session||!card)return;
 const elapsed=document.querySelector('#gpsActivityDuration');
 const distance=document.querySelector('#gpsActivityDistance');
 const speed=document.querySelector('#gpsActivitySpeed');
 const pace=document.querySelector('#gpsActivityPace');
 const signal=document.querySelector('#gpsActivitySignal');
 if(elapsed)elapsed.textContent=activityStopwatchDisplay(gpsTrackingElapsedSeconds(session));
 if(distance)distance.textContent=gpsTrackingDistanceKm(session).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2})+' km';
 const avg=gpsTrackingAverageSpeed(session);
 if(speed)speed.textContent=avg.toLocaleString('pt-BR',{maximumFractionDigits:1})+' km/h';
 if(pace)pace.textContent=avg>0?formatPace(3600/avg):'—';
 if(signal)signal.textContent=session.gpsMessage||(session.gpsSignal==='good'?'GPS conectado':session.gpsSignal==='paused'?'Monitoramento pausado':'Procurando sinal de GPS...');
}
function startGpsActivityTicker(){
 if(gpsTrackingUiInterval){clearInterval(gpsTrackingUiInterval);gpsTrackingUiInterval=null;}
 if(gpsTrackingSession?.status==='running')gpsTrackingUiInterval=setInterval(updateGpsActivityCard,1000);
 updateGpsActivityCard();
}
function gpsActivityIconMarkup(type){
 const iconPaths={
  corrida:'<circle cx="15.8" cy="4.8" r="2.1"/><path d="m13.7 8.1-3.3 3.1-3.8.2M10.4 11.2l3.2 2.2 2 4.2M10.4 11.2l-2 4.4-4.2 2.4M13.2 8.4l3.8 1.7 2.4-.7"/>',
  caminhada:'<circle cx="15.8" cy="4.8" r="2.1"/><path d="m13.8 8-3.2 3.3-3.7.2M10.6 11.3l2.1 3.8 3.9 2.5M10.6 11.3l-1.7 4.4-3.8 2.1M13.7 8.2l3.2 2.4 2.8.1"/>',
  bicicleta:'<circle cx="5.5" cy="17.2" r="3.1"/><circle cx="18.5" cy="17.2" r="3.1"/><path d="m5.5 17.2 4.1-7h4.2l4.7 7M9.6 10.2l4.2 7M11.2 7.2h3.1M14 7.2l2 3h2.1"/>',
  trilha:'<path d="m2.5 19.5 7.2-11 4.1 6.1 3-4.4 4.7 9.3H2.5Z"/><path d="m7.2 12.3 2.5-3.8 2.5 3.8M14.5 13.1l2.3-3.5 2.4 4.6M4.5 19.5l3-4.6"/>',
  patins:'<path d="M4 5v9.5c0 2.2 1.6 3.8 4 3.8h11.4c.8 0 1.2-1 .6-1.5l-2.8-2.3H8.5V9.2L4 5Z"/><path d="M8.5 10.5h4.4M8.5 13.3h6.2M7.2 20h.1M12 20h.1M17 20h.1"/>',
  passeio_pet:'<ellipse cx="12" cy="15.8" rx="5.4" ry="4.1"/><ellipse cx="5.6" cy="8.8" rx="1.7" ry="2.3" transform="rotate(-25 5.6 8.8)"/><ellipse cx="10" cy="5.6" rx="1.7" ry="2.3" transform="rotate(-8 10 5.6)"/><ellipse cx="14.4" cy="5.9" rx="1.7" ry="2.3" transform="rotate(8 14.4 5.9)"/><ellipse cx="18.3" cy="9.3" rx="1.7" ry="2.3" transform="rotate(25 18.3 9.3)"/>'
 };
 return '<svg viewBox="0 0 24 24" role="img" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">'+(iconPaths[type]||iconPaths.caminhada)+'</g></svg>';
}
function openGpsActivityPicker(){
 if(!window.NativeBridge||typeof window.NativeBridge.requestGpsPermission!=='function'){
  showAppToast('O monitoramento por GPS está disponível na versão nativa para Android.','error');return;
 }
 document.querySelectorAll('.gps-activity-picker-modal').forEach(node=>node.remove());
 const choices=[
  {id:'corrida',title:'Corrida',description:'Distância, velocidade e ritmo'},
  {id:'caminhada',title:'Caminhada',description:'Percurso e distância ao ar livre'},
  {id:'bicicleta',title:'Ciclismo',description:'Distância e velocidade média'},
  {id:'trilha',title:'Trilha',description:'Percurso e ganho de altitude'},
  {id:'patins',title:'Patins',description:'Distância e velocidade'},
  {id:'passeio_pet',title:'Passeio com pet',description:'Ritmo leve com pausas frequentes'}
 ];
 const modal=document.createElement('div');modal.className='app-modal app-dialog-overlay gps-activity-picker-modal is-visible';
 modal.innerHTML=`<section class="modal-sheet app-dialog-sheet gps-activity-picker-sheet" role="dialog" aria-modal="true" aria-label="Iniciar atividade monitorada">
  <div class="modal-head"><div><small>MONITORAMENTO POR GPS</small><h2>Qual atividade você vai fazer?</h2></div><button type="button" class="modal-close" aria-label="Fechar">×</button></div>
  <p class="note gps-picker-intro">Escolha uma atividade ao ar livre. O celular registrará o percurso mesmo com a tela bloqueada.</p>
  <div class="gps-activity-choice-list">${choices.map((choice,index)=>`<button type="button" class="gps-activity-choice ${index===0?'is-selected':''}" data-gps-activity-type="${choice.id}" aria-pressed="${index===0?'true':'false'}"><span class="gps-activity-choice-icon">${gpsActivityIconMarkup(choice.id)}</span><span><b>${choice.title}</b><small>${choice.description}</small></span><span class="gps-choice-check">✓</span></button>`).join('')}</div>
  <button type="button" class="primary-btn gps-picker-start" id="gpsPickerStart">Continuar</button>
  <p class="note gps-picker-permission-note">O Meu Treino solicitará localização precisa apenas para esta atividade. Não é necessário liberar localização permanente em segundo plano.</p>
 </section>`;
 document.body.appendChild(modal);
 let selected='corrida';
 modal.querySelectorAll('[data-gps-activity-type]').forEach(button=>button.onclick=()=>{
  selected=button.dataset.gpsActivityType;
  modal.querySelectorAll('[data-gps-activity-type]').forEach(item=>{
   const active=item===button;item.classList.toggle('is-selected',active);item.setAttribute('aria-pressed',String(active));
  });
 });
 const close=()=>closeAppDialog(modal);
 modal.querySelector('.modal-close').onclick=close;
 modal.addEventListener('click',event=>{if(event.target===modal)close();});
 modal.querySelector('#gpsPickerStart').onclick=()=>{
  pendingGpsActivityType=selected;close();
  window.NativeBridge.requestGpsPermission();
 };
}
function saveGpsActivityToHistory(){
 const session=gpsTrackingSession;
 if(!session||session.status!=='finished'){showAppToast('Finalize o monitoramento antes de salvar.','error');return;}
 const durationSeconds=gpsTrackingElapsedSeconds(session);
 if(durationSeconds<60){showAppToast('A atividade precisa ter pelo menos 1 minuto para ser salva.','error');return;}
 const distanceKm=gpsTrackingDistanceKm(session);
 const speedKmh=gpsTrackingAverageSpeed(session);
 const activityType=String(session.activityType||'corrida');
 const estimateType=activityType==='trilha'?'caminhada':activityType;
 const durationMinutes=durationSeconds/60;
 const activeElapsedMs=Math.max(0,Number(session.activeElapsedMs)||0);
 const movingMinutes=activityType==='passeio_pet'?Math.min(durationMinutes,activeElapsedMs/60000):durationMinutes;
 const estimate=estimateFreeActivity(estimateType,activityType==='passeio_pet'?movingMinutes:durationMinutes,speedKmh);
 const stepsEstimated=activityType==='passeio_pet'&&distanceKm>0?Math.round(distanceKm*1250):null;
 const name=gpsActivityLabel(activityType);
 const startedAt=Number(session.startedAtMs)||Date.now();
 const routePoints=Array.isArray(session.routePoints)?session.routePoints:[];
 const record={
  id:uid('activity-gps'),date:localDateValue(new Date(startedAt)),activityType:activityType==='trilha'?'caminhada':activityType,
  name,environment:'outdoor',equipment:'',durationMinutes:Math.max(1,Math.round(durationSeconds/60)),
  ...(activityType==='passeio_pet'?{activeMinutes:Math.round(movingMinutes*10)/10,stepsEstimated}:{}),
  durationSeconds,distanceKm:distanceKm>0?Math.round(distanceKm*1000)/1000:null,distanceEstimated:false,
  speedKmh:speedKmh>0?Math.round(speedKmh*100)/100:null,
  caloriesActive:estimate.caloriesActive,caloriesEstimated:estimate.caloriesActive!=null,
  caloriesMet:estimate.met||null,caloriesEstimateBasis:activityType==='passeio_pet'?'gps-moving-time':'gps-session',
  caloriesEstimateAssumption:activityType==='passeio_pet'?'MET 2,3 aplicado ao tempo estimado em movimento pelo GPS':'',
  weightAtEstimate:estimate.weightKg||null,notes:activityType==='passeio_pet'?'Passeio com pet: duração total inclui pausas; tempo ativo e calorias são estimados pelos trechos em movimento.':'Atividade monitorada pelo GPS.',
  trackingSource:'gps',startedFromWatch:gpsTrackingStartedFromWatch===true,routePoints,gpsAccuracyMeters:Number(session.accuracyMeters)||null,
  gpsStartedAtMs:startedAt,gpsFinishedAtMs:Number(session.finishedAtMs)||Date.now()
 };
 try{
  const nextLog=[...freeActivityLog,record];
  localStorage.setItem('freeActivityLogV1',JSON.stringify(nextLog));
  freeActivityLog=nextLog;
 }catch(error){showAppToast('Não foi possível salvar o percurso. Verifique o espaço disponível no aplicativo.','error');return;}
 syncDailyGoalsCompletionHistory();gpsTrackingStartedFromWatch=false;
 if(gpsTrackingUiInterval){clearInterval(gpsTrackingUiInterval);gpsTrackingUiInterval=null;}
 gpsTrackingSession=null;localStorage.removeItem('gpsTrackingSessionV1');
 window.NativeBridge?.discardGpsTracking?.();
 renderActivities(false);renderHome();renderProgress();
 showAppToast('Atividade monitorada salva no histórico.','success');
}
window.handleGpsPermissionResult=raw=>{
 let result=raw;try{if(typeof raw==='string')result=JSON.parse(raw);}catch(error){result={granted:false,message:'Não foi possível confirmar a permissão de localização.'};}
 if(!result?.granted){pendingGpsActivityType=null;showAppToast(result?.message||'A localização precisa é necessária para monitorar o percurso.','error');if(gpsTrackingStartedFromWatch){gpsTrackingStartedFromWatch=false;syncGpsActivityStateToWatch(true);}return;}
 const type=pendingGpsActivityType||'corrida';pendingGpsActivityType=null;
 window.NativeBridge?.startGpsTracking?.(type);
};
window.handleGpsTrackingUpdate=raw=>{
 let incoming=raw;try{if(typeof raw==='string')incoming=JSON.parse(raw);}catch(error){return;}
 if(!incoming||typeof incoming!=='object')return;
 if(incoming.status==='error'){showAppToast(incoming.message||'Falha no monitoramento por GPS.','error');return;}
 const oldStatus=gpsTrackingSession?.status||'none';
 if(incoming.status==='none'){
  gpsTrackingSession=null;localStorage.removeItem('gpsTrackingSessionV1');
  if(incoming.discardedFromWatch===true){gpsTrackingStartedFromWatch=false;gpsTrackingAutoSaveFromWatch=false;pendingGpsActivityType=null;}
 }else{
  const previous=gpsTrackingSession||{};
  gpsTrackingSession={...previous,...incoming};
  if(!Array.isArray(incoming.routePoints)&&Array.isArray(previous.routePoints))gpsTrackingSession.routePoints=previous.routePoints;
  try{localStorage.setItem('gpsTrackingSessionV1',JSON.stringify(gpsTrackingSession));}catch(error){console.warn('Não foi possível atualizar a sessão GPS local:',error);}
 }
 const activitiesVisible=!extraView.classList.contains('hidden')&&!!extraView.querySelector('.activity-history-card');
 if(activitiesVisible&&(oldStatus!==(gpsTrackingSession?.status||'none')||!document.querySelector('#gpsActivityCard'))){
  renderActivities(false);
 }else updateGpsActivityCard();
  syncGpsActivityStateToWatch();
  if(incoming.status==='finished'&&gpsTrackingAutoSaveFromWatch){gpsTrackingAutoSaveFromWatch=false;setTimeout(()=>{saveGpsActivityToHistory();syncGpsActivityStateToWatch(true);},0);}
};

function activityStopwatchElapsedSeconds(session=activityStopwatchSession){
 if(!session)return 0;
 if(Number.isFinite(Number(session.elapsedSeconds))&&session.finishedAtMs)return Math.max(0,Math.floor(Number(session.elapsedSeconds)));
 return Math.max(0,Math.floor((Date.now()-Number(session.startedAtMs))/1000));
}
function activityStopwatchDisplay(seconds){const safe=Math.max(0,Math.floor(Number(seconds)||0)),hours=Math.floor(safe/3600),minutes=Math.floor((safe%3600)/60),secs=safe%60;return `${String(hours).padStart(2,'0')}:${String(minutes).padStart(2,'0')}:${String(secs).padStart(2,'0')}`;}
function persistActivityStopwatch(clearOnWatch=false){try{if(activityStopwatchSession)localStorage.setItem('activityStopwatchV1',JSON.stringify(activityStopwatchSession));else localStorage.removeItem('activityStopwatchV1');}catch(error){console.error('Não foi possível salvar a atividade em andamento:',error);}syncActivityStateToWatch(clearOnWatch);}
function stopActivityStopwatchTicker(){if(activityStopwatchInterval){clearInterval(activityStopwatchInterval);activityStopwatchInterval=null;}}
function startActivityStopwatchTicker(){
 stopActivityStopwatchTicker();if(!activityStopwatchSession||activityStopwatchSession.finishedAtMs)return;
 const update=()=>{const display=document.querySelector('#activityStopwatchDisplay');if(display)display.textContent=activityStopwatchDisplay(activityStopwatchElapsedSeconds());};
 update();activityStopwatchInterval=setInterval(update,1000);
}
let workoutStopwatchSession=safeRead('workoutStopwatchV1',null),workoutStopwatchInterval=null;
if(!workoutStopwatchSession||typeof workoutStopwatchSession!=='object'||!Number.isFinite(Number(workoutStopwatchSession.startedAtMs))||!workoutStopwatchSession.workoutId)workoutStopwatchSession=null;
let cardioStopwatchSession=safeRead('cardioStopwatchV1',null),cardioStopwatchInterval=null;
if(!cardioStopwatchSession||typeof cardioStopwatchSession!=='object'||!Number.isFinite(Number(cardioStopwatchSession.startedAtMs))||!cardioStopwatchSession.exerciseKey)cardioStopwatchSession=null;
function stopwatchElapsedSeconds(session){
 if(!session)return 0;
 if(session.finishedAtMs&&Number.isFinite(Number(session.elapsedSeconds)))return Math.max(0,Math.floor(Number(session.elapsedSeconds)));
 return Math.max(0,Math.floor((Date.now()-Number(session.startedAtMs||Date.now()))/1000));
}
function persistWorkoutStopwatch(){try{if(workoutStopwatchSession)localStorage.setItem('workoutStopwatchV1',JSON.stringify(workoutStopwatchSession));else localStorage.removeItem('workoutStopwatchV1');}catch(error){console.error('Não foi possível salvar o cronômetro do treino:',error);}}
function persistCardioStopwatch(){try{if(cardioStopwatchSession)localStorage.setItem('cardioStopwatchV1',JSON.stringify(cardioStopwatchSession));else localStorage.removeItem('cardioStopwatchV1');}catch(error){console.error('Não foi possível salvar o cronômetro do cardio:',error);}}
function stopWorkoutStopwatchTicker(){if(workoutStopwatchInterval){clearInterval(workoutStopwatchInterval);workoutStopwatchInterval=null;}}
function stopCardioStopwatchTicker(){if(cardioStopwatchInterval){clearInterval(cardioStopwatchInterval);cardioStopwatchInterval=null;}}
function startWorkoutStopwatchTicker(){
 stopWorkoutStopwatchTicker();if(!workoutStopwatchSession||workoutStopwatchSession.finishedAtMs)return;
 const update=()=>{const display=document.querySelector('#workoutStopwatchDisplay');if(display)display.textContent=activityStopwatchDisplay(stopwatchElapsedSeconds(workoutStopwatchSession));};
 update();workoutStopwatchInterval=setInterval(update,1000);
}
function startCardioStopwatchTicker(){
 stopCardioStopwatchTicker();if(!cardioStopwatchSession||cardioStopwatchSession.finishedAtMs)return;
 const update=()=>{const display=document.querySelector('#cardioStopwatchDisplay');if(display)display.textContent=activityStopwatchDisplay(stopwatchElapsedSeconds(cardioStopwatchSession));};
 update();cardioStopwatchInterval=setInterval(update,1000);
}
function applyNumericInputModes(root=document){
 if(!root)return;
 const fields=[];if(root.matches?.('input[type="number"]'))fields.push(root);
 if(root.querySelectorAll)fields.push(...root.querySelectorAll('input[type="number"]'));
 fields.forEach(field=>{const step=String(field.getAttribute('step')||'1').toLowerCase();field.setAttribute('inputmode',step==='1'?'numeric':'decimal');});
}
if(typeof MutationObserver!=='undefined'){
 const numericInputObserver=new MutationObserver(records=>records.forEach(record=>record.addedNodes.forEach(node=>{if(node.nodeType!==1)return;applyNumericInputModes(node);} )));
 numericInputObserver.observe(document.body,{childList:true,subtree:true});
}
let dietPlan=safeRead('dietPlanV1',null);
let dietOriginalPlan=safeRead('dietPlanOriginalV1',null);
// Migração aditiva: planos antigos passam a ter visibilidade explícita sem alterar refeições ou nutrientes.
function ensureDietMealVisibility(plan){
 if(!plan||!Array.isArray(plan.meals))return false;
 let changed=false;
 plan.meals.forEach(meal=>{if(typeof meal.visible!=='boolean'){meal.visible=true;changed=true;}});
 return changed;
}
if(ensureDietMealVisibility(dietPlan))localStorage.setItem('dietPlanV1',JSON.stringify(dietPlan));
if(ensureDietMealVisibility(dietOriginalPlan))localStorage.setItem('dietPlanOriginalV1',JSON.stringify(dietOriginalPlan));
let dietPreferences={goal:'',activityFactor:Number(prefs.days)>=3?1.55:1.375,...safeRead('dietPreferencesV1',{})};
let workoutStartedAt=null,finishPromptShown=false;
let selectedMeasure=safeRead('measureMetricSelectedV1','abdomen');
let planWeeks=Number(localStorage.getItem('planWeeksV3')||'12');
let planStartDate=localStorage.getItem('planStartDateV1')||localDateValue();
if(!localStorage.getItem('planStartDateV1'))localStorage.setItem('planStartDateV1',planStartDate);
let planCycleId=localStorage.getItem('planCycleIdV1')||uid('plan-cycle');
if(!localStorage.getItem('planCycleIdV1'))localStorage.setItem('planCycleIdV1',planCycleId);
let dietEditMode=false;
let dietConsumptionLog=safeRead('dietConsumptionLogV1',{});
let selectedEnergyDate=localDateValue();
let selectedIntakeDate=localDateValue();
let selectedProgressWeekDate=localDateValue();
let selectedProgressMonthKey=localDateValue().slice(0,7);
let selectedActivityHistoryDate=localDateValue();
let selectedWorkoutHistoryDate=localDateValue();
let selectedDietHistoryDate=localDateValue();
let selectedProgressDomain='Geral';
let selectedProgressPeriod='Semanal';
const savedFontScaleRaw=localStorage.getItem('fontScale');
const savedFontScale=savedFontScaleRaw===null?Number.NaN:Number(savedFontScaleRaw);
// O seletor mostra 100% a 150%, mas a escala aplicada internamente vai de 100% a 175%.
// Assim, 125% é o padrão exibido e corresponde a 137,5% de escala interna.
const migratedFontScale=Number.isFinite(savedFontScale)?(Math.abs(savedFontScale-1.08)<0.001?1.25:savedFontScale):1.25;
let fontScale=Math.round(Math.min(1.5,Math.max(1,migratedFontScale))*20)/20;
localStorage.setItem('fontScale',String(fontScale));
localStorage.setItem('fontScaleModelV3','true');
function fontScaleToInternalScale(displayScale){return 1+(Math.min(1.5,Math.max(1,Number(displayScale)||1.25))-1)*1.5;}
let current=null,timerInt=null,seconds=60,timerPaused=false,workoutEditMode=false,currentPlanSlotIndex=null;
let libraryDayId=null,libraryCategory='Todos',libraryEquipment='Todos',libraryDifficulty='Todos',librarySearch='';
const extraView=$('#extraView');
const homeView=$('#homeView');
const navItems=[...document.querySelectorAll('.nav-item')];
const FOOTER_MODULES=[
 {view:'inicio',label:'Início'},
 {view:'treinos',label:'Treinos'},
 {view:'atividades',label:'Atividades Livres'},
 {view:'progresso',label:'Progresso'},
 {view:'dieta',label:'Dieta'}
];
function normalizeFooterMenus(value){
 if(!Array.isArray(value))return FOOTER_MODULES.map(item=>item.view);
 const allowed=new Set(FOOTER_MODULES.map(item=>item.view));
 const normalized=[...new Set(value.filter(view=>allowed.has(view)))];
 return normalized.length?normalized:FOOTER_MODULES.map(item=>item.view);
}
let footerMenus=normalizeFooterMenus(safeRead('footerMenusV1',null));
function saveFooterMenus(){localStorage.setItem('footerMenusV1',JSON.stringify(footerMenus));applyFooterNavigation();}
function applyFooterNavigation(){
 const nav=document.querySelector('.bottom-nav');
 const orderedViews=[...footerMenus,...FOOTER_MODULES.map(item=>item.view).filter(view=>!footerMenus.includes(view))];
 orderedViews.forEach(view=>{const button=navItems.find(item=>item.dataset.view===view);if(!button)return;button.hidden=!footerMenus.includes(view);nav?.appendChild(button);});
 if(nav)nav.dataset.visibleItems=String(navItems.filter(button=>!button.hidden).length);
}
function renderGlobalMenu(){
 const root=$('#globalMenuItems');if(!root)return;
 const icons={
  ajustes:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="3.2"/><path d="M5 20c.5-3.2 3.1-5.2 7-5.2s6.5 2 7 5.2"/></svg>',
  inicio:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m3 10.5 9-7.5 9 7.5V21h-6v-6H9v6H3z"/></svg>',
  treinos:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9v6M6 6v12M9 10v4M15 10v4M18 6v12M21 9v6M6 12h12"/></svg>',
  atividades:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 12h4l2.2-6 4.1 12 2.4-7 1.6 3h4.7"/></svg>',
  progresso:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20V12h4v8M10 20V7h4v13M16 20V3h4v17M3 21h18"/></svg>',
  dieta:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 13a8 8 0 0 0 16 0H4Z"/><path d="M7 10c.5-3 3-5 6-5-1 2-2 4-1 6M14 11c.5-2 2-3.5 4-4"/><path d="M3 17h18"/></svg>'
 };
 const moduleCatalog=[
  {view:'inicio',label:'Início',desc:'Painel principal'},
  {view:'treinos',label:'Treinos',desc:'Programação semanal'},
  {view:'atividades',label:'Atividades Livres',desc:'Corrida, caminhada, bicicleta, patins e outros exercícios'},
  {view:'progresso',label:'Progresso',desc:'Peso, medidas e evolução'},
  {view:'dieta',label:'Dieta',desc:'Refeições, calorias e macronutrientes'}
 ];
 const orderedViews=[...footerMenus,...FOOTER_MODULES.map(item=>item.view).filter(view=>!footerMenus.includes(view))];
 const items=[
  {view:'ajustes',label:'Perfil e ajustes',desc:'Dados pessoais e preferências',icon:icons.ajustes},
  ...orderedViews.map(view=>moduleCatalog.find(item=>item.view===view)).filter(Boolean).map(item=>({...item,icon:icons[item.view]}))
 ];
 root.innerHTML=items.map(item=>`<button type="button" class="global-menu-item" data-menu-route="${item.view}"><span class="global-menu-item-icon">${item.icon||''}</span><span class="global-menu-item-copy"><strong>${item.label}</strong><small>${item.desc}</small></span><span class="global-menu-chevron" aria-hidden="true">›</span></button>`).join('');
}
function openGlobalMenu(){
 const root=$('#globalMenu');if(!root)return;
 renderGlobalMenu();root.classList.remove('hidden');root.setAttribute('aria-hidden','false');
 $('#closeGlobalMenu')?.focus();
}
function closeGlobalMenu(){
 const root=$('#globalMenu');if(!root)return;
 root.classList.add('hidden');root.setAttribute('aria-hidden','true');
 $('#settingsTopBtn')?.focus();
}

document.documentElement.style.setProperty('--font-scale',String(fontScaleToInternalScale(fontScale)));
function showAppToast(message,kind='info'){
 let toast=$('#appToast');
 if(!toast){toast=document.createElement('div');toast.id='appToast';toast.className='app-toast';toast.setAttribute('role','status');toast.setAttribute('aria-live','polite');document.body.append(toast);}
 toast.className=`app-toast ${kind}`;
 toast.textContent=String(message||'');
 toast.classList.add('visible');
 clearTimeout(showAppToast.timer);
 showAppToast.timer=setTimeout(()=>toast.classList.remove('visible'),2800);
}

/* Backup local para migração PWA -> Android nativo. */
function buildLocalBackup(){
 const storage={};
 for(let i=0;i<localStorage.length;i++){
  const key=localStorage.key(i);
  const privateDriveSettings=new Set(['googleDriveOAuthClientIdV1','googleDriveBackupFrequencyV1','googleDriveBackupLastAtV1','googleDriveBackupSaltV1','googleDriveRememberKeyV1','googleDriveBackupPendingV1','googleDriveAccountEmailV1','googleDriveAccountSubV1']);
  if(key!==null&&!privateDriveSettings.has(key))storage[key]=localStorage.getItem(key);
 }
 return {application:'meu-treino',schemaVersion:1,exportedAt:new Date().toISOString(),storage};
}
function exportLocalBackup(){
 const payload=JSON.stringify(buildLocalBackup());
 if(window.NativeBridge&&typeof window.NativeBridge.exportBackup==='function'){
  window.NativeBridge.exportBackup(payload);
  showAppToast('Salvando backup em Downloads/Meu Treino…','info');
  return;
 }
 const blob=new Blob([payload],{type:'application/json'});
 const url=URL.createObjectURL(blob);
 const link=document.createElement('a');
 link.href=url;link.download=`meu-treino-backup-${new Date().toISOString().slice(0,10)}.json`;
 document.body.append(link);link.click();link.remove();
 setTimeout(()=>URL.revokeObjectURL(url),1500);
 showAppToast('Backup exportado. Guarde o arquivo em local seguro.','success');
}
function applyLocalBackupText(text){
 let backup;
 try{backup=JSON.parse(text);}catch{showAppToast('O arquivo selecionado não é um JSON válido.','error');return;}
 if(backup?.application!=='meu-treino'||backup?.schemaVersion!==1||!backup?.storage||typeof backup.storage!=='object'){
  showAppToast('Este arquivo não é um backup compatível do Meu Treino.','error');return;
 }
 showAppDialog({
  title:'Importar backup?',
  message:'Os dados deste arquivo serão aplicados neste aparelho, substituindo as configurações e registros locais atuais. Recomendamos exportar um backup antes de continuar.',
  confirmLabel:'Importar dados',
  cancelLabel:'Cancelar',
  onConfirm:()=>{
   try{
    Object.entries(backup.storage).forEach(([key,value])=>{
     if(typeof value==='string')localStorage.setItem(key,value);
    });
    showAppToast('Backup importado. Atualizando o aplicativo.','success');
    setTimeout(()=>location.reload(),500);
   }catch(error){showAppToast('Não foi possível importar o backup. Verifique o espaço disponível.','error');}
  }
 });
}
window.handleNativeBackupResult=function(raw){
 let result;try{result=typeof raw==='string'?JSON.parse(raw):raw;}catch{return;}
 if(result?.success){showAppToast('Backup salvo em Downloads/Meu Treino.','success');}
 else{showAppToast(result?.message||'Não foi possível salvar o backup. Verifique o espaço disponível.','error');}
};
window.receiveNativeBackup=function(text){applyLocalBackupText(text);};

/* Backup criptografado no Google Drive (appDataFolder). O token OAuth fica apenas em memória. */
const DRIVE_BACKUP_NAME='meu-treino-backup.enc';
const DRIVE_APPDATA_SCOPE='https://www.googleapis.com/auth/drive.appdata';
const DRIVE_AUTH_SCOPES=`${DRIVE_APPDATA_SCOPE} openid https://www.googleapis.com/auth/userinfo.email`;
const DRIVE_USERINFO_URL='https://openidconnect.googleapis.com/v1/userinfo';
const DRIVE_KEY_DB='meu-treino-drive-crypto-v1';
const DRIVE_KEY_STORE='keys';
let driveAccessToken='',driveAccessTokenExpiresAt=0,driveGisPromise=null,driveCachedCryptoKey=null,driveCachedCryptoSalt='';
function driveClientId(){return String(localStorage.getItem('googleDriveOAuthClientIdV1')||'').trim();}
function driveAccountEmail(){return String(localStorage.getItem('googleDriveAccountEmailV1')||'').trim();}
function driveFrequency(){return localStorage.getItem('googleDriveBackupFrequencyV1')||'weekly';}
function updateDriveAccountUI(){
 const email=driveAccountEmail();
 const emailNode=$('#driveAccountEmail');if(emailNode)emailNode.textContent=email||'Nenhuma conta conectada neste aparelho';
 const stateNode=$('#driveAccountState');if(stateNode)stateNode.textContent=email?'Conta vinculada':'Não conectada';
 const connectButton=$('#connectGoogleDrive');if(connectButton)connectButton.textContent=email?'Trocar conta Google':'Conectar conta Google';
 const disconnectButton=$('#disconnectGoogleDrive');if(disconnectButton)disconnectButton.hidden=!email;
 const panel=$('#driveAccountPanel');if(panel)panel.dataset.connected=email?'true':'false';
}
async function updateDriveAccountIdentity(token){
 const response=await fetch(DRIVE_USERINFO_URL,{headers:{Authorization:`Bearer ${token}`}});
 if(!response.ok)throw new Error('Não foi possível confirmar a conta Google autorizada. Verifique a permissão de e-mail e tente conectar novamente.');
 const account=await response.json();
 if(!account?.email)throw new Error('O Google não retornou o e-mail da conta autorizada.');
 const previousEmail=driveAccountEmail();
 const previousSub=String(localStorage.getItem('googleDriveAccountSubV1')||'');
 const nextSub=String(account.sub||'');
 const changed=(previousSub&&nextSub&&previousSub!==nextSub)||(!previousSub&&previousEmail&&previousEmail.toLowerCase()!==String(account.email).toLowerCase());
 if(changed){
  localStorage.removeItem('googleDriveBackupLastAtV1');
  localStorage.removeItem('googleDriveBackupPendingV1');
  localStorage.removeItem('googleDriveBackupSaltV1');
  driveCachedCryptoKey=null;driveCachedCryptoSalt='';
 }
 localStorage.setItem('googleDriveAccountEmailV1',String(account.email));
 if(nextSub)localStorage.setItem('googleDriveAccountSubV1',nextSub);else localStorage.removeItem('googleDriveAccountSubV1');
 updateDriveAccountUI();
 return account;
}
function driveSetStatus(message,kind='info'){
 const node=$('#driveBackupStatus');if(node){node.textContent=message;node.dataset.kind=kind;}
}
function driveLastBackupLabel(){
 const value=localStorage.getItem('googleDriveBackupLastAtV1');
 const pending=localStorage.getItem('googleDriveBackupPendingV1')==='true';
 if(!value)return pending?'Backup automático pendente. Abra o app com internet e conecte sua conta Google.':'Nenhum backup no Google Drive foi registrado neste aparelho.';
 const date=new Date(value);const label=Number.isNaN(date.getTime())?'Último backup: data indisponível':`Último backup enviado: ${date.toLocaleString('pt-BR')}`;
 return pending?`${label}. Há um novo backup aguardando autorização.`:label;
}
function loadGoogleIdentityServices(){
 if(window.google?.accounts?.oauth2)return Promise.resolve();
 if(driveGisPromise)return driveGisPromise;
 driveGisPromise=new Promise((resolve,reject)=>{
  const script=document.createElement('script');script.src='https://accounts.google.com/gsi/client';script.async=true;script.defer=true;
  script.onload=()=>window.google?.accounts?.oauth2?resolve():reject(new Error('A biblioteca de autenticação do Google não ficou disponível.'));
  script.onerror=()=>reject(new Error('Não foi possível carregar a autenticação do Google. Verifique sua conexão.'));
  document.head.append(script);
 }).catch(error=>{driveGisPromise=null;throw error;});
 return driveGisPromise;
}
async function requestDriveAccessToken({silent=false,forceSelectAccount=false}={}){
 if(!forceSelectAccount&&driveAccessToken&&driveAccessTokenExpiresAt>Date.now()+60000)return driveAccessToken;
 const clientId=driveClientId();
 if(!clientId)throw new Error('Informe e salve o ID do cliente OAuth do Google antes de conectar.');
 if(!window.google?.accounts?.oauth2)await loadGoogleIdentityServices();
 return new Promise((resolve,reject)=>{
  const client=window.google.accounts.oauth2.initTokenClient({
   client_id:clientId,scope:DRIVE_AUTH_SCOPES,include_granted_scopes:true,
   callback:async response=>{
    if(response?.error||!response?.access_token){reject(new Error(response?.error_description||response?.error||'O Google não autorizou o acesso ao backup.'));return;}
    driveAccessToken=response.access_token;driveAccessTokenExpiresAt=Date.now()+(Number(response.expires_in)||3600)*1000;
    try{await updateDriveAccountIdentity(driveAccessToken);resolve(driveAccessToken);}
    catch(error){driveAccessToken='';driveAccessTokenExpiresAt=0;reject(error);}
   },
   error_callback:error=>reject(new Error(error?.message||'A janela de autorização do Google foi bloqueada.'))
  });
  try{client.requestAccessToken({prompt:forceSelectAccount?'select_account':(silent?'none':'')});}catch(error){reject(error);}
 });
}
async function driveApiFetch(url,options={}){
 if(!driveAccessToken||driveAccessTokenExpiresAt<=Date.now()+15000)await requestDriveAccessToken();
 const response=await fetch(url,{...options,headers:{...(options.headers||{}),Authorization:`Bearer ${driveAccessToken}`}});
 if(response.status===401){driveAccessToken='';driveAccessTokenExpiresAt=0;throw new Error('A autorização do Google expirou. Conecte novamente sua conta.');}
 if(!response.ok){let detail='';try{const data=await response.json();detail=data.error?.message||'';}catch{}throw new Error(detail||`Falha na comunicação com o Google Drive (${response.status}).`);}
 return response;
}
async function driveFindBackup(){
 const query=new URLSearchParams({spaces:'appDataFolder',q:`name = '${DRIVE_BACKUP_NAME}' and trashed = false`,fields:'files(id,name,modifiedTime,size)',pageSize:'10'});
 const response=await driveApiFetch(`https://www.googleapis.com/drive/v3/files?${query.toString()}`);
 const data=await response.json();return (data.files||[]).sort((a,b)=>new Date(b.modifiedTime||0)-new Date(a.modifiedTime||0))[0]||null;
}
async function driveReadEnvelope(file){
 const response=await driveApiFetch(`https://www.googleapis.com/drive/v3/files/${encodeURIComponent(file.id)}?alt=media`);
 const envelope=await response.json();
 if(envelope?.application!=='meu-treino-drive-backup'||envelope?.encryption!=='AES-GCM'||!envelope?.salt||!envelope?.iv||!envelope?.ciphertext)throw new Error('O arquivo encontrado não é um backup criptografado compatível.');
 return envelope;
}
async function driveWriteEnvelope(file,envelope){
 const body=JSON.stringify(envelope);
 if(file){
  const response=await driveApiFetch(`https://www.googleapis.com/upload/drive/v3/files/${encodeURIComponent(file.id)}?uploadType=media&fields=id,name,modifiedTime,size`,{method:'PATCH',headers:{'Content-Type':'application/json'},body});
  return response.json();
 }
 const boundary='-------meutreino'+Math.random().toString(16).slice(2);
 const metadata={name:DRIVE_BACKUP_NAME,mimeType:'application/json',parents:['appDataFolder']};
 const multipart=`--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(metadata)}\r\n--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${body}\r\n--${boundary}--`;
 const response=await driveApiFetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,modifiedTime,size',{method:'POST',headers:{'Content-Type':`multipart/related; boundary=${boundary}`},body:multipart});
 return response.json();
}
function bytesToBase64(bytes){
 let binary='';for(let offset=0;offset<bytes.length;offset+=0x8000)binary+=String.fromCharCode(...bytes.subarray(offset,offset+0x8000));
 return btoa(binary);
}
function base64ToBytes(value){const binary=atob(String(value||''));const bytes=new Uint8Array(binary.length);for(let i=0;i<binary.length;i++)bytes[i]=binary.charCodeAt(i);return bytes;}
function randomDriveSalt(){const bytes=window.crypto.getRandomValues(new Uint8Array(16));return bytesToBase64(bytes);}
function openDriveKeyDatabase(){
 if(!('indexedDB' in window))return Promise.reject(new Error('Este navegador não permite guardar a chave de criptografia localmente.'));
 return new Promise((resolve,reject)=>{
  const request=indexedDB.open(DRIVE_KEY_DB,1);
  request.onupgradeneeded=()=>{const db=request.result;if(!db.objectStoreNames.contains(DRIVE_KEY_STORE))db.createObjectStore(DRIVE_KEY_STORE,{keyPath:'id'});};
  request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error||new Error('Não foi possível abrir o armazenamento seguro.'));
 });
}
async function readStoredDriveKey(salt){
 if(driveCachedCryptoKey&&driveCachedCryptoSalt===salt)return driveCachedCryptoKey;
 try{const db=await openDriveKeyDatabase();const record=await new Promise((resolve,reject)=>{const req=db.transaction(DRIVE_KEY_STORE,'readonly').objectStore(DRIVE_KEY_STORE).get('primary');req.onsuccess=()=>resolve(req.result||null);req.onerror=()=>reject(req.error);});db.close();
  if(record?.salt===salt&&record?.key){driveCachedCryptoKey=record.key;driveCachedCryptoSalt=salt;return record.key;}
 }catch(error){console.warn('Chave local do backup indisponível.',error);}
 return null;
}
async function storeDriveKey(salt,key){
 driveCachedCryptoKey=key;driveCachedCryptoSalt=salt;
 if($('#driveRememberKey')?.checked){
  try{const db=await openDriveKeyDatabase();await new Promise((resolve,reject)=>{const req=db.transaction(DRIVE_KEY_STORE,'readwrite').objectStore(DRIVE_KEY_STORE).put({id:'primary',salt,key});req.onsuccess=()=>resolve();req.onerror=()=>reject(req.error);});db.close();}
  catch(error){console.warn('A chave não pôde ser mantida para backups automáticos neste aparelho.',error);showAppToast('Backup continuará protegido, mas o backup automático exigirá nova configuração da senha.','info');}
 }else{
  try{const db=await openDriveKeyDatabase();await new Promise((resolve,reject)=>{const req=db.transaction(DRIVE_KEY_STORE,'readwrite').objectStore(DRIVE_KEY_STORE).delete('primary');req.onsuccess=()=>resolve();req.onerror=()=>reject(req.error);});db.close();}catch{}
 }
}
async function getDriveEncryptionKey(salt,{confirmNew=false,automatic=false}={}){
 const cached=await readStoredDriveKey(salt);if(cached)return cached;
 if(automatic)throw new Error('Para executar o backup automático, configure a senha e permita guardar a chave neste aparelho.');
 const passphrase=String($('#driveBackupPassphrase')?.value||'');
 if(passphrase.length<10)throw new Error('Crie ou informe uma senha de backup com pelo menos 10 caracteres.');
 if(confirmNew&&passphrase!==String($('#driveBackupPassphraseConfirm')?.value||''))throw new Error('As duas senhas de backup não conferem.');
 if(!window.crypto?.subtle)throw new Error('A criptografia segura exige um navegador atualizado em HTTPS.');
 const material=await window.crypto.subtle.importKey('raw',new TextEncoder().encode(passphrase),'PBKDF2',false,['deriveKey']);
 const key=await window.crypto.subtle.deriveKey({name:'PBKDF2',salt:base64ToBytes(salt),iterations:310000,hash:'SHA-256'},material,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
 await storeDriveKey(salt,key);return key;
}
async function encryptDriveBackup(key,salt){
 const iv=window.crypto.getRandomValues(new Uint8Array(12));
 const plaintext=new TextEncoder().encode(JSON.stringify(buildLocalBackup()));
 const cipher=await window.crypto.subtle.encrypt({name:'AES-GCM',iv},key,plaintext);
 return {application:'meu-treino-drive-backup',encryption:'AES-GCM',version:1,kdf:'PBKDF2-SHA-256',iterations:310000,salt,iv:bytesToBase64(iv),ciphertext:bytesToBase64(new Uint8Array(cipher)),createdAt:new Date().toISOString()};
}
async function decryptDriveBackup(envelope,key){
 const plain=await window.crypto.subtle.decrypt({name:'AES-GCM',iv:base64ToBytes(envelope.iv)},key,base64ToBytes(envelope.ciphertext));
 return new TextDecoder().decode(plain);
}
function driveRecordLastBackup(remote){
 const stamp=remote?.modifiedTime||new Date().toISOString();localStorage.setItem('googleDriveBackupLastAtV1',stamp);localStorage.removeItem('googleDriveBackupPendingV1');
}
async function performDriveBackup({automatic=false}={}){
 const currentFrequency=driveFrequency();if(automatic&&currentFrequency==='manual')return;
 const remoteFile=await driveFindBackup();
 let salt=remoteFile?(await driveReadEnvelope(remoteFile)).salt:(localStorage.getItem('googleDriveBackupSaltV1')||randomDriveSalt());
 const key=await getDriveEncryptionKey(salt,{confirmNew:!remoteFile&&!localStorage.getItem('googleDriveBackupSaltV1'),automatic});
 const envelope=await encryptDriveBackup(key,salt);
 const remote=await driveWriteEnvelope(remoteFile,envelope);
 localStorage.setItem('googleDriveBackupSaltV1',salt);driveRecordLastBackup(remote);
 driveSetStatus(`${driveLastBackupLabel()} · arquivo criptografado na área privada.`, 'success');
 if($('#driveBackupPassphrase'))$('#driveBackupPassphrase').value='';if($('#driveBackupPassphraseConfirm'))$('#driveBackupPassphraseConfirm').value='';
 if(!automatic)showAppToast('Backup criptografado enviado ao Google Drive.','success');
}
async function connectGoogleDrive({silent=false,forceSelectAccount=false}={}){
 await requestDriveAccessToken({silent,forceSelectAccount});
 const file=await driveFindBackup();
 if(file){driveRecordLastBackup(file);const date=file.modifiedTime?new Date(file.modifiedTime).toLocaleString('pt-BR'):'data não informada';driveSetStatus(`Google Drive conectado. Backup encontrado: ${date}.`,'success');}
 else driveSetStatus('Google Drive conectado. Ainda não existe um backup salvo nesta conta.','success');
 updateDriveAccountUI();
 return file;
}
async function disconnectGoogleDrive(){
 const token=driveAccessToken;
 const canRevoke=Boolean(token&&driveAccessTokenExpiresAt>Date.now()&&window.google?.accounts?.oauth2?.revoke);
 let revoked=false;
 if(canRevoke){
  await new Promise(resolve=>{
   let settled=false;const finish=()=>{if(settled)return;settled=true;clearTimeout(fallback);resolve();};
   const fallback=setTimeout(finish,7000);
   try{window.google.accounts.oauth2.revoke(token,result=>{revoked=result?.successful===true||result?.error==='invalid_token';finish();});}
   catch{finish();}
  });
 }
 driveAccessToken='';driveAccessTokenExpiresAt=0;
 localStorage.removeItem('googleDriveAccountEmailV1');
 localStorage.removeItem('googleDriveAccountSubV1');
 localStorage.removeItem('googleDriveBackupLastAtV1');
 localStorage.removeItem('googleDriveBackupPendingV1');
 localStorage.removeItem('googleDriveBackupSaltV1');
 updateDriveAccountUI();
 driveSetStatus(revoked?'Conta Google desconectada e permissão revogada.':'Conta desvinculada deste aparelho. Não havia token ativo para revogar a permissão Google.','info');
 return {revoked};
}
async function restoreGoogleDriveBackup(){
 const file=await driveFindBackup();if(!file)throw new Error('Não há backup do Meu Treino na área privada desta conta Google.');
 const envelope=await driveReadEnvelope(file);
 const key=await getDriveEncryptionKey(envelope.salt,{confirmNew:false,automatic:false});
 let plain;
 try{plain=await decryptDriveBackup(envelope,key);}catch{throw new Error('Não foi possível descriptografar. Confira a senha usada para criar o backup.');}
 const parsed=JSON.parse(plain);
 if(parsed?.application!=='meu-treino'||parsed?.schemaVersion!==1||!parsed?.storage)throw new Error('O conteúdo do backup não é compatível com esta versão do Meu Treino.');
 localStorage.setItem('googleDriveBackupSaltV1',envelope.salt);driveRecordLastBackup(file);driveSetStatus(`Backup encontrado (${new Date(file.modifiedTime||envelope.createdAt).toLocaleString('pt-BR')}).`,'success');
 if($('#driveBackupPassphrase'))$('#driveBackupPassphrase').value='';if($('#driveBackupPassphraseConfirm'))$('#driveBackupPassphraseConfirm').value='';
 // Reuse the existing import-confirmation flow so the user sees a single confirmation.
 applyLocalBackupText(plain);
}
function driveFrequencyDue(lastAt,frequency){
 if(frequency==='manual')return false;if(!lastAt)return true;
 const last=new Date(lastAt);if(Number.isNaN(last.getTime()))return true;
 const now=new Date();if(frequency==='daily')return now-last>=24*60*60*1000;
 if(frequency==='weekly')return now-last>=7*24*60*60*1000;
 if(frequency==='monthly')return now-last>=30*24*60*60*1000;
 return false;
}
async function maybeRunScheduledDriveBackup(){
 const frequency=driveFrequency();if(frequency==='manual'||!driveClientId())return;
 if(!driveFrequencyDue(localStorage.getItem('googleDriveBackupLastAtV1'),frequency))return;
 try{await requestDriveAccessToken({silent:true});await performDriveBackup({automatic:true});}
 catch(error){console.info('Backup automático aguardando ação do usuário:',error?.message||error);localStorage.setItem('googleDriveBackupPendingV1','true');}
}

function savePrefs(){localStorage.setItem('prefsV4',JSON.stringify(prefs));localStorage.setItem('prefsV3',JSON.stringify(prefs));applyAppearance();renderProfileTopButton();syncWorkoutCatalogToWatch();}
const DAILY_ACTIVITY_GOAL_DEFAULTS=Object.freeze({steps:8000,activeMinutes:60,activeCalories:500});
function dailyActivityGoals(){const saved=prefs.dailyActivityGoals&&typeof prefs.dailyActivityGoals==='object'?prefs.dailyActivityGoals:{};const n=(key,min,max)=>{const v=Number(saved[key]);return Number.isFinite(v)?Math.min(max,Math.max(min,Math.round(v))):DAILY_ACTIVITY_GOAL_DEFAULTS[key];};return {steps:n('steps',100,100000),activeMinutes:n('activeMinutes',1,1440),activeCalories:n('activeCalories',1,20000)};}
function hydrationGoalMl(){const value=Number(prefs.hydrationGoalMl);return Number.isFinite(value)?Math.min(10000,Math.max(250,Math.round(value))):2500;}
function hydrationReminderSettings(){const saved=prefs.hydrationReminder&&typeof prefs.hydrationReminder==='object'?prefs.hydrationReminder:{};return {enabled:!!saved.enabled,startTime:/^([01]\d|2[0-3]):[0-5]\d$/.test(String(saved.startTime||''))?saved.startTime:'08:00',endTime:/^([01]\d|2[0-3]):[0-5]\d$/.test(String(saved.endTime||''))?saved.endTime:'20:00',intervalMinutes:Math.min(240,Math.max(15,Math.round(Number(saved.intervalMinutes)||60))),confirmationMl:Math.min(1000,Math.max(50,Math.round(Number(saved.confirmationMl)||250)))};}
function hydrationDailyIntake(dateKey=localDateValue()){const saved=safeRead('hydrationDailyIntakeV1',{});return Math.max(0,Math.round(Number(saved&&typeof saved==='object'?saved[dateKey]:0)||0));}
function saveHydrationDailyIntake(value,dateKey=localDateValue(),syncNative=true){const next=Math.max(0,Math.min(20000,Math.round(Number(value)||0))),saved=safeRead('hydrationDailyIntakeV1',{}),records=saved&&typeof saved==='object'&&!Array.isArray(saved)?{...saved}:{};records[dateKey]=next;const cutoff=new Date(dateKey+'T12:00:00');cutoff.setDate(cutoff.getDate()-400);const cutoffKey=localDateValue(cutoff);Object.keys(records).forEach(key=>{if(!/^\d{4}-\d{2}-\d{2}$/.test(key)||key<cutoffKey)delete records[key];});localStorage.setItem('hydrationDailyIntakeV1',JSON.stringify(records));if(syncNative&&window.NativeBridge&&typeof window.NativeBridge.updateHydrationIntake==='function'&&dateKey===localDateValue()){try{window.NativeBridge.updateHydrationIntake(JSON.stringify({date:dateKey,consumedMl:next}));}catch(error){console.warn('Não foi possível sincronizar a hidratação com o Android.',error);}}return next;}
function syncHydrationReminderSchedule(force=false){if(!window.NativeBridge||typeof window.NativeBridge.configureHydrationReminders!=='function')return;const raw=JSON.stringify({...hydrationReminderSettings(),goalMl:hydrationGoalMl()});if(!force&&window.__meuTreinoHydrationSyncSignature===raw)return;window.__meuTreinoHydrationSyncSignature=raw;try{window.NativeBridge.configureHydrationReminders(raw);}catch(error){console.warn('Não foi possível configurar os lembretes de hidratação.',error);window.__meuTreinoHydrationSyncSignature='';}}
window.handleHydrationReminderState=function(raw){try{const state=typeof raw==='string'?JSON.parse(raw):raw;if(!state||typeof state!=='object')return false;const date=String(state.date||localDateValue());if(/^\d{4}-\d{2}-\d{2}$/.test(date))saveHydrationDailyIntake(Number(state.consumedMl)||0,date,false);if(typeof renderHome==='function'&&document.querySelector('#home'))renderHome();return true;}catch(error){console.warn('Falha ao receber hidratação do Android.',error);return false;}};
function addHydrationWater(amount=hydrationReminderSettings().confirmationMl){const current=hydrationDailyIntake(),added=Math.max(1,Number(amount)||250),next=saveHydrationDailyIntake(current+added);renderHome();showAppToast(added+' ml registrados. Total de hoje: '+next.toLocaleString('pt-BR')+' ml.','success');}
function getDailyActivitySnapshot(){const s=safeRead('dailyActivitySnapshotV1',null);return s&&typeof s==='object'&&s.date===localDateValue()?s:null;}
function activityRecordLocalDate(row){const raw=row?.date||row?.startedDate||'';if(/^\d{4}-\d{2}-\d{2}$/.test(String(raw)))return String(raw);const d=new Date(raw);return Number.isNaN(d.getTime())?'':localDateValue(d);}
function getDailyAppActivityTotals(dateKey=localDateValue()){
 const rows=[...activityLog,...runLog,...freeActivityLog],seen=new Set();
 let activeMinutes=0,activeCalories=0;
 rows.forEach(row=>{
  if(activityRecordLocalDate(row)!==dateKey)return;
  const id=String(row.sourceSessionId||row.id||'');
  if(id&&seen.has(id))return;
  if(id)seen.add(id);
  const hasActiveMinutes=row.activeMinutes!==undefined&&row.activeMinutes!==null&&row.activeMinutes!=='';
  const minutes=hasActiveMinutes?Math.max(0,Number(row.activeMinutes)||0):(Number(row.durationMinutes)>0?Number(row.durationMinutes):(Number(row.durationSeconds)>0?Number(row.durationSeconds)/60:0));
  activeMinutes+=minutes;
  activeCalories+=Math.max(0,Number(row.caloriesActive)||0);
 });
 return {activeMinutes:Math.round(activeMinutes),activeCalories:Math.round(activeCalories)};
}
function getDailyActivityMetrics(){
 const recorded=getDailyAppActivityTotals(),snapshot=getDailyActivitySnapshot(),raw=snapshot?.metrics?.steps??snapshot?.steps;
 const steps=raw!==null&&raw!==undefined&&raw!==''&&Number.isFinite(Number(raw))?Math.max(0,Number(raw)):null;
 if(steps===null)return {steps,activeMinutes:recorded.activeMinutes,activeCalories:recorded.activeCalories,stepEstimatedMinutes:0,stepEstimatedCalories:0};
 // 100 passos ≈ 1 minuto de caminhada; desconta o tempo já registrado para evitar duplicidade.
 const stepEstimatedMinutes=Math.max(0,steps/100-recorded.activeMinutes);
 const walking=stepEstimatedMinutes>0?estimateFreeActivity('caminhada',stepEstimatedMinutes,4.3):null;
 const stepEstimatedCalories=Math.max(0,Number(walking?.caloriesActive)||0);
 return {steps,activeMinutes:Math.round(recorded.activeMinutes+stepEstimatedMinutes),activeCalories:Math.round(recorded.activeCalories+stepEstimatedCalories),stepEstimatedMinutes:Math.round(stepEstimatedMinutes),stepEstimatedCalories};
}
const DAILY_GOALS_COMPLETION_TARGET=25;
function dailyGoalsCompletionDates(){
 const saved=safeRead('dailyGoalsCompletionDatesV2',[]);
 return Array.isArray(saved)?[...new Set(saved.map(value=>String(value||'')).filter(value=>/^\d{4}-\d{2}-\d{2}$/.test(value)))].sort():[];
}
function syncDailyGoalsCompletionHistory(dateKey=localDateValue()){
 const dates=dailyGoalsCompletionDates();
 if(dateKey!==localDateValue())return dates;
 const metrics=getDailyActivityMetrics(),goals=dailyActivityGoals();
 const completed=metrics.steps!==null&&metrics.steps>=goals.steps&&metrics.activeMinutes>=goals.activeMinutes&&metrics.activeCalories>=goals.activeCalories&&hydrationDailyIntake(dateKey)>=hydrationGoalMl();
 if(completed&&!dates.includes(dateKey)){
  dates.push(dateKey);dates.sort();
  try{localStorage.setItem('dailyGoalsCompletionDatesV2',JSON.stringify(dates));}catch(error){console.warn('Não foi possível salvar o histórico de metas concluídas.',error);}
 }
 return dates;
}
function dailyGoalsMonthlyCompletionEvents(dates=dailyGoalsCompletionDates()){
 const months=new Map();
 dates.forEach(date=>{const key=date.slice(0,7);if(!months.has(key))months.set(key,[]);months.get(key).push(date);});
 return [...months.values()].map(items=>items.sort()).filter(items=>items.length>=DAILY_GOALS_COMPLETION_TARGET).map(items=>({date:items[DAILY_GOALS_COMPLETION_TARGET-1]})).sort((a,b)=>a.date.localeCompare(b.date));
}
function dailyActivityMetricCard({key,title,unit,goal,value,formatter,color,icon,extra=''}){const valid=value!==null&&value!==undefined&&Number.isFinite(Number(value)),amount=valid?Math.max(0,Number(value)):null,percent=valid?Math.round(amount/Math.max(1,goal)*100):null,ring=Math.min(100,Math.max(0,percent||0));return `<article class="home-daily-goal-metric" data-daily-metric="${key}" style="--daily-progress:${ring}%;--daily-color:${color}"><div class="home-daily-goal-ring" role="progressbar" aria-label="${title}" aria-valuemin="0" aria-valuemax="${goal}" aria-valuenow="${valid?amount:0}" aria-valuetext="${valid?`${percent}% da meta`:'Aguardando sensor'}"><div class="home-daily-goal-ring-content"><span class="home-daily-goal-ring-icon" aria-hidden="true">${icon}</span><b>${valid?formatter(amount):'—'}</b><small>${valid?`${percent}%`:'Aguardando'}</small></div></div><strong>${title}</strong><small class="home-daily-goal-target">Meta ${Number(goal).toLocaleString('pt-BR')} ${unit}</small>${extra}</article>`;}
function dailyActivityGoalsMarkup(now=new Date()){
 const goals=dailyActivityGoals(),metrics=getDailyActivityMetrics(),sensor=safeRead('dailyStepCounterStatusV1',null)||{},waterGoal=hydrationGoalMl(),waterConsumed=hydrationDailyIntake(),waterStep=hydrationReminderSettings().confirmationMl;
 const dateLabel=new Intl.DateTimeFormat('pt-BR',{weekday:'short',day:'2-digit',month:'short'}).format(now).replace('.','').toUpperCase();
 const completedDates=syncDailyGoalsCompletionHistory(localDateValue(now)),monthKey=localDateValue(now).slice(0,7),completedThisMonth=completedDates.filter(date=>date.slice(0,7)===monthKey).length;
 const minuteLabel=v=>Math.floor(v/60)>0?Math.floor(v/60)+'h '+Math.round(v%60)+' min':Math.round(v%60)+' min';
 const defs=[
  {key:'steps',title:'Passos',goal:goals.steps,value:metrics.steps,color:'#31df58',formatter:v=>Math.round(v).toLocaleString('pt-BR'),goalFormatter:v=>Math.round(v).toLocaleString('pt-BR'),icon:'<svg viewBox="0 0 24 24"><path d="M7.2 3.5c1.2 1.1 1.4 3.1.5 4.6-.8 1.4-2.4 2-3.4 1.3-1-.7-.9-2.6.2-4.3 1-1.5 1.8-2.1 2.7-1.6ZM17 11.2c1.4.1 2.8 1.4 3.1 3 .3 1.5-.6 2.8-1.8 2.7-1.2-.1-2.2-1.6-2.3-3.4-.1-1.4.2-2.4 1-2.3ZM9.7 9.5c1.5.2 2.6 1.7 2.5 3.3-.1 1.5-1.2 2.5-2.4 2.2-1.2-.3-1.9-2-1.5-3.7.3-1.3.8-2 1.4-1.8Z"/></svg>'},
  {key:'activeMinutes',title:'Tempo ativo',goal:goals.activeMinutes,value:metrics.activeMinutes,color:'#ff6b75',formatter:minuteLabel,goalFormatter:v=>Math.round(v)+' min',icon:'<svg viewBox="0 0 24 24"><circle cx="12" cy="13" r="8"/><path d="M12 8v5l3 2M9 2h6M12 2v3"/></svg>'},
  {key:'activeCalories',title:'Calorias ativas',goal:goals.activeCalories,value:metrics.activeCalories,color:'#ff9900',formatter:v=>Math.round(v).toLocaleString('pt-BR'),goalFormatter:v=>Math.round(v).toLocaleString('pt-BR')+' kcal',icon:'<svg viewBox="0 0 24 24"><path d="M13.2 2.8c.6 3.1-1.1 4.3-2.3 5.8-1.1 1.4-1.5 2.6-.8 4.1.4-1.4 1.4-2.2 2.4-2.8-.1 2.2 2 3 2 5.1 0 1.5-1 2.7-2.5 2.7-1.9 0-3.1-1.4-3.1-3.3 0-.7.2-1.5.6-2.3-2.3 1.2-3.7 3.2-3.7 5.4 0 2.8 2.2 4.7 5.2 4.7 3.6 0 6-2.4 6-5.8-3.1-8-5.8-13.6Z"/></svg>'},
  {key:'hydration',title:'Hidratação',goal:waterGoal,value:waterConsumed,color:'#36b9f5',formatter:v=>(v/1000).toLocaleString('pt-BR',{minimumFractionDigits:1,maximumFractionDigits:1})+' L',goalFormatter:v=>(v/1000).toLocaleString('pt-BR',{minimumFractionDigits:1,maximumFractionDigits:1})+' L',icon:'<svg viewBox="0 0 24 24"><path d="M12 2.5C9.6 6.2 5 10.8 5 15.3a7 7 0 0 0 14 0C19 10.8 14.4 6.2 12 2.5Z"/></svg>',extra:'<button type="button" class="home-hydration-add" data-hydration-add>+'+waterStep+' ml</button>'}
 ];
 const prepared=defs.map(item=>{const valid=item.value!==null&&item.value!==undefined&&Number.isFinite(Number(item.value)),amount=valid?Math.max(0,Number(item.value)):0,ratio=valid?amount/Math.max(1,item.goal):0,percent=valid?Math.round(ratio*100):0;return {...item,valid,amount,percent,progress:Math.min(100,Math.max(0,ratio*100))};});
 const overall=Math.round(prepared.reduce((sum,item)=>sum+item.progress,0)/prepared.length),complete=prepared.every(item=>item.valid&&item.amount>=item.goal);
 const radius=47,segmentLength=Math.PI*radius/2,arcPaths=['M 60 13 A 47 47 0 0 1 107 60','M 107 60 A 47 47 0 0 1 60 107','M 60 107 A 47 47 0 0 1 13 60','M 13 60 A 47 47 0 0 1 60 13'];
 const arcMarkup=complete?'<circle cx="60" cy="60" r="47" fill="none" stroke="#e5b83f" stroke-width="9"/>':arcPaths.map((path,index)=>{const item=prepared[index],filled=segmentLength*item.progress/100;return '<path d="'+path+'" fill="none" stroke="#263447" stroke-width="9"/><path d="'+path+'" fill="none" stroke="'+item.color+'" stroke-width="9" stroke-linecap="round" stroke-dasharray="'+filled.toFixed(2)+' '+segmentLength.toFixed(2)+'"/>';}).join('');
 const ring='<div class="home-daily-overall-ring '+(complete?'is-complete':'')+'" role="img" aria-label="'+(complete?'Todas as metas concluídas':overall+'% de progresso geral')+'"><svg viewBox="0 0 120 120" aria-hidden="true">'+arcMarkup+'</svg><div class="home-daily-overall-center">'+(complete?'<span class="home-daily-trophy" aria-hidden="true">🏆</span><b>100%</b><small>meta concluída!</small>':'<b>'+overall+'%</b><small>progresso do dia</small>')+'</div></div>';
 const rows=prepared.map(item=>'<article class="home-daily-goal-row" data-daily-metric="'+item.key+'" style="--goal-color:'+item.color+'"><div class="home-daily-goal-row-main"><span class="home-daily-goal-row-icon" aria-hidden="true">'+item.icon+'</span><div class="home-daily-goal-row-copy"><strong>'+item.title+'</strong><span>'+(item.valid?item.formatter(item.amount):'Aguardando')+' / '+item.goalFormatter(item.goal)+'</span></div><b class="home-daily-goal-percent">'+(item.valid?item.percent+'%':'—')+'</b></div><div class="home-daily-goal-progress"><span style="width:'+item.progress+'%"></span></div>'+(item.extra||'')+'</article>').join('');
 const lastSyncAt=Number(sensor.lastReadingAt)||0,syncLabel=lastSyncAt>0?new Intl.DateTimeFormat('pt-BR',{dateStyle:'short',timeStyle:'short'}).format(new Date(lastSyncAt)):'Aguardando a primeira leitura';
 const enable=sensor.active?'<small class="daily-activity-steps-sync-log" role="status">Última sincronização: '+syncLabel+'</small>':'<button type="button" class="daily-activity-steps-enable" data-enable-step-counter>Ativar sensor de passos</button>';
 return '<section class="home-daily-goals" aria-labelledby="homeDailyGoalsTitle"><div class="home-daily-goals-head"><div><span class="eyebrow">ACOMPANHAMENTO DIÁRIO · '+dateLabel+'</span><h2 id="homeDailyGoalsTitle">Metas diárias</h2></div><button type="button" class="home-daily-goals-edit" data-edit-daily-goals>Definir metas</button></div><div class="home-daily-goals-layout">'+ring+'<div class="home-daily-goals-bars">'+rows+'</div></div><div class="home-daily-goals-monthly"><div class="home-daily-goals-monthly-top"><strong>Metas concluídas no mês</strong><b>'+completedThisMonth+' / '+DAILY_GOALS_COMPLETION_TARGET+' dias</b></div></div><div class="home-daily-goals-footer'+(sensor.active?' is-synced':'')+'">'+enable+'</div></section>';
}
function syncDailyActivityGoalsToWatch(){syncDailyGoalsCompletionHistory();if(!window.NativeBridge||typeof window.NativeBridge.updateDailyActivityState!=='function')return;const p={schemaVersion:2,date:localDateValue(),goals:{...dailyActivityGoals(),hydrationMl:hydrationGoalMl()},metrics:{...getDailyActivityMetrics(),hydrationMl:hydrationDailyIntake()},source:'meu-treino-app',updatedAt:Date.now()},raw=JSON.stringify(p);if(window.__meuTreinoDailyActivitySyncSignature===raw)return;window.__meuTreinoDailyActivitySyncSignature=raw;try{window.NativeBridge.updateDailyActivityState(raw);}catch(e){console.warn('Falha ao sincronizar metas diárias com o relógio.',e);window.__meuTreinoDailyActivitySyncSignature='';}}
function openDailyActivityGoalsModal(){const g=dailyActivityGoals(),water=hydrationReminderSettings(),modal=document.createElement('div');modal.className='app-modal app-dialog-overlay daily-activity-goals-modal';modal.innerHTML=`<section class="modal-sheet app-dialog-sheet daily-activity-goals-sheet" role="dialog" aria-modal="true" aria-label="Editar metas diárias"><div class="modal-head"><div><small>ACOMPANHAMENTO DIÁRIO</small><h2>Definir metas</h2></div><button type="button" class="modal-close" aria-label="Fechar">×</button></div>${inlineMoreDetailsMarkup('daily-activity-goals-more','Entenda como os indicadores e a meta mensal são calculados.','<p>Escolha o que deseja alcançar diariamente. Você poderá alterar essas metas quando quiser.</p><p>Os passos são medidos pelo sensor do celular. O tempo ativo e as calorias incluem registros do aplicativo e uma estimativa complementar dos passos. Um dia conta para o objetivo mensal quando as quatro metas são atingidas; a meta é completar 25 dias no mês.</p>')}<div class="daily-activity-goal-fields"><label for="dailyGoalSteps"><span>Passos por dia</span><div><input id="dailyGoalSteps" type="number" min="100" max="100000" step="100" inputmode="numeric" value="${g.steps}"><small>passos</small></div></label><label for="dailyGoalMinutes"><span>Tempo ativo por dia</span><div><input id="dailyGoalMinutes" type="number" min="1" max="1440" step="5" inputmode="numeric" value="${g.activeMinutes}"><small>minutos</small></div></label><label for="dailyGoalCalories"><span>Calorias ativas por dia</span><div><input id="dailyGoalCalories" type="number" min="1" max="20000" step="10" inputmode="numeric" value="${g.activeCalories}"><small>kcal</small></div></label><label for="dailyGoalHydration"><span>Meta de hidratação</span><div><input id="dailyGoalHydration" type="number" min="250" max="10000" step="50" inputmode="numeric" value="${hydrationGoalMl()}"><small>ml/dia</small></div></label></div><div class="hydration-reminder-config"><label class="hydration-reminder-toggle"><input id="hydrationRemindersEnabled" type="checkbox" ${water.enabled?"checked":""}><span><strong>Lembretes de hidratação</strong><small>Receba notificações para registrar água ao longo do dia.</small></span></label><div class="daily-activity-goal-fields hydration-reminder-fields"><label for="hydrationStartTime"><span>Início dos lembretes</span><div><input id="hydrationStartTime" type="time" value="${water.startTime}"></div></label><label for="hydrationEndTime"><span>Fim dos lembretes</span><div><input id="hydrationEndTime" type="time" value="${water.endTime}"></div></label><label for="hydrationInterval"><span>Intervalo entre notificações</span><div><input id="hydrationInterval" type="number" min="15" max="240" step="15" value="${water.intervalMinutes}"><small>minutos</small></div></label><label for="hydrationConfirmationMl"><span>Volume por confirmação</span><div><input id="hydrationConfirmationMl" type="number" min="50" max="1000" step="50" value="${water.confirmationMl}"><small>ml</small></div></label></div><p class="note">Os lembretes dependem da permissão de notificações do Android. O sistema pode ajustar alguns horários para economizar bateria.</p></div><div class="app-dialog-actions"><button type="button" class="app-dialog-cancel">Cancelar</button><button type="button" class="primary-btn app-dialog-confirm">Salvar metas</button></div></section>`;document.body.append(modal);requestAnimationFrame(()=>modal.classList.add('is-visible'));const close=()=>closeAppDialog(modal);modal.querySelector('.modal-close').onclick=close;modal.querySelector('.app-dialog-cancel').onclick=close;modal.addEventListener('click',e=>{if(e.target===modal)close();});modal.onkeydown=e=>{if(e.key==='Escape')close();};modal.querySelector('.app-dialog-confirm').onclick=()=>{const steps=Number(modal.querySelector('#dailyGoalSteps').value),activeMinutes=Number(modal.querySelector('#dailyGoalMinutes').value),activeCalories=Number(modal.querySelector('#dailyGoalCalories').value),waterGoal=Number(modal.querySelector('#dailyGoalHydration').value),startTime=modal.querySelector('#hydrationStartTime').value,endTime=modal.querySelector('#hydrationEndTime').value,intervalMinutes=Number(modal.querySelector('#hydrationInterval').value),confirmationMl=Number(modal.querySelector('#hydrationConfirmationMl').value),enabled=modal.querySelector('#hydrationRemindersEnabled').checked;const validTime=v=>/^([01]\d|2[0-3]):[0-5]\d$/.test(v);if(!Number.isInteger(steps)||steps<100||steps>100000||!Number.isInteger(activeMinutes)||activeMinutes<1||activeMinutes>1440||!Number.isInteger(activeCalories)||activeCalories<1||activeCalories>20000||!Number.isInteger(waterGoal)||waterGoal<250||waterGoal>10000||!validTime(startTime)||!validTime(endTime)||startTime===endTime||!Number.isInteger(intervalMinutes)||intervalMinutes<15||intervalMinutes>240||!Number.isInteger(confirmationMl)||confirmationMl<50||confirmationMl>1000){showAppToast('Confira os valores das metas e dos lembretes antes de salvar.','warning');return;}prefs.dailyActivityGoals={steps,activeMinutes,activeCalories};prefs.hydrationGoalMl=waterGoal;prefs.hydrationReminder={enabled,startTime,endTime,intervalMinutes,confirmationMl};savePrefs();syncHydrationReminderSchedule(true);window.__meuTreinoDailyActivitySyncSignature='';window.__meuTreinoHydrationSyncSignature='';close();renderHome();showAppToast('Metas e lembretes atualizados.','success');};}
function requestStepCounterActivation(){
 if(!window.NativeBridge||typeof window.NativeBridge.requestStepCounterPermission!=='function'){showAppToast('A ativação do sensor está disponível na versão Android do Meu Treino.','info');return;}
 try{window.NativeBridge.requestStepCounterPermission();}catch(error){showAppToast('Não foi possível solicitar a permissão de atividade física.','error');}
}
window.handleStepCounterStatus=function(raw){
 try{const state=typeof raw==='string'?JSON.parse(raw):raw;if(!state||typeof state!=='object')return false;
 localStorage.setItem('dailyStepCounterStatusV1',JSON.stringify({available:!!state.available,permissionGranted:!!state.permissionGranted,active:!!state.active,message:String(state.message||''),sensorType:String(state.sensorType||''),lastReadingAt:Number(state.lastReadingAt)||0,dailySteps:Number(state.dailySteps)||0,updatedAt:Number(state.updatedAt)||Date.now()}));
 if(!state.active){
  if(!state.available)showAppToast(state.message||'Este aparelho não disponibiliza um sensor de passos compatível.','warning');
  else if(!state.permissionGranted)showAppToast(state.message||'Permita o acesso à atividade física para contar os passos.','info');
  else if(state.message)showAppToast(state.message,'info');
 }
 if(homeView&&!homeView.classList.contains('hidden'))renderHome();return true;
 }catch(error){console.warn('Não foi possível atualizar o estado do sensor de passos.',error);return false;}
};

window.handleDailyActivitySnapshot=function(raw){try{const p=typeof raw==='string'?JSON.parse(raw):raw;if(!p||typeof p!=='object'||p.date!==localDateValue())return false;const src=p.metrics&&typeof p.metrics==='object'?p.metrics:p,n=Number(src.steps);if(src.steps===null||src.steps===undefined||src.steps===''||!Number.isFinite(n)||n<0)return false;const readAt=Number(p.lastReadingAt)||Number(p.updatedAt)||Date.now(),counter=safeRead('dailyStepCounterStatusV1',null)||{};localStorage.setItem('dailyActivitySnapshotV1',JSON.stringify({date:localDateValue(),status:'partial',metrics:{steps:n},source:String(p.source||'device'),updatedAt:Number(p.updatedAt)||Date.now()}));localStorage.setItem('dailyStepCounterStatusV1',JSON.stringify({...counter,active:true,lastReadingAt:readAt,dailySteps:Math.round(n),sensorType:String(p.source||counter.sensorType||''),message:'Sensor ativo. Leitura atualizada.',updatedAt:readAt}));window.__meuTreinoDailyActivitySyncSignature='';syncDailyActivityGoalsToWatch();if(homeView&&!homeView.classList.contains('hidden'))renderHome();return true;}catch(e){console.warn('Não foi possível atualizar indicadores.',e);return false;}};
(()=>{if(document.getElementById('daily-activity-goals-styles'))return;const style=document.createElement('style');style.id='daily-activity-goals-styles';style.textContent=
'.home-daily-goals{margin:0 0 18px;padding:15px;border:1px solid color-mix(in srgb,var(--accent) 34%,var(--line));border-radius:19px;background:linear-gradient(145deg,var(--accent-soft),var(--panel) 78%);box-shadow:0 10px 28px #0002}'+
'.home-daily-goals-head{display:flex;align-items:flex-start;justify-content:space-between;gap:10px;margin:0 1px 13px}'+
'.home-daily-goals-head .eyebrow{display:block;color:var(--accent);font-size:calc(9px * var(--font-scale,1));font-weight:900;letter-spacing:1.05px;line-height:1.3}'+
'.home-daily-goals-head h2{font-size:calc(19px * var(--font-scale,1));line-height:1.15;margin:4px 0 0;color:var(--txt)}'+
'.home-daily-goals-edit{flex:0 0 auto;align-self:flex-start;width:72px;border:0;border-radius:8px;background:transparent;color:var(--muted);font-size:calc(11.5px * var(--font-scale,1));font-weight:850;line-height:1.08;text-align:right;white-space:normal;padding:3px 2px;min-height:34px;box-shadow:none}'+
'.home-daily-goals-list{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));align-items:start;gap:3px}'+
'.home-daily-goal-metric{min-width:0;display:flex;flex-direction:column;align-items:center;gap:6px;text-align:center}'+
'.home-daily-goal-ring{position:relative;width:clamp(62px,18vw,86px);max-width:100%;aspect-ratio:1;border-radius:50%;display:grid;place-items:center;background:conic-gradient(var(--daily-color) var(--daily-progress),var(--panel2) 0)}'+
'.home-daily-goal-ring:before{content:"";position:absolute;inset:6px;border-radius:50%;background:var(--panel);box-shadow:inset 0 1px 5px #0005}'+
'.home-daily-goal-ring-content{position:relative;z-index:1;width:100%;padding:0 3px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px}'+
'.home-daily-goal-ring-icon{width:13px;height:13px;color:var(--daily-color);display:grid;place-items:center}'+
'.home-daily-goal-ring-icon svg{display:block;width:100%;height:100%;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}'+
'.home-daily-goal-metric:first-child .home-daily-goal-ring-icon svg{fill:currentColor;stroke:none}'+
'.home-daily-goal-ring-content b{display:block;max-width:100%;overflow:hidden;white-space:nowrap;font-size:clamp(8px,2.45vw,10px);line-height:1.15;font-weight:950;color:var(--txt);font-variant-numeric:tabular-nums}'+
'.home-daily-goal-ring-content small{font-size:clamp(7px,2vw,8px);line-height:1.1;font-weight:900;color:var(--daily-color)}'+
'.home-daily-goal-metric>strong{font-size:calc(9px * var(--font-scale,1));line-height:1.15;color:var(--txt);font-weight:900}'+
'.home-daily-goal-target{font-size:calc(7px * var(--font-scale,1));line-height:1.2;color:var(--muted);white-space:normal}'+
'.home-daily-goals-monthly{margin:13px 2px 0;padding:0;border:0;border-radius:0;background:transparent}'+
 '.home-daily-goals-monthly-top{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:calc(10px * var(--font-scale,1));line-height:1.25}'+
 '.home-daily-goals-monthly-top strong{color:var(--txt);font-weight:900}'+
 '.home-daily-goals-monthly-top b{color:var(--accent);font-weight:950;font-variant-numeric:tabular-nums;white-space:nowrap}'+

 '.home-daily-goals-monthly p{margin:6px 0 0;color:var(--muted);font-size:calc(9px * var(--font-scale,1));line-height:1.3}'+
 '.home-daily-goals-status{margin:11px 2px 0;font-size:calc(9px * var(--font-scale,1));line-height:1.35;color:var(--muted);text-align:center}'+
'.daily-activity-goals-sheet{padding-bottom:calc(19px + env(safe-area-inset-bottom,0px))}'+
'.daily-activity-goal-fields{display:grid;gap:10px;margin:14px 0 20px}'+
'.daily-activity-goal-fields label{display:grid;gap:6px;padding:11px 12px;border:1px solid var(--line);border-radius:12px;background:var(--panel2)}'+
'.daily-activity-goal-fields label>span{font-size:calc(12px * var(--font-scale,1));font-weight:800;color:var(--txt)}'+
'.daily-activity-goal-fields label>div{display:flex;align-items:center;gap:8px}'+
'.daily-activity-goal-fields input{width:100%;min-width:0;border:0;border-bottom:1px solid var(--line);border-radius:0;background:transparent;color:var(--txt);font:inherit;font-size:calc(19px * var(--font-scale,1));font-weight:900;padding:5px 0;outline:none}'+
'.daily-activity-goal-fields input:focus{border-color:var(--accent)}'+
'.daily-activity-goal-fields label small{flex:0 0 auto;color:var(--muted);font-size:calc(11px * var(--font-scale,1));font-weight:700}'+
'.home-hydration-add{margin-top:1px;padding:3px 6px;border:1px solid color-mix(in srgb,var(--daily-color) 42%,transparent);border-radius:8px;background:transparent;color:var(--daily-color);font-size:8px;font-weight:900;line-height:1.1}'+
'.home-personalize-button{display:block;width:100%;margin:10px 0 24px;padding:13px;border:1px dashed var(--line);border-radius:13px;background:var(--panel);color:var(--muted);font-size:12px;font-weight:850}'+
'.home-personalization-list{display:grid;gap:8px;margin:14px 0 20px}'+
'.home-personalization-list label,.hydration-reminder-toggle{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px;border:1px solid var(--line);border-radius:12px;background:var(--panel2);color:var(--txt);font-weight:800}'+
'.hydration-reminder-toggle{align-items:flex-start;justify-content:flex-start}'+
'.hydration-reminder-toggle span{display:grid;gap:3px}'+
'.hydration-reminder-toggle small{font-weight:500;color:var(--muted)}'+
'.hydration-reminder-fields{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:10px 0}'+
'.hydration-reminder-fields label{padding:9px}'+
'.home-today-card[hidden],.home-daily-goals[hidden],.home-energy-card[hidden],.home-week-summary[hidden],.home-month-card[hidden],.home-evolution-combined-card[hidden]{display:none!important}'+
':root[data-theme="light"] .home-daily-goals{background:linear-gradient(145deg,var(--accent-soft),#fff 78%)}'+
':root[data-theme="light"] .home-daily-goal-ring:before{background:#fff}'+
':root[data-theme="light"] .daily-activity-goal-fields label{background:#f2f5f8}'+
'@media(min-width:700px){.home-daily-goals{padding:18px}.home-daily-goals-list{gap:8px}.home-daily-goal-ring{width:86px}.home-daily-goal-ring-content b{font-size:10px}.home-daily-goal-metric>strong{font-size:11px}.home-daily-goal-target{font-size:9px}}';document.head.appendChild(style);})();
(()=>{if(document.getElementById('daily-step-activation-style'))return;const style=document.createElement('style');style.id='daily-step-activation-style';style.textContent='.home-daily-goals-footer{display:flex;flex-direction:column;align-items:center;gap:5px;margin-top:9px}'+'.home-daily-goals-footer.is-synced{align-items:center}'+'.daily-activity-steps-sync-log{display:block;margin:0;color:var(--muted);font-size:calc(9px * var(--font-scale,1));line-height:1.3;text-align:center;font-weight:600}'+'.daily-activity-steps-enable{min-height:34px;padding:7px 12px;border:1px solid var(--line);border-radius:9px;background:var(--panel2);color:var(--muted);font-size:calc(10px * var(--font-scale,1));font-weight:800}';document.head.appendChild(style);})();
(()=>{if(document.getElementById('daily-goals-layout-v2-style'))return;const style=document.createElement('style');style.id='daily-goals-layout-v2-style';style.textContent=
'.home-daily-goals-layout{display:grid;grid-template-columns:minmax(104px,.78fr) minmax(0,1.42fr);align-items:center;gap:11px;margin-top:4px}'+
'.home-daily-overall-ring{position:relative;width:100%;max-width:142px;aspect-ratio:1;justify-self:center;display:grid;place-items:center}'+
'.home-daily-overall-ring>svg{width:100%;height:100%;display:block;overflow:visible}'+
'.home-daily-overall-center{position:absolute;inset:20%;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:1px}'+
'.home-daily-overall-center b{font-size:clamp(22px,6vw,31px);line-height:1;font-weight:950;font-variant-numeric:tabular-nums;color:var(--txt)}'+
'.home-daily-overall-center small{font-size:clamp(8px,2.2vw,10px);line-height:1.15;font-weight:800;color:var(--muted)}'+
'.home-daily-overall-ring.is-complete .home-daily-overall-center b,.home-daily-overall-ring.is-complete .home-daily-overall-center small{color:#e5b83f}'+
'.home-daily-trophy{font-size:20px;line-height:1.1;margin-bottom:2px}'+
'.home-daily-goals-bars{display:grid;gap:10px;min-width:0}'+
'.home-daily-goal-row{min-width:0;display:grid;gap:4px;color:var(--goal-color)}'+
'.home-daily-goal-row-main{display:grid;grid-template-columns:17px minmax(0,1fr) auto;align-items:center;gap:6px;min-width:0}'+
'.home-daily-goal-row-icon{width:17px;height:17px;display:grid;place-items:center;color:var(--goal-color)}'+
'.home-daily-goal-row-icon svg{width:100%;height:100%;display:block;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}'+
'.home-daily-goal-row[data-daily-metric="steps"] .home-daily-goal-row-icon svg{fill:currentColor;stroke:none}'+
'.home-daily-goal-row-copy{display:flex;flex-direction:column;gap:1px;min-width:0}'+
'.home-daily-goal-row-copy strong{font-size:calc(10.5px * var(--font-scale,1));line-height:1.15;font-weight:950;color:var(--txt)}'+
'.home-daily-goal-row-copy span{font-size:calc(8.2px * var(--font-scale,1));line-height:1.15;color:var(--muted);white-space:nowrap;font-variant-numeric:tabular-nums}'+
'.home-daily-goal-percent{font-size:calc(10px * var(--font-scale,1));font-weight:950;color:var(--goal-color);white-space:nowrap;font-variant-numeric:tabular-nums}'+
'.home-daily-goal-progress{height:7px;margin-left:23px;border-radius:99px;background:var(--panel2);overflow:hidden}'+
'.home-daily-goal-progress span{display:block;height:100%;border-radius:inherit;background:var(--goal-color);box-shadow:0 0 7px color-mix(in srgb,var(--goal-color) 35%,transparent)}'+
'.home-hydration-add{justify-self:start;margin:1px 0 0 23px;padding:2px 7px;border:1px solid color-mix(in srgb,var(--goal-color) 45%,transparent);border-radius:7px;background:transparent;color:var(--goal-color);font-size:8px;font-weight:900;line-height:1.2}'+
'.home-daily-goals-monthly{margin-top:14px;padding-top:10px;border-top:1px solid var(--line)}'+
'.home-daily-goals-monthly-top{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:calc(10px * var(--font-scale,1));line-height:1.25}'+
'.home-daily-goals-monthly-top strong{color:var(--txt);font-weight:900}'+
'.home-daily-goals-monthly-top b{color:var(--accent);font-weight:950;font-variant-numeric:tabular-nums;white-space:nowrap}'+
'.home-daily-goals-edit{min-width:82px;width:auto!important;min-height:36px;padding:8px 11px!important;border:1px solid var(--line)!important;border-radius:10px!important;background:var(--panel2)!important;color:var(--accent)!important;font-size:calc(10px * var(--font-scale,1))!important;font-weight:900!important;text-align:center!important;white-space:nowrap!important;box-shadow:none!important}'+
'.home-personalize-button{display:flex!important;width:100%;min-height:48px;align-items:center;justify-content:center;margin:12px 0 24px;padding:12px 16px;border:1px solid var(--accent)!important;border-radius:12px;background:var(--accent)!important;font-size:calc(13px * var(--font-scale,1));font-weight:900;box-shadow:0 5px 14px #0002}'+
'.home-personalization-sheet{max-height:min(88vh,900px);overflow-y:auto}'+
'.home-personalization-list{display:grid;gap:8px;margin:14px 0 20px}'+
'.home-personalization-list label.home-card-option{position:relative;display:flex;min-height:54px;align-items:center;justify-content:space-between;gap:12px;padding:10px 13px;border:1px solid var(--line);border-radius:12px;background:var(--panel2);color:var(--txt);font-weight:850}'+
'.home-card-option-label{font-size:calc(13px * var(--font-scale,1));line-height:1.2}'+
'.home-card-option input{position:absolute;width:1px;height:1px;opacity:0;pointer-events:none}'+
'.home-card-option-switch{position:relative;flex:0 0 43px;width:43px;height:25px;border-radius:99px;background:var(--line);transition:background .16s ease}'+
'.home-card-option-switch:before{content:"";position:absolute;top:3px;left:3px;width:19px;height:19px;border-radius:50%;background:#fff;box-shadow:0 1px 3px #0003;transition:transform .16s ease}'+
'.home-card-option input:checked+.home-card-option-switch{background:var(--accent)}'+
'.home-card-option input:checked+.home-card-option-switch:before{transform:translateX(18px)}'+
'.home-card-option input:focus-visible+.home-card-option-switch{outline:2px solid var(--accent);outline-offset:3px}'+
'@media(max-width:390px){.home-daily-goals-layout{grid-template-columns:minmax(98px,.72fr) minmax(0,1.48fr);gap:8px}.home-daily-goals-bars{gap:9px}.home-daily-goal-row-copy strong{font-size:calc(9.8px * var(--font-scale,1))}.home-daily-goal-row-copy span{font-size:calc(7.6px * var(--font-scale,1))}.home-daily-goal-progress{height:6px}}'+
'@media(min-width:700px){.home-daily-goals-layout{grid-template-columns:minmax(140px,.8fr) minmax(0,1.4fr);gap:18px}.home-daily-goal-row-copy strong{font-size:12px}.home-daily-goal-row-copy span{font-size:10px}}';document.head.appendChild(style);})();\nfunction saveWorkouts(){localStorage.setItem('workoutsV4',JSON.stringify(workouts));syncWorkoutCatalogToWatch();}
function saveWeekSchedule(){localStorage.setItem('weekScheduleV1',JSON.stringify(weekSchedule));syncWorkoutCatalogToWatch();}
function saveChecks(){localStorage.setItem('sets',JSON.stringify(checks));}
function saveLoads(){localStorage.setItem('exerciseLoadsV4',JSON.stringify(exerciseLoads));}
function saveSetDetails(){localStorage.setItem('setDetailsV1',JSON.stringify(setDetails));}
function saveBody(){localStorage.setItem('bodyProfileV3',JSON.stringify(bodyProfile));}
function saveBodyMeasures(){localStorage.setItem('bodyMeasuresV1',JSON.stringify(bodyMeasures));}
function saveInitialProgressBaseline(){
 const date=localDateValue(),hasBaseline=localStorage.getItem('initialBodyBaselineV1')==='true';
 if(!hasBaseline){
  // Keep prior user history and insert the initial profile as week one.
  weightLog=weightLog.map(row=>({...row,week:(Number(row.week)||0)+1}));
  measureLog=measureLog.map(row=>({...row,week:(Number(row.week)||0)+1}));
  localStorage.setItem('weightLogV3',JSON.stringify(weightLog));
  localStorage.setItem('measureLogV1',JSON.stringify(measureLog));
  localStorage.setItem('initialBodyBaselineV1','true');
 }
 const baselineWeight=weightLog.find(row=>Number(row.week)===1&&row.isBaseline);
 const baselineMeasure=measureLog.find(row=>Number(row.week)===1&&row.isBaseline);
 const weightEntry={...(baselineWeight||{}),week:1,weight:Number(bodyProfile.weight)||0,date:baselineWeight?.date||date,isBaseline:true};
 const weightIndex=weightLog.findIndex(row=>Number(row.week)===1&&row.isBaseline);
 if(weightIndex>=0)weightLog[weightIndex]=weightEntry;else weightLog.push(weightEntry);
 weightLog.sort((a,b)=>(Number(a.week)||0)-(Number(b.week)||0));
 if(weightEntry.weight>0)localStorage.setItem('weightLogV3',JSON.stringify(weightLog));
 const measures=Object.fromEntries(PROFILE_MEASURE_KEYS.filter(([key])=>Number(bodyMeasures[key])>0).map(([key])=>[key,Number(bodyMeasures[key])]));
 if(Object.keys(measures).length){
  const entry={...(baselineMeasure||{}),week:1,...measures,date:baselineMeasure?.date||date,isBaseline:true};
  const index=measureLog.findIndex(row=>Number(row.week)===1&&row.isBaseline);
  if(index>=0)measureLog[index]=entry;else measureLog.push(entry);
  measureLog.sort((a,b)=>(Number(a.week)||0)-(Number(b.week)||0));
  localStorage.setItem('measureLogV1',JSON.stringify(measureLog));
 }
}
function processWeeklyBodyProgressSnapshots(){
 try{
  const currentSunday=weekStartSunday(localDateValue());
  const lastCompleted=new Date(currentSunday);lastCompleted.setDate(lastCompleted.getDate()-7);
  const lastCompletedKey=localDateValue(lastCompleted);
  const ledgerRaw=safeRead('bodyProgressCloseLedgerV1',[]);
  const ledger=Array.isArray(ledgerRaw)?ledgerRaw.filter(value=>/^\d{4}-\d{2}-\d{2}$/.test(String(value))):[];
  const dated=[...weightLog,...measureLog].map(row=>activityDateKey(row.date)).filter(Boolean).sort();
  if(!ledger.length){
   const baselineDates=[...weightLog,...measureLog].filter(row=>row.isBaseline).map(row=>activityDateKey(row.date)).filter(Boolean);
   const anchor=baselineDates.sort()[0]||dated[0];
   if(!anchor)return;
   const baselineSunday=localDateValue(weekStartSunday(anchor));
   ledger.push(baselineSunday);
  }
  let latestHandled=ledger.sort().slice(-1)[0];
  let cursor=new Date(`${latestHandled}T12:00:00`);cursor.setDate(cursor.getDate()+7);
  let changedWeight=false,changedMeasures=false,guard=0;
  while(localDateValue(cursor)<=lastCompletedKey&&guard++<520){
   const weekStart=localDateValue(cursor),weekEnd=new Date(cursor);weekEnd.setDate(weekEnd.getDate()+7);const weekEndKey=localDateValue(weekEnd);
   const inWeek=row=>{const key=activityDateKey(row.date);return key>=weekStart&&key<weekEndKey;};
   let weekNumber=Math.max(0,...weightLog.map(row=>Number(row.week)||0),...measureLog.map(row=>Number(row.week)||0))+1;
   const weightThisWeek=weightLog.find(inWeek);
   if(!weightThisWeek){
    const previous=[...weightLog].filter(row=>activityDateKey(row.date)&&activityDateKey(row.date)<weekStart&&Number(row.weight)>0).sort((a,b)=>String(a.date).localeCompare(String(b.date))||Number(a.week)-Number(b.week)).slice(-1)[0];
    if(previous){weightLog.push({...previous,week:weekNumber,date:weekStart,isBaseline:false,isCarryForward:true,closedWeekStart:weekStart,sourceWeek:Number(previous.week)||null});changedWeight=true;}
   }
   const measureThisWeek=measureLog.find(row=>inWeek(row)&&!row.isBaseline)||measureLog.find(inWeek);
   const previousMeasureByKey={};
   for(const [key] of PROGRESS_MEASURE_KEYS){
    if(measureThisWeek&&Number(measureThisWeek[key])>0)continue;
    const previous=[...measureLog].filter(row=>activityDateKey(row.date)&&activityDateKey(row.date)<weekStart&&Number(row[key])>0).sort((a,b)=>String(a.date).localeCompare(String(b.date))||Number(a.week)-Number(b.week)).slice(-1)[0];
    if(previous)previousMeasureByKey[key]=Number(previous[key]);
   }
   if(measureThisWeek){
    const carried=Object.keys(previousMeasureByKey).filter(key=>!(Number(measureThisWeek[key])>0));
    if(carried.length){Object.assign(measureThisWeek,previousMeasureByKey);measureThisWeek.carryForwardFields=[...new Set([...(measureThisWeek.carryForwardFields||[]),...carried])];if(!PROGRESS_MEASURE_KEYS.some(([key])=>Number(measureThisWeek[key])>0&&!carried.includes(key)))measureThisWeek.isCarryForward=true;measureThisWeek.closedWeekStart=weekStart;changedMeasures=true;}
   }else if(Object.keys(previousMeasureByKey).length){
    measureLog.push({week:weekNumber,...previousMeasureByKey,date:weekStart,isBaseline:false,isCarryForward:true,carryForwardFields:Object.keys(previousMeasureByKey),closedWeekStart:weekStart,sourceWeek:Math.max(0,...measureLog.map(row=>Number(row.week)||0))||null});changedMeasures=true;
   }
   ledger.push(weekStart);cursor.setDate(cursor.getDate()+7);
  }
  weightLog.sort((a,b)=>(Number(a.week)||0)-(Number(b.week)||0));measureLog.sort((a,b)=>(Number(a.week)||0)-(Number(b.week)||0));
  if(changedWeight)localStorage.setItem('weightLogV3',JSON.stringify(weightLog));
  if(changedMeasures)localStorage.setItem('measureLogV1',JSON.stringify(measureLog));
  localStorage.setItem('bodyProgressCloseLedgerV1',JSON.stringify([...new Set(ledger)].sort().slice(-520)));
 }catch(error){console.warn('Não foi possível fechar automaticamente a semana corporal:',error);}
}

function applyAppearance(){
 const p=palettes[prefs.accent]||palettes.blue;
 const light=prefs.theme==='light';
 const accentHex=String(p.main||'#ff4655').replace('#','');
 if(/^[0-9a-f]{6}$/i.test(accentHex)){
  const rgb=[0,2,4].map(index=>parseInt(accentHex.slice(index,index+2),16)/255);
  const max=Math.max(...rgb),min=Math.min(...rgb),delta=max-min;
  let hue=0;
  if(delta){if(max===rgb[0])hue=60*(((rgb[1]-rgb[2])/delta)%6);else if(max===rgb[1])hue=60*((rgb[2]-rgb[0])/delta+2);else hue=60*((rgb[0]-rgb[1])/delta+4);}
  if(hue<0)hue+=360;
  document.documentElement.style.setProperty('--ui-3d-hue',`${Math.round(hue)}deg`);
 }
 document.documentElement.dataset.theme=prefs.theme;
 document.documentElement.style.setProperty('--accent',p.main);
 document.documentElement.style.setProperty('--accent-soft',light?p.lightSoft:p.soft);
 document.documentElement.style.setProperty('--accent-glow',p.glow);
 document.documentElement.style.setProperty('--accent-ink',light?p.ink:p.main);
 document.documentElement.style.setProperty('--accent-button-text','#101927');
 const energyTones={
  blue:{intake:'#8bcaff',expenditure:'#2c6fb3'},
  green:{intake:'#78e6b8',expenditure:'#16845d'},
  purple:{intake:'#d0b8ff',expenditure:'#7955be'},
  orange:{intake:'#ffc18f',expenditure:'#bd642a'},
  red:{intake:'#ff9da7',expenditure:'#c13040'}
 }[prefs.accent]||{intake:'#8bcaff',expenditure:'#2c6fb3'};
 document.documentElement.style.setProperty('--energy-intake-color',energyTones.intake);
 document.documentElement.style.setProperty('--energy-expenditure-color',energyTones.expenditure);
 document.documentElement.style.setProperty('--photo-zoom',String(Math.min(2,Math.max(1,Number(prefs.photoZoom)||1.12))));
 document.documentElement.style.setProperty('--blue',p.main);
 document.documentElement.style.setProperty('--green',p.main);
 document.documentElement.style.setProperty('--orange',p.main);
 const meta=document.querySelector('meta[name="theme-color"]');if(meta)meta.content=light?'#f1f4f8':'#080e19';
 try{window.NativeBridge?.setSystemBarsStyle?.(light?'LIGHT':'DARK');}catch(error){console.warn('Não foi possível ajustar as barras do Android:',error);}
 const themeFavicon=document.querySelector('link[rel="icon"]');
 if(themeFavicon){
  const glyph=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect x="3" y="3" width="58" height="58" rx="16" fill="#0b1728"/><g fill="${p.main}"><rect x="9" y="24" width="8" height="16" rx="2"/><rect x="18" y="18" width="7" height="28" rx="2"/><rect x="25" y="29" width="14" height="6" rx="2"/><rect x="39" y="18" width="7" height="28" rx="2"/><rect x="47" y="24" width="8" height="16" rx="2"/></g></svg>`;
  themeFavicon.href='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(glyph);themeFavicon.type='image/svg+xml';
 }
}
const SVG_EXERCISE_IMAGES=new Set();
// Exercícios com pares masculino/feminino já revisados visualmente.
// Para os demais itens, permanece a imagem comum até que o par seja aprovado.
const GENDERED_EXERCISE_IMAGE_KEYS=new Set([
 't-bar-row','ez-bar-skullcrusher',
 'abdominal-machine-crunch','decline-bench-crunch','cable-crunch','reverse-crunch',
 'hanging-leg-raise','captains-chair','plank','bicycle-crunch'
]);
function imagePath(key,gender=prefs.gender){
 const base=key||'custom';
 const name=GENDERED_EXERCISE_IMAGE_KEYS.has(base)&&['masculino','feminino'].includes(String(gender||''))?`${base}-${gender}`:base;
 return `assets/exercises/${name}.${(name==='custom'||SVG_EXERCISE_IMAGES.has(name))?'svg':'webp'}`;
}
function refreshGenderExerciseImages(){
 document.querySelectorAll('img[data-image-key]').forEach(img=>{
  const key=img.dataset.imageKey;
  const next=imagePath(key);
  if(img.getAttribute('src')!==next)img.setAttribute('src',next);
 });
}
function videoSearchUrl(name){return 'https://www.youtube.com/results?search_query='+encodeURIComponent(`${name} execução correta exercício academia`);}
function escapeHtml(value){return String(value??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));}
function isFixedReps(item){return item.kind==='cardio'||/min|\bs\b|seg|21\s*repeti[cç][oõ]es/i.test(String(item.reps));}
function defaultCatalogReps(item){if(isFixedReps(item))return String(item.reps);return `${Number(prefs.reps)||12}${/cada lado/i.test(String(item.reps))?' cada lado':''}`;}
function effectiveSeries(item){return item.individual?Number(item.series)||3:(item.kind==='cardio'?Number(item.series)||1:Number(prefs.series)||3);}
function effectiveReps(item){if(item.individual||isFixedReps(item))return String(item.reps);return `${Number(prefs.reps)||12}${/cada lado/i.test(String(item.reps))?' cada lado':''}`;}
function formatLoad(value){const n=Number(value||0);return n>0?n.toLocaleString('pt-BR',{maximumFractionDigits:2}):'';}
function parseLoad(raw){const text=String(raw??'').trim().replace(/\s/g,'').replace(',','.');if(text==='')return null;if(!/^\d{1,3}(\.\d{1,2})?$/.test(text))return NaN;const n=Number(text);return Number.isFinite(n)&&n>=0&&n<=999? n:NaN;}
function calculateMETCalories(met,weightKg,durationMinutes){
 const m=Number(met),w=Number(weightKg),minutes=Number(durationMinutes);
 if(!Number.isFinite(m)||m<=0||!Number.isFinite(w)||w<=0||!Number.isFinite(minutes)||minutes<=0)return null;
 const gross=(m*3.5*w/200)*minutes;
 const active=(Math.max(0,m-1)*3.5*w/200)*minutes;
 return {gross:Math.round(gross),active:Math.round(active),met:m,weightKg:w,durationMinutes:minutes};
}
function activityTypeLabel(type){
 const labels={corrida:'Corrida',caminhada:'Caminhada',bicicleta:'Bicicleta',natacao:'Natação',eliptico:'Elíptico',patins:'Patins',trilha:'Trilha',passeio_pet:'Passeio com pet',outra:'Outra atividade'};
 return labels[type]||'Outra atividade';
}
function estimateFreeActivity(type,durationMinutes,speedKmh){
 const minutes=Number(durationMinutes)||0,speed=Number(speedKmh)||0,hasSpeed=Number.isFinite(speed)&&speed>0;
 const distanceTypes=['corrida','caminhada','bicicleta','natacao','eliptico','patins','passeio_pet'];
 const distance=distanceTypes.includes(type)&&hasSpeed&&minutes>0?Math.round(speed*minutes/60*100)/100:null;
 let met=null,assumption='';
 if(type==='corrida'){met=runMETFromSpeed(hasSpeed?speed:8);if(!hasSpeed)assumption='ritmo padrão de corrida de 8 km/h';}
 else if(type==='caminhada'){met=hasSpeed?(speed>=6.4?5:speed>=4.8?4.3:speed>=3.2?3:2):3;if(!hasSpeed)assumption='intensidade moderada de caminhada';}
 else if(type==='bicicleta'){met=hasSpeed?(speed>=25?10:speed>=19?8:speed>=15?6.8:4):6.8;if(!hasSpeed)assumption='intensidade moderada de bicicleta';}
 else if(type==='natacao'){met=6;if(!hasSpeed)assumption='intensidade moderada de natação';}
 else if(type==='eliptico'){met=hasSpeed?(speed>=9?7.5:speed>=7?6.5:5):5.5;if(!hasSpeed)assumption='intensidade moderada de elíptico';}
 else if(type==='patins'){met=hasSpeed?(speed>=20?9.8:speed>=15?8:speed>=10?7:speed>=6?6:5):6.5;if(!hasSpeed)assumption='intensidade moderada de patins';}
 else if(type==='passeio_pet'){met=2.3;assumption='ritmo leve com pausas frequentes; estimativa aplicada ao tempo em movimento';}
 const weight=Number(bodyProfile.weight)||0;
 const calories=met&&weight>0?calculateMETCalories(met,weight,minutes):null;
 return {distanceKm:distance,caloriesActive:calories?.active??null,met,weightKg:weight||null,caloriesEstimateBasis:hasSpeed?'speed-based':assumption?'moderate-default':'not-estimated',assumption};
}
function updateActivityEstimatePreview(){
 const preview=$('#activityEstimatePreview');if(!preview)return;
 const type=$('#activityType')?.value||'corrida';
 const hours=Number($('#activityHours')?.value)||0,minutes=Number($('#activityMinutes')?.value)||0,total=hours*60+minutes;
 const speedRaw=$('#activitySpeed')?.value?.trim()||'',speed=speedRaw?parsePtNumber(speedRaw):null;
 const distanceRaw=$('#activityDistance')?.value?.trim()||'',distance=distanceRaw?parsePtNumber(distanceRaw):null;
 const caloriesInput=$('#activityCalories');
 const estimate=estimateFreeActivity(type,total,speed);
 const userEdited=caloriesInput?.dataset.userEdited==='true';
 if(caloriesInput&&!userEdited){
  caloriesInput.value=estimate.caloriesActive!=null?String(estimate.caloriesActive):'';
  caloriesInput.dataset.autoEstimate='true';
 }
 const caloriesRaw=caloriesInput?.value?.trim()||'';
 const manualCalories=userEdited&&caloriesRaw!==''?Number(caloriesRaw):null;
 if(total<=0){preview.textContent='Informe a duração para calcular distância, velocidade e calorias.';return;}
 const parts=[];
 if(Number.isFinite(distance)&&distance>0)parts.push(`Distância: ${distance.toLocaleString('pt-BR',{maximumFractionDigits:2})} km`);
 if(Number.isFinite(speed)&&speed>0)parts.push(`Velocidade média: ${speed.toLocaleString('pt-BR',{maximumFractionDigits:2})} km/h`);
 if(manualCalories!=null&&Number.isFinite(manualCalories))parts.push(`Calorias ajustadas: ${Math.round(manualCalories)} kcal`);
 else if(estimate.caloriesActive!=null)parts.push(`Gasto ativo estimado: ${estimate.caloriesActive} kcal${estimate.assumption?` (${estimate.assumption})`:''}`);
 else parts.push('Informe o peso no Perfil ou ajuste as calorias manualmente.');
 preview.textContent=`${parts.join(' · ')}. A distância e a velocidade são calculadas automaticamente; a estimativa de calorias aparece antes de salvar e pode ser ajustada.`;
}
function formatKcal(value){return Number.isFinite(Number(value))?`${Math.round(Number(value)).toLocaleString('pt-BR')} kcal`:'—';}
function totalActiveCalories(){return activityLog.reduce((sum,row)=>sum+(Number(row.caloriesActive)||0),0)+runLog.reduce((sum,row)=>sum+(Number(row.caloriesActive)||0),0)+freeActivityLog.reduce((sum,row)=>sum+(Number(row.caloriesActive)||0),0);}
function localDateValue(date=new Date()){const offset=date.getTimezoneOffset();return new Date(date.getTime()-offset*60000).toISOString().slice(0,10);}
function formatPace(secondsPerKm){
 if(!Number.isFinite(Number(secondsPerKm))||Number(secondsPerKm)<=0)return '—';
 const total=Math.round(Number(secondsPerKm));return `${Math.floor(total/60)}:${String(total%60).padStart(2,'0')} min/km`;
}
function runMETFromSpeed(speedKmh){
 const speed=Number(speedKmh);
 if(!Number.isFinite(speed)||speed<=0)return 3.3;
 if(speed<6.4)return 3.3;
 if(speed<6.9)return 6.5;
 if(speed<7.8)return 7.8;
 if(speed<8.5)return 8.5;
 if(speed<9.4)return 9.0;
 if(speed<10.2)return 9.3;
 if(speed<11.0)return 10.5;
 if(speed<11.6)return 11.0;
 if(speed<12.6)return 11.8;
 if(speed<13.6)return 12.0;
 if(speed<14.3)return 12.5;
 if(speed<14.9)return 13.0;
 if(speed<17.7)return 14.8;
 return 16.8;
}
function dateLabel(dateValue){
 if(!dateValue)return 'Data não informada';
 const parsed=/^\d{4}-\d{2}-\d{2}$/.test(String(dateValue))?new Date(`${dateValue}T12:00:00`):new Date(dateValue);
 return Number.isNaN(parsed.getTime())?'Data inválida':parsed.toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit',year:'numeric'});
}
function historyDateLabel(dateValue){
 if(!dateValue)return 'Data não informada';
 const parsed=/^\d{4}-\d{2}-\d{2}$/.test(String(dateValue))?new Date(`${dateValue}T12:00:00`):new Date(dateValue);
 if(Number.isNaN(parsed.getTime()))return 'Data inválida';
 const weekday=['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'][parsed.getDay()];
 const date=parsed.toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit',year:'numeric'});
 return `${weekday} - ${date}`;
}

function dateInputDisplay(isoValue){
 const match=/^(\d{4})-(\d{2})-(\d{2})$/.exec(String(isoValue||''));
 return match?`${match[3]}/${match[2]}/${match[1]}`:'';
}
function maskDateInputValue(value){
 const digits=String(value??'').replace(/\D/g,'').slice(0,8);
 if(digits.length<=2)return digits;
 if(digits.length<=4)return `${digits.slice(0,2)}/${digits.slice(2)}`;
 return `${digits.slice(0,2)}/${digits.slice(2,4)}/${digits.slice(4)}`;
}
function parseDateInputValue(value){
 const match=/^(\d{2})\/(\d{2})\/(\d{4})$/.exec(String(value||''));
 if(!match)return '';
 const day=Number(match[1]),month=Number(match[2]),year=Number(match[3]);
 if(year<1000||year>9999||month<1||month>12||day<1||day>31)return '';
 const date=new Date(year,month-1,day,12,0,0);
 if(date.getFullYear()!==year||date.getMonth()!==month-1||date.getDate()!==day)return '';
 return localDateValue(date);
}
function bindDateTextInput(owner,textId,hiddenId){
 const root=owner||document,text=root.querySelector(`#${textId}`),hidden=root.querySelector(`#${hiddenId}`);
 if(!text||!hidden)return null;
 if(!text.value)text.value=dateInputDisplay(hidden.value);
 const sync=()=>{
  const raw=text.value,caret=text.selectionStart??raw.length,digitsBeforeCaret=raw.slice(0,caret).replace(/\D/g,'').length,masked=maskDateInputValue(raw);
  text.value=masked;
  const caretTarget=Math.min(masked.length,digitsBeforeCaret+(digitsBeforeCaret>2?1:0)+(digitsBeforeCaret>4?1:0));
  if(document.activeElement===text&&typeof text.setSelectionRange==='function')text.setSelectionRange(caretTarget,caretTarget);
  const iso=parseDateInputValue(masked);
  hidden.value=iso;
  const invalid=!!masked&&!iso;
  text.setAttribute('aria-invalid',String(invalid));
  text.classList.toggle('date-input-invalid',invalid);
  if(iso)hidden.dispatchEvent(new Event('change',{bubbles:true}));
  return iso;
 };
 text.addEventListener('input',sync);
 text.addEventListener('blur',sync);
 return {text,hidden,sync};
}
function setDateInputPair(owner,textId,hiddenId,isoValue){
 const root=owner||document,hidden=root.querySelector(`#${hiddenId}`),text=root.querySelector(`#${textId}`);
 if(hidden){hidden.value=isoValue||'';hidden.dispatchEvent(new Event('change',{bubbles:true}));}
 if(text){text.value=dateInputDisplay(isoValue);text.setAttribute('aria-invalid','false');text.classList.remove('date-input-invalid');text.dispatchEvent(new Event('change',{bubbles:true}));}
}

function monthYearLabel(date){
 const month=date.toLocaleDateString('pt-BR',{month:'long'});
 return `${month.charAt(0).toUpperCase()+month.slice(1)} ${date.getFullYear()}`;
}
function runDurationLabel(secondsValue){
 const total=Math.max(0,Math.round(Number(secondsValue)||0));
 const hours=Math.floor(total/3600),minutes=Math.floor((total%3600)/60),seconds=total%60;
 return hours?`${hours}h ${String(minutes).padStart(2,'0')}min`: `${minutes}min ${String(seconds).padStart(2,'0')}s`;
}



window.handleWearConnectionStatus=window.handleWearConnectionStatus||function(raw){
 let result;try{result=typeof raw==='string'?JSON.parse(raw):raw;}catch{return;}
 const status=document.querySelector('#watchConnectionStatus'),title=document.querySelector('#watchConnectionTitle');
 if(!status)return;
 if(result?.error){status.textContent='Não foi possível consultar o relógio.';return;}
 const devices=Array.isArray(result?.devices)?result.devices:[];
 if(devices.length){status.textContent=devices.map(item=>String(item.name||'Wear OS')).join(', ')+' · disponível agora';if(title)title.textContent='Wear OS disponível';}
 else{status.textContent='Nenhum relógio Wear OS conectado no momento.';if(title)title.textContent='Relógio não conectado';}
};
/* Sincronização com o complemento Meu Treino Watch (Android nativo). */
let watchExerciseIndex=0;
const watchExerciseThumbnailCache=new Map();
let watchCatalogSyncSequence=0;
function watchExerciseSnapshotForDevice(item){
 const uidValue=String(item?.uid||'');
 return {
  uid:uidValue,name:String(item?.name||'Exercício'),
  muscle:String(item?.muscle||''),
  reps:String(effectiveReps(item)),
  series:effectiveSeries(item),
  doneSets:Array.isArray(checks[uidValue])?checks[uidValue]:[],
  load:formatLoad(exerciseLoads[uidValue]),
  bodyweight:Boolean(item?.bodyweight),
  restSeconds:isCardioExercise(item)?0:restSeconds(item?.rest),
  tip:String(item?.tip||'').slice(0,600),
  equipment:String(item?.equipment||item?.equipmentGroup||''),
  secondary:String(item?.secondary||''),
  difficulty:String(item?.difficulty||''),
  imageKey:String(item?.imageKey||item?.image||item?.imageName||''),
  thumbnailBase64:'',
  kind:isCardioExercise(item)?'cardio':String(item?.kind||'strength')
 };
}
function watchExerciseThumbnail(item){
 const imageKey=String(item?.imageKey||item?.image||item?.imageName||'').trim();
 if(!imageKey)return Promise.resolve('');
 const cacheKey=[imageKey,String(prefs.gender||'')].join(':');
 if(watchExerciseThumbnailCache.has(cacheKey))return watchExerciseThumbnailCache.get(cacheKey);
 const promise=new Promise(resolve=>{
  const img=new Image();
  let settled=false;
  const finish=value=>{
   if(settled)return;
   settled=true;
   resolve(value||'');
  };
  const timeout=setTimeout(()=>finish(''),5000);
  img.onload=()=>{
   try{
    const targetWidth=216,targetHeight=122;
    const canvas=document.createElement('canvas');
    canvas.width=targetWidth;canvas.height=targetHeight;
    const context=canvas.getContext('2d');
    if(!context){clearTimeout(timeout);finish('');return;}
    const scale=Math.max(targetWidth/img.naturalWidth,targetHeight/img.naturalHeight);
    const sourceWidth=targetWidth/scale,sourceHeight=targetHeight/scale;
    const sourceX=(img.naturalWidth-sourceWidth)/2,sourceY=(img.naturalHeight-sourceHeight)/2;
    context.drawImage(img,sourceX,sourceY,sourceWidth,sourceHeight,0,0,targetWidth,targetHeight);
    const dataUrl=canvas.toDataURL('image/jpeg',0.56);
    clearTimeout(timeout);
    finish(dataUrl.slice(dataUrl.indexOf(',')+1));
   }catch(error){clearTimeout(timeout);finish('');}
  };
  let triedGenericImage=false;
  const absoluteAssetUrl=path=>{
   try{return new URL(path,document.baseURI||window.location.href).href;}
   catch(_){return path;}
  };
  img.onerror=()=>{
   if(!triedGenericImage){
    triedGenericImage=true;
    const genericPath=imagePath(imageKey,'');
    const genericUrl=absoluteAssetUrl(genericPath);
    if(img.src!==genericUrl){img.src=genericUrl;return;}
   }
   clearTimeout(timeout);
   console.warn('Não foi possível carregar a miniatura do exercício:',imageKey,imagePath(imageKey));
   finish('');
  };
  img.src=absoluteAssetUrl(imagePath(imageKey));
  if(img.complete&&img.naturalWidth>0)img.onload();
 });
 watchExerciseThumbnailCache.set(cacheKey,promise);
 promise.then(value=>{if(!value)watchExerciseThumbnailCache.delete(cacheKey);});
 return promise;
}
async function syncWorkoutCatalogToWatch(){
 if(!window.NativeBridge||typeof window.NativeBridge.updateWorkoutCatalog!=='function')return;
 const sequence=++watchCatalogSyncSequence;
 try{
  const plannedIds=(Array.isArray(weekSchedule)?weekSchedule:[]).map(value=>String(value??'')).filter(Boolean);
  const seen=new Set();
  const planned=[];
  plannedIds.forEach((id,index)=>{
   if(seen.has(id))return;
   const workout=workouts.find(item=>String(item.id)===id);
   if(!workout)return;
   seen.add(id);
   planned.push({
    id:String(workout.id),name:String(workout.name||'Treino'),
    duration:String(workout.duration||''),
    weekday:['Domingo','Segunda-feira','Terça-feira','Quarta-feira','Quinta-feira','Sexta-feira','Sábado'][index]||'',
    items:(workout.items||[]).map(watchExerciseSnapshotForDevice)
   });
  });
  const todayId=String(weekSchedule?.[new Date().getDay()]??'');
  const imageWorkout=planned.find(workout=>workout.id===todayId)||planned[0];
  const sourceWorkout=imageWorkout?workouts.find(item=>String(item.id)===imageWorkout.id):null;
  if(imageWorkout&&sourceWorkout){
   await Promise.all(imageWorkout.items.map(async(snapshot,index)=>{
    const sourceItem=sourceWorkout.items?.[index];
    snapshot.thumbnailBase64=await watchExerciseThumbnail(sourceItem);
   }));
  }
  if(sequence!==watchCatalogSyncSequence)return;
  const payload={schemaVersion:1,updatedAt:Date.now(),todayWorkoutId:todayId,accentColor:String(getComputedStyle(document.documentElement).getPropertyValue('--accent').trim()||'#4f8cff'),themeMode:prefs.theme==='light'?'light':'dark',workouts:planned};
  const encodedSize=jsonValue=>new TextEncoder().encode(jsonValue).length;
  let json=JSON.stringify(payload);
  const maxPayloadBytes=85000;
  // Preserve today's full instructions and thumbnails. Compact only other days first.
  if(encodedSize(json)>maxPayloadBytes&&imageWorkout){
   payload.workouts.filter(workout=>workout.id!==imageWorkout.id).forEach(workout=>{
    workout.items.forEach(item=>{
     item.tip=String(item.tip||'').slice(0,100);
     item.secondary='';
     item.difficulty='';
    });
   });
   json=JSON.stringify(payload);
  }
  if(encodedSize(json)>maxPayloadBytes){
   // These fields are not displayed on the Watch; remove their repeated catalog overhead.
   payload.workouts.forEach(workout=>workout.items.forEach(item=>{
    delete item.muscle;
    delete item.secondary;
    delete item.difficulty;
   }));
   json=JSON.stringify(payload);
  }
  if(encodedSize(json)>maxPayloadBytes){
   console.warn('Catálogo do Watch excedeu o limite seguro de transferência; miniaturas e descrições do treino atual foram preservadas.');
   return;
  }
  window.NativeBridge.updateWorkoutCatalog(json);
 }catch(error){console.warn('Falha ao sincronizar a programação com o relógio.',error);}
}
function syncGpsActivityStateToWatch(clearOnWatch=false){
 if(!window.NativeBridge||typeof window.NativeBridge.updateActivityState!=='function')return;
 const session=gpsTrackingSession;if(!session&&!clearOnWatch)return;
 const status=String(session?.status||'none');
 const payload={clear:Boolean(!session&&clearOnWatch),active:['running','paused'].includes(status),activityType:String(session?.activityType||'corrida'),startedAtMs:Number(session?.startedAtMs)||0,finishedAtMs:status==='finished'?Number(session?.finishedAtMs)||Date.now():null,source:'gps-monitor'};
 try{window.NativeBridge.updateActivityState(JSON.stringify(payload));}catch(error){console.warn('Falha ao sincronizar atividade monitorada com o Wear OS.',error);}
}
function syncActivityStateToWatch(clearOnWatch=false){
 if(!window.NativeBridge||typeof window.NativeBridge.updateActivityState!=='function')return;
 const session=activityStopwatchSession;
 if(!session&&!clearOnWatch)return;
 const draft=session?.draft&&typeof session.draft==='object'?session.draft:{};
 const payload={
  clear:Boolean(!session&&clearOnWatch),
  active:Boolean(session&&!session.finishedAtMs),
  activityType:String(draft.activityType||'corrida'),
  startedAtMs:Number(session?.startedAtMs)||0,
  startedDate:String(session?.startedDate||''),
  finishedAtMs:session?.finishedAtMs?Number(session.finishedAtMs):null,
  elapsedSeconds:session?activityStopwatchElapsedSeconds(session):0,
  updatedAt:Date.now()
 };
 try{window.NativeBridge.updateActivityState(JSON.stringify(payload));}
 catch(error){console.warn('Falha ao sincronizar a atividade com o relógio.',error);}
}
function syncCompletedWorkoutToWatch(record){
 if(!record||!window.NativeBridge||typeof window.NativeBridge.updateCompletedWorkout!=='function')return;
 const finishedAt=record.date?new Date(record.date).getTime():Date.now();
 const payload={
  schemaVersion:1,source:'phone',
  sessionId:String(record.sourceSessionId||record.id||('phone:'+record.workoutId+':'+finishedAt)),
  workoutId:String(record.workoutId||''),
  workoutName:String(record.name||'Treino'),
  startedAtMs:Number(record.startedAtMs)||0,
  finishedAtMs:Number.isFinite(finishedAt)?finishedAt:Date.now(),
  durationMinutes:Number(record.durationMinutes)||0,
  exerciseSnapshot:Array.isArray(record.exerciseSnapshot)?record.exerciseSnapshot:[]
 };
 try{window.NativeBridge.updateCompletedWorkout(JSON.stringify(payload));}
 catch(error){console.warn('Falha ao enviar o resultado final ao relógio.',error);}
}
function syncWorkoutStateToWatchInactive(){
 // In-progress workouts are local to each device. Navigation/discard never clears the peer.
}
function syncWorkoutStateToWatch(){
 // No Data Layer writes while a workout is active. Keep only local UI focus/position.
 if(!current?.items?.length)return;
 watchExerciseIndex=Math.max(0,Math.min(watchExerciseIndex,current.items.length-1));
 try{
  localStorage.setItem('watchWorkoutPositionV1',JSON.stringify({
   workoutId:String(current.id),
   startedAtMs:Number(workoutStopwatchSession?.workoutId===String(current.id)?workoutStopwatchSession.startedAtMs:workoutStartedAt)||0,
   exerciseIndex:watchExerciseIndex
  }));
 }catch{}
 document.querySelectorAll('.exercise.watch-focused').forEach(el=>el.classList.remove('watch-focused'));
 const item=current.items[watchExerciseIndex];
 const focused=document.querySelector(`.exercise[data-uid="${CSS.escape(item.uid)}"]`);
 if(focused)focused.classList.add('watch-focused');
}
function focusWatchExercise(){
 if(!current?.items?.length)return;
 watchExerciseIndex=Math.max(0,Math.min(watchExerciseIndex,current.items.length-1));
 const item=current.items[watchExerciseIndex];
 const element=document.querySelector(`.exercise[data-uid="${CSS.escape(item.uid)}"]`);
 if(element)element.scrollIntoView({behavior:'smooth',block:'center'});
 syncWorkoutStateToWatch();
}
function finishWorkoutFromWatch(command){
 const workoutId=String(command?.workoutId||'').trim();
 const items=Array.isArray(command?.items)?command.items:[];
 if(!workoutId||!items.length){
  showAppToast('O resultado recebido do relógio está incompleto.','error');
  return false;
 }
 const startedAtMs=Number(command.startedAtMs)||0;
 const finishedAtMs=Number(command.finishedAtMs)||Date.now();
 const sessionId=String(command.sessionId||('watch:'+workoutId+':'+startedAtMs));
 const importedSessions=safeRead('watchCompletedSessionsV1',[]);
 if(importedSessions.includes(sessionId)||activityLog.some(row=>String(row.sourceSessionId||'')===sessionId)){
  showAppToast('Este treino já foi sincronizado.','success');
  return true;
 }
 const completedAt=new Date(Number.isFinite(finishedAtMs)?finishedAtMs:Date.now());
 const exerciseSnapshot=items.map((item,index)=>{
  const records=Array.isArray(item.setRecords)?item.setRecords:[];
  const recordsBySeries=new Map(records.map(row=>[Number(row.series)||0,row]));
  const doneIndices=Array.isArray(item.doneSets)?item.doneSets.map(Number).filter(Number.isInteger):[];
  const seriesCount=Math.max(1,Number(item.series)||records.length||doneIndices.length||1);
  const completedSeries=doneIndices.length?doneIndices:[...recordsBySeries.keys()].map(series=>series-1).filter(x=>x>=0);
  const isCardio=String(item.kind||'')==='cardio';
  const sets=isCardio?[]:[...new Set(completedSeries)].filter(x=>x>=0&&x<seriesCount).sort((a,b)=>a-b).map(setIndex=>{
   const record=recordsBySeries.get(setIndex+1)||{};
   const bodyweight=record.bodyweight===true||item.bodyweight===true;
   const rawLoad=Object.prototype.hasOwnProperty.call(record,'load')?record.load:item.load;
   const parsedLoad=bodyweight||rawLoad===null||rawLoad===undefined||String(rawLoad).trim()===''?null:parseLoad(rawLoad);
   return {
    series:setIndex+1,
    reps:String(record.reps||item.reps||''),
    load:Number.isNaN(parsedLoad)?null:parsedLoad,
    bodyweight
   };
  });
  const rawCardioDetails=isCardio&&item.cardioDetails&&typeof item.cardioDetails==='object'?item.cardioDetails:null;
  let cardioDetails=rawCardioDetails?{...rawCardioDetails}:null;
  if(cardioDetails){
   const durationMinutes=Number(cardioDetails.durationMinutes)||0;
   const distanceKm=Number(cardioDetails.distanceKm)||0;
   const speedKmh=durationMinutes>0&&distanceKm>0?Number((distanceKm/durationMinutes*60).toFixed(2)):0;
   const effortField=String(cardioDetails.effortField||'');
   const effortValue=cardioDetails.effortValue??cardioDetails[effortField]??'';
   const cardioEstimate=durationMinutes>0
    ?estimateCardioSession({name:String(item.name||''),equipment:String(item.equipment||'')},durationMinutes,speedKmh,effortValue)
    :null;
   cardioDetails={
    ...cardioDetails,
    speedKmh:speedKmh>0?speedKmh:null,
    caloriesActive:cardioEstimate?.caloriesActive??cardioDetails.caloriesActive??null,
    met:cardioEstimate?.met??cardioDetails.met??null,
    caloriesEstimated:cardioEstimate?.caloriesActive!=null,
    caloriesEstimateBasis:cardioEstimate?.caloriesEstimateBasis??cardioDetails.caloriesEstimateBasis??'not-estimated',
    assumption:cardioEstimate?.assumption??cardioDetails.assumption??''
   };
  }
  return {
   uid:String(item.uid||('watch-exercise-'+index)),
   name:String(item.name||'Exercício'),
   series:seriesCount,
   reps:isCardio?'':String(item.reps||''),
   kind:String(item.kind||'strength'),
   bodyweight:Boolean(item.bodyweight),
   doneSets:completedSeries,
   sets,
   cardioDetails
  };
 });
 const providedMinutes=Number(command.durationMinutes);
 const durationMinutes=Number.isFinite(providedMinutes)&&providedMinutes>0
  ?Math.max(1,Math.round(providedMinutes))
  :Math.max(1,Math.round(Math.max(0,finishedAtMs-startedAtMs)/60000));
 const strengthItems=items.filter(item=>String(item.kind||'')!=='cardio');
 const hasCardio=items.some(item=>String(item.kind||'')==='cardio');
 const allBodyweight=strengthItems.length>0&&!hasCardio&&strengthItems.every(item=>item.bodyweight===true);
 const met=Number(command.met)>0?Number(command.met):(allBodyweight?3:3.5);
 const estimate=bodyProfile.weight>0?calculateMETCalories(met,bodyProfile.weight,durationMinutes):null;
 const inferredSlot=weekSchedule.findIndex(value=>String(value)===workoutId);
 const planSlotIndex=inferredSlot>=0?inferredSlot:null;
 const planContext=planDayContext(completedAt);
 const plannedSessionKey=planContext.started&&Number.isInteger(planSlotIndex)
  ?String(planCycleId)+':week-'+String(planContext.weekNumber)+':slot-'+String(planSlotIndex):null;
 const workoutName=String(command.workoutName||workouts.find(item=>String(item.id)===workoutId)?.name||'Treino');
 const nextRecord={
  id:uid('activity'),sourceSessionId:sessionId,startedAtMs,
  kind:'workout',workoutId,name:workoutName,date:completedAt.toISOString(),
  durationMinutes,met,weightKg:bodyProfile.weight||null,
  caloriesGross:estimate?.gross??null,caloriesActive:estimate?.active??null,
  exerciseSnapshot,planCycleId,
  planStartDateAtRecord:planContext.startDate,
  planWeekNumber:planContext.weekNumber,
  planSlotIndex,plannedSessionKey,isExtraSession:false,
  completedOnDevice:'watch'
 };
 const saveResult=upsertPlannedWorkoutRecord(activityLog,nextRecord,{
  sessionKey:plannedSessionKey,cycleId:planCycleId,weekNumber:planContext.weekNumber,
  slotIndex:planSlotIndex,planStartDateAtRecord:planContext.startDate,
  workoutId,workoutName
 });
 activityLog=saveResult.records;
 localStorage.setItem('activityLogV1',JSON.stringify(activityLog));
 syncDailyGoalsCompletionHistory();
 exerciseSnapshot.forEach(item=>{
  const series=Array.isArray(item.sets)?item.sets:[];
  checks[item.uid]=(Array.isArray(item.doneSets)?item.doneSets:series.map(row=>Number(row.series)-1))
   .map(Number).filter(index=>Number.isInteger(index)&&index>=0);
  if(item.kind==='cardio'&&item.cardioDetails){
   setDetails[item.uid]={0:{...item.cardioDetails,updatedAt:new Date(finishedAtMs).toISOString()}};
  }else{
   setDetails[item.uid]=Object.fromEntries(series.map(row=>[Number(row.series)-1,{
    reps:String(row.reps||item.reps||''),
    load:row.load===null||row.load===undefined?null:Number(row.load),
    bodyweight:row.bodyweight===true,
    updatedAt:new Date(finishedAtMs).toISOString()
   }]).filter(([index])=>Number.isInteger(index)&&index>=0));
  }
 });
 saveChecks();saveSetDetails();
 if(!completed.includes(workoutId))completed.push(workoutId);
 localStorage.setItem('doneDays',JSON.stringify(completed));
 const updatedSessions=[...new Set([...importedSessions,sessionId])].slice(-120);
 localStorage.setItem('watchCompletedSessionsV1',JSON.stringify(updatedSessions));
 syncCompletedWorkoutToWatch(nextRecord);
 showAppToast(estimate
  ?'Treino concluído no relógio e sincronizado. Gasto ativo estimado: '+formatKcal(estimate.active)+'.'
  :'Treino concluído no relógio e sincronizado. Cadastre seu peso para estimar as calorias.',
  'success');
 return true;
}
function discardWorkoutFromWatch(){
 if(!current)return;
 current.items.forEach(item=>{
  checks[item.uid]=[];
  delete setDetails[item.uid];
 });
 saveChecks();saveSetDetails();
 if(workoutStopwatchSession?.workoutId===String(current.id)){
  workoutStopwatchSession=null;workoutStartedAt=null;persistWorkoutStopwatch();stopWorkoutStopwatchTicker();
  try{localStorage.removeItem('watchWorkoutPositionV1');}catch{}
 }
 if(!$('#timer').classList.contains('hidden'))skipTimer();
 currentPlanSlotIndex=null;
 syncWorkoutStateToWatchInactive();
 showMain('treinos');
 showAppToast('Treino descartado pelo relógio. As séries desta sessão foram removidas.','success');
}
window.handleWearCommand=function(raw){
 let command;
 try{command=typeof raw==='string'?JSON.parse(raw):raw;}catch{return;}
 if(!command||!command.action)return;
 const action=String(command.action);

 if(action==='sync_completed_workout'){
  finishWorkoutFromWatch(command);
  return;
 }
 if([
  'start_workout','reorder_exercises','start_exercise','update_set_values',
  'next_exercise','previous_exercise','complete_set','start_rest','add_rest',
  'skip_rest','pause_rest','resume_rest','finish_workout','discard_workout'
 ].includes(action))return;

 if(action==='reset_workout_session'||action==='discard_workout_session'){
  const workoutId=String(command.workoutId||'');
  const target=getWorkout(workoutId);
  if(target){
   resetWorkoutProgress(target.id,{removeCompletedRecord:true,reason:action==='discard_workout_session'?'discard':'reset'});
   if(current&&String(current.id)===String(target.id)){current=null;currentPlanSlotIndex=null;}
   showMain('inicio');renderHome();syncWorkoutCatalogToWatch();
   showAppToast(action==='reset_workout_session'?'Treino reiniciado pelo relógio.':'Treino descartado pelo relógio.','success');
  }else{
   showAppToast('Não encontrei esse treino na programação atual do celular.','error');
  }
  return;
 }
 if(action==='sync_request'){
  syncWorkoutCatalogToWatch();
  if(activityStopwatchSession)syncActivityStateToWatch();
  showAppToast('Sincronização enviada para o relógio.','success');
  return;
 }
 if(action==='start_workout'){
  const target=workouts.find(item=>String(item.id)===String(command.workoutId));
  if(!target){showAppToast('Este treino não está mais na programação do celular.','error');syncWorkoutCatalogToWatch();return;}
  if(workoutStopwatchSession&&workoutStopwatchSession.workoutId!==String(target.id)){
   showAppToast('Finalize ou descarte o treino atual antes de iniciar outro.','error');return;
  }
  openWorkout(target.id,{startTimer:true,startedAtMs:Number(command.startedAtMs)||Date.now(),exerciseIndex:Number(command.exerciseIndex)||0});
  return;
 }
 if(action==='start_gps_activity'){
   const type=['corrida','caminhada','bicicleta','trilha','patins','passeio_pet'].includes(String(command.activityType||''))?String(command.activityType):'corrida';
   if(gpsTrackingSession&&['running','paused','finished'].includes(gpsTrackingSession.status)){showAppToast('Já existe uma atividade monitorada no celular.','warning');syncGpsActivityStateToWatch();return;}
   if(!window.NativeBridge||typeof window.NativeBridge.requestGpsPermission!=='function'){showAppToast('O monitoramento GPS está indisponível nesta versão do celular.','error');syncGpsActivityStateToWatch(true);return;}
   pendingGpsActivityType=type;gpsTrackingStartedFromWatch=true;gpsTrackingAutoSaveFromWatch=false;showMain('atividades');window.NativeBridge.requestGpsPermission();return;
  }
  if(action==='finish_gps_activity'){
   if(!gpsTrackingSession||!['running','paused','finished'].includes(gpsTrackingSession.status)){showAppToast('Não encontrei uma atividade monitorada em andamento.','warning');return;}
   gpsTrackingAutoSaveFromWatch=true;
   if(gpsTrackingSession.status==='finished'){gpsTrackingAutoSaveFromWatch=false;saveGpsActivityToHistory();syncGpsActivityStateToWatch(true);}else window.NativeBridge?.finishGpsTracking?.();
   return;
  }
  if(action==='discard_gps_activity'){
   gpsTrackingAutoSaveFromWatch=false;gpsTrackingStartedFromWatch=false;pendingGpsActivityType=null;window.NativeBridge?.discardGpsTracking?.();
   gpsTrackingSession=null;localStorage.removeItem('gpsTrackingSessionV1');syncGpsActivityStateToWatch(true);
   if(gpsTrackingUiInterval){clearInterval(gpsTrackingUiInterval);gpsTrackingUiInterval=null;}
   renderActivities(false);renderHome();return;
  }
  if(action==='start_activity'){
  if(activityStopwatchSession&&!activityStopwatchSession.finishedAtMs){
   showAppToast('Já existe uma atividade em andamento no celular.','error');return;
  }
  activityStopwatchSession={
   startedAtMs:Number(command.startedAtMs)||Date.now(),
   startedDate:localDateValue(),
   draft:{activityType:String(command.activityType||'corrida')}
  };
  persistActivityStopwatch();stopActivityStopwatchTicker();
  showMain('atividades');startActivityStopwatchTicker();
  showAppToast('Atividade iniciada pelo relógio.','success');
  return;
 }
 if(action==='finish_activity'){
  if(!activityStopwatchSession){showAppToast('Não há atividade em andamento.');return;}
  if(!activityStopwatchSession.finishedAtMs){
   activityStopwatchSession.elapsedSeconds=activityStopwatchElapsedSeconds();
   activityStopwatchSession.finishedAtMs=Date.now();
   persistActivityStopwatch();stopActivityStopwatchTicker();
  }
  showMain('atividades');
  setTimeout(()=>document.querySelector('#activityStartButton')?.click(),180);
  return;
 }
 if(action==='discard_activity'){
  activityStopwatchSession=null;persistActivityStopwatch(true);stopActivityStopwatchTicker();
  showMain('atividades');showAppToast('Atividade descartada pelo relógio.');return;
 }
 if(!current){showAppToast('Abra um treino no celular ou inicie-o pelo relógio.');return;}
 if(action==='reorder_exercises'){
  const order=Array.isArray(command.order)?command.order.map(value=>String(value)):[];
  const byUid=new Map(current.items.map(item=>[String(item.uid),item]));
  const uniqueOrder=new Set(order);
  if(order.length!==current.items.length||uniqueOrder.size!==current.items.length||order.some(uid=>!byUid.has(uid))){
   showAppToast('Não foi possível reorganizar os exercícios.','error');return;
  }
  const currentUid=String(command.currentExerciseUid||current.items[watchExerciseIndex]?.uid||'');
  current.items=order.map(uid=>byUid.get(uid));
  const newIndex=current.items.findIndex(item=>String(item.uid)===currentUid);
  watchExerciseIndex=newIndex>=0?newIndex:Math.max(0,Math.min(watchExerciseIndex,current.items.length-1));
  saveWorkouts();
  renderWorkout();
  focusWatchExercise();
  showAppToast('Ordem dos exercícios atualizada.','success');
  return;
 }
 if(action==='start_exercise'){
  const requestedUid=String(command.exerciseUid||'');
  const requestedIndex=current.items.findIndex(item=>String(item.uid)===requestedUid);
  if(requestedIndex>=0)watchExerciseIndex=requestedIndex;
  else if(Number.isInteger(Number(command.exerciseIndex)))watchExerciseIndex=Math.max(0,Math.min(current.items.length-1,Number(command.exerciseIndex)));
  focusWatchExercise();
  return;
 }
 if(action==='update_set_values'){
  const exerciseIndex=Number.isInteger(Number(command.exerciseIndex))
   ?Math.max(0,Math.min(current.items.length-1,Number(command.exerciseIndex)))
   :watchExerciseIndex;
  const item=current.items[exerciseIndex];if(!item)return;
  const setIndex=Number(command.setIndex);
  const series=effectiveSeries(item),done=checks[item.uid]||[];
  const reps=String(command.reps??'').trim();
  if(!Number.isInteger(setIndex)||setIndex<0||setIndex>=series||!/^\d{1,3}$/.test(reps)||Number(reps)<1){
   showAppToast('Não foi possível atualizar esta série.','error');return;
  }
  const bodyweight=Boolean(item.bodyweight);
  const parsedLoad=bodyweight?null:parseLoad(command.load);
  if(Number.isNaN(parsedLoad)){
   showAppToast('Informe uma carga válida.','error');return;
  }
  setDetails[item.uid]??={};
  setDetails[item.uid][setIndex]={
   ...(setDetails[item.uid][setIndex]||{}),
   reps,
   load:parsedLoad,
   bodyweight,
   updatedAt:new Date().toISOString()
  };
  saveSetDetails();
  watchExerciseIndex=exerciseIndex;
  syncWorkoutStateToWatch();
  showAppToast('Série atualizada pelo relógio.','success');
 }else if(action==='next_exercise'){
  const activeItem=current.items[watchExerciseIndex];
  if(activeItem&&(checks[activeItem.uid]||[]).length<effectiveSeries(activeItem)){
   showAppToast('Conclua as séries deste exercício antes de avançar.');return;
  }
  watchExerciseIndex=Math.min(current.items.length-1,watchExerciseIndex+1);focusWatchExercise();
 }else if(action==='previous_exercise'){
  watchExerciseIndex=Math.max(0,watchExerciseIndex-1);focusWatchExercise();
 }else if(action==='complete_set'){
  if(Number.isInteger(Number(command.exerciseIndex))){
   watchExerciseIndex=Math.max(0,Math.min(current.items.length-1,Number(command.exerciseIndex)));
  }
  const item=current.items[watchExerciseIndex];if(!item)return;
  const done=checks[item.uid]||[],series=effectiveSeries(item);
  let nextSet=Number.isInteger(Number(command.setIndex))?Number(command.setIndex):Array.from({length:series},(_,index)=>index).find(index=>!done.includes(index));
  if(nextSet===undefined||nextSet<0||nextSet>=series||done.includes(nextSet)){syncWorkoutStateToWatch();return;}
  const previous=setDetails[item.uid]?.[nextSet];
  const commandHasReps=Object.prototype.hasOwnProperty.call(command,'reps');
  const commandHasLoad=Object.prototype.hasOwnProperty.call(command,'load');
  const recordedReps=commandHasReps?String(command.reps||effectiveReps(item)):previous?.reps||effectiveReps(item);
  const recordedLoad=commandHasLoad?parseLoad(command.load):(previous&&Object.prototype.hasOwnProperty.call(previous,'load')?previous.load:(exerciseLoads[item.uid]??null));
  if(Number.isNaN(recordedLoad)){showAppToast('Carga inválida recebida do relógio.','error');return;}
  commitSetRecord(item.uid,nextSet,recordedReps,recordedLoad,{startRest:true});
 }else if(action==='start_rest'){
  const item=current.items[watchExerciseIndex];if(item&&!isCardioExercise(item))startTimer(restSeconds(item.rest));
 }else if(action==='add_rest'){
  const item=current.items[watchExerciseIndex];if(item&&!isCardioExercise(item))addTimer15();
 }else if(action==='skip_rest'){
  skipTimer();
 }else if(action==='pause_rest'){
  if(!timerPaused)toggleTimerPause();
 }else if(action==='resume_rest'){
  if(timerPaused)toggleTimerPause();
 }else if(action==='finish_workout'){
  finishWorkoutFromWatch();
 }else if(action==='discard_workout'){
  discardWorkoutFromWatch();
 }
};
window.handleWearCommandBatch=function(raw){
 let commands=[];
 try{commands=typeof raw==='string'?JSON.parse(raw):raw;}catch{return;}
 if(!Array.isArray(commands))commands=[commands];
 commands.forEach(command=>{try{window.handleWearCommand(command);}catch(error){console.error('Falha ao processar comando Meu Treino Watch:',error);}});
};

const EXERCISE_REST_PROFILES={
 short:{upper:60,lower:90},
 standard:{upper:90,lower:120},
 long:{upper:120,lower:150}
};
function normalizeRestPattern(value){return Object.prototype.hasOwnProperty.call(EXERCISE_REST_PROFILES,value)?value:'standard';}
function isCardioExercise(item){
 const muscle=String(item?.muscle||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 return item?.kind==='cardio'||/cardio/.test(muscle)||String(item?.equipmentGroup||'').toLowerCase()==='cardio';
}
function isLowerBodyExercise(item){
 const muscle=String(item?.muscle||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 const group=typeof generatorGroup==='function'?generatorGroup(item):'';
 return ['quads','hamstrings','glutes','calves','lower','legs'].includes(group)||/quadriceps|quadricep|posterior|gluteo|adutor|panturrilha|perna|inferior/.test(muscle);
}
function exerciseRestSeconds(item,pattern=prefs.restPattern){
 if(isCardioExercise(item))return 0;
 const profile=EXERCISE_REST_PROFILES[normalizeRestPattern(pattern)];
 return isLowerBodyExercise(item)?profile.lower:profile.upper;
}
function exerciseRestLabel(item,pattern=prefs.restPattern){
 if(isCardioExercise(item))return '—';
 const minutes=exerciseRestSeconds(item,pattern)/60;
 return `${String(minutes).replace('.',',')} min`;
}
function restSeconds(rest){
 const text=String(rest??'').trim().toLowerCase();
 if(!text||/^(—|-|sem descanso|não se aplica)$/.test(text))return 0;
 const nums=text.match(/\d+(?:[.,]\d+)?/g);
 if(!nums)return 60;
 const multiplier=/\bmin(?:uto)?s?\b/.test(text)?60:1;
 const values=nums.map(value=>Number(value.replace(',','.'))*multiplier).filter(Number.isFinite);
 if(!values.length)return 60;
 return Math.max(0,Math.round(values.reduce((sum,value)=>sum+value,0)/values.length));
}
// v1.6.5: correções de espaçamento do perfil e padronização dos botões, histórico e calorias da dieta.
function openWorkoutGeneratorModal(){
 if($('#workoutGeneratorModal'))return;
 const modal=document.createElement('div');modal.id='workoutGeneratorModal';modal.className='app-modal app-dialog-overlay';
 modal.innerHTML=`<section class="modal-sheet app-dialog-sheet workout-generator-sheet" role="dialog" aria-modal="true" aria-label="Configurar e gerar treinos">
  <div class="modal-head"><div><small>PERSONALIZE SUA PROGRAMAÇÃO</small><h2>Gerar treinos</h2></div><button type="button" class="modal-close" aria-label="Fechar">×</button></div>

  <section class="generator-modal-group generator-modal-fields"><div class="generator-modal-heading"><span class="workout-preferences-icon">${settingsSectionIcon('generator')}</span><div><strong>Preferências do plano</strong><small>Configure os parâmetros na ordem de preenchimento do seu planejamento</small></div></div>
   <div class="generator-grid generator-period-grid">${appSelectMarkup('planWeeksSelect','Período do plano',planWeeks,[4,6,8,10,12,16,20,24,36,52].map(n=>({value:n,label:`${n} semanas`})))}</div>
   <div class="generator-plan-start"><span>Data de início do plano</span><input id="planStartDateInput" type="hidden" value="${escapeHtml(planStartDate)}"><div class="app-date-control"><input id="planStartDateText" class="app-date-text" type="text" inputmode="numeric" autocomplete="off" maxlength="10" placeholder="DD/MM/AAAA" aria-label="Data de início do plano" value="${dateInputDisplay(planStartDate)}"><button type="button" id="planStartDateTrigger" class="app-date-trigger app-date-icon-trigger" aria-label="Abrir calendário da data de início" title="Abrir calendário"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="16" rx="2"/><path d="M7.5 3v4M16.5 3v4M3.5 9.5h17M7.5 13h2M12 13h2M16.5 13h.1M7.5 16.5h2M12 16.5h2"/></svg></button></div></div>
   <div class="generator-grid">${appSelectMarkup('goalSelect','Objetivo',prefs.goal,[{value:'emagrecimento',label:'Emagrecimento / definição'},{value:'hipertrofia',label:'Hipertrofia'},{value:'forca',label:'Força'},{value:'condicionamento',label:'Condicionamento'},{value:'saude',label:'Saúde e bem-estar'}])}${appSelectMarkup('levelSelect','Nível',prefs.level,[{value:'iniciante',label:'Iniciante'},{value:'intermediario',label:'Intermediário'},{value:'avancado',label:'Avançado'}])}${appSelectMarkup('daysSelect','Dias por semana',prefs.days,[3,4,5,6].map(n=>({value:n,label:`${n} dias por semana`}))) }${appSelectMarkup('sessionMinutesSelect','Tempo disponível por treino',prefs.sessionMinutes,[30,45,60,75,90].map(n=>({value:n,label:`${n} minutos`})))}${appSelectMarkup('equipmentAccessSelect','Equipamentos disponíveis',prefs.equipmentAccess,[{value:'complete',label:'Academia completa'},{value:'basic',label:'Academia básica'},{value:'home-dumbbells',label:'Casa: halteres e peso corporal'},{value:'bodyweight',label:'Somente peso corporal'}])}${appSelectMarkup('trainingStyleSelect','Preferência de equipamento',prefs.trainingStyle,[{value:'mixed',label:'Misto (máquinas e pesos livres)'},{value:'machines',label:'Prefiro máquinas e polias'},{value:'free',label:'Prefiro pesos livres'}])}${appSelectMarkup('cardioPreferenceSelect','Cardio no plano',prefs.cardioPreference||'moderado',[{value:'none',label:'Não incluir cardio'},{value:'leve',label:'Leve • 15 min em 2 dias'},{value:'moderado',label:'Moderado • 25 min em até 3 dias'},{value:'avancado',label:'Avançado • 45–55 min, com dias exclusivos de cardio'}])}</div>
   <div class="generator-advanced-cardio-days hidden" id="advancedCardioDaysField"><div><strong>Dias exclusivos de cardio</strong><small>Para planos de 5 ou 6 dias, escolha quantos dias serão reservados somente para cardio. Em planos de 3 ou 4 dias, será usado 1 dia exclusivo.</small></div><div class="segmented" role="group" aria-label="Quantidade de dias exclusivos de cardio"><button type="button" data-advanced-cardio-days="1">1 dia</button><button type="button" data-advanced-cardio-days="2">2 dias</button></div></div>
   <p class="note">A duração é estimada considerando séries, pausas e transições entre exercícios. O gênero permanece apenas como informação do perfil.</p>
  </section>
  <section class="generator-modal-group"><div class="generator-modal-heading"><span class="workout-preferences-icon">${settingsSectionIcon('workout')}</span><div><strong>Padrões dos exercícios</strong><small>Valores iniciais para os novos treinos</small></div></div>
   <div class="workout-preference-row"><div><strong>Séries padrão</strong><small>Quantidade por exercício</small></div><div class="segmented">${[3,4,5].map(n=>`<button type="button" data-modal-series="${n}" class="${Number(prefs.series)===n?'selected':''}" aria-pressed="${Number(prefs.series)===n}">${n}</button>`).join('')}</div></div>
   <div class="workout-preference-row"><div><strong>Repetições padrão</strong><small>Meta por série</small></div><div class="segmented">${[8,10,12,15].map(n=>`<button type="button" data-modal-reps="${n}" class="${Number(prefs.reps)===n?'selected':''}" aria-pressed="${Number(prefs.reps)===n}">${n}</button>`).join('')}</div></div>
   <div class="workout-preference-row rest-pattern-setting"><div><strong>Tempo de descanso</strong><small>Selecione uma das três combinações para superiores e inferiores.</small></div>${appSelectMarkup('restPatternSelect','Padrão de descanso',prefs.restPattern,[{value:'short',label:'1 min superiores · 1,5 min inferiores'},{value:'standard',label:'1,5 min superiores · 2 min inferiores'},{value:'long',label:'2 min superiores · 2,5 min inferiores'}])}</div>
   <div class="workout-preference-row"><div><strong>Séries personalizadas</strong><small>Permite informar repetições e cargas diferentes entre as séries, mantendo como o novo padrão do seu treino.</small></div><label class="app-switch"><input id="modalCustomSeriesSwitch" type="checkbox" role="switch" aria-label="Ativar séries personalizadas" ${prefs.customSeries!==false?'checked':''}><span class="app-switch-track"><i></i></span></label></div>
  </section>
  <div class="workout-generator-actions"><button type="button" class="primary-btn workout-generator-submit" id="generatePlan">Gerar meu treino</button><button type="button" class="app-dialog-cancel workout-generator-cancel">Cancelar</button></div>
 </section>`;
 document.body.append(modal);requestAnimationFrame(()=>modal.classList.add('is-visible'));
 let onKey=null;const close=()=>{if(onKey)document.removeEventListener('keydown',onKey);closeAppDialog(modal);};modal.querySelector('.modal-close').onclick=close;modal.querySelector('.workout-generator-cancel').onclick=close;modal.addEventListener('click',event=>{if(event.target===modal)close();});
 let draftSeries=Number(prefs.series)||3,draftReps=Number(prefs.reps)||12,draftCustom=prefs.customSeries!==false,draftRestPattern=normalizeRestPattern(prefs.restPattern);
 const updateChoices=(selector,value)=>modal.querySelectorAll(selector).forEach(button=>{const chosen=Number(button.dataset.modalSeries??button.dataset.modalReps)===Number(value);button.classList.toggle('selected',chosen);button.setAttribute('aria-pressed',String(chosen));});
 modal.querySelectorAll('[data-modal-series]').forEach(button=>button.onclick=()=>{draftSeries=Number(button.dataset.modalSeries);updateChoices('[data-modal-series]',draftSeries);});
 modal.querySelectorAll('[data-modal-reps]').forEach(button=>button.onclick=()=>{draftReps=Number(button.dataset.modalReps);updateChoices('[data-modal-reps]',draftReps);});
 const restPatternField=modal.querySelector('#restPatternSelect');if(restPatternField)restPatternField.addEventListener('change',()=>{draftRestPattern=normalizeRestPattern(restPatternField.value);});
 const customSwitch=modal.querySelector('#modalCustomSeriesSwitch');customSwitch.onchange=()=>{draftCustom=customSwitch.checked;};
 bindAppSelects();
 let draftAdvancedCardioDays=Math.min(2,Math.max(1,Number(prefs.advancedCardioDays)||2));
 const advancedDaysField=modal.querySelector('#advancedCardioDaysField');
 const syncAdvancedCardioDays=()=>{
  const selectedDays=Number(modal.querySelector('#daysSelect').value)||4;
  const selectedCardio=modal.querySelector('#cardioPreferenceSelect').value;
  const visible=selectedCardio==='avancado'&&selectedDays>=5;
  advancedDaysField.classList.toggle('hidden',!visible);
  modal.querySelectorAll('[data-advanced-cardio-days]').forEach(button=>{const active=Number(button.dataset.advancedCardioDays)===draftAdvancedCardioDays;button.classList.toggle('selected',active);button.setAttribute('aria-pressed',String(active));});
  if(selectedCardio==='avancado'&&selectedDays<=4)advancedDaysField.querySelector('small').textContent='Para planos de 3 ou 4 dias, será reservado automaticamente 1 dia exclusivo para cardio.';
  else advancedDaysField.querySelector('small').textContent='Para planos de 5 ou 6 dias, escolha quantos dias serão reservados somente para cardio.';
 };
 modal.querySelector('#daysSelect').addEventListener('change',syncAdvancedCardioDays);
 modal.querySelector('#cardioPreferenceSelect').addEventListener('change',syncAdvancedCardioDays);
 modal.querySelectorAll('[data-advanced-cardio-days]').forEach(button=>button.onclick=()=>{draftAdvancedCardioDays=Number(button.dataset.advancedCardioDays)===1?1:2;syncAdvancedCardioDays();});
 syncAdvancedCardioDays();
 bindDateTextInput(modal,'planStartDateText','planStartDateInput');
 modal.querySelector('#planStartDateTrigger').onclick=()=>showPlanStartDatePicker(modal);
 modal.querySelector('#generatePlan').onclick=()=>{
  const planDateText=modal.querySelector('#planStartDateText');if(!modal.querySelector('#planStartDateInput').value){showAppToast('Informe uma data válida no formato DD/MM/AAAA.','error');planDateText?.focus();return;}
  const config={goal:modal.querySelector('#goalSelect').value,level:modal.querySelector('#levelSelect').value,days:Number(modal.querySelector('#daysSelect').value),sessionMinutes:Number(modal.querySelector('#sessionMinutesSelect').value),equipmentAccess:modal.querySelector('#equipmentAccessSelect').value,trainingStyle:modal.querySelector('#trainingStyleSelect').value,cardioPreference:modal.querySelector('#cardioPreferenceSelect').value,advancedCardioDays:draftAdvancedCardioDays,planWeeks:Number(modal.querySelector('#planWeeksSelect').value),planStartDate:modal.querySelector('#planStartDateInput').value,series:draftSeries,reps:draftReps,customSeries:draftCustom,restPattern:draftRestPattern};
  close();setTimeout(()=>generatePersonalizedPlan(config),170);
 };
 onKey=event=>{if(event.key==='Escape'&&document.body.contains(modal))close();};document.addEventListener('keydown',onKey);
}
function renderWorkoutHistory(){
 const host=$('#workoutHistory');if(!host)return;
 const all=[...activityLog].sort((a,b)=>String(a.date).localeCompare(String(b.date)));
 const sunday=weekStartSunday(selectedWorkoutHistoryDate||localDateValue()),saturday=new Date(sunday);saturday.setDate(saturday.getDate()+6);
 const nextWeek=new Date(sunday);nextWeek.setDate(nextWeek.getDate()+7);
 const currentSunday=weekStartSunday(localDateValue());
 const startKey=localDateValue(sunday),endDate=new Date(sunday);endDate.setDate(endDate.getDate()+7);const endKey=localDateValue(endDate);
 const rows=all.filter(row=>{const key=activityDateKey(row.date);return key>=startKey&&key<endKey;});
 const fmt=new Intl.DateTimeFormat('pt-BR',{day:'2-digit',month:'short'}),range=`${fmt.format(sunday).replace('.','')} – ${fmt.format(saturday).replace('.','')}`;
 const days=Array.from({length:7},(_,index)=>{
  const day=new Date(sunday);day.setDate(day.getDate()+index);const key=localDateValue(day),items=rows.filter(row=>activityDateKey(row.date)===key);
  if(!items.length)return `<article class="workout-history-day history-day-empty"><strong>${escapeHtml(historyDateLabel(key))}</strong><small>Sem treino registrado</small></article>`;
  const minutes=items.reduce((sum,row)=>sum+(Number(row.durationMinutes)||0),0),calories=items.reduce((sum,row)=>sum+(Number(row.caloriesActive)||0),0);
  return `<article class="workout-history-day"><div class="workout-history-day-head"><div><strong>${escapeHtml(historyDateLabel(key))}</strong><small>${items.length} ${items.length===1?'sessão':'sessões'} · ${minutes?`${minutes} min`:'duração não informada'}</small></div><div class="history-day-detail-column"><b>${calories?formatKcal(calories):'—'}</b><button type="button" class="activity-day-detail-btn workout-history-detail-btn" data-workout-day-details="${key}">Ver detalhes</button></div></div></article>`;
 }).join('');
 host.innerHTML=`<div class="view-card workout-history-card"><div class="workout-history-heading"><div><span class="eyebrow">SESSÕES REGISTRADAS</span><h3>Histórico semanal</h3></div><span>${all.length} registro(s)</span></div><div class="activity-history-week-controls"><div class="activity-history-week-nav"><button type="button" class="setting-btn" data-workout-week-shift="-7" aria-label="Semana anterior">‹</button><strong>${range}</strong><button type="button" class="setting-btn" data-workout-week-shift="7" aria-label="Próxima semana" ${nextWeek>currentSunday?'disabled':''}>›</button></div><button type="button" class="setting-btn energy-date-trigger" data-workout-date-trigger>Consultar data · ${dateInputDisplay(selectedWorkoutHistoryDate)}</button></div><div class="workout-history-week-days">${days}</div></div><section class="diet-source-access workout-source-access"><button type="button" class="setting-btn" id="workoutOpenSources">Fontes e créditos</button><p class="diet-disclaimer-note">Os treinos são orientativos e não substituem avaliação individual. Consulte um profissional de educação física para adaptar exercícios, cargas e progressão às suas necessidades; em caso de lesão, dor ou condição de saúde, procure também orientação de um profissional de saúde.</p></section>`;
 host.querySelectorAll('[data-workout-week-shift]').forEach(button=>button.onclick=()=>{const next=shiftLocalDate(selectedWorkoutHistoryDate,Number(button.dataset.workoutWeekShift));selectedWorkoutHistoryDate=next>localDateValue()?localDateValue():next;renderWorkoutHistory();});
 const dateButton=host.querySelector('[data-workout-date-trigger]');if(dateButton)dateButton.onclick=()=>openStandardDatePicker({subtitle:'MEUS TREINOS',title:'Consultar histórico semanal',selectedDate:selectedWorkoutHistoryDate,maxDate:localDateValue(),trigger:dateButton,onSelect:value=>{selectedWorkoutHistoryDate=value;renderWorkoutHistory();}});
 host.querySelectorAll('[data-workout-day-details]').forEach(button=>button.onclick=()=>openActivityDayDetailsModal(button.dataset.workoutDayDetails,{includeMeals:false,rows:activityRows().filter(row=>row.recordType==='workout'),onDataChange:renderWorkoutHistory}));
 host.querySelectorAll('[data-delete-workout-index]').forEach(button=>button.onclick=()=>{
  const index=Number(button.dataset.deleteWorkoutIndex),row=activityLog[index];if(!Number.isInteger(index)||!row)return;
  showAppDialog({title:'Excluir registro de treino?',message:`O treino ${row.name||getWorkout(row.workoutId)?.name||'registrado'} de ${dateLabel(row.date)} será removido do histórico e dos indicadores de progresso.`,confirmLabel:'Excluir',cancelLabel:'Manter',onConfirm:()=>{activityLog.splice(index,1);localStorage.setItem('activityLogV1',JSON.stringify(activityLog));renderWorkoutHistory();renderHome();renderProgress();showAppToast('Registro de treino removido.','success');}});
 });
 const sourcesButton=$('#workoutOpenSources');if(sourcesButton)sourcesButton.onclick=openWorkoutSourcesModal;
}
function workoutHistoryIcon(){return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9v6M6 6v12M9 10v4M15 10v4M18 6v12M21 9v6M6 12h12"/></svg>';}
function saveFavoritePlans(nextSlots){
 try{
  const normalized=normalizeFavoritePlans(nextSlots);
  localStorage.setItem('favoriteWeeklyPlansV1',JSON.stringify(normalized));
  favoritePlans=normalized;
  return true;
 }catch(error){
  console.error('Não foi possível salvar os treinos favoritos:',error);
  showAppToast('Não foi possível salvar o favorito. Verifique o espaço disponível no aparelho.','error');
  return false;
 }
}
function makeCurrentFavoriteSnapshot(name){
 return {
  name:String(name||'Meu treino favorito').trim().slice(0,18),
  savedAt:new Date().toISOString(),
  planWeeks,
  planStartDate,
  workouts:JSON.parse(JSON.stringify(workouts)),
  weekSchedule:JSON.parse(JSON.stringify(weekSchedule))
 };
}
function favoritePlanSummary(favorite){
 const scheduledDays=(favorite.weekSchedule||[]).filter(id=>id!==null&&id!==undefined).length;
 const exercises=(favorite.workouts||[]).reduce((total,workout)=>total+(Array.isArray(workout.items)?workout.items.length:0),0);
 return {scheduledDays,exercises};
}
function favoriteSavedDate(favorite){
 const date=new Date(favorite.savedAt);
 return Number.isNaN(date.getTime())?'Data não disponível':date.toLocaleDateString('pt-BR');
}
function saveCurrentPlanToFavorite(index,name,{replace=false}={}){
 if(index<0||index>3)return;
 if(favoritePlans[index]&&!replace){showAppToast('Essa posição já está ocupada. Use Substituir para atualizá-la.','info');return;}
 const next=favoritePlans.slice();
 next[index]=makeCurrentFavoriteSnapshot(name);
 if(saveFavoritePlans(next)){
  renderDays();
  showAppToast(`“${next[index].name}” salvo nos favoritos.`,'success');
 }
}
function promptSaveFavorite(index){
 const slot=index+1;
 if(favoritePlans[index]){promptReplaceFavorite(index);return;}
 showTextInputDialog({
  title:`Salvar no Favorito ${slot}`,
  message:'Salve uma cópia da programação semanal completa. Ela ficará protegida mesmo quando você gerar novos treinos.',
  value:`Meu treino ${slot}`,
  placeholder:'Nome do planejamento (até 18 caracteres)',
  maxLength:18,
  confirmLabel:'Salvar favorito',
  onSave:name=>saveCurrentPlanToFavorite(index,name)
 });
}
function promptReplaceFavorite(index){
 const existing=favoritePlans[index];if(!existing)return promptSaveFavorite(index);
 showTextInputDialog({
  title:`Substituir Favorito ${index+1}`,
  message:`A programação salva como “${existing.name}” será substituída por uma cópia da programação semanal atual. Os outros favoritos não serão alterados.`,
  value:String(existing.name||'').slice(0,18),
  placeholder:'Nome do novo planejamento (até 18 caracteres)',
  maxLength:18,
  confirmLabel:'Substituir favorito',
  onSave:name=>saveCurrentPlanToFavorite(index,name,{replace:true})
 });
}
function applyFavoritePlan(index){
 const favorite=favoritePlans[index];if(!favorite)return;
 const summary=favoritePlanSummary(favorite);
 showAppDialog({
  title:`Aplicar “${favorite.name}”?`,
  message:`A programação semanal atual será substituída por este favorito: ${summary.scheduledDays} dias de treino e ${summary.exercises} exercícios. O favorito continuará salvo e não será modificado. Os registros de conclusão da programação atual serão reiniciados; histórico e cargas permanecem preservados.`,
  confirmLabel:'Aplicar programação',cancelLabel:'Manter atual',
  onConfirm:()=>{
   const restored=JSON.parse(JSON.stringify(favorite.workouts));
   if(!Array.isArray(restored)||!restored.length||restored.some(item=>!item||!Array.isArray(item.items))){showAppToast('Este favorito está inválido e não pôde ser aplicado.','error');return;}
   workouts=restored;
   workouts.forEach((workout,workoutIndex)=>(workout.items||[]).forEach((item,itemIndex)=>{
    if(!item.uid)item.uid=`fav-${workout.id}-e${itemIndex+1}`;
    if(!item.kind)item.kind='strength';
    if(item.individual===undefined)item.individual=false;
   }));
   weekSchedule=normalizeWeekSchedule(favorite.weekSchedule,workouts);
   planWeeks=Math.max(1,Number(favorite.planWeeks)||12);
   planStartDate=/^\d{4}-\d{2}-\d{2}$/.test(String(favorite.planStartDate||''))?favorite.planStartDate:localDateValue();
   localStorage.setItem('planWeeksV3',String(planWeeks));
   localStorage.setItem('planStartDateV1',planStartDate);
   completed=[];checks={};setDetails={};
   workouts.forEach(workout=>(workout.items||[]).forEach(item=>{checks[item.uid]=[];}));
   workouts.forEach(refreshWorkoutDuration);
   localStorage.setItem('doneDays','[]');
   saveChecks();saveSetDetails();saveWeekSchedule();saveWorkouts();
   current=null;workoutEditMode=false;
   showMain('treinos');
   showAppToast(`“${favorite.name}” aplicado à programação semanal.`,'success');
  }
 });
}
function removeFavoritePlan(index){
 const favorite=favoritePlans[index];if(!favorite)return;
 showAppDialog({
  title:`Remover Favorito ${index+1}?`,
  message:`“${favorite.name}” será removido dos favoritos. A programação semanal atual não será alterada.`,
  confirmLabel:'Remover favorito',cancelLabel:'Cancelar',
  onConfirm:()=>{const next=favoritePlans.slice();next[index]=null;if(saveFavoritePlans(next)){renderDays();showAppToast('Favorito removido.','success');}}
 });
}
function favoritePlanMatchesCurrent(favorite){
 if(!favorite)return false;
 try{
  return JSON.stringify({workouts:favorite.workouts||[],weekSchedule:favorite.weekSchedule||[],planWeeks:Number(favorite.planWeeks)||12,planStartDate:favorite.planStartDate||''})===JSON.stringify({workouts,weekSchedule,planWeeks:Number(planWeeks)||12,planStartDate:planStartDate||''});
 }catch(error){return false;}
}
function syncWeeklyDayCardHeights(){
 const favoritesCard=$('#days .week-favorites-card');
 if(!favoritesCard)return;
 const sync=()=>{
  const height=Math.ceil(favoritesCard.getBoundingClientRect().height);
  if(!Number.isFinite(height)||height<=0)return;
  document.querySelectorAll('#days>.day:not(.week-favorites-card)').forEach(card=>{card.style.minHeight=`${height}px`;});
 };
 sync();
 if(typeof ResizeObserver==='function'){
  if(window.__weeklyDayCardResizeObserver)window.__weeklyDayCardResizeObserver.disconnect();
  window.__weeklyDayCardResizeObserver=new ResizeObserver(()=>requestAnimationFrame(sync));
  window.__weeklyDayCardResizeObserver.observe(favoritesCard);
 }
}
function renderFavoritePlansCard(){
 const rows=favoritePlans.map((favorite,index)=>{
  const number=index+1;
  if(!favorite)return `<button type="button" class="week-favorite-quick is-empty" disabled aria-label="Favorito ${number} vazio; use Alterar para salvar"><span class="week-favorite-quick-index">${number}</span><span class="week-favorite-quick-copy"><strong>Favorito ${number}</strong></span><span class="week-favorite-quick-mark" aria-hidden="true">☆</span></button>`;
  const name=String(favorite.name||`Favorito ${number}`).trim().slice(0,18);
  const active=favoritePlanMatchesCurrent(favorite);
  return `<button type="button" class="week-favorite-quick is-filled${active?' is-active':''}" data-favorite-quick="${index}" aria-label="Carregar favorito ${number}: ${escapeHtml(favorite.name||name)}${active?' (em uso)':''}" title="${escapeHtml(favorite.name||name)}"><span class="week-favorite-quick-index">${number}</span><span class="week-favorite-quick-copy"><strong>${escapeHtml(name)}</strong></span><span class="week-favorite-quick-mark" aria-hidden="true">★</span></button>`;
 }).join('');
 return `<article class="day week-favorites-card" aria-label="Treinos favoritos"><div class="day-card-top"><span class="num">Treinos Favoritos</span><button type="button" class="day-status week-favorites-manage" data-favorite-manage aria-haspopup="dialog">ALTERAR</button></div><div class="week-favorites-quick-list">${rows}</div></article>`;
}
function openFavoriteManagerModal(){
 if($('#favoriteManagerModal'))return;
 const slots=favoritePlans.map((favorite,index)=>{
  const number=index+1;
  if(!favorite)return `<article class="favorite-manager-row is-empty"><div class="favorite-manager-copy"><strong>Favorito ${number}</strong><small>Espaço disponível para salvar a programação semanal atual.</small></div><button type="button" class="setting-btn favorite-manager-save" data-manager-save="${index}">Salvar plano atual</button></article>`;
  const summary=favoritePlanSummary(favorite);
  return `<article class="favorite-manager-row is-filled"><div class="favorite-manager-copy"><strong>Favorito ${number} · ${escapeHtml(favorite.name)}</strong><small>${summary.scheduledDays} dias de treino · ${summary.exercises} exercícios · Salvo em ${favoriteSavedDate(favorite)}</small></div><div class="favorite-manager-actions"><button type="button" class="favorite-manager-apply" data-manager-apply="${index}">Carregar</button><button type="button" class="favorite-manager-replace" data-manager-replace="${index}">Substituir</button><button type="button" class="favorite-manager-remove" data-manager-remove="${index}">Remover</button></div></article>`;
 }).join('');
 const modal=document.createElement('div');modal.id='favoriteManagerModal';modal.className='app-modal app-dialog-overlay';
 modal.innerHTML=`<section class="modal-sheet app-dialog-sheet favorite-manager-sheet" role="dialog" aria-modal="true" aria-label="Gerenciar treinos favoritos"><div class="modal-head"><div><small>ACESSO RÁPIDO À SUA SEMANA</small><h2>Gerenciar favoritos</h2></div><button type="button" class="modal-close" aria-label="Fechar">×</button></div><p class="app-dialog-message">Salve a programação semanal atual em uma posição vazia ou carregue, substitua ou remova um favorito. Gerar novos treinos não altera os favoritos salvos.</p><div class="favorite-manager-list">${slots}</div><div class="app-dialog-actions"><button type="button" class="app-dialog-cancel">Fechar</button></div></section>`;
 document.body.append(modal);requestAnimationFrame(()=>modal.classList.add('is-visible'));
 const close=()=>closeAppDialog(modal);
 const runAfterClose=action=>{close();setTimeout(action,180);};
 modal.querySelector('.modal-close').onclick=close;
 modal.querySelector('.app-dialog-cancel').onclick=close;
 modal.addEventListener('click',event=>{if(event.target===modal)close();});
 const onKey=event=>{if(event.key==='Escape'&&modal.isConnected){close();document.removeEventListener('keydown',onKey);}};
 document.addEventListener('keydown',onKey);
 modal.querySelectorAll('[data-manager-save]').forEach(button=>button.onclick=()=>runAfterClose(()=>promptSaveFavorite(Number(button.dataset.managerSave))));
 modal.querySelectorAll('[data-manager-apply]').forEach(button=>button.onclick=()=>runAfterClose(()=>applyFavoritePlan(Number(button.dataset.managerApply))));
 modal.querySelectorAll('[data-manager-replace]').forEach(button=>button.onclick=()=>runAfterClose(()=>promptReplaceFavorite(Number(button.dataset.managerReplace))));
 modal.querySelectorAll('[data-manager-remove]').forEach(button=>button.onclick=()=>runAfterClose(()=>removeFavoritePlan(Number(button.dataset.managerRemove))));
}
function bindFavoritePlanActions(){
 document.querySelector('[data-favorite-manage]')?.addEventListener('click',openFavoriteManagerModal);
 document.querySelectorAll('[data-favorite-quick]').forEach(button=>button.addEventListener('click',()=>applyFavoritePlan(Number(button.dataset.favoriteQuick))));
}
function renderDays(){
 const completedCount=completed.filter(id=>workouts.some(w=>w.id===id)).length;
 if($('#doneCount'))$('#doneCount').textContent=completedCount;
 if($('#weekBar'))$('#weekBar').style.width=`${workouts.length?completedCount/workouts.length*100:0}%`;
 // Keep the seven calendar positions separate from workout IDs. Reordering a
 // weekday never rewrites exercise, load, set-check or completion records.
 weekSchedule=normalizeWeekSchedule(weekSchedule,workouts);
 const dayCards=weekSchedule.map((workoutId,index)=>{
  const weekday=WEEKDAY_NAMES[index],workout=workoutId===null?null:getWorkout(workoutId);
  const isDone=!!workout&&completed.includes(workout.id);
  const previous=index>0?WEEKDAY_NAMES[index-1]:'';
  const next=index<6?WEEKDAY_NAMES[index+1]:'';
  const shiftControls=`<div class="day-shift-controls" aria-label="Reorganizar ${weekday}">
   <button type="button" class="day-shift-btn" data-shift-day="${index}" data-delta="-1" ${index===0?'disabled':''} aria-label="Trocar conteúdo com ${previous||'dia anterior'}" title="Trocar com ${previous||'dia anterior'}">←</button>
   <button type="button" class="day-shift-btn" data-shift-day="${index}" data-delta="1" ${index===6?'disabled':''} aria-label="Trocar conteúdo com ${next||'próximo dia'}" title="Trocar com ${next||'próximo dia'}">→</button>
  </div>`;
  if(!workout)return `<article class="day rest-day" data-weekday="${index}">
   <div class="day-card-top"><span class="num">${weekday}</span><span class="day-status">Descanso</span></div>
   <div class="day-rest-copy"><span class="rest-day-symbol" aria-hidden="true">☾</span><h3>Dia de descanso</h3><p>Recuperação muscular e descanso entre sessões.</p><span class="count">Sem treino programado</span></div>
   ${shiftControls}
  </article>`;
  return `<article class="day has-workout ${isDone?'done':''}" data-weekday="${index}">
   <div class="day-card-top"><span class="num">${weekday}</span><span class="day-status">${isDone?'Concluído':'Treino'}</span></div>
   <button type="button" class="day-main" data-id="${workout.id}" aria-label="Abrir ${escapeHtml(workoutDisplayName(workout))} de ${weekday}">
    <h3>${escapeHtml(workoutDisplayName(workout))}</h3><p>${escapeHtml(workoutMuscleSummary(workout))}</p>
    <span class="count">${workout.items.length} exercícios · ${escapeHtml(workout.duration||'~ 60 min')}</span>
   </button>
   ${shiftControls}
  </article>`;
 }).join('');
 $('#days').innerHTML=`<div class="week-schedule-note"><strong>Programação semanal</strong><span>${workouts.length} dia(s) de treino distribuídos na semana. Use as setas para trocar treinos e descansos entre dias vizinhos.</span></div>${renderFavoritePlansCard()}${dayCards}`;
 syncWeeklyDayCardHeights();
 bindFavoritePlanActions();
 renderWorkoutHistory();
 document.querySelectorAll('.day-main').forEach(btn=>btn.onclick=()=>openWorkout(Number(btn.dataset.id),{planSlotIndex:Number(btn.closest('.day')?.dataset.weekday)}));
 document.querySelectorAll('.day-shift-btn:not(:disabled)').forEach(btn=>btn.onclick=event=>{
  event.preventDefault();event.stopPropagation();
  const index=Number(btn.dataset.shiftDay),target=index+Number(btn.dataset.delta);
  if(target<0||target>6)return;
  [weekSchedule[index],weekSchedule[target]]=[weekSchedule[target],weekSchedule[index]];
  saveWeekSchedule();renderDays();
  showAppToast('Programação semanal reorganizada.','success');
 });
}
function setActiveNav(view){navItems.forEach(btn=>{const active=btn.dataset.view===view;btn.classList.toggle('active',active);btn.setAttribute('aria-current',active?'page':'false');});}
let appRoutes=[{view:'inicio'}],appHistoryReady=false,restoringHistory=false,lastExitBack=0;
function routeKey(route){return `${route.view}|${route.id||''}|${route.workoutId||''}|${route.focusId||''}`;}
function pushAppRoute(route){
 if(!appHistoryReady||restoringHistory)return;
 if(routeKey(appRoutes[appRoutes.length-1])===routeKey(route))return;
 appRoutes.push(route);history.pushState({myTreinoRoute:true},'',location.href);
}
function renderMainView(view,focusId=null){
 if(view==='alimentos'&&!isDietProfileComplete())view='dieta';
 if(view!=='biblioteca')current=null;
 $('#workout').classList.add('hidden');homeView.classList.add('hidden');$('#days').classList.add('hidden');$('#workoutListHead').classList.add('hidden');$('#workoutHistory')?.classList.add('hidden');extraView.classList.add('hidden');
 if(view==='inicio'){
  homeView.classList.remove('hidden');setActiveNav('inicio');renderHome();
 }else if(view==='treinos'){
  $('#days').classList.remove('hidden');$('#workoutListHead').classList.remove('hidden');$('#workoutHistory')?.classList.remove('hidden');setActiveNav('treinos');renderDays();
  const libraryShortcut=$('#openLibraryFromList');if(libraryShortcut)libraryShortcut.onclick=()=>showMain('biblioteca');
  const generatorShortcut=$('#openWorkoutGenerator');if(generatorShortcut)generatorShortcut.onclick=openWorkoutGeneratorModal;
 }else if(view==='progresso'||view==='conquistas'||view==='ajustes'||view==='biblioteca'||view==='corridas'||view==='atividades'||view==='dieta'||view==='alimentos'||view==='mensal'||view==='energia'||view==='semanal'||view==='ingestao'){
  extraView.classList.remove('hidden');setActiveNav(view==='biblioteca'?'treinos':view==='corridas'?'atividades':(view==='mensal'||view==='energia'||view==='semanal'||view==='ingestao'||view==='conquistas'?'progresso':view==='alimentos'?'dieta':view));
  if(view==='progresso')renderProgress();if(view==='conquistas')renderAchievements();if(view==='ajustes')renderSettings();if(view==='biblioteca')renderLibrary();if(view==='corridas'||view==='atividades')renderActivities();if(view==='dieta')renderDiet();if(view==='alimentos')renderDietFoodCatalog();if(view==='mensal')renderMonthlyDetail();if(view==='energia')renderEnergyDetail();if(view==='semanal')renderWeeklyDetail();if(view==='ingestao')renderIntakeDetail();
 }
 if(view==='progresso'&&focusId){
  requestAnimationFrame(()=>{
   const target=document.getElementById(focusId);
   if(target)target.scrollIntoView({behavior:'smooth',block:'start'});
  });
 }else window.scrollTo({top:0,behavior:'smooth'});
}
function showMain(view,focusId=null){
 const route={view,workoutId:view==='biblioteca'?(current?.id||null):null,focusId};
 pushAppRoute(route);renderMainView(view,focusId);
}
function renderAppRoute(route){
 if(route.view==='workout'){
  current=getWorkout(route.id);if(!current){renderMainView('treinos');return;}
  homeView.classList.add('hidden');$('#days').classList.add('hidden');$('#workoutListHead').classList.add('hidden');$('#workoutHistory')?.classList.add('hidden');extraView.classList.add('hidden');$('#workout').classList.remove('hidden');setActiveNav('treinos');renderWorkout();window.scrollTo(0,0);return;
 }
 if(route.view==='biblioteca'&&route.workoutId)current=getWorkout(route.workoutId);
 renderMainView(route.view,route.focusId||null);
}
function goBackInApp(){
 if(appRoutes.length>1){history.back();return;}
 if(appRoutes[0]?.view!=='treinos')showMain('treinos');
}
function showBackToast(message){
 let toast=$('#appBackToast');if(!toast){toast=document.createElement('div');toast.id='appBackToast';toast.className='app-back-toast';document.body.append(toast);}
 toast.textContent=message;toast.classList.add('visible');clearTimeout(showBackToast.timer);showBackToast.timer=setTimeout(()=>toast.classList.remove('visible'),2100);
}
function closeTopMostOverlayOnBack(){
 const globalMenu=$('#globalMenu');
 if(globalMenu&&!globalMenu.classList.contains('hidden')){closeGlobalMenu();return true;}
 const nativeMenu=[...document.querySelectorAll('.native-app-select-menu:not([hidden])')].pop();
 if(nativeMenu){nativeMenu.parentElement?.querySelector('.native-app-select-trigger')?.click();return true;}
 const appMenu=[...document.querySelectorAll('.app-select-menu:not([hidden])')].pop();
 if(appMenu){appMenu.parentElement?.querySelector('.app-select-trigger')?.click();return true;}
 const dialogs=[...document.querySelectorAll('.app-modal')].filter(node=>node.isConnected&&!node.classList.contains('closing'));
 const topDialog=dialogs[dialogs.length-1];
 if(topDialog){
  const closeButton=topDialog.querySelector('.modal-close');
  const cancelButton=topDialog.querySelector('.app-dialog-cancel');
  if(closeButton)closeButton.click();else if(cancelButton)cancelButton.click();else topDialog.remove();
  return true;
 }
 return false;
}
window.addEventListener('popstate',()=>{
 if(closeTopMostOverlayOnBack()){
  history.pushState({myTreinoExitGuard:true},'',location.href);
  lastExitBack=0;
  return;
 }
 if(appRoutes.length>1){appRoutes.pop();restoringHistory=true;renderAppRoute(appRoutes[appRoutes.length-1]);restoringHistory=false;lastExitBack=0;return;}
 const now=Date.now();
 if(now-lastExitBack<2200){
  showAppDialog({title:'Sair do aplicativo?',message:'Deseja realmente fechar o Meu Treino?',confirmLabel:'Sair',cancelLabel:'Continuar usando',onConfirm:()=>{lastExitBack=0;history.back();},onCancel:()=>{lastExitBack=0;history.pushState({myTreinoExitGuard:true},'',location.href);}});
  return;
 }
 lastExitBack=now;showBackToast('Pressione voltar novamente para sair');history.pushState({myTreinoExitGuard:true},'',location.href);
});
function homeAvatar(){return prefs.photo?`<img src="${prefs.photo}" alt="Foto do perfil">`:(prefs.gender==='feminino'?'♀':prefs.gender==='masculino'?'♂':'☺');}
function runningFlagIcon(){return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 16.8c2.1-.1 3.7-.8 5-2.4l2.1-2.7 2.1 1.6c1.1.8 2.3 1.2 3.7 1.3l3.1.2c1.2.1 2 1 2 2.1v1.5H3z"/><path d="m8.2 14.4 1.7 1.1m1.3-3.1 1.7 1.1m1.4-2.1 1.6 1.1M3 18.4h18"/><path d="M4 20.2h16"/></svg>'; }
function renderProfileTopButton(){const button=$('#profileTopBtn');if(button){button.innerHTML=homeAvatar();button.setAttribute('aria-label',prefs.photo?'Abrir perfil e ajustes':'Abrir perfil e ajustes');}}
function basalCaloriesEstimate(){
 const weight=Number(bodyProfile.weight),height=Number(bodyProfile.height),age=Number(profileAge());
 if(!(weight>=20&&weight<=350&&height>=80&&height<=250&&age>=19&&age<=78))return null;
 const gender=prefs.gender,sexConstant=gender==='masculino'?5:gender==='feminino'?-161:-78;
 const value=10*weight+6.25*height-5*age+sexConstant;
 return Number.isFinite(value)&&value>0?Math.round(value):null;
}
function activityDateKey(value){
 if(!value)return '';
 const raw=String(value);
 if(/^\d{4}-\d{2}-\d{2}$/.test(raw))return raw;
 const parsed=new Date(raw);return Number.isNaN(parsed.getTime())?'':localDateValue(parsed);
}
function activeCaloriesByDate(){
 const totals=new Map();
 activityRows().forEach(row=>{const key=activityDateKey(row.date);if(key)totals.set(key,(totals.get(key)||0)+(Number(row.caloriesActive)||0));});
 return totals;
}
function hasDietConsumption(date){
 const meals=dietConsumptionLog?.[date]||{};
 return Object.values(meals).some(item=>item&&(Number(item.kcal)>0||(item.outOfDiet===true&&Array.isArray(item.items)&&item.items.length>0)));
}
function dateFromLocalKey(value,fallback=new Date()){
 const raw=String(value||'');
 if(/^\d{4}-\d{2}-\d{2}$/.test(raw))return new Date(`${raw}T12:00:00`);
 const parsed=value instanceof Date?new Date(value):new Date(raw);
 return Number.isNaN(parsed.getTime())?new Date(fallback):parsed;
}
function weekStartSunday(value=new Date()){
 const date=dateFromLocalKey(value);date.setHours(12,0,0,0);date.setDate(date.getDate()-date.getDay());return date;
}
function shiftLocalDate(value,days){const date=dateFromLocalKey(value);date.setDate(date.getDate()+Number(days||0));return localDateValue(date);}
function localDateLabelLong(value){return dateFromLocalKey(value).toLocaleDateString('pt-BR',{weekday:'long',day:'2-digit',month:'long',year:'numeric'});}
function localDateLabelShort(value){return dateFromLocalKey(value).toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit'});}
function energyComparisonWeek(anchorDate=selectedEnergyDate||new Date()){
 const sunday=weekStartSunday(anchorDate),todayKey=localDateValue(new Date()),basal=basalCaloriesEstimate(),activeByDate=activeCaloriesByDate();
 const labels=['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'];
 return Array.from({length:7},(_,index)=>{
  const day=new Date(sunday);day.setDate(day.getDate()+index);const dateKey=localDateValue(day),isPastOrToday=dateKey<=todayKey;
  const hasIntake=isPastOrToday&&hasDietConsumption(dateKey),hasActivity=isPastOrToday&&activeByDate.has(dateKey);
  const active=hasActivity?(activeByDate.get(dateKey)||0):0;
  // O metabolismo basal é diário, mesmo quando não houve refeição ou treino registrado.
  const basalForDay=isPastOrToday?basal:null;
  return {x:labels[index],date:dateKey,intake:hasIntake?consumedDietCalories(dateKey):null,active:hasActivity?active:null,basal:basalForDay,burn:basalForDay!==null?basalForDay+active:null};
 });
}
function energyComparisonHasData(points){
 const hasAnyIntake=dietConsumptionRecords().length>0;
 const hasAnyActivity=activityRows().length>0;
 return basalCaloriesEstimate()!==null&&(hasAnyIntake||hasAnyActivity);
}
function energyComparisonChart(points,selectedDate=selectedEnergyDate){
 if(!points?.length)return '';
 const valid=points.flatMap(point=>[point.intake,point.burn]).filter(value=>Number.isFinite(Number(value))&&value!==null);
 const max=Math.max(100,...valid.map(Number));
 const bars=points.map((point,index)=>{
  const baseX=12+index*43,intake=point.intake===null?0:Math.max(0,Number(point.intake)||0),burn=point.burn===null?0:Math.max(0,Number(point.burn)||0);
  const intakeHeight=intake?Math.max(3,intake/max*74):0,burnHeight=burn?Math.max(3,burn/max*74):0;
  const selected=point.date===selectedDate?' energy-chart-day-selected':'';
  return `${intake?`<rect class="energy-consumed-bar${selected}" x="${baseX}" y="${92-intakeHeight}" width="12" height="${intakeHeight}" rx="3"><title>${escapeHtml(point.x)} ${localDateLabelShort(point.date)} · ${Math.round(intake)} kcal ingeridas</title></rect>`:''}${burn?`<rect class="energy-burn-bar${selected}" x="${baseX+14}" y="${92-burnHeight}" width="12" height="${burnHeight}" rx="3"><title>${escapeHtml(point.x)} ${localDateLabelShort(point.date)} · ${Math.round(burn)} kcal de gasto total</title></rect>`:''}<text x="${baseX+13}" y="108" text-anchor="middle">${escapeHtml(point.x)}</text>`;
 }).join('');
 return `<svg class="home-energy-chart" viewBox="0 0 320 116" role="img" aria-label="Comparativo de calorias ingeridas e gasto energético total no período selecionado"><line x1="8" y1="94" x2="312" y2="94"/>${bars}</svg>`;
}
function inlineMoreDetailsMarkup(className,preview,expandedMarkup,moreLabel='Ver mais',lessLabel='Ver menos'){
 const previewText=escapeHtml(String(preview||''));
 return `<details class="app-inline-more ${className||''}"><summary><span class="app-inline-more-preview">${previewText}</span><span class="app-inline-more-label">${escapeHtml(moreLabel)}</span></summary><div class="app-inline-more-expanded"><p class="note app-inline-more-expanded-preview">${previewText}</p>${expandedMarkup}<button type="button" class="app-inline-more-collapse">${escapeHtml(lessLabel)}</button></div></details>`;
}
function bindInlineMoreCollapse(){
 if(document.documentElement.dataset.inlineMoreCollapseBound==='true')return;
 document.documentElement.dataset.inlineMoreCollapseBound='true';
 document.addEventListener('click',event=>{
  const button=event.target?.closest?.('.app-inline-more-collapse');
  if(!button)return;
  const details=button.closest('details.app-inline-more');
  if(!details)return;
  event.preventDefault();event.stopPropagation();details.open=false;
 },true);
}
function energyComparisonControlsMarkup(points,selectedDate=selectedEnergyDate){
 const selected=points.find(point=>point.date===selectedDate)||points.find(point=>point.date===localDateValue())||points[0];
 const intake=selected?.intake,total=selected?.burn;
 const buttons=points.map(point=>`<button type="button" class="energy-day-select ${point.date===selectedDate?'selected':''}" data-energy-date="${point.date}" aria-pressed="${point.date===selectedDate}" aria-label="Selecionar ${localDateLabelLong(point.date)}"><strong>${point.x}</strong><small>${localDateLabelShort(point.date)}</small></button>`).join('');
 return `<div class="energy-day-selector" role="group" aria-label="Selecionar dia do comparativo">${buttons}</div><div class="energy-date-chooser"><span>Consultar outra data</span><button type="button" class="setting-btn energy-date-trigger" data-energy-date-trigger><span>${dateInputDisplay(selectedDate)}</span><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="16" rx="2"/><path d="M7.5 3v4M16.5 3v4M3.5 9.5h17"/></svg></button></div><div class="home-energy-week-total home-energy-day-total"><div class="home-energy-day-caption">${selected?historyDateLabel(selected.date):'Dia selecionado'}</div><div class="home-energy-total-row"><span>Calorias ingeridas</span><strong>${intake===null||intake===undefined?'—':formatKcal(intake)}</strong></div><div class="home-energy-total-row"><span>Gasto energético total</span><strong>${total===null||total===undefined?'—':formatKcal(total)}</strong></div></div>`;
}
function rerenderEnergyCurrentView(){
 const view=appRoutes[appRoutes.length-1]?.view||'inicio';
 if(view==='inicio')renderHome();else if(view==='progresso')renderProgress();else if(view==='energia')renderEnergyDetail();else if(view==='ingestao')renderIntakeDetail();
}
function setSelectedEnergyDate(value){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(String(value)))return;
 if(value>localDateValue())return;
 selectedEnergyDate=value;rerenderEnergyCurrentView();
}
function bindEnergyComparisonControls(container){
 if(!container)return;
 container.querySelectorAll('[data-energy-date]').forEach(button=>button.onclick=()=>setSelectedEnergyDate(button.dataset.energyDate));
 container.querySelectorAll('[data-energy-date-trigger]').forEach(button=>button.onclick=()=>openStandardDatePicker({subtitle:'COMPARATIVO ENERGÉTICO',title:'Consultar outra data',selectedDate:selectedEnergyDate,maxDate:localDateValue(),trigger:button,onSelect:setSelectedEnergyDate}));
}
function consumedDietCalories(date=localDateValue()){const meals=dietConsumptionLog?.[date]||{};return Object.values(meals).reduce((sum,item)=>sum+(Number(item.kcal)||0),0);}
function dietConsumptionRecords(){
 const records=[];
 Object.entries(dietConsumptionLog||{}).forEach(([date,meals])=>{
  if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||!meals||typeof meals!=='object')return;
  Object.entries(meals).forEach(([mealId,record])=>{
   if(!record||(!(Number(record.kcal)>0)&&!(record.outOfDiet===true&&Array.isArray(record.items)&&record.items.length>0)))return;
   records.push({...record,date,mealId});
  });
 });
 return records.sort((a,b)=>a.date.localeCompare(b.date)||String(a.recordedAt||'').localeCompare(String(b.recordedAt||'')));
}
function dietConsumptionByDate(){
 const groups=new Map();
 dietConsumptionRecords().forEach(record=>{
  if(!groups.has(record.date))groups.set(record.date,{date:record.date,kcal:0,p:0,c:0,f:0,meals:[],nutrients:Object.fromEntries(DIET_NUTRIENT_FIELDS.map(field=>[field.key,{value:0,known:0,measured:0,trace:0,missing:0,unit:field.unit}]))});
  const day=groups.get(record.date);day.kcal+=Number(record.kcal)||0;day.p+=Number(record.p)||0;day.c+=Number(record.c)||0;day.f+=Number(record.f)||0;day.meals.push(record);
  DIET_NUTRIENT_FIELDS.forEach(field=>{const stored=record.nutrients?.[field.key],target=day.nutrients[field.key];if(!stored)return;target.value+=Number(stored.value)||0;target.known+=Number(stored.known)||0;target.measured+=Number(stored.measured)||0;target.trace+=Number(stored.trace)||0;target.missing+=Number(stored.missing)||0;});
 });
 return groups;
}
function dietHistoryDateLabel(date){return historyDateLabel(date);}
function dietConsumptionMealLabel(record){
 const slotId=record?.mealSlotId||record?.mealId;
 return record?.mealLabel||DIET_MEALS?.find(item=>item.id===slotId)?.label||'Refeição';
}
function dietConsumptionMealDetailsMarkup(date,record,{showDelete=false}={}){
 const mealLabel=dietConsumptionMealLabel(record);
 const outsideBadge=record?.outOfDiet===true?'<span class="diet-outside-meal-badge">Fora da dieta</span>':'';
 const foods=Array.isArray(record.items)?record.items.map(item=>{
  const nutrition=[['P',item.p],['C',item.c],['G',item.f]].filter(([,value])=>Number(value)>0).map(([label,value])=>`${label} ${dietRound(value,1)} g`).join(' · ');
  const foodMeta=[Number(item.kcal)>0?`${dietRound(item.kcal)} kcal`:'',nutrition].filter(Boolean).join(' · ');
  return `<div class="diet-intake-detail-food"><span><strong>${escapeHtml(item.name||'Alimento')}</strong>${foodMeta?`<small>${escapeHtml(foodMeta)}</small>`:''}</span><b>${dietRound(item.grams)} ${escapeHtml(item.unit||'g')}</b></div>`;
 }).join(''):'';
 const macros=[['Proteínas',record.p],['Carboidratos',record.c],['Gorduras',record.f]].filter(([,value])=>Number(value)>0).map(([label,value])=>`<span>${label}<b>${dietRound(value,1)} g</b></span>`).join('');
 const optionName=record.optionName?`<p class="diet-intake-detail-option">${escapeHtml(record.optionName)}</p>`:'';
 const nutrientDetails=dietNutrientDetailsMarkup(record,'diet-history-nutrients');
 return `<article class="diet-intake-day diet-intake-day-expanded diet-intake-meal-detail-card">
  <div class="diet-intake-day-head"><div class="diet-intake-detail-heading"><strong>${escapeHtml(mealLabel)}</strong>${outsideBadge}<small>${escapeHtml(dietHistoryDateLabel(date))}</small></div><b>${formatKcal(record.kcal)}</b></div>
  ${showDelete?`<div class="day-detail-history-delete-row"><button type="button" class="danger-icon-btn history-delete-btn" data-history-delete-meal="${escapeHtml(record.mealId)}" data-history-delete-date="${escapeHtml(date)}" aria-label="Excluir ${escapeHtml(mealLabel)}">×</button></div>`:''}
  ${optionName}<section class="diet-intake-detail-section"><h3>Alimentos da refeição</h3>${foods?`<div class="diet-intake-detail-food-list">${foods}</div>`:'<p class="note">Este registro não possui a lista de alimentos detalhada.</p>'}</section>
  ${macros?`<div class="diet-intake-macro-summary">${macros}</div>`:''}${nutrientDetails}
 </article>`;
}
function openDietConsumptionMealDetailsModal(date,record){
 if(!record)return;
 const mealLabel=dietConsumptionMealLabel(record);
 const modal=document.createElement('div');modal.className='app-modal app-dialog-overlay diet-history-details-modal';
 modal.innerHTML=`<section class="modal-sheet diet-history-details-sheet" role="dialog" aria-modal="true" aria-label="Detalhes de ${escapeHtml(mealLabel)}">
  <div class="modal-head"><div><small>${escapeHtml(dietHistoryDateLabel(date))}</small><h2>Detalhes da refeição</h2></div><button type="button" class="modal-close" aria-label="Fechar">×</button></div>
  <div class="diet-history-details-content">${dietConsumptionMealDetailsMarkup(date,record)}</div>
  <div class="app-dialog-actions"><button type="button" class="primary-btn app-dialog-confirm">Fechar</button></div>
 </section>`;
 document.body.append(modal);requestAnimationFrame(()=>modal.classList.add('is-visible'));
 const close=()=>closeAppDialog(modal);
 modal.querySelector('.modal-close').onclick=close;modal.querySelector('.app-dialog-confirm').onclick=close;
 modal.addEventListener('click',event=>{if(event.target===modal)close();});
}
function bindDietHistoryDetails(container=extraView){
 if(!container||container.dataset.dietHistoryDetailsBound==='true')return;
 container.dataset.dietHistoryDetailsBound='true';
 container.addEventListener('click',event=>{
  const dayButton=event.target.closest('[data-diet-history-day-details]');
  if(dayButton&&container.contains(dayButton)){openDietConsumptionDayDetailsModal(dayButton.dataset.dietHistoryDayDetails);return;}
  const button=event.target.closest('[data-diet-history-meal-details]');
  if(!button||!container.contains(button))return;
  const date=button.dataset.dietHistoryMealDetails,mealId=button.dataset.mealId;
  const record=(dietConsumptionByDate().get(date)?.meals||[]).find(item=>String(item.mealId)===String(mealId));
  if(record)openDietConsumptionMealDetailsModal(date,record);
 });
}
function dietConsumptionHistoryList(groups=dietConsumptionByDate(),emptyTitle='Nenhum consumo registrado',emptyText='Quando você marcar uma refeição como consumida, ela aparecerá aqui com os alimentos e os nutrientes registrados.'){
 bindDietHistoryDetails();
 const days=[...groups.entries()].sort((a,b)=>b[0].localeCompare(a[0]));
 if(!days.length)return `<div class="workout-history-empty"><strong>${escapeHtml(emptyTitle)}</strong><p>${escapeHtml(emptyText)}</p></div>`;
 return `<div class="diet-intake-history">${days.map(([date,day])=>{
  const count=(day.meals||[]).length,mealLabel=count===1?'1 refeição registrada':`${count} refeições registradas`;
  return `<article class="diet-intake-day diet-intake-day-compact"><div class="diet-intake-day-head"><div class="diet-intake-day-title"><strong>${escapeHtml(dietHistoryDateLabel(date))}</strong><small>${mealLabel}</small></div><div class="diet-intake-day-total-action"><b>${formatKcal(day.kcal)}</b><button type="button" class="diet-history-detail-btn" data-diet-history-day-details="${escapeHtml(date)}">Ver detalhes</button></div></div></article>`;
 }).join('')}</div>`;
}
function dietIntakeBarChart(groups=dietConsumptionByDate()){
 const points=[...groups.values()].sort((a,b)=>a.date.localeCompare(b.date)).slice(-10);
 if(!points.length)return '<p class="note">O gráfico será preenchido conforme você registrar refeições consumidas.</p>';
 const max=Math.max(1,...points.map(point=>Number(point.kcal)||0));
 const barWidth=260/points.length,gap=Math.min(8,barWidth*.18),usable=barWidth-gap;
 const bars=points.map((point,index)=>{const height=Math.max(3,(Number(point.kcal)||0)/max*76),x=30+index*barWidth+gap/2;const d=new Date(`${point.date}T12:00:00`);const label=`${String(d.getDate()).padStart(2,'0')}/${String(d.getMonth()+1).padStart(2,'0')}`;return `<rect class="diet-intake-bar" x="${x.toFixed(1)}" y="${96-height}" width="${Math.max(4,usable).toFixed(1)}" height="${height.toFixed(1)}" rx="3"><title>${label}: ${Math.round(point.kcal)} kcal</title></rect><text x="${(x+usable/2).toFixed(1)}" y="113" text-anchor="middle">${label}</text>`;}).join('');
 return `<svg class="diet-intake-chart" viewBox="0 0 320 122" role="img" aria-label="Histórico diário de calorias ingeridas"><line x1="25" y1="96" x2="300" y2="96"/>${bars}</svg>`;
}
function openDietConsumptionDayDetailsModal(date){
 const day=dietConsumptionByDate().get(date),meals=day?.meals||[];
 if(!meals.length)return;
 const mealRows=meals.map(record=>{
  const label=dietConsumptionMealLabel(record),outsideBadge=record?.outOfDiet===true?'<small class="diet-outside-meal-badge">Fora da dieta</small>':'';
  return `<article class="diet-intake-history-meal"><div class="diet-intake-history-meal-main"><strong>${escapeHtml(label)}</strong>${outsideBadge}<b>${formatKcal(record.kcal)}</b></div><div class="diet-history-meal-actions"><button type="button" class="diet-history-detail-btn" data-diet-day-meal-detail="${escapeHtml(record.mealId)}">Ver detalhes</button><button type="button" class="danger-icon-btn history-delete-btn" data-diet-delete-meal="${escapeHtml(record.mealId)}" data-diet-delete-date="${escapeHtml(date)}" aria-label="Excluir ${escapeHtml(label)}">×</button></div></article>`;
 }).join('');
 const modal=document.createElement('div');modal.className='app-modal app-dialog-overlay diet-history-details-modal';
 modal.innerHTML=`<section class="modal-sheet diet-history-details-sheet" role="dialog" aria-modal="true" aria-label="Refeições de ${escapeHtml(historyDateLabel(date))}"><div class="modal-head"><div><small>${escapeHtml(historyDateLabel(date))}</small><h2>Refeições do dia</h2></div><button type="button" class="modal-close" aria-label="Fechar">×</button></div><div class="diet-history-details-content"><div class="diet-intake-history-meals">${mealRows}</div><div class="diet-intake-day-head diet-history-day-total"><span>Total consumido</span><b>${formatKcal(day.kcal)}</b></div></div><div class="app-dialog-actions"><button type="button" class="primary-btn app-dialog-confirm">Fechar</button></div></section>`;
 document.body.append(modal);requestAnimationFrame(()=>modal.classList.add('is-visible'));
 const close=()=>closeAppDialog(modal);modal.querySelector('.modal-close').onclick=close;modal.querySelector('.app-dialog-confirm').onclick=close;modal.addEventListener('click',event=>{if(event.target===modal)close();});
 modal.querySelectorAll('[data-diet-day-meal-detail]').forEach(button=>button.onclick=()=>{const record=meals.find(item=>String(item.mealId)===String(button.dataset.dietDayMealDetail));if(record){close();openDietConsumptionMealDetailsModal(date,record);}});
 modal.querySelectorAll('[data-diet-delete-meal]').forEach(button=>button.onclick=()=>{
  const mealId=button.dataset.dietDeleteMeal,recordDate=button.dataset.dietDeleteDate,record=dietConsumptionLog?.[recordDate]?.[mealId];if(!record)return;
  const label=dietConsumptionMealLabel({...record,mealId});
  showAppDialog({title:'Excluir refeição do histórico?',message:`${label} de ${dateLabel(recordDate)} será removida dos totais nutricionais e do comparativo energético.`,confirmLabel:'Excluir',cancelLabel:'Manter',onConfirm:()=>{if(dietConsumptionLog?.[recordDate]){delete dietConsumptionLog[recordDate][mealId];if(!Object.keys(dietConsumptionLog[recordDate]).length)delete dietConsumptionLog[recordDate];}localStorage.setItem('dietConsumptionLogV1',JSON.stringify(dietConsumptionLog));close();renderDiet();renderHome();renderProgress();showAppToast('Registro alimentar removido.','success');}});
 });
}
function dietHistoryWeekMarkup(groups=dietConsumptionByDate(),anchorDate=selectedDietHistoryDate){
 const sunday=weekStartSunday(anchorDate),saturday=new Date(sunday);saturday.setDate(saturday.getDate()+6);
 const fmt=new Intl.DateTimeFormat('pt-BR',{day:'2-digit',month:'short'}),range=`${fmt.format(sunday).replace('.','')} – ${fmt.format(saturday).replace('.','')}`;
 const currentSunday=weekStartSunday(localDateValue()),nextWeek=new Date(sunday);nextWeek.setDate(nextWeek.getDate()+7);
 const days=Array.from({length:7},(_,index)=>{
  const date=new Date(sunday);date.setDate(date.getDate()+index);const key=localDateValue(date),day=groups.get(key),meals=day?.meals||[];
  if(!meals.length)return `<article class="diet-history-week-day history-day-empty"><strong>${escapeHtml(historyDateLabel(key))}</strong><small>Sem registros</small></article>`;
  const count=meals.length,label=count===1?'1 refeição registrada':`${count} refeições registradas`;
  return `<article class="diet-history-week-day"><div class="diet-history-week-day-head"><div><strong>${escapeHtml(historyDateLabel(key))}</strong><small>${label}</small></div><div class="history-day-detail-column"><b>${formatKcal(day.kcal)}</b><button type="button" class="diet-history-detail-btn diet-history-day-open" data-diet-history-day-details="${key}">Ver detalhes</button></div></div></article>`;
 }).join('');
 return `<div class="activity-history-week-controls diet-history-week-controls"><div class="activity-history-week-nav"><button type="button" class="setting-btn" data-diet-history-week-shift="-7" aria-label="Semana anterior">‹</button><strong>${range}</strong><button type="button" class="setting-btn" data-diet-history-week-shift="7" aria-label="Próxima semana" ${nextWeek>currentSunday?'disabled':''}>›</button></div><button type="button" class="setting-btn energy-date-trigger" data-diet-history-date-trigger>Consultar data · ${dateInputDisplay(anchorDate)}</button></div><div class="diet-history-week-days">${days}</div>`;
}
function bindDietHistoryWeekControls(container=extraView){
 container.querySelectorAll('[data-diet-history-week-shift]').forEach(button=>button.onclick=()=>{const next=shiftLocalDate(selectedDietHistoryDate,Number(button.dataset.dietHistoryWeekShift));selectedDietHistoryDate=next>localDateValue()?localDateValue():next;renderDiet();});
 const dateButton=container.querySelector('[data-diet-history-date-trigger]');if(dateButton)dateButton.onclick=()=>openStandardDatePicker({subtitle:'MINHA DIETA',title:'Consultar histórico',selectedDate:selectedDietHistoryDate,maxDate:localDateValue(),trigger:dateButton,onSelect:value=>{selectedDietHistoryDate=value;renderDiet();}});
 container.querySelectorAll('[data-diet-history-day-details]').forEach(button=>button.onclick=()=>openDietConsumptionDayDetailsModal(button.dataset.dietHistoryDayDetails));
}
function renderDietHistorySection(){
 const groups=dietConsumptionByDate(),records=dietConsumptionRecords();
 return `<section class="view-card diet-history-card"><div class="workout-history-heading diet-history-heading"><div><span class="eyebrow">REGISTROS ALIMENTARES</span><h3>Histórico da dieta</h3></div><span>${records.length} refeição(ões)</span></div>${dietHistoryWeekMarkup(groups)}</section>`;
}
function openDietSourcesModal(){
 const modal=document.createElement('div');modal.className='app-modal app-dialog-overlay diet-sources-modal';
 modal.innerHTML=`<section class="modal-sheet diet-sources-sheet" role="dialog" aria-modal="true" aria-label="Fontes e créditos da dieta">
  <div class="modal-head"><div><small>MEU TREINO · MINHA DIETA</small><h2>Fontes e créditos</h2></div><button type="button" class="modal-close" aria-label="Fechar">×</button></div>
  <article class="diet-source-credit-item"><h3>Alimentos naturais e preparações</h3><p>O catálogo consulta a base ampliada do MapaNutri, com 597 registros de composição nutricional por 100 g de parte comestível, provenientes da Tabela Brasileira de Composição de Alimentos (TACO), 4ª edição, NEPA/UNICAMP, 2011. A compilação inclui nutrientes analisados, medidas caseiras e a referência individual de cada alimento. Os dados são carregados sob demanda e armazenados em cache local para uso posterior.</p><p class="diet-source-license">A compilação do MapaNutri é distribuída sob Creative Commons Atribuição 4.0 Internacional (CC BY 4.0). Atribuição: “MapaNutri (dados TACO/NEPA-UNICAMP)”. Valores ausentes ou não analisados não são tratados como zero quando exibidos nos detalhes nutricionais.</p><div class="diet-source-links"><a href="https://mapanutri.com.br/dados/" target="_blank" rel="noopener noreferrer">MapaNutri · dados e licença</a><a href="https://mapanutri.com.br/dados/alimentos.json" target="_blank" rel="noopener noreferrer">Base JSON · 597 alimentos</a><a href="https://nepa.unicamp.br/wp-content/uploads/sites/27/2023/10/taco_4_edicao_ampliada_e_revisada.pdf" target="_blank" rel="noopener noreferrer">TACO · publicação original</a><a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">Licença CC BY 4.0</a></div></article>
  <article class="diet-source-credit-item"><h3>Produtos industrializados</h3><p>O catálogo utiliza um arquivo compartilhado do próprio projeto, atualizado pelo fluxo de importação do repositório. A coleta consulta até 500 registros por ciclo na Open Food Facts, em páginas e com intervalo entre as requisições. Somente itens associados ao Brasil, com código de barras, identificação de produto e calorias, proteínas, carboidratos e gorduras completos são incluídos. A quantidade final depende da qualidade dos dados encontrados; o aplicativo não inventa valores faltantes. O usuário também pode consultar novos produtos e cadastrar dados de rótulos e páginas oficiais dos fabricantes. Cada registro mantém o link do produto, a data da consulta e, quando disponível, a data de atualização na fonte. Como os dados são colaborativos e podem não refletir a formulação brasileira atual, compare os valores com o rótulo físico.</p><p class="diet-source-license">Open Food Facts: base de dados sob Open Database License (ODbL 1.0) e conteúdos individuais sob Database Contents License (DbCL 1.0). As imagens de produtos podem ter licença própria; a aplicação não as incorpora ao banco nutricional.</p><div class="diet-source-links"><a href="https://world.openfoodfacts.org/" target="_blank" rel="noopener noreferrer">Open Food Facts</a><a href="https://openfoodfacts.github.io/documentation/" target="_blank" rel="noopener noreferrer">Documentação da API</a><a href="https://opendatacommons.org/licenses/odbl/1-0/" target="_blank" rel="noopener noreferrer">ODbL 1.0</a><a href="https://opendatacommons.org/licenses/dbcl/1-0/" target="_blank" rel="noopener noreferrer">DbCL 1.0</a></div></article>
  <article class="diet-source-credit-item"><h3>Referências complementares</h3><p>O MapaNutri identifica o USDA FoodData Central como referência de medidas caseiras em sua compilação. O USDA disponibiliza seus dados sob CC0 1.0. A TBCA/USP é uma referência científica adicional para consulta e conferência; a reprodução de seus dados possui restrições próprias, por isso não é copiada integralmente para o catálogo local.</p><div class="diet-source-links"><a href="https://fdc.nal.usda.gov/" target="_blank" rel="noopener noreferrer">USDA FoodData Central · CC0</a><a href="https://fcf.usp.br/tbca/" target="_blank" rel="noopener noreferrer">TBCA · USP</a><a href="https://creativecommons.org/publicdomain/zero/1.0/" target="_blank" rel="noopener noreferrer">CC0 1.0</a></div></article>
  <article class="diet-source-credit-item diet-disclaimer-item"><h3>Aviso importante sobre saúde e alimentação</h3><p>Os valores nutricionais e as sugestões de alimentação geradas pelo Meu Treino têm finalidade exclusivamente informativa e educativa. São estimativas calculadas a partir das informações disponíveis nas fontes consultadas e não constituem avaliação médica, diagnóstico, prescrição ou tratamento nutricional.</p><p>As sugestões não substituem a avaliação individual de um médico ou nutricionista. Para uma dieta adequada às suas necessidades, objetivos, histórico e condições de saúde, consulte um médico e um nutricionista, especialmente em caso de doenças, uso de medicamentos, gestação, alergias ou restrições alimentares.</p><p>O Google e outros mecanismos de busca servem apenas para localizar páginas. O resultado da busca, isoladamente, não é uma fonte nutricional: ao cadastrar manualmente um alimento ou produto, informe o fabricante, o rótulo ou a publicação original consultada. Cada registro exibe sua origem e, quando informado, o link e a data de consulta. Registros colaborativos devem ser tratados como referência até a conferência da embalagem.</p><div class="diet-source-links"><a href="https://www.gov.br/anvisa/pt-br/assuntos/alimentos/rotulagem" target="_blank" rel="noopener noreferrer">ANVISA · rotulagem nutricional</a></div></article>
  <div class="app-dialog-actions"><button type="button" class="primary-btn app-dialog-confirm">Fechar</button></div>
 </section>`;
 document.body.append(modal);requestAnimationFrame(()=>modal.classList.add('is-visible'));
 const close=()=>closeAppDialog(modal);modal.querySelector('.modal-close').onclick=close;modal.querySelector('.app-dialog-confirm').onclick=close;
 modal.addEventListener('click',event=>{if(event.target===modal)close();});
}

function openWorkoutSourcesModal(){
 const modal=document.createElement('div');modal.className='app-modal app-dialog-overlay diet-sources-modal workout-sources-modal';
 modal.innerHTML=`<section class="modal-sheet diet-sources-sheet" role="dialog" aria-modal="true" aria-label="Fontes e créditos do treino">
  <div class="modal-head"><div><small>MEU TREINO · TREINAMENTO</small><h2>Fontes e créditos</h2></div><button type="button" class="modal-close" aria-label="Fechar">×</button></div>
  <article class="diet-source-credit-item"><h3>Biblioteca de exercícios</h3><p>As fichas, a organização por grupos musculares e os textos de apoio são mantidos no catálogo interno do Meu Treino. As imagens têm finalidade demonstrativa: não avaliam a execução individual e podem não representar todas as variações, amplitudes ou adaptações necessárias.</p><p>Use as orientações como referência inicial e ajuste a execução ao equipamento disponível, à mobilidade, à experiência e às instruções do profissional que acompanha seu treinamento.</p></article>
  <article class="diet-source-credit-item"><h3>Estimativa de gasto energético</h3><p>Ao registrar a conclusão do treino, a estimativa utiliza o peso corporal do Perfil, a duração informada e a categoria de intensidade selecionada em equivalentes metabólicos (MET). O cálculo de calorias totais segue a conversão MET × 3,5 × peso (kg) ÷ 200 × minutos. Para exibir calorias ativas, o aplicativo desconta o equivalente a 1 MET de repouso. O resultado é aproximado e não representa uma medição individual.</p><p>Como referência para os valores de atividades e treinamento resistido, foi consultado o <em>2024 Adult Compendium of Physical Activities</em>, que apresenta valores MET para diferentes intensidades e modalidades.</p><div class="diet-source-links"><a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC10818145/" target="_blank" rel="noopener noreferrer">Compendium 2024 · publicação científica</a><a href="https://pacompendium.com/" target="_blank" rel="noopener noreferrer">Adult Compendium · tabela de atividades</a></div></article>
  <article class="diet-source-credit-item"><h3>Princípios de treinamento resistido</h3><p>Como referência complementar sobre treinamento de força, individualização e adaptação do volume e da intensidade, consulte o posicionamento do American College of Sports Medicine (ACSM) sobre prescrição de treinamento resistido para função muscular, hipertrofia e desempenho físico em adultos saudáveis, publicado em 2026. As recomendações científicas não substituem uma avaliação individual.</p><div class="diet-source-links"><a href="https://acsm.org/resistance-training-guidelines-update-2026/" target="_blank" rel="noopener noreferrer">ACSM · atualização das diretrizes de 2026</a><a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC12965823/" target="_blank" rel="noopener noreferrer">ACSM · revisão científica</a></div></article>
  <article class="diet-source-credit-item diet-disclaimer-item"><h3>Aviso importante sobre saúde e exercício</h3><p>Os treinos, exercícios e estimativas apresentados pelo Meu Treino têm finalidade informativa e educativa. Não constituem avaliação física, diagnóstico, tratamento ou prescrição individual de exercícios.</p><p>Antes de iniciar ou intensificar a rotina, consulte um profissional de educação física habilitado para avaliar a técnica, selecionar cargas e adaptar o programa aos seus objetivos e condições. Em caso de doença, lesão, dor persistente, sintomas ou restrições de saúde, procure também orientação de um profissional de saúde.</p></article>
  <div class="app-dialog-actions"><button type="button" class="primary-btn app-dialog-confirm">Fechar</button></div>
 </section>`;
 document.body.append(modal);requestAnimationFrame(()=>modal.classList.add('is-visible'));
 const close=()=>closeAppDialog(modal);modal.querySelector('.modal-close').onclick=close;modal.querySelector('.app-dialog-confirm').onclick=close;
 modal.addEventListener('click',event=>{if(event.target===modal)close();});
}

function toggleDietMealConsumed(mealId,snapshot={}){
 const date=localDateValue();if(!dietConsumptionLog||typeof dietConsumptionLog!=='object')dietConsumptionLog={};if(!dietConsumptionLog[date])dietConsumptionLog[date]={};
 if(dietConsumptionLog[date][mealId])delete dietConsumptionLog[date][mealId];else{
  const data=typeof snapshot==='number'?{kcal:snapshot}:snapshot||{};
  dietConsumptionLog[date][mealId]={kcal:Math.max(0,Number(data.kcal)||0),p:Math.max(0,Number(data.p)||0),c:Math.max(0,Number(data.c)||0),f:Math.max(0,Number(data.f)||0),nutrients:data.nutrients&&typeof data.nutrients==='object'?JSON.parse(JSON.stringify(data.nutrients)):{},mealLabel:String(data.mealLabel||''),optionName:String(data.optionName||''),items:Array.isArray(data.items)?data.items.map(item=>({name:String(item.name||''),grams:Math.max(0,Number(item.grams)||0),unit:item.unit==='ml'?'ml':'g',kcal:Math.max(0,Number(item.kcal)||0),p:Math.max(0,Number(item.p)||0),c:Math.max(0,Number(item.c)||0),f:Math.max(0,Number(item.f)||0)})):[],recordedAt:new Date().toISOString()};
 }
 if(!Object.keys(dietConsumptionLog[date]).length)delete dietConsumptionLog[date];
 localStorage.setItem('dietConsumptionLogV1',JSON.stringify(dietConsumptionLog));
}
function activityRows(){
 const workouts=activityLog.map((row,sourceIndex)=>({...row,sourceIndex,recordType:'workout',name:workoutDisplayName({name:row.name||getWorkout(row.workoutId)?.name||'Treino'}),sourceLabel:'Musculação',durationMinutes:Number(row.durationMinutes)||0}));
 const legacyRuns=runLog.map((row,sourceIndex)=>({...row,sourceIndex,recordType:'legacy-run',activityType:'corrida',name:'Corrida',durationMinutes:Math.round((Number(row.durationSeconds)||0)/60),sourceLabel:'Corrida'}));
 const free=freeActivityLog.map((row,sourceIndex)=>({...row,sourceIndex,recordType:'free-activity',name:row.name||activityTypeLabel(row.activityType),sourceLabel:activityTypeLabel(row.activityType),durationMinutes:Number(row.durationMinutes)||0}));
 return [...workouts,...legacyRuns,...free].sort((a,b)=>String(b.date).localeCompare(String(a.date)));
}
function exerciseSnapshotForWorkout(row){
 return Array.isArray(row?.exerciseSnapshot)?row.exerciseSnapshot:[];
}
function workoutExerciseSnapshot(item){
 const completedSets=checks[item.uid]||[],saved=setDetails[item.uid]||{},expected=Math.max(1,Number(effectiveSeries(item))||1);
 const cardio=isCardioExercise(item);
 const sets=cardio?[]:Array.from({length:expected},(_,index)=>{
  const detail=saved[index];
  if(!completedSets.includes(index)&&!detail)return null;
  return {series:index+1,reps:String(detail?.reps||effectiveReps(item)||''),load:detail&&Object.prototype.hasOwnProperty.call(detail,'load')?detail.load:(exerciseLoads[item.uid]??null),bodyweight:detail?.bodyweight===true||item.bodyweight===true};
 }).filter(Boolean);
 const cardioDetails=saved[0]&&cardio?JSON.parse(JSON.stringify(saved[0])):null;
 return {uid:String(item.uid||''),name:String(item.name||'Exercício'),series:expected,reps:cardio?'':String(effectiveReps(item)||''),kind:String(item.kind||''),bodyweight:Boolean(item.bodyweight),sets,cardioDetails};
}
function activityDayDetailsMarkup(date,rows,{includeMeals=false}={}){
 const dayRows=(rows||activityRows()).filter(row=>activityDateKey(row.date)===date);
 const meals=includeMeals?(dietConsumptionByDate().get(date)?.meals||[]):[];
 const mealMarkup=meals.length?meals.map(record=>dietConsumptionMealDetailsMarkup(date,record,{showDelete:true})).join(''):'<p class="note">Nenhuma refeição consumida foi registrada nesta data.</p>';
 const activityMarkup=dayRows.length?dayRows.map(row=>{
  const isWorkout=row.recordType==='workout',exerciseRows=isWorkout?exerciseSnapshotForWorkout(row):[];
  const deleteButton=`<button type="button" class="danger-icon-btn history-delete-btn day-detail-history-delete" data-history-delete-type="${escapeHtml(row.recordType)}" data-history-delete-index="${Number(row.sourceIndex)}" aria-label="Excluir ${escapeHtml(row.name||row.sourceLabel||'registro')}">×</button>`;
  const exerciseMarkup=isWorkout?(exerciseRows.length?`<div class="day-detail-exercise-list">${exerciseRows.map(item=>{
   const setRows=Array.isArray(item.sets)?item.sets:[];
   const setMarkup=setRows.length?`<div class="day-detail-set-list">${setRows.map(set=>{const load=Number(set.load)>0?`${Number(set.load).toLocaleString('pt-BR',{maximumFractionDigits:2})} kg`:set.bodyweight?'Peso corporal':'';return `<small>Série ${Number(set.series)||'—'} · ${escapeHtml(String(set.reps||'—'))}${load?` · ${escapeHtml(load)}`:''}</small>`;}).join('')}</div>`:'';
   const summary=item.kind==='cardio'?'':`${item.series?`${Number(item.series)} séries`:''}${item.reps?` · ${escapeHtml(String(item.reps))}`:''}`;
   const cardio=item.cardioDetails&&typeof item.cardioDetails==='object'?item.cardioDetails:null;
   const cardioFields=cardio?[['durationMinutes','Duração',' min'],['distanceKm','Distância',' km'],['speedKmh','Velocidade',' km/h'],['incline','Inclinação','%'],['floors','Andares',''],['level','Nível',''],['resistance','Resistência','']].filter(([key])=>cardio[key]!==undefined&&cardio[key]!==null&&String(cardio[key]).trim()!=='').map(([key,label,unit])=>`<small>${label}: ${escapeHtml(String(cardio[key]))}${unit}</small>`).join(''):'';
   return `<div class="day-detail-exercise"><span><strong>${escapeHtml(item.name||'Exercício')}</strong>${summary?`<small>${summary}</small>`:''}${setMarkup}${cardioFields?`<div class="day-detail-cardio-list">${cardioFields}</div>`:''}</span></div>`;
  }).join('')}</div>`:(`<p class="note">Este treino foi registrado antes do histórico detalhado. A ficha daquele dia não foi salva, então não é possível recuperar com segurança os exercícios executados.</p>`)):`<div class="day-detail-activity-meta">${Number(row.durationMinutes)>0?`<span>Duração: ${Number(row.durationMinutes)} min</span>`:''}${Number(row.distanceKm)>0?`<span>Distância: ${Number(row.distanceKm).toLocaleString('pt-BR',{maximumFractionDigits:2})} km</span>`:''}${Number(row.speedKmh)>0?`<span>Velocidade: ${Number(row.speedKmh).toLocaleString('pt-BR',{maximumFractionDigits:1})} km/h</span>`:''}${row.environment?`<span>${row.environment==='equipment'?'Equipamento':'Ao ar livre'}</span>`:''}${row.equipment?`<span>${escapeHtml(row.equipment)}</span>`:''}</div>${row.notes?`<p class="note">${escapeHtml(row.notes)}</p>`:''}`;
  return `<article class="day-detail-activity-card"><div class="day-detail-activity-head"><div class="day-detail-activity-head-copy"><strong>${escapeHtml(row.name||row.sourceLabel||'Atividade')}</strong><span>${row.sourceLabel||'Atividade'} · ${Number(row.durationMinutes)||0} min · ${row.caloriesActive==null?'—':formatKcal(row.caloriesActive)}</span></div>${deleteButton}</div>${exerciseMarkup}</article>`;
 }).join(''):'<p class="note">Nenhum treino ou atividade foi registrado nesta data.</p>';
 return `${includeMeals?`<section class="day-detail-section"><h3>Refeições consumidas</h3>${mealMarkup}</section>`:''}<section class="day-detail-section"><h3>${includeMeals?'Treinos e atividades':'Registros do dia'}</h3>${activityMarkup}</section>`;
}
function openActivityDayDetailsModal(date,{includeMeals=true,rows=activityRows(),onDataChange=null}={}){
 const modal=document.createElement('div');modal.className='app-modal app-dialog-overlay activity-day-details-modal';
 modal.innerHTML=`<section class="modal-sheet app-dialog-sheet activity-day-details-sheet" role="dialog" aria-modal="true" aria-label="Detalhes de ${escapeHtml(historyDateLabel(date))}"><div class="modal-head"><div><small>HISTÓRICO DIÁRIO</small><h2>Detalhes do dia</h2><p class="note">${escapeHtml(historyDateLabel(date))}</p></div><button type="button" class="modal-close" aria-label="Fechar">×</button></div><div class="activity-day-details-content">${activityDayDetailsMarkup(date,rows,{includeMeals})}</div><div class="app-dialog-actions"><button type="button" class="primary-btn app-dialog-confirm">Fechar</button></div></section>`;
 document.body.append(modal);requestAnimationFrame(()=>modal.classList.add('is-visible'));
 const close=()=>closeAppDialog(modal);modal.querySelector('.modal-close').onclick=close;modal.querySelector('.app-dialog-confirm').onclick=close;modal.addEventListener('click',event=>{if(event.target===modal)close();});
 const refresh=()=>{if(typeof onDataChange==='function')onDataChange();renderHome();};
 modal.querySelectorAll('[data-history-delete-type]').forEach(button=>button.onclick=()=>{
  const type=button.dataset.historyDeleteType,index=Number(button.dataset.historyDeleteIndex);
  const source=type==='workout'?activityLog:type==='free-activity'?freeActivityLog:type==='legacy-run'?runLog:null;
  const record=source?.[index];if(!record||!Number.isInteger(index))return;
  const label=type==='workout'?(record.name||getWorkout(record.workoutId)?.name||'treino'):type==='legacy-run'?'corrida':(record.name||activityTypeLabel(record.activityType));
  showAppDialog({title:'Excluir registro do histórico?',message:`${label} de ${dateLabel(record.date)} será removido do histórico e dos indicadores relacionados.`,confirmLabel:'Excluir',cancelLabel:'Manter',onConfirm:()=>{
   source.splice(index,1);localStorage.setItem(type==='workout'?'activityLogV1':type==='legacy-run'?'runLogV1':'freeActivityLogV1',JSON.stringify(source));
   close();refresh();showAppToast('Registro removido do histórico.','success');
  }});
 });
 modal.querySelectorAll('[data-history-delete-meal]').forEach(button=>button.onclick=()=>{
  const mealId=button.dataset.historyDeleteMeal,mealDate=button.dataset.historyDeleteDate,record=dietConsumptionLog?.[mealDate]?.[mealId];if(!record)return;
  const label=dietConsumptionMealLabel({...record,mealId});
  showAppDialog({title:'Excluir refeição do histórico?',message:`${label} de ${dateLabel(mealDate)} será removida dos totais nutricionais e do comparativo energético.`,confirmLabel:'Excluir',cancelLabel:'Manter',onConfirm:()=>{
   if(dietConsumptionLog?.[mealDate]){delete dietConsumptionLog[mealDate][mealId];if(!Object.keys(dietConsumptionLog[mealDate]).length)delete dietConsumptionLog[mealDate];}
   localStorage.setItem('dietConsumptionLogV1',JSON.stringify(dietConsumptionLog));close();refresh();showAppToast('Registro alimentar removido.','success');
  }});
 });
}
function energyDailyValues(date){
 const intake=hasDietConsumption(date)?consumedDietCalories(date):null;
 const rows=activityRows().filter(row=>activityDateKey(row.date)===date);
 const active=rows.reduce((sum,row)=>sum+(Number(row.caloriesActive)||0),0);
 const isPastOrToday=date<=localDateValue(),basal=isPastOrToday?basalCaloriesEstimate():null;
 return {intake,active,basal,total:basal!==null?basal+active:null,rows};
}
function historyDateNavigationMarkup(date,kind){
 const today=localDateValue(),previous=shiftLocalDate(date,-1),next=shiftLocalDate(date,1);
 const title=kind==='energy'?'GASTO CALÓRICO':'CALORIAS INGERIDAS';
 return `<div class="history-date-navigation"><button type="button" class="setting-btn" data-history-day-shift="-1" data-history-kind="${kind}" aria-label="Dia anterior">‹</button><strong>${escapeHtml(historyDateLabel(date))}</strong><button type="button" class="setting-btn" data-history-day-shift="1" data-history-kind="${kind}" aria-label="Próximo dia" ${next>today?'disabled':''}>›</button><button type="button" class="setting-btn energy-date-trigger" data-history-date-trigger="${kind}">Consultar data · ${dateInputDisplay(date)}</button></div>`;
}
function bindHistoryDateNavigation(container,kind,date,setter){
 container.querySelectorAll(`[data-history-day-shift][data-history-kind="${kind}"]`).forEach(button=>button.onclick=()=>{const next=shiftLocalDate(date,Number(button.dataset.historyDayShift));if(next<=localDateValue()){setter(next);if(kind==='energy')renderEnergyDetail();else renderIntakeDetail();}});
 const trigger=container.querySelector(`[data-history-date-trigger="${kind}"]`);
 if(trigger)trigger.onclick=()=>openStandardDatePicker({subtitle:kind==='energy'?'HISTÓRICO DE GASTO CALÓRICO':'HISTÓRICO DE CALORIAS INGERIDAS',title:'Consultar data',selectedDate:date,maxDate:localDateValue(),trigger,onSelect:value=>{setter(value);if(kind==='energy')renderEnergyDetail();else renderIntakeDetail();}});
}
function renderEnergyDetail(){
 const points=energyComparisonWeek(selectedEnergyDate),sunday=weekStartSunday(selectedEnergyDate),saturday=new Date(sunday);saturday.setDate(saturday.getDate()+6);
 const currentSunday=weekStartSunday(localDateValue()),nextWeek=new Date(sunday);nextWeek.setDate(nextWeek.getDate()+7);
 const fmt=new Intl.DateTimeFormat('pt-BR',{day:'2-digit',month:'short'}),range=`${fmt.format(sunday).replace('.','')} – ${fmt.format(saturday).replace('.','')}`;
 const selected=energyDailyValues(selectedEnergyDate),dayCards=points.map(point=>{
  const values=energyDailyValues(point.date),hasActivity=values.rows.length>0;
  if(!hasActivity)return `<article class="energy-history-day history-day-empty"><div><strong>${escapeHtml(historyDateLabel(point.date))}</strong><small>Sem treino ou atividade</small></div><span class="energy-day-baseline">${values.basal===null?'—':formatKcal(values.total)}</span></article>`;
  return `<article class="energy-history-day"><div class="energy-history-day-head"><div><strong>${escapeHtml(historyDateLabel(point.date))}</strong><small>${values.rows.length} treino(s)/atividade(s)</small></div><button type="button" class="energy-day-detail-btn" data-energy-day-details="${point.date}">Ver detalhes</button></div><div class="energy-history-day-values"><span><span>Ativas</span><b>${formatKcal(values.active)}</b></span><span><span>Basal</span><b>${values.basal===null?'—':formatKcal(values.basal)}</b></span><span><span>Gasto total</span><b>${values.total===null?'—':formatKcal(values.total)}</b></span></div></article>`;
 }).join('');
 extraView.innerHTML=`<div class="view-heading"><small>MEU PROGRESSO</small><h2>Histórico de gasto calórico</h2><p>Consulte o gasto ativo dos treinos e atividades, o metabolismo basal estimado e o gasto total de cada dia.</p></div><div class="view-card energy-detail-summary">${historyDateNavigationMarkup(selectedEnergyDate,'energy')}<div class="stat-grid energy-daily-totalizers"><div class="stat"><strong>${selected.basal===null?'—':formatKcal(selected.active)}</strong><span>Gasto ativo</span></div><div class="stat"><strong>${selected.basal===null?'—':formatKcal(selected.basal)}</strong><span>Metabolismo basal</span></div><div class="stat energy-daily-total"><strong>${selected.total===null?'—':formatKcal(selected.total)}</strong><span>Gasto energético total</span></div></div><p class="note">O gasto total soma o metabolismo basal estimado com as calorias ativas de treinos e atividades registradas. O basal é calculado com os dados atuais do Perfil e não representa uma medição histórica.</p></div><div class="view-card energy-detail-list"><div class="energy-history-week-heading"><div><h3>Outros dias da semana</h3><p class="note">${range} · domingo a sábado</p></div><div class="energy-history-week-nav"><button type="button" class="setting-btn" data-energy-history-week-shift="-7" aria-label="Semana anterior">‹</button><button type="button" class="setting-btn" data-energy-history-week-shift="7" aria-label="Próxima semana" ${nextWeek>currentSunday?'disabled':''}>›</button></div></div><div class="energy-history-days">${dayCards}</div></div><button type="button" class="setting-btn history-back-btn" data-energy-back>Voltar ao progresso</button>`;
 extraView.querySelector('[data-energy-back]').onclick=()=>showMain('progresso');
 extraView.querySelectorAll('[data-energy-history-week-shift]').forEach(button=>button.onclick=()=>{const next=shiftLocalDate(selectedEnergyDate,Number(button.dataset.energyHistoryWeekShift));selectedEnergyDate=next>localDateValue()?localDateValue():next;renderEnergyDetail();});
 extraView.querySelectorAll('[data-energy-day-details]').forEach(button=>button.onclick=()=>openActivityDayDetailsModal(button.dataset.energyDayDetails,{includeMeals:true,rows:activityRows(),onDataChange:renderEnergyDetail}));
 bindHistoryDateNavigation(extraView,'energy',selectedEnergyDate,value=>{selectedEnergyDate=value;});
}
function renderIntakeDetail(){
 const groups=dietConsumptionByDate(),date=selectedIntakeDate,selected=groups.get(date),sunday=weekStartSunday(date),saturday=new Date(sunday);saturday.setDate(saturday.getDate()+6);
 const currentSunday=weekStartSunday(localDateValue()),nextWeek=new Date(sunday);nextWeek.setDate(nextWeek.getDate()+7);
 const fmt=new Intl.DateTimeFormat('pt-BR',{day:'2-digit',month:'short'}),range=`${fmt.format(sunday).replace('.','')} – ${fmt.format(saturday).replace('.','')}`;
 const dayButtons=Array.from({length:7},(_,index)=>{const d=new Date(sunday);d.setDate(d.getDate()+index);const key=localDateValue(d),day=groups.get(key),isFuture=key>localDateValue();return `<button type="button" class="energy-day-select ${key===date?'selected':''}" data-intake-date="${key}" aria-pressed="${key===date}" ${isFuture?'disabled':''}><strong>${['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'][index]}</strong><small>${localDateLabelShort(key)}</small></button>`;}).join('');
 const meals=selected?.meals||[];
 const mealRows=meals.length?meals.map(record=>{const label=dietConsumptionMealLabel(record),outside=record.outOfDiet===true?'<small class="diet-outside-meal-badge">Fora da dieta</small>':'';return `<article class="diet-intake-history-meal intake-daily-meal"><div class="diet-intake-history-meal-main"><strong>${escapeHtml(label)}</strong>${outside}<b>${formatKcal(record.kcal)}</b></div><div class="diet-history-meal-actions"><button type="button" class="diet-history-detail-btn" data-intake-meal-details="${escapeHtml(record.mealId)}">Ver detalhes</button><button type="button" class="danger-icon-btn history-delete-btn" data-intake-delete-meal="${escapeHtml(record.mealId)}" aria-label="Excluir ${escapeHtml(label)}">×</button></div></article>`;}).join(''):'<div class="workout-history-empty"><strong>Nenhuma refeição registrada neste dia</strong><p>As refeições marcadas como consumidas, incluindo registros fora da dieta, aparecerão aqui.</p></div>';
 const macros=[['Proteínas',selected?.p||0],['Carboidratos',selected?.c||0],['Gorduras',selected?.f||0]].map(([label,value])=>`<span>${label}<b>${dietRound(value,1)} g</b></span>`).join('');
 extraView.innerHTML=`<div class="view-heading"><small>MEU PROGRESSO</small><h2>Histórico de calorias ingeridas</h2><p>Consulte o total diário, as refeições consumidas e os alimentos registrados em cada uma.</p></div><div class="view-card intake-daily-summary">${historyDateNavigationMarkup(date,'intake')}<div class="stat-grid"><div class="stat"><strong>${formatKcal(selected?.kcal||0)}</strong><span>Total ingerido</span></div><div class="stat"><strong>${meals.length}</strong><span>Refeições registradas</span></div></div><div class="diet-intake-macro-summary">${macros}</div></div><div class="view-card intake-daily-history"><div class="energy-history-week-heading"><div><h3>Refeições do dia</h3><p class="note">${range} · domingo a sábado</p></div><div class="energy-history-week-nav"><button type="button" class="setting-btn" data-intake-week-shift="-7" aria-label="Semana anterior">‹</button><button type="button" class="setting-btn" data-intake-week-shift="7" aria-label="Próxima semana" ${nextWeek>currentSunday?'disabled':''}>›</button></div></div><div class="energy-day-selector intake-day-selector">${dayButtons}</div><div class="diet-intake-history-meals">${mealRows}</div></div><button type="button" class="setting-btn history-back-btn" data-intake-back>Voltar ao progresso</button>`;
 extraView.querySelector('[data-intake-back]').onclick=()=>showMain('progresso');
 extraView.querySelectorAll('[data-intake-date]').forEach(button=>button.onclick=()=>{selectedIntakeDate=button.dataset.intakeDate;renderIntakeDetail();});
 extraView.querySelectorAll('[data-intake-week-shift]').forEach(button=>button.onclick=()=>{const next=shiftLocalDate(selectedIntakeDate,Number(button.dataset.intakeWeekShift));selectedIntakeDate=next>localDateValue()?localDateValue():next;renderIntakeDetail();});
 extraView.querySelectorAll('[data-intake-meal-details]').forEach(button=>button.onclick=()=>{const record=(dietConsumptionByDate().get(selectedIntakeDate)?.meals||[]).find(item=>String(item.mealId)===String(button.dataset.intakeMealDetails));if(record)openDietConsumptionMealDetailsModal(selectedIntakeDate,record);});
 extraView.querySelectorAll('[data-intake-delete-meal]').forEach(button=>button.onclick=()=>{const mealId=button.dataset.intakeDeleteMeal,record=dietConsumptionLog?.[selectedIntakeDate]?.[mealId];if(!record)return;const label=dietConsumptionMealLabel({...record,mealId});showAppDialog({title:'Excluir refeição do histórico?',message:`${label} de ${dateLabel(selectedIntakeDate)} será removida dos totais nutricionais e do comparativo energético.`,confirmLabel:'Excluir',cancelLabel:'Manter',onConfirm:()=>{if(dietConsumptionLog?.[selectedIntakeDate]){delete dietConsumptionLog[selectedIntakeDate][mealId];if(!Object.keys(dietConsumptionLog[selectedIntakeDate]).length)delete dietConsumptionLog[selectedIntakeDate];}localStorage.setItem('dietConsumptionLogV1',JSON.stringify(dietConsumptionLog));renderIntakeDetail();renderHome();showAppToast('Registro alimentar removido.','success');}});});
 bindHistoryDateNavigation(extraView,'intake',selectedIntakeDate,value=>{selectedIntakeDate=value;});
}
function renderWeeklyDetail(){
 const start=weekStartSunday(selectedProgressWeekDate||localDateValue()),end=new Date(start);end.setDate(end.getDate()+7);const currentSunday=weekStartSunday(localDateValue());
 const parseDate=value=>{if(!value)return null;const raw=String(value);const d=/^\d{4}-\d{2}-\d{2}$/.test(raw)?new Date(`${raw}T12:00:00`):new Date(raw);return Number.isNaN(d.getTime())?null:d;};
 const inPeriod=row=>{const d=parseDate(row.date);return !!d&&d>=start&&d<end;};
 const rows=activityRows().filter(inPeriod),workouts=rows.filter(row=>row.recordType==='workout'),activities=rows.filter(row=>row.recordType!=='workout');
 const intake=dietConsumptionRecords().filter(row=>row.date>=localDateValue(start)&&row.date<localDateValue(end)).reduce((sum,row)=>sum+(Number(row.kcal)||0),0);
 const active=rows.reduce((sum,row)=>sum+(Number(row.caloriesActive)||0),0),minutes=rows.reduce((sum,row)=>sum+(Number(row.durationMinutes)||0),0),distance=activities.reduce((sum,row)=>sum+(Number(row.distanceKm)||0),0);
 const elapsedEnd=new Date(Math.min(Date.now(),end.getTime()-1));const basalDays=Math.max(0,Math.min(7,Math.floor((new Date(elapsedEnd.getFullYear(),elapsedEnd.getMonth(),elapsedEnd.getDate(),12).getTime()-start.getTime())/86400000)+1));const basal=basalCaloriesEstimate()*basalDays,total=active+basal;
 const saturday=new Date(end);saturday.setDate(saturday.getDate()-1),fmt=new Intl.DateTimeFormat('pt-BR',{day:'2-digit',month:'short'}),range=`${fmt.format(start).replace('.','')} – ${fmt.format(saturday).replace('.','')}`;
 const dayRows=Array.from({length:7},(_,index)=>{const d=new Date(start);d.setDate(d.getDate()+index);const key=localDateValue(d),items=rows.filter(row=>activityDateKey(row.date)===key),dayIntake=consumedDietCalories(key),dayActive=items.reduce((sum,row)=>sum+(Number(row.caloriesActive)||0),0),isFuture=key>localDateValue();return `<article class="period-activity-day ${items.length?'':'history-day-empty'}"><div><strong>${escapeHtml(historyDateLabel(key))}</strong><small>${items.length?`${items.length} ${items.length===1?'registro':'registros'} · ${dayIntake>0?`${formatKcal(dayIntake)} ingeridas · `:''}${formatKcal(dayActive)} ativas`:'Sem treinos ou atividades'}</small></div>${!isFuture&&items.length?`<button type="button" class="compact-detail-button" data-week-day-details="${key}">Ver detalhes</button>`:''}</article>`;}).join('');

 extraView.innerHTML=`<div class="view-heading"><small>SEU RITMO, SUA EVOLUÇÃO</small><h2>Resumo semanal</h2><p>${range}</p></div><div class="view-card period-summary-card"><div class="period-nav"><button type="button" class="setting-btn" data-week-page-shift="-7" aria-label="Semana anterior">‹</button><strong>${range}</strong><button type="button" class="setting-btn" data-week-page-shift="7" aria-label="Próxima semana" ${start>=currentSunday?'disabled':''}>›</button></div><div class="period-energy-totalizers"><div><strong>${formatKcal(intake)}</strong><span>Calorias ingeridas</span></div><div><strong>${formatKcal(total)}</strong><span>Gasto energético total</span></div></div><p class="note">Gasto ativo: ${formatKcal(active)} · Basal estimado: ${formatKcal(basal)} (${basalDays} dia(s) considerados).</p><div class="period-activity-counts"><span>${workouts.length} treinos</span><span>${activities.length} atividades livres</span><span>${Math.floor(minutes/60)}h ${Math.round(minutes%60)}min</span><span>${distance.toLocaleString('pt-BR',{maximumFractionDigits:1})} km</span></div></div><div class="view-card weekly-detail-days"><div class="period-section-head"><h3>Treinos e atividades por dia</h3><span class="muted-count">${rows.length} registro(s)</span></div>${dayRows}</div><button type="button" class="setting-btn history-back-btn" data-week-back>Voltar ao progresso</button>`;
 extraView.querySelector('[data-week-back]').onclick=()=>showMain('progresso');
 extraView.querySelectorAll('[data-week-page-shift]').forEach(button=>button.onclick=()=>{const next=shiftLocalDate(selectedProgressWeekDate,Number(button.dataset.weekPageShift));selectedProgressWeekDate=next>localDateValue()?localDateValue():next;renderWeeklyDetail();});
 extraView.querySelectorAll('[data-week-day-details]').forEach(button=>button.onclick=()=>openActivityDayDetailsModal(button.dataset.weekDayDetails,{includeMeals:true,rows:activityRows(),onDataChange:renderWeeklyDetail}));
}
function renderMonthlyDetail(){
 const rows=activityRows(),[year,month]=selectedProgressMonthKey.split('-').map(Number),start=new Date(year,month-1,1,12),end=new Date(year,month,1,12),currentKey=localDateValue().slice(0,7),lastDay=new Date(year,month,0).getDate();
 const items=rows.filter(row=>{const d=new Date(`${activityDateKey(row.date)}T12:00:00`);return !Number.isNaN(d.getTime())&&d>=start&&d<end;});
 const intake=dietConsumptionRecords().filter(row=>row.date.slice(0,7)===selectedProgressMonthKey).reduce((sum,row)=>sum+(Number(row.kcal)||0),0),active=items.reduce((sum,row)=>sum+(Number(row.caloriesActive)||0),0),minutes=items.reduce((sum,row)=>sum+(Number(row.durationMinutes)||0),0),activities=items.filter(row=>row.recordType!=='workout'),workouts=items.filter(row=>row.recordType==='workout');
 const daysElapsed=selectedProgressMonthKey>currentKey?0:selectedProgressMonthKey<currentKey?lastDay:Math.min(lastDay,new Date().getDate()),basal=basalCaloriesEstimate()*daysElapsed,total=active+basal;
 const fmtLabel=monthYearLabel(start),monthTitle=fmtLabel.charAt(0).toUpperCase()+fmtLabel.slice(1),canNext=selectedProgressMonthKey<currentKey;
 const dayGroups=new Map();items.forEach(row=>{const key=activityDateKey(row.date);if(!dayGroups.has(key))dayGroups.set(key,[]);dayGroups.get(key).push(row);});

 const daysMarkup=[...dayGroups.entries()].sort((a,b)=>b[0].localeCompare(a[0])).map(([date,dayRows])=>`<article class="period-activity-day"><div><strong>${escapeHtml(historyDateLabel(date))}</strong><small>${dayRows.length} registro(s) · ${formatKcal(dayRows.reduce((sum,row)=>sum+(Number(row.caloriesActive)||0),0))} ativas</small></div><button type="button" class="compact-detail-button" data-month-day-details="${date}">Ver detalhes</button></article>`).join('');
 extraView.innerHTML=`<div class="view-heading"><small>ACOMPANHAMENTO MENSAL</small><h2>Progresso mensal</h2><p>Resumo consolidado de ingestão, gasto e atividades.</p></div><div class="view-card period-summary-card"><div class="period-nav"><button type="button" class="setting-btn" data-month-page-shift="-1" aria-label="Mês anterior">‹</button><strong>${escapeHtml(monthTitle)}</strong><button type="button" class="setting-btn" data-month-page-shift="1" aria-label="Próximo mês" ${!canNext?'disabled':''}>›</button></div><div class="period-energy-totalizers"><div><strong>${formatKcal(intake)}</strong><span>Calorias ingeridas</span></div><div><strong>${formatKcal(total)}</strong><span>Gasto energético total</span></div></div><p class="note">Gasto ativo: ${formatKcal(active)} · Basal estimado: ${formatKcal(basal)} (${daysElapsed} dia(s) considerados).</p><div class="period-activity-counts"><span>${workouts.length} treinos</span><span>${activities.length} atividades livres</span><span>${Math.floor(minutes/60)}h ${Math.round(minutes%60)}min</span></div></div><div class="view-card monthly-history-card"><div class="period-section-head"><h3>Treinos e atividades por dia</h3><span class="muted-count">${items.length} registro(s)</span></div>${daysMarkup||'<p class="note">Nenhuma atividade diária registrada neste mês.</p>'}</div><button type="button" class="setting-btn history-back-btn" data-month-back>Voltar ao progresso</button>`;
 extraView.querySelector('[data-month-back]').onclick=()=>showMain('progresso');
 extraView.querySelectorAll('[data-month-page-shift]').forEach(button=>button.onclick=()=>{const d=new Date(year,month-1+Number(button.dataset.monthPageShift),1),key=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`;if(key<=currentKey){selectedProgressMonthKey=key;renderMonthlyDetail();}});
 extraView.querySelectorAll('[data-month-day-details]').forEach(button=>button.onclick=()=>openActivityDayDetailsModal(button.dataset.monthDayDetails,{includeMeals:true,rows:activityRows(),onDataChange:renderMonthlyDetail}));
}

const HOME_CARD_OPTIONS=[['today','Treino de hoje'],['dailyGoals','Metas diárias'],['energy','Comparativo energético'],['week','Resumo semanal'],['month','Progresso mensal'],['evolution','Peso e medidas']];
function homeCardsVisibility(){const saved=prefs.homeCardsVisibility&&typeof prefs.homeCardsVisibility==='object'?prefs.homeCardsVisibility:{};return Object.fromEntries(HOME_CARD_OPTIONS.map(([key])=>[key,saved[key]!==false]));}
function applyHomeCardsVisibility(){if(!homeView)return;const visible=homeCardsVisibility(),selectors={today:'.home-today-card',dailyGoals:'.home-daily-goals',energy:'.home-energy-card, .home-energy-comparison, [data-home-energy-card]',week:'.home-week-summary',month:'.home-month-card',evolution:'.home-evolution-combined-card'};Object.entries(selectors).forEach(([key,selector])=>homeView.querySelectorAll(selector).forEach(node=>node.hidden=!visible[key]));let button=homeView.querySelector('[data-home-personalize]');if(!button){button=document.createElement('button');button.type='button';button.className='primary-btn home-personalize-button';button.dataset.homePersonalize='';button.textContent='Personalizar tela inicial';homeView.append(button);}button.onclick=openHomePersonalizationModal;}
function openHomePersonalizationModal(){const selected=homeCardsVisibility(),modal=document.createElement('div');modal.className='app-modal app-dialog-overlay home-personalization-modal';modal.innerHTML='<section class="modal-sheet app-dialog-sheet home-personalization-sheet" role="dialog" aria-modal="true" aria-label="Personalizar tela inicial"><div class="modal-head"><div><small>MINHA TELA INICIAL</small><h2>Personalizar cards</h2></div><button type="button" class="modal-close" aria-label="Fechar">×</button></div><p class="note">Escolha quais cards deseja exibir na tela inicial. As telas internas e os dados continuam disponíveis.</p><div class="home-personalization-list">'+HOME_CARD_OPTIONS.map(([key,label])=>'<label class="home-card-option"><span class="home-card-option-label">'+label+'</span><input type="checkbox" data-home-card-option="'+key+'" '+(selected[key]?'checked':'')+'><span class="home-card-option-switch" aria-hidden="true"></span></label>').join('')+'</div><div class="app-dialog-actions"><button type="button" class="app-dialog-cancel">Cancelar</button><button type="button" class="primary-btn app-dialog-confirm">Salvar preferências</button></div></section>';document.body.append(modal);requestAnimationFrame(()=>modal.classList.add('is-visible'));const close=()=>closeAppDialog(modal);modal.querySelector('.modal-close').onclick=close;modal.querySelector('.app-dialog-cancel').onclick=close;modal.addEventListener('click',e=>{if(e.target===modal)close();});modal.querySelector('.app-dialog-confirm').onclick=()=>{const next={...homeCardsVisibility()};modal.querySelectorAll('[data-home-card-option]').forEach(input=>next[input.dataset.homeCardOption]=input.checked);prefs.homeCardsVisibility=next;savePrefs();close();renderHome();showAppToast('Tela inicial personalizada.','success');};}
function renderHome(){
 const now=new Date();
 const done=completed.filter(id=>workouts.some(w=>w.id===id)).length;
 const planContext=planDayContext(now);
 const todayWorkout=planContext.active?getWorkout(weekSchedule[planContext.weekdayIndex]):null;
 const todayWorkoutCompleted=!!todayWorkout&&(workoutCompletedToday(todayWorkout.id,localDateValue(now))||completed.some(id=>String(id)===String(todayWorkout.id)));
 const todayIsRest=planContext.active&&!todayWorkout;
 const percent=workouts.length?Math.round(done/workouts.length*100):0;
 const weightPoints=weightLog.slice(-12).map(item=>({x:`S${item.week}`,y:item.weight}));
 const lastWeight=weightLog.length?weightLog[weightLog.length-1].weight:bodyProfile.weight;
 const firstWeight=weightLog.length?weightLog[0].weight:bodyProfile.weight;
 const weightDelta=weightLog.length>1?lastWeight-firstWeight:0;
 const measureOptions=PROGRESS_MEASURE_KEYS;
 if(!measureOptions.some(([key])=>key===selectedMeasure)){selectedMeasure='abdomen';localStorage.setItem('measureMetricSelectedV1',JSON.stringify(selectedMeasure));}
 const measurePoints=measureLog.filter(row=>Number(row[selectedMeasure])>0).slice(-12).map(row=>({x:`S${row.week}`,y:Number(row[selectedMeasure])}));
 const firstMeasure=measurePoints.length?measurePoints[0].y:0;
 const lastMeasure=measurePoints.length?measurePoints[measurePoints.length-1].y:0;
 const measureDelta=measurePoints.length>1?lastMeasure-firstMeasure:0;
 const parseActivityDate=value=>{
  if(!value)return null;
  const raw=String(value);
  let date;
  if(/^\d{4}-\d{2}-\d{2}$/.test(raw)){const [y,m,d]=raw.split('-').map(Number);date=new Date(y,m-1,d,12,0,0);}
  else date=new Date(raw);
  return Number.isNaN(date.getTime())?null:date;
 };
 const weekSunday=new Date(now);weekSunday.setHours(0,0,0,0);weekSunday.setDate(weekSunday.getDate()-weekSunday.getDay());
 const weekSaturday=new Date(weekSunday);weekSaturday.setDate(weekSaturday.getDate()+6);
 const monthStart=new Date(now.getFullYear(),now.getMonth(),1);
 const within=(row,start,end)=>{const d=parseActivityDate(row.date);return !!d&&d>=start&&d<end;};
 const weekEndExclusive=new Date(weekSunday);weekEndExclusive.setDate(weekEndExclusive.getDate()+7);
 const monthEndExclusive=new Date(now.getFullYear(),now.getMonth()+1,1);
 const weekWorkouts=activityLog.filter(row=>within(row,weekSunday,weekEndExclusive));
 const weekActivities=[...runLog,...freeActivityLog].filter(row=>within(row,weekSunday,weekEndExclusive));
 const monthWorkouts=activityLog.filter(row=>within(row,monthStart,monthEndExclusive));
 const monthActivities=[...runLog,...freeActivityLog].filter(row=>within(row,monthStart,monthEndExclusive));
 const weekCalories=[...weekWorkouts,...weekActivities].reduce((sum,row)=>sum+(Number(row.caloriesActive)||0),0);
 const weekIntake=dietConsumptionRecords().filter(row=>row.date>=localDateValue(weekSunday)&&row.date<localDateValue(weekEndExclusive)).reduce((sum,row)=>sum+(Number(row.kcal)||0),0);
 const weekElapsedDays=Math.max(0,Math.min(7,Math.floor((new Date(Math.min(Date.now(),weekEndExclusive.getTime()-1)).setHours(12,0,0,0)-weekSunday.getTime())/86400000)+1));
 const weekTotalBurn=weekCalories+basalCaloriesEstimate()*weekElapsedDays;
 const weekDistance=weekActivities.reduce((sum,row)=>sum+(Number(row.distanceKm)||0),0);
 const weekMinutes=weekWorkouts.reduce((sum,row)=>sum+(Number(row.durationMinutes)||0),0)+weekActivities.reduce((sum,row)=>sum+(Number(row.durationMinutes)||((Number(row.durationSeconds)||0)/60)),0);
 const monthCalories=[...monthWorkouts,...monthActivities].reduce((sum,row)=>sum+(Number(row.caloriesActive)||0),0);
 const monthIntake=dietConsumptionRecords().filter(row=>row.date.slice(0,7)===localDateValue().slice(0,7)).reduce((sum,row)=>sum+(Number(row.kcal)||0),0);
 const monthElapsedDays=new Date().getDate();
 const monthTotalBurn=monthCalories+basalCaloriesEstimate()*monthElapsedDays;
 const monthDistance=monthActivities.reduce((sum,row)=>sum+(Number(row.distanceKm)||0),0);
 const monthGoal=Math.max(1,(Number(prefs.days)||4)*4);
 const monthPercent=Math.min(100,Math.round(monthWorkouts.length/monthGoal*100));
 const dateShort=new Intl.DateTimeFormat('pt-BR',{day:'2-digit',month:'short'});
 const weekRange=`${dateShort.format(weekSunday).replace('.','')} – ${dateShort.format(weekSaturday).replace('.','')}`;
 const energyDays=energyComparisonWeek(selectedEnergyDate);
 const showHomeEnergyComparison=energyComparisonHasData(energyDays);
 const homeEnergyCard=showHomeEnergyComparison?`<section class="home-section home-energy-card"><div class="home-section-head"><div><span class="eyebrow">DOMINGO A SÁBADO</span><h2>Comparativo Energético</h2></div></div><div class="home-energy-legend"><span><i class="energy-legend-consumed"></i>Calorias ingeridas</span><span><i class="energy-legend-burn"></i>Gasto energético total</span></div>${energyComparisonChart(energyDays,selectedEnergyDate)}${energyComparisonControlsMarkup(energyDays,selectedEnergyDate)}<div class="energy-explanation">${inlineMoreDetailsMarkup('energy-explanation-more','Selecione um dia abaixo do gráfico para consultar os totais diários. Valores aproximados.',`<p class="note">A ingestão considera refeições marcadas como consumidas. O gasto total de cada dia inclui o metabolismo basal estimado (calorias em repouso) e as calorias ativas registradas em treinos e atividades. A ingestão aparece somente nos dias com refeições marcadas como consumidas. Metabolismo basal estimado com os dados atuais do Perfil: ${formatKcal(basalCaloriesEstimate())} por dia.</p>`)}</div></section>`:'';
 const greeting=now.getHours()<12?'Bom dia':now.getHours()<18?'Boa tarde':'Boa noite';
 const preferredName=String(prefs.displayName||'').trim();
 // Usa apenas registros datados de ontem para personalizar a mensagem motivacional.
 const yesterday=new Date(now);yesterday.setDate(yesterday.getDate()-1);yesterday.setHours(12,0,0,0);
 const yesterdayKey=localDateValue(yesterday);
 const activityDateKey=value=>{
  if(!value)return '';
  const raw=String(value);
  if(/^\d{4}-\d{2}-\d{2}$/.test(raw))return raw;
  const parsed=new Date(raw);
  return Number.isNaN(parsed.getTime())?'':localDateValue(parsed);
 };
 const yesterdayRows=[...activityLog,...runLog,...freeActivityLog].filter(row=>activityDateKey(row.date)===yesterdayKey);
 const yesterdayWorkouts=activityLog.filter(row=>activityDateKey(row.date)===yesterdayKey);
 const yesterdayMinutes=yesterdayRows.reduce((sum,row)=>sum+(Number(row.durationMinutes)>0?Number(row.durationMinutes):(Number(row.durationSeconds)>0?Number(row.durationSeconds)/60:0)),0);
 const yesterdayDistance=yesterdayRows.reduce((sum,row)=>sum+(Number(row.distanceKm)||0),0);
 const yesterdayCalories=yesterdayRows.reduce((sum,row)=>sum+(Number(row.caloriesActive)||0),0);
 const formatMotivationTime=value=>{
  const total=Math.max(0,Math.round(value));
  const hours=Math.floor(total/60),minutes=total%60;
  return hours?`${hours}h${minutes?` ${minutes}min`:''}`:`${total} min`;
 };
 const formatMotivationDistance=value=>Number(value).toLocaleString('pt-BR',{minimumFractionDigits:value%1?1:0,maximumFractionDigits:1});
 let motivationText='Um passo de cada vez. Cada escolha conta. Vamos fazer de hoje mais um dia de evolução!';
 if(yesterdayRows.length){
  const durationText=yesterdayMinutes>0?formatMotivationTime(yesterdayMinutes):'';
  const distanceText=yesterdayDistance>0?`${formatMotivationDistance(yesterdayDistance)} km`:'';
  if(durationText&&distanceText){
   motivationText=`Ontem você esteve em movimento por ${durationText} e percorreu ${distanceText}. Excelente trabalho! Vamos aproveitar esse ritmo hoje.`;
  }else if(yesterdayWorkouts.length&&durationText){
   motivationText=`Ontem você concluiu ${yesterdayWorkouts.length===1?'um treino':`${yesterdayWorkouts.length} treinos`} e somou ${durationText} de atividade. Sua consistência está construindo resultados!`;
  }else if(durationText){
   motivationText=`Ontem você ficou em movimento por ${durationText}. Muito bem! Cada atividade é mais um passo na sua evolução.`;
  }else if(distanceText){
   motivationText=`Ontem você percorreu ${distanceText}. Ótimo trabalho! Seu esforço de hoje é parte da evolução de amanhã.`;
  }else if(yesterdayCalories>0){
   motivationText=`Ontem você registrou cerca de ${Math.round(yesterdayCalories).toLocaleString('pt-BR')} kcal ativas. Continue somando bons hábitos à sua rotina!`;
  }else{
   motivationText='Ontem você registrou uma atividade. Muito bem pela iniciativa! Vamos seguir construindo sua evolução.';
  }
 }else{
  const yesterdayPlan=planDayContext(yesterday);
  const yesterdayWorkout=yesterdayPlan.active?getWorkout(weekSchedule[yesterdayPlan.weekdayIndex]):null;
  const yesterdayWasRest=yesterdayPlan.active&&!yesterdayWorkout;
  if(yesterdayWasRest){
   motivationText='Ontem foi seu dia de descanso programado. Recuperar também faz parte da evolução — hoje é uma nova oportunidade para encarar um desafio!';
  }else if(yesterdayWorkout){
   motivationText='Nem sempre conseguimos treinar todos os dias, e tudo bem. Se ontem não foi possível cumprir a programação, não desanime: o importante é manter o foco e retomar no seu ritmo hoje. Um passo de cada vez!';
  }else{
   motivationText='Nem todos os dias saem como planejamos. O importante é não desistir: respeite seu ritmo, mantenha o foco e aproveite a oportunidade de hoje para seguir em frente!';
  }
 }
 // Alterna diariamente entre incentivo ao treino e cuidado com a alimentação.
 // A seleção é baseada na data local: atualizar a tela não troca a frase aleatoriamente.
 const todayKeyForNudge=localDateValue(now);
 const dayIndexForNudge=Math.floor(new Date(`${todayKeyForNudge}T12:00:00`).getTime()/86400000);
 const chooseDailyPhrase=(phrases,salt=0)=>phrases[Math.abs(dayIndexForNudge+salt)%phrases.length];

 // Varia as mensagens de treino conforme o que aconteceu ontem, sem presumir atividade.
 const yesterdayPlanForNudge=planDayContext(yesterday);
 const yesterdayWorkoutForNudge=yesterdayPlanForNudge.active?getWorkout(weekSchedule[yesterdayPlanForNudge.weekdayIndex]):null;
 const yesterdayWasRestForNudge=yesterdayPlanForNudge.active&&!yesterdayWorkoutForNudge;
 let trainingPhrases;
 if(yesterdayRows.length){
  const timeText=yesterdayMinutes>0?formatMotivationTime(yesterdayMinutes):'';
  const distanceText=yesterdayDistance>0?`${formatMotivationDistance(yesterdayDistance)} km`:'';
  if(timeText&&distanceText)trainingPhrases=[
   `Ontem você esteve em movimento por ${timeText} e percorreu ${distanceText}. Excelente trabalho! Vamos aproveitar esse ritmo hoje.`,
   `${timeText} de atividade e ${distanceText} percorridos ontem: seu esforço merece reconhecimento. Vamos seguir no seu ritmo!`,
   `Você somou ${timeText} em movimento e ${distanceText} ontem. Cada sessão conta — que tal dar mais um passo hoje?`
  ];
  else if(timeText)trainingPhrases=[
   `Ontem você ficou em movimento por ${timeText}. Muito bem! Cada atividade é mais um passo na sua evolução.`,
   `Seu registro de ontem marcou ${timeText} de atividade. Consistência se constrói assim, um dia de cada vez!`,
   `${timeText} dedicados ao movimento ontem! Valorize essa conquista e continue avançando no seu ritmo.`
  ];
  else if(distanceText)trainingPhrases=[
   `Ontem você percorreu ${distanceText}. Ótimo trabalho! Seu esforço de hoje é parte da evolução de amanhã.`,
   `${distanceText} registrados ontem! Cada quilômetro é uma pequena conquista no caminho.`,
   `Boa marca ontem: ${distanceText}. Continue respeitando seu ritmo e celebrando cada avanço.`
  ];
  else trainingPhrases=[
   'Ontem você registrou uma atividade. Muito bem pela iniciativa! Vamos seguir construindo sua evolução.',
   'Você reservou um momento para se movimentar ontem. Isso também conta — siga no seu ritmo!',
   'Mais um registro de atividade na sua jornada. O importante é continuar somando boas escolhas.'
  ];
 }else if(yesterdayWasRestForNudge){
  trainingPhrases=[
   'Ontem foi seu dia de descanso programado. Recuperar também faz parte da evolução — hoje é uma nova oportunidade para encarar um desafio!',
   'Seu descanso de ontem também teve propósito: dar tempo para o corpo se recuperar. Quando estiver pronto, siga em frente!',
   'Pausa planejada também é progresso. Hoje você pode retomar a rotina com energia renovada, respeitando seus limites.'
  ];
 }else if(yesterdayWorkoutForNudge){
  trainingPhrases=[
   'Nem sempre conseguimos treinar todos os dias, e tudo bem. O importante é manter o foco e retomar no seu ritmo. Um passo de cada vez!',
   'Se ontem não deu para treinar, não transforme isso em desistência. Recomeçar hoje já é uma vitória!',
   'A rotina nem sempre sai como planejamos. Sem culpa: ajuste o passo, mantenha o foco e volte quando puder.'
  ];
 }else{
  trainingPhrases=[
   'Nem todos os dias saem como planejamos. Respeite seu ritmo, mantenha o foco e aproveite a oportunidade de hoje para seguir em frente!',
   'Seu progresso não depende de um dia perfeito. Pequenas atitudes repetidas constroem grandes mudanças.',
   'Um passo de cada vez. O importante não é fazer tudo hoje, mas continuar cuidando de você.'
  ];
 }
 const dietRecentDayKeys=[0,1,2].map(offset=>{
  const date=new Date(now);date.setDate(date.getDate()-offset);return localDateValue(date);
 });
 const dietRecentMeals=dietRecentDayKeys.reduce((sum,key)=>{
  const dayLog=dietConsumptionLog&&typeof dietConsumptionLog==='object'?dietConsumptionLog[key]:null;
  return sum+(dayLog&&typeof dayLog==='object'?Object.keys(dayLog).length:0);
 },0);
 let dietPhrases;
 if(dietRecentMeals>0){
  dietPhrases=[
   `Boa! Você já registrou ${dietRecentMeals} ${dietRecentMeals===1?'refeição':'refeições'} recentemente. Acompanhar sua alimentação ajuda a entender seus hábitos — siga sem buscar perfeição.`,
   `Sua alimentação também faz parte da evolução. Você tem ${dietRecentMeals} ${dietRecentMeals===1?'refeição registrada':'refeições registradas'} nos últimos dias. Continue cuidando de você!`,
   `Pequenas escolhas somam muito. Seus ${dietRecentMeals} ${dietRecentMeals===1?'registro recente':'registros recentes'} de refeição ajudam a enxergar melhor sua rotina.`
  ];
 }else if(dietPlan){
  dietPhrases=[
   'A alimentação não precisa ser perfeita todos os dias. Use sua sugestão como guia, registre uma refeição e siga fazendo boas escolhas no seu ritmo.',
   'Já deu uma olhada na sua sugestão de dieta hoje? Planejar e acompanhar as refeições pode deixar sua rotina mais simples. Sem cobrança!',
   'Treino e alimentação caminham juntos. Quando puder, registre suas refeições para acompanhar seus hábitos e ajustar o plano com consciência.'
  ];
 }else{
  dietPhrases=[
   'Cuidar da alimentação também é parte da sua evolução. Quando quiser, confira a área Minha Dieta e use as sugestões como ponto de partida.',
   'Além do movimento, pequenas escolhas na alimentação fazem diferença. Vá no seu ritmo e construa hábitos que caibam na sua rotina.',
   'Hidratação, refeições equilibradas e constância: não precisa mudar tudo de uma vez. Um hábito saudável por vez já conta.'
  ];
 }
 // Mensagem principal alterna entre treino e alimentação em dias diferentes.
 motivationText=(Math.abs(dayIndexForNudge)%2===0)
  ?chooseDailyPhrase(trainingPhrases,1)
  :chooseDailyPhrase(dietPhrases,2);

 // Lembrete semanal: aparece no marco de 7, 14, 21... dias desde o último registro.
 // Se o usuário atualizar o peso/medidas, o próximo lembrete passa a contar dessa nova data.
 const validProgressDates=[...weightLog,...measureLog]
  .map(row=>activityDateKey(row.date))
  .filter(value=>/^\d{4}-\d{2}-\d{2}$/.test(value))
  .sort();
 const latestProgressDate=validProgressDates.length?validProgressDates[validProgressDates.length-1]:'';
 const latestProgressDay=latestProgressDate?new Date(`${latestProgressDate}T12:00:00`):null;
 const todayProgressDay=new Date(`${todayKeyForNudge}T12:00:00`);
 const daysSinceProgress=latestProgressDay?Math.floor((todayProgressDay-latestProgressDay)/86400000):null;
 let weeklyProgressNudge='';
 if(Number(bodyProfile.weight)>0&&daysSinceProgress!==null&&daysSinceProgress>=7&&daysSinceProgress%7===0){
  const weeksSince=Math.floor(daysSinceProgress/7);
  const progressPhrases=[
   `Já faz ${weeksSince} ${weeksSince===1?'semana':'semanas'} desde seu último registro. Reserve um minutinho para atualizar peso e medidas — acompanhar também é progresso!`,
   `Hora de olhar para sua evolução! Quando puder, registre o peso e as medidas desta semana. Não é sobre cobrança, é sobre perceber sua jornada.`,
   `Seu check-in semanal está chegando: atualize peso e medidas para acompanhar as mudanças, inclusive aquelas que acontecem aos poucos.`
  ];
  weeklyProgressNudge=chooseDailyPhrase(progressPhrases,3);
 }
 const flagSvg=runningFlagIcon();
 const tileIcon={
  treino:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9v6M6 6v12M9 10v4M15 10v4M18 6v12M21 9v6M6 12h12"/></svg>',
  corrida:flagSvg,
  progresso:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20V12h4v8M10 20V7h4v13M16 20V3h4v17M3 21h18"/></svg>',
  biblioteca:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21zM4 5.5V21M8 7h8M8 11h8"/></svg>'
 };
 homeView.innerHTML=`
  <section class="home-greeting-row"><div class="home-greeting-copy"><h1>${greeting}${preferredName?`, ${escapeHtml(preferredName)}.`:'!'} <em>Vamos treinar?</em></h1><p>${escapeHtml(motivationText)}</p>${weeklyProgressNudge?`<p class="home-progress-nudge">${escapeHtml(weeklyProgressNudge)}</p>`:''}</div></section>
  <section class="home-today-card">
   <div class="home-today-head"><span class="home-today-icon">${tileIcon.treino}</span><small>${todayWorkout?(completed.includes(todayWorkout.id)?'TREINO DE HOJE · CONCLUÍDO':'TREINO DE HOJE'):todayIsRest?'DIA DE RECUPERAÇÃO':planContext.finished?'PLANO CONCLUÍDO':planContext.started?'PLANO':'PLANO A INICIAR'}</small><span class="home-today-day">${planContext.active?`DIA ${planContext.dayNumber} · ${planContext.weekday.toUpperCase()}`:planContext.finished?'PERÍODO FINALIZADO':`INÍCIO ${dateLabel(planContext.startDate)}`}</span></div><h2 class="home-today-name">${escapeHtml(todayWorkout?workoutDisplayName(todayWorkout):todayIsRest?'Dia de descanso':planContext.finished?'Seu período de treino foi concluído':'Seu plano ainda não começou')}</h2>
   ${todayWorkout?`<div class="home-today-muscles"><strong>GRUPOS MUSCULARES</strong><span>${escapeHtml(workoutMuscleSummary(todayWorkout))}</span></div>`:''}
   <div class="home-today-meta"><span><b>${todayWorkout?.items.length||0}</b> exercícios</span><span><b>◷</b> ${escapeHtml(todayWorkout?.duration||'Recuperação / planejamento')}</span></div>
   <button class="home-today-cta" type="button" data-home-start>${todayWorkout?(todayWorkoutCompleted?'Conferir treino':'Iniciar treino'):todayIsRest?'Ver programação':workouts.length?'Ver programação':'Gerar treino'}</button>
  </section>
  ${dailyActivityGoalsMarkup(now)}
  ${homeEnergyCard}
  <section class="home-section home-week-summary">
   <div class="home-section-head"><div><span class="eyebrow">SEU RITMO, SUA EVOLUÇÃO</span><h2>Resumo semanal</h2><span class="home-date-range">${weekRange}</span></div></div>
   <div class="home-week-metrics">
    <div class="home-week-metric"><span class="home-metric-icon">${tileIcon.treino}</span><strong>${weekWorkouts.length}</strong><small>Treinos</small></div>
    <div class="home-week-metric"><span class="home-metric-icon home-metric-calories">✦</span><strong>${weekCalories?Math.round(weekCalories).toLocaleString('pt-BR'):'—'}</strong><small>kcal ativas est.</small></div>
    <div class="home-week-metric"><span class="home-metric-icon">${flagSvg}</span><strong>${weekActivities.length}</strong><small>Atividades</small></div>
    <div class="home-week-metric"><span class="home-metric-icon">⌁</span><strong>${weekDistance.toLocaleString('pt-BR',{minimumFractionDigits:weekDistance%1?1:0,maximumFractionDigits:1})} <small>km</small></strong><small>Distância</small></div>
   </div>
   <div class="home-period-energy"><span><b>${formatKcal(weekIntake)}</b><small>Calorias ingeridas</small></span><span><b>${formatKcal(weekTotalBurn)}</b><small>Gasto energético total</small></span></div><div class="home-week-foot"><span>${weekMinutes?`${Math.floor(weekMinutes/60)}h ${Math.round(weekMinutes%60)}min de atividade`:'Suas atividades dos últimos sete dias aparecerão aqui.'}</span></div>
  </section>
  <section class="home-section home-month-card">
   <div class="home-section-head"><div><span class="eyebrow">VISÃO GERAL</span><h2>Progresso mensal</h2></div></div>
   <div class="home-month-layout"><div class="home-month-ring" style="--month-progress:${monthPercent}%"><strong>${monthPercent}%</strong><small>da meta</small></div><div class="home-month-stats"><div class="home-month-stat"><span class="home-month-stat-icon">${tileIcon.treino}</span><strong>${monthWorkouts.length} / ${monthGoal}</strong><span class="home-month-stat-label">Treinos realizados</span></div><div class="home-month-stat"><span class="home-month-stat-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8l2.2 6.9 6.9 2.3-6.9 2.2-2.2 6.9-2.3-6.9L2.8 12l6.9-2.3z"/></svg></span><strong>${monthCalories?Math.round(monthCalories).toLocaleString('pt-BR')+' kcal':'—'}</strong><span class="home-month-stat-label">Calorias ativas</span></div><div class="home-month-stat"><span class="home-month-stat-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12h5l3-6 4 12 3-6h3"/></svg></span><strong>${monthDistance.toLocaleString('pt-BR',{maximumFractionDigits:1})} km</strong><span class="home-month-stat-label">Distância registrada/estimada</span></div></div></div>
   <div class="home-period-energy"><span><b>${formatKcal(monthIntake)}</b><small>Calorias ingeridas</small></span><span><b>${formatKcal(monthTotalBurn)}</b><small>Gasto energético total</small></span></div><p class="note">Meta mensal estimada a partir dos ${prefs.days||4} dias de treino por semana configurados.</p>
  </section>
  <section class="home-section home-evolution-card home-evolution-combined-card"><div class="home-section-head"><div><span class="eyebrow">EVOLUÇÃO CORPORAL</span><h2>Peso e medidas</h2></div></div><div class="home-evolution-metric-block"><h3>Peso</h3><div class="home-evolution-summary"><div><span>Último registro</span><strong>${lastWeight?fmtKg(lastWeight):'—'}</strong></div><div><span>Variação total</span><strong>${weightLog.length>1?(weightDelta>0?'+':'')+weightDelta.toFixed(1).replace('.',',')+' kg':'—'}</strong></div></div>${trendChart(weightPoints,'home-weight-chart','Registre seu peso semanal para visualizar o gráfico de evolução.')}</div><div class="home-evolution-metric-block home-evolution-measures"><div class="home-section-head home-evolution-subhead"><h3>Medidas corporais</h3></div><div class="home-measure-select-block">${appSelectMarkup('homeMeasureMetric','Medida exibida',selectedMeasure,measureOptions.map(([value,label])=>({value,label})))}</div><div class="home-evolution-summary" id="homeMeasureSummary"><div><span>Último registro</span><strong>${lastMeasure?lastMeasure.toLocaleString('pt-BR',{maximumFractionDigits:1})+' cm':'—'}</strong></div><div><span>Variação total</span><strong>${measurePoints.length>1?(measureDelta>0?'+':'')+measureDelta.toFixed(1).replace('.',',')+' cm':'—'}</strong></div></div><div id="homeMeasureChart">${trendChart(measurePoints,'home-measure-chart',`Registre ${measureOptions.find(([key])=>key===selectedMeasure)?.[1].toLowerCase()||'medidas'} em semanas diferentes para visualizar a evolução.`)}</div></div></section>`;
 syncHydrationReminderSchedule();
 syncDailyActivityGoalsToWatch();
 homeView.querySelectorAll('[data-hydration-add]').forEach(btn=>btn.onclick=()=>addHydrationWater());
 homeView.querySelectorAll('[data-edit-daily-goals]').forEach(btn=>btn.onclick=openDailyActivityGoalsModal);
 homeView.querySelectorAll('[data-enable-step-counter]').forEach(btn=>btn.onclick=requestStepCounterActivation);
 document.querySelectorAll('[data-home-start]').forEach(btn=>btn.onclick=()=>todayWorkout?openWorkout(todayWorkout.id,{planSlotIndex:planContext.weekdayIndex,startTimer:!todayWorkoutCompleted}):todayIsRest||planContext.finished||!planContext.started?showMain('treinos'):openGeneratorFromHome);
 document.querySelectorAll('[data-generate-plan]').forEach(btn=>btn.onclick=openGeneratorFromHome);
 bindAppSelects();
 const measureSelect=$('#homeMeasureMetric');
 if(measureSelect)measureSelect.addEventListener('change',()=>{
  selectedMeasure=measureSelect.value;localStorage.setItem('measureMetricSelectedV1',JSON.stringify(selectedMeasure));
  const points=measureLog.filter(row=>Number(row[selectedMeasure])>0).slice(-12).map(row=>({x:`S${row.week}`,y:Number(row[selectedMeasure])}));
  const first=points.length?points[0].y:0,last=points.length?points[points.length-1].y:0,delta=points.length>1?last-first:0;
  const summary=$('#homeMeasureSummary');if(summary)summary.innerHTML=`<div><span>Último registro</span><strong>${last?last.toLocaleString('pt-BR',{maximumFractionDigits:1})+' cm':'—'}</strong></div><div><span>Variação total</span><strong>${points.length>1?(delta>0?'+':'')+delta.toFixed(1).replace('.',',')+' cm':'—'}</strong></div>`;
  const chart=$('#homeMeasureChart');if(chart)chart.innerHTML=trendChart(points,'home-measure-chart',`Registre ${measureOptions.find(([key])=>key===selectedMeasure)?.[1].toLowerCase()||'medidas'} em semanas diferentes no menu Progresso para visualizar a evolução.`);
 });
 bindEnergyComparisonControls(homeView);
 applyHomeCardsVisibility();
}
function openGeneratorFromHome(){
 showMain('treinos');
 requestAnimationFrame(()=>openWorkoutGeneratorModal());
}
function getWorkout(id){return workouts.find(w=>w.id===id);}
// Revisão de estabilidade: a conclusão exibida na tela inicial é específica da data local.
function workoutCompletedToday(id,date=localDateValue()){
 return activityLog.some(row=>row.kind==='workout'&&String(row.workoutId)===String(id)&&activityDateKey(row.date)===date&&row.isExtraSession!==true);
}
function syncWorkoutSessionResetToWatch(workoutId,reason='reset'){
 if(!window.NativeBridge||typeof window.NativeBridge.updateWorkoutSessionReset!=='function')return;
 try{window.NativeBridge.updateWorkoutSessionReset(JSON.stringify({clear:true,workoutId:String(workoutId||''),reason,updatedAt:Date.now()}));}
 catch(error){console.warn('Falha ao sincronizar a limpeza da sessão com o relógio.',error);}
}
function resetWorkoutProgress(id,{removeCompletedRecord=true,reason=removeCompletedRecord?'reset':'discard'}={}){
 const target=getWorkout(id);if(!target)return false;
 target.items.forEach(item=>{checks[item.uid]=[];delete setDetails[item.uid];});
 saveChecks();saveSetDetails();
 if(removeCompletedRecord){
  activityLog=activityLog.filter(row=>!(row.kind==='workout'&&String(row.workoutId)===String(id)&&activityDateKey(row.date)===localDateValue()&&row.isExtraSession!==true));
  localStorage.setItem('activityLogV1',JSON.stringify(activityLog));
  completed=completed.filter(value=>String(value)!==String(id));
  localStorage.setItem('doneDays',JSON.stringify(completed));
 }
 if(workoutStopwatchSession?.workoutId===String(id)){workoutStopwatchSession=null;persistWorkoutStopwatch();stopWorkoutStopwatchTicker();}
 if(cardioStopwatchSession?.workoutId===String(id)){cardioStopwatchSession=null;persistCardioStopwatch();stopCardioStopwatchTicker();}
 workoutStartedAt=null;
 syncWorkoutSessionResetToWatch(id,reason);
 if(!$('#timer').classList.contains('hidden'))skipTimer();
 try{localStorage.removeItem('watchWorkoutPositionV1');}catch{}
 finishPromptShown=false;
 return true;
}
function restartCompletedWorkout(id){
 const target=getWorkout(id);if(!target)return;
 showAppDialog({
  title:'Reiniciar treino?',
  message:'O registro concluído de hoje será removido do histórico e todo o progresso desta sessão será apagado. Cargas, séries e repetições configuradas para os exercícios serão preservadas.',
  confirmLabel:'Reiniciar treino',
  cancelLabel:'Manter concluído',
  onConfirm:()=>{
   resetWorkoutProgress(id,{removeCompletedRecord:true});
   current=null;currentPlanSlotIndex=null;
   showMain('inicio');renderHome();
   showAppToast('Treino reiniciado. Você já pode iniciar uma nova sessão.','success');
  }
 });
}
function discardWorkoutSession(id){
 const target=getWorkout(id);if(!target)return;
 showAppDialog({
  title:'Descartar treino?',
  message:'Nenhum progresso desta sessão será registrado. Todas as séries marcadas, os detalhes de execução e os cronômetros serão apagados. As configurações de exercícios, cargas, séries e repetições serão preservadas.',
  confirmLabel:'Descartar treino',
  cancelLabel:'Continuar treino',
  onConfirm:()=>{
   resetWorkoutProgress(id,{removeCompletedRecord:true,reason:'discard'});
   current=null;currentPlanSlotIndex=null;
   showMain('inicio');renderHome();
   showAppToast('Treino descartado. O progresso desta sessão foi apagado.','success');
  }
 });
}
function setExerciseSettings(item,seriesValue,repsValue){
 const sets=Math.max(1,Math.min(10,Math.round(Number(seriesValue)||1)));
 const reps=String(repsValue??'').trim().slice(0,24);
 if(!reps){showAppToast('Informe as repetições ou a duração.');return false;}
 item.series=sets;item.reps=reps;item.individual=true;
 const done=checks[item.uid]||[];checks[item.uid]=done.filter(n=>n<sets);
 const owner=workouts.find(workout=>(workout.items||[]).some(entry=>entry.uid===item.uid));
 if(owner)refreshWorkoutDuration(owner);
 saveWorkouts();saveChecks();return true;
}

function openPrescriptionEditor(key){
 const item=current?.items.find(entry=>entry.uid===key);
 if(!item)return;
 const modal=document.createElement('div');
 modal.className='app-modal app-dialog-overlay';
 modal.innerHTML=`<section class="modal-sheet prescription-editor-sheet" role="dialog" aria-modal="true" aria-label="Editar séries e repetições">
  <div class="modal-head"><div><small>AJUSTAR EXERCÍCIO</small><h2>${escapeHtml(item.name)}</h2></div><button type="button" class="modal-close" aria-label="Fechar">×</button></div>
  <p class="app-dialog-message">Altere a quantidade de séries e a meta de repetições ou duração somente para este exercício.</p>
  <div class="prescription-editor-fields">
   <label>Séries<input id="prescriptionSeries" type="number" min="1" max="10" step="1" inputmode="numeric" value="${effectiveSeries(item)}"></label>
   <label>Repetições / duração<input id="prescriptionReps" type="text" inputmode="text" maxlength="24" value="${escapeHtml(effectiveReps(item))}"></label>
  </div>
  <div class="app-dialog-actions"><button type="button" class="app-dialog-cancel">Cancelar</button><button type="button" class="primary-btn app-dialog-confirm">Salvar</button></div>
 </section>`;
 document.body.append(modal);
 requestAnimationFrame(()=>modal.classList.add('is-visible'));
 const close=()=>closeAppDialog(modal);
 modal.querySelector('.modal-close').onclick=close;
 modal.querySelector('.app-dialog-cancel').onclick=close;
 modal.addEventListener('click',event=>{if(event.target===modal)close();});
 modal.querySelector('.app-dialog-confirm').onclick=()=>{
  const series=modal.querySelector('#prescriptionSeries').value;
  const reps=modal.querySelector('#prescriptionReps').value;
  if(!setExerciseSettings(item,series,reps))return;
  close();
  renderWorkout();renderDays();
  showAppToast('Séries, repetições e tempo estimado atualizados.','success');
 };
 modal.querySelector('#prescriptionSeries').focus();
}
function moveExercise(key,direction){
 if(!current||!workoutEditMode)return;
 const index=current.items.findIndex(item=>item.uid===key);
 if(index<0)return;
 const nextIndex=index+(direction==='up'?-1:1);
 if(nextIndex<0||nextIndex>=current.items.length)return;
 const scrollTop=window.scrollY;
 [current.items[index],current.items[nextIndex]]=[current.items[nextIndex],current.items[index]];
 refreshWorkoutDuration(current);saveWorkouts();
 renderWorkout();renderDays();
 requestAnimationFrame(()=>window.scrollTo({top:scrollTop,behavior:'instant'}));
}

function updateSetCompletionUI(key,n){
 const done=checks[key]||[];
 const button=document.querySelector(`.set[data-key="${CSS.escape(key)}"][data-n="${n}"]`);
 if(button){
  const marked=done.includes(n);
  button.classList.toggle('checked',marked);
  button.innerHTML=`<span class="set-indicator">${marked?'●':'○'}</span><span>Série ${n+1}</span>`;
  button.setAttribute('aria-pressed',String(marked));
 }
 const card=document.querySelector(`.exercise[data-uid="${CSS.escape(key)}"]`);
 const item=current?.items.find(entry=>entry.uid===key);
 if(card&&item){
  const amount=done.length,series=effectiveSeries(item);
  const label=card.querySelector('.exercise-actions .rest');
  if(label)label.textContent=amount===series?'Séries concluídas':`${amount} de ${series} séries marcadas`;
 }
 updateWorkoutProgress();
}
function refreshCompletedWorkoutSnapshot(){
 if(!current||!workoutCompletedToday(current.id))return;
 const date=localDateValue();
 let changed=false;
 activityLog=activityLog.map(row=>{
  if(row.kind!=='workout'||String(row.workoutId)!==String(current.id)||activityDateKey(row.date)!==date||row.isExtraSession===true)return row;
  changed=true;
  return {...row,exerciseSnapshot:current.items.map(item=>workoutExerciseSnapshot(item))};
 });
 if(changed)localStorage.setItem('activityLogV1',JSON.stringify(activityLog));
}
function workoutIsFullyComplete(){
 if(!current||!current.items.length)return false;
 return current.items.every(item=>(checks[item.uid]||[]).length>=effectiveSeries(item));
}
function promptFinishWhenComplete(){
 if(!workoutIsFullyComplete()||finishPromptShown||workoutEditMode)return;
 finishPromptShown=true;
 setTimeout(()=>{if(current&&workoutIsFullyComplete())openWorkoutFinishDialog();else finishPromptShown=false;},180);
}
function updateWorkoutExerciseFocus(key,{advanceAfterCompletion=false}={}){
 if(!current||!Array.isArray(current.items))return false;
 const index=current.items.findIndex(entry=>String(entry.uid)===String(key));
 if(index<0)return false;
 watchExerciseIndex=index;
 const item=current.items[index];
 if(advanceAfterCompletion&&index<current.items.length-1&&(checks[key]||[]).length>=effectiveSeries(item))watchExerciseIndex=index+1;
 return true;
}

function commitSetRecord(key,n,repsValue,loadValue,{startRest=true,bodyweight}={}){
 const item=current?.items.find(entry=>entry.uid===key);
 if(!item||n<0||n>=effectiveSeries(item))return false;
 const reps=String(repsValue??'').trim().slice(0,24);
 if(!reps){showAppToast('Informe as repetições realizadas ou a duração.');return false;}
 const usesBodyweight=bodyweight===undefined?Boolean(item.bodyweight):Boolean(bodyweight);
 const parsedLoad=usesBodyweight?null:(loadValue===null||loadValue===undefined?null:Number(loadValue));
 if(parsedLoad!==null&&(!Number.isFinite(parsedLoad)||parsedLoad<0||parsedLoad>999)){showAppToast('Informe uma carga válida, por exemplo 12,5.');return false;}
 if(bodyweight!==undefined)item.bodyweight=usesBodyweight;
 if(usesBodyweight)delete exerciseLoads[key];
 const previous=checks[key]||[];
 const wasDone=previous.includes(n);
 setDetails[key]??={};
 setDetails[key][n]={reps,load:parsedLoad,bodyweight:usesBodyweight,updatedAt:new Date().toISOString()};
 if(!wasDone)checks[key]=[...previous,n].sort((a,b)=>a-b);
 updateWorkoutExerciseFocus(key,{advanceAfterCompletion:!wasDone});
 if(parsedLoad!==null)exerciseLoads[key]=parsedLoad;else delete exerciseLoads[key];
 saveWorkouts();saveSetDetails();saveChecks();saveLoads();
 refreshCompletedWorkoutSnapshot();
 updateSetCompletionUI(key,n);
 if(startRest&&!wasDone&&!isCardioExercise(item)&&!workoutIsFullyComplete())startTimer(restSeconds(item.rest));
 else syncWorkoutStateToWatch();
 if(!wasDone)promptFinishWhenComplete();
 return true;
}
function cardioProfile(item){
 // Normalização local: não depender da função normalize que existe apenas dentro de renderLibrary.
 const name=String(`${item.name||''} ${item.equipment||''}`).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 if(name.includes('esteira')||name.includes('treadmill'))return {title:'Esteira',fields:[['durationMinutes','Duração (min)','number','0.1'],['distanceKm','Distância (km)','number','0.01'],['speedKmh','Velocidade (km/h)','number','0.1'],['incline','Inclinação (%)','number','0.5']]};
 if(name.includes('bicicleta')||name.includes('bike'))return {title:'Bicicleta',fields:[['durationMinutes','Duração (min)','number','0.1'],['distanceKm','Distância (km)','number','0.01'],['speedKmh','Velocidade (km/h)','number','0.1'],['resistance','Resistência / nível','number','1']]};
 if(name.includes('escada')||name.includes('stair'))return {title:'Escada',fields:[['durationMinutes','Duração (min)','number','0.1'],['floors','Andares','number','1'],['level','Nível','number','1']]};
 if(name.includes('elíptico')||name.includes('eliptico')||name.includes('elliptical'))return {title:'Elíptico',fields:[['durationMinutes','Duração (min)','number','0.1'],['distanceKm','Distância (km)','number','0.01'],['speedKmh','Velocidade (km/h)','number','0.1'],['resistance','Resistência / nível','number','1']]};
 if(name.includes('remo')||name.includes('rowing'))return {title:'Remo ergométrico',fields:[['durationMinutes','Duração (min)','number','0.1'],['distanceKm','Distância (km)','number','0.01'],['speedKmh','Velocidade média (km/h)','number','0.1'],['resistance','Resistência / nível','number','1']]};
 return {title:'Cardio',fields:[['durationMinutes','Duração (min)','number','0.1'],['distanceKm','Distância (km)','number','0.01'],['speedKmh','Velocidade (km/h)','number','0.1'],['resistance','Intensidade / nível','number','1']]};
}
function cardioActivityType(item){
 const name=String(`${item?.name||''} ${item?.equipment||''}`).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 if(name.includes('bicicleta')||name.includes('bike'))return 'bicicleta';
 if(name.includes('eliptico')||name.includes('elliptical'))return 'eliptico';
 if(name.includes('esteira')||name.includes('treadmill'))return /corrida|tiro|intervalado|trote/.test(name)?'corrida':'caminhada';
 return 'outra';
}
function cardioEffortAdjustment(rawValue){
 const raw=String(rawValue??'').trim();
 if(!raw)return null;
 const normalized=raw.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 const fraction=normalized.match(/(\d+(?:[.,]\d+)?)\s*\/\s*(\d+(?:[.,]\d+)?)/);
 const numberMatch=normalized.match(/\d+(?:[.,]\d+)?/);
 if(fraction){
  const level=Number(fraction[1].replace(',','.')),scale=Number(fraction[2].replace(',','.'));
  if(!Number.isFinite(level)||!Number.isFinite(scale)||scale<=1||level<1||level>scale)return {invalid:true};
  const ratio=Math.min(1,Math.max(0,(level-1)/(scale-1)));
  return {multiplier:0.8+ratio*0.4,label:`nível ${level}/${scale}`,numeric:true};
 }
 if(numberMatch){
  const level=Number(numberMatch[0].replace(',','.'));
  if(!Number.isFinite(level)||level<1||level>20)return {invalid:true};
  const scale=level<=10?10:20;
  const ratio=Math.min(1,Math.max(0,(level-1)/(scale-1)));
  return {multiplier:0.8+ratio*0.4,label:`nível ${level}/${scale}`,numeric:true};
 }
 if(/baixo|baixa|leve|low/.test(normalized))return {multiplier:0.8,label:'intensidade baixa',numeric:false};
 if(/alto|alta|forte|intenso|intensa|high/.test(normalized))return {multiplier:1.2,label:'intensidade alta',numeric:false};
 if(/medio|media|moderado|moderada|medium/.test(normalized))return {multiplier:1,label:'intensidade moderada',numeric:false};
 return null;
}
function estimateCardioSession(item,durationMinutes,speedKmh,effortValue=''){
 const type=cardioActivityType(item);
 let base;
 if(type!=='outra')base=estimateFreeActivity(type,durationMinutes,speedKmh);
 else{
  const name=String(item?.name||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  const met=name.includes('escada')||name.includes('stair')?8.8:name.includes('remo')||name.includes('rowing')?7:5.5;
  const weight=Number(bodyProfile.weight)||0,calories=weight>0?calculateMETCalories(met,weight,durationMinutes):null;
  base={distanceKm:null,caloriesActive:calories?.active??null,met,weightKg:weight||null,caloriesEstimateBasis:'moderate-default',assumption:name.includes('escada')?'intensidade moderada no simulador de escada':name.includes('remo')?'intensidade moderada no remo':'intensidade moderada de cardio'};
 }
 const adjustment=cardioEffortAdjustment(effortValue);
 if(!adjustment||!Number.isFinite(Number(base.met))||Number(base.met)<=0)return base;
 const adjustedMet=Number((Number(base.met)*adjustment.multiplier).toFixed(2));
 const weight=Number(bodyProfile.weight)||0;
 const calories=weight>0?calculateMETCalories(adjustedMet,weight,durationMinutes):null;
 const factorLabel=adjustment.label;
 return {...base,met:adjustedMet,caloriesActive:calories?.active??null,weightKg:weight||null,caloriesEstimateBasis:'effort-adjusted',effortAdjustment:adjustment.multiplier,assumption:`estimativa ajustada por ${factorLabel}`};
}
function estimateStairFloors(durationMinutes,levelValue=''){
 const duration=Number(durationMinutes)||0;
 if(duration<=0)return 0;
 const parsed=String(levelValue??'').trim().match(/\d+(?:[.,]\d+)?/);
 const level=parsed?Math.max(1,Math.min(20,Number(parsed[0].replace(',','.')))):6;
 // Estimativa média: 2,4 andares/min no nível 6, ajustada suavemente pelo nível.
 // O valor é apenas uma referência e permanece editável pelo usuário.
 const floorsPerMinute=2.4*Math.max(0.75,1+((level-6)*0.025));
 return Math.max(0,Math.round(duration*floorsPerMinute));
}
function cardioSummaryMarkup(data){
 if(!data)return '<p class="cardio-summary-empty">Registre duração e os dados da atividade.</p>';
 const parts=[];
 if(data.durationMinutes)parts.push(`${escapeHtml(data.durationMinutes)} min`);
 if(data.distanceKm)parts.push(`${escapeHtml(data.distanceKm)} km`);
 if(data.speedKmh)parts.push(`${escapeHtml(data.speedKmh)} km/h`);
 if(data.incline)parts.push(`Inclinação ${escapeHtml(data.incline)}%`);
 if(data.resistance)parts.push(`Resistência ${escapeHtml(data.resistance)}`);
 if(data.floors)parts.push(`${data.floorsEstimated?'≈ ':''}${escapeHtml(data.floors)} andares${data.floorsEstimated?' estimados':''}`);
 if(data.level)parts.push(`Nível ${escapeHtml(data.level)}`);
 if(data.caloriesActive!==undefined&&data.caloriesActive!==null)parts.push(`${formatKcal(data.caloriesActive)} ${data.caloriesEstimated?'estimadas':'registradas'}`);
 return `<p class="cardio-summary-values">${parts.join(' · ')||'Detalhes registrados'}</p>${data.notes?`<p class="cardio-summary-notes">${escapeHtml(data.notes)}</p>`:''}`;
}
function openCardioDetailsDialog(key,timerDurationMinutes=null){
 const item=current?.items.find(entry=>entry.uid===key);if(!item||item.kind!=='cardio'){showAppToast('Não foi possível identificar esta atividade de cardio.');return;}
 if(timerDurationMinutes===null&&cardioStopwatchSession?.exerciseKey===key&&cardioStopwatchSession.finishedAtMs)timerDurationMinutes=Math.max(0.1,Math.round(stopwatchElapsedSeconds(cardioStopwatchSession)/6)/10);
 const profile=cardioProfile(item),saved=setDetails[key]?.[0]||{};
 const effortField=profile.fields.find(([id])=>id==='resistance'||id==='level');
 const modal=document.createElement('div');modal.className='app-modal app-dialog-overlay';
 modal.innerHTML=`<section class="modal-sheet app-dialog-sheet cardio-entry-sheet" role="dialog" aria-modal="true" aria-label="Registrar atividade cardiovascular">
  <div class="modal-head"><div><small>REGISTRO CARDIOVASCULAR</small><h2>${escapeHtml(item.name)}</h2><span class="set-entry-badge">${profile.title}</span></div><button type="button" class="modal-close" aria-label="Fechar">×</button></div>
  <p class="cardio-entry-intro">${timerDurationMinutes!==null?'Sessão finalizada. A duração foi preenchida pelo cronômetro; você pode ajustá-la.':'Informe a duração e os dados disponíveis no equipamento.'}</p>
  <div class="cardio-entry-fields">${profile.fields.map(([id,label,type,step])=>{const initial=id==='durationMinutes'&&timerDurationMinutes!==null?timerDurationMinutes:(saved[id]??'');const fieldLabel=({durationMinutes:'Duração (min)',floors:'Andares',level:'Nível',resistance:'Resistência',speed:'Velocidade',distance:'Distância',incline:'Inclinação',cadence:'Cadência',heartRate:'Frequência cardíaca'})[id]||label;return `<label class="cardio-field"><span class="cardio-field-label">${fieldLabel}</span><input id="cardio-${id}" type="${type}" ${step?`step="${step}"`:''} ${type==='number'?`inputmode="${step&&step!=='1'?'decimal':'numeric'}"`:''} min="0" value="${escapeHtml(initial)}" placeholder="${id==='resistance'||id==='level'?'Ex.: 6':type==='number'?'0':'Opcional'}"></label>`;}).join('')}</div>
  <label class="cardio-calorie-field">Calorias gastas (kcal)<input id="cardio-calories" type="number" inputmode="numeric" min="0" max="10000" value="${escapeHtml(saved.caloriesActive??'')}" placeholder="Estimativa automática"></label>
  ${effortField?'<p class="cardio-level-hint">O nível/resistência ajusta a estimativa de forma aproximada. Informe o nível numérico do equipamento.</p>':''}${profile.title==='Escada'?'<p class="cardio-level-hint">Os andares são uma estimativa média calculada pela duração e pelo nível. Você pode substituir pelo valor exibido no equipamento.</p>':''}
  <p id="cardio-estimate-preview" class="note cardio-estimate-preview">Informe a duração para visualizar a estimativa.</p>
  <details class="cardio-notes-details" ${(saved.notes||'')?'open':''}><summary>Observações (opcional)</summary><textarea id="cardio-notes" rows="2" placeholder="Como foi a atividade?">${escapeHtml(saved.notes||'')}</textarea></details>
  ${(checks[key]||[]).includes(0)?'<button type="button" class="set-entry-unmark">Desmarcar atividade</button>':''}
  <div class="app-dialog-actions"><button type="button" class="app-dialog-cancel">Cancelar</button><button type="button" class="primary-btn app-dialog-confirm">${(checks[key]||[]).includes(0)?'Salvar alterações':'Concluir atividade'}</button></div>
 </section>`;
 document.body.append(modal);applyNumericInputModes(modal);requestAnimationFrame(()=>modal.classList.add('is-visible'));
 const close=()=>closeAppDialog(modal);modal.querySelector('.modal-close').onclick=close;modal.querySelector('.app-dialog-cancel').onclick=close;
 modal.addEventListener('click',event=>{if(event.target===modal)close();});
 const cardioField=id=>modal.querySelector(`#cardio-${id}`);
 const caloriesInput=modal.querySelector('#cardio-calories');
 if(saved.caloriesManual===true||(saved.caloriesActive!=null&&saved.caloriesEstimated!==true&&saved.caloriesManual!==false)){caloriesInput.dataset.userEdited='true';}
 let cardioCalcMode=saved.calculationMode||(saved.speedKmh?'speed':saved.distanceKm?'distance':'');
 const cardioDuration=()=>parsePtNumber(cardioField('durationMinutes')?.value||'0')||0;
 const cardioEffortValue=()=>cardioField('resistance')?.value||cardioField('level')?.value||'';
 const updateCardioMetrics=(changed='')=>{
  const speedInput=cardioField('speedKmh'),distanceInput=cardioField('distanceKm'),duration=cardioDuration();
  if(changed==='speed')cardioCalcMode='speed';
  if(changed==='distance')cardioCalcMode='distance';
  if(changed==='speed'&&!speedInput?.value.trim()){if(distanceInput)distanceInput.value='';cardioCalcMode='';}
  if(changed==='distance'&&!distanceInput?.value.trim()){if(speedInput)speedInput.value='';cardioCalcMode='';}
  if(duration>0&&cardioCalcMode==='speed'&&speedInput?.value.trim()&&distanceInput){const speed=parsePtNumber(speedInput.value);if(Number.isFinite(speed)&&speed>0)distanceInput.value=String(Math.round(speed*duration/60*100)/100);}
  else if(duration>0&&cardioCalcMode==='distance'&&distanceInput?.value.trim()&&speedInput){const distance=parsePtNumber(distanceInput.value);if(Number.isFinite(distance)&&distance>0)speedInput.value=String(Math.round(distance/(duration/60)*100)/100);}
  const floorsInput=cardioField('floors');
  if(profile.title==='Escada'&&floorsInput&&changed!=='floors'&&floorsInput.dataset.userEdited!=='true'){
   const estimated=estimateStairFloors(duration,cardioField('level')?.value||'');
   floorsInput.value=estimated?String(estimated):'';floorsInput.dataset.estimated='true';
  }
  updateCardioEstimatePreview();
 };
 const updateCardioEstimatePreview=()=>{
  const duration=cardioDuration(),speedValue=cardioField('speedKmh')?.value.trim()||'',speed=speedValue?parsePtNumber(speedValue):null;
  const estimate=estimateCardioSession(item,duration,speed,cardioEffortValue());
  if(caloriesInput.dataset.userEdited!=='true')caloriesInput.value=estimate.caloriesActive!=null?String(estimate.caloriesActive):'';
  const distance=cardioField('distanceKm')?.value.trim()||'';
  const parts=[];if(distance)parts.push(`Distância: ${distance} km`);if(speedValue)parts.push(`Velocidade: ${speedValue} km/h`);
  if(caloriesInput.dataset.userEdited==='true'&&caloriesInput.value.trim()!=='')parts.push(`Calorias ajustadas: ${Math.round(Number(caloriesInput.value))} kcal`);
  else if(estimate.caloriesActive!=null)parts.push(`Gasto ativo estimado: ${estimate.caloriesActive} kcal${estimate.assumption?` (${estimate.assumption})`:''}${estimate.met?` · MET ${Number(estimate.met).toFixed(1)}`:''}`);
  else parts.push('Informe o peso no Perfil ou ajuste as calorias manualmente.');
  const preview=modal.querySelector('#cardio-estimate-preview');preview.textContent=duration>0?parts.join(' · '):'Informe a duração para visualizar a estimativa.';
 };
 const floorsField=cardioField('floors');
 if(floorsField){floorsField.dataset.userEdited=saved.floorsEstimated===true?'false':(saved.floors!==undefined?'true':'false');floorsField.addEventListener('input',()=>{floorsField.dataset.userEdited='true';floorsField.dataset.estimated='false';});}
 profile.fields.forEach(([id])=>{const field=cardioField(id);if(!field)return;field.addEventListener('input',()=>{const changed=id==='speedKmh'?'speed':id==='distanceKm'?'distance':id==='durationMinutes'?'duration':id==='floors'?'floors':id;if(profile.title==='Escada'&&(changed==='duration'||changed==='level')&&floorsField){floorsField.dataset.userEdited='false';floorsField.dataset.estimated='true';}updateCardioMetrics(changed);});});
 caloriesInput.addEventListener('input',()=>{caloriesInput.dataset.userEdited='true';updateCardioEstimatePreview();});
 updateCardioMetrics();
 if(floorsField&&saved.floors!==undefined&&saved.floorsEstimated===true){floorsField.dataset.userEdited='false';updateCardioMetrics();}
 modal.querySelector('.app-dialog-confirm').onclick=()=>{
  const data={type:'cardio',notes:modal.querySelector('#cardio-notes').value.trim().slice(0,240),calculationMode:cardioCalcMode||''};
  profile.fields.forEach(([id])=>{const value=cardioField(id)?.value.trim();if(value)data[id]=value;});
  const duration=parsePtNumber(data.durationMinutes||'0');
  if(!Number.isFinite(duration)||duration<=0){showAppToast('Informe a duração da atividade.');cardioField('durationMinutes')?.focus();return;}
  for(const id of ['distanceKm','speedKmh','incline','floors'])if(data[id]!==undefined&&(!Number.isFinite(parsePtNumber(data[id]))||parsePtNumber(data[id])<0)){showAppToast('Confira os valores informados.');return;}
  const speed=data.speedKmh!==undefined?parsePtNumber(data.speedKmh):null;
  const distance=data.distanceKm!==undefined?parsePtNumber(data.distanceKm):null;
  if(data.speedKmh!==undefined&&(speed<=0||speed>100)){showAppToast('Informe uma velocidade entre 0 e 100 km/h.');cardioField('speedKmh')?.focus();return;}
  if(data.distanceKm!==undefined&&(distance<=0||distance>500)){showAppToast('Informe uma distância maior que zero e menor ou igual a 500 km.');cardioField('distanceKm')?.focus();return;}
  const effortValue=data.resistance||data.level||'';
  const effortAdjustment=cardioEffortAdjustment(effortValue);
  if(effortAdjustment?.invalid){showAppToast('Informe um nível entre 1 e 20, ou deixe o campo em branco.');cardioField(data.resistance?'resistance':'level')?.focus();return;}
  const estimate=estimateCardioSession(item,duration,speed,effortValue);
  if(profile.title==='Escada'&&data.floors!==undefined){data.floorsEstimated=floorsField?.dataset.userEdited!=='true';data.floorsManual=!data.floorsEstimated;}
  const calorieRaw=caloriesInput.value.trim(),calorieManual=caloriesInput.dataset.userEdited==='true'&&calorieRaw!==''?Number(calorieRaw):null;
  if(calorieManual!==null&&(!Number.isFinite(calorieManual)||calorieManual<0||calorieManual>10000)){showAppToast('Informe calorias entre 0 e 10.000.');caloriesInput.focus();return;}
  if(distance===null&&estimate.distanceKm!==null)data.distanceKm=String(estimate.distanceKm);
  data.caloriesActive=calorieManual??estimate.caloriesActive;
  data.caloriesEstimated=calorieManual===null&&estimate.caloriesActive!==null;
  data.caloriesManual=calorieManual!==null;
  data.caloriesMet=estimate.met||null;
  data.caloriesEstimateBasis=calorieManual===null?estimate.caloriesEstimateBasis:'user-entered';
  data.weightAtEstimate=estimate.weightKg||null;
  data.calorieIntensityAdjustment=calorieManual===null?(estimate.effortAdjustment||1):null;
  const cardioWasComplete=(checks[key]||[]).includes(0);setDetails[key]??={};setDetails[key][0]=data;checks[key]=[0];updateWorkoutExerciseFocus(key,{advanceAfterCompletion:!cardioWasComplete});saveSetDetails();saveChecks();refreshCompletedWorkoutSnapshot();if(cardioStopwatchSession?.exerciseKey===key){cardioStopwatchSession=null;persistCardioStopwatch();stopCardioStopwatchTicker();}renderWorkout();syncWorkoutStateToWatch();close();showAppToast('Detalhes do cardio registrados.','success');promptFinishWhenComplete();
 };
 const unmark=modal.querySelector('.set-entry-unmark');if(unmark)unmark.onclick=()=>{checks[key]=(checks[key]||[]).filter(value=>value!==0);updateWorkoutExerciseFocus(key);saveChecks();renderWorkout();close();showAppToast('Registro desmarcado.');};
}

function openSetCompletionDialog(key,n){
 const item=current?.items.find(entry=>entry.uid===key);
 if(!item||n<0||n>=effectiveSeries(item))return;
 const wasDone=(checks[key]||[]).includes(n);
 const saved=setDetails[key]?.[n];
 const repsValue=saved?.reps||effectiveReps(item);
 const hasSavedLoad=saved&&Object.prototype.hasOwnProperty.call(saved,'load');
 const loadValue=hasSavedLoad?saved.load:(exerciseLoads[key]??null);
 const bodyweightValue=saved&&Object.prototype.hasOwnProperty.call(saved,'bodyweight')?Boolean(saved.bodyweight):Boolean(item.bodyweight);
 const canCustomize=prefs.customSeries!==false;
 const modal=document.createElement('div');
 modal.className='app-modal app-dialog-overlay';
 modal.innerHTML=`<section class="modal-sheet app-dialog-sheet set-entry-sheet" role="dialog" aria-modal="true" aria-label="Registrar série ${n+1}">
  <div class="modal-head"><div><small>SÉRIE ${n+1} DE ${effectiveSeries(item)}</small><h2>${escapeHtml(item.name)}</h2></div><button type="button" class="modal-close" aria-label="Fechar">×</button></div>
  <div class="set-entry-fields">
   <label>Reps. / duração<input id="setEntryReps" type="text" inputmode="text" maxlength="24" value="${escapeHtml(repsValue)}" ${canCustomize?'':'disabled'}></label>
   <label>Carga (kg)<input id="setEntryLoad" type="text" inputmode="decimal" autocomplete="off" placeholder="${bodyweightValue?'Sem carga externa':'Ex.: 12,5'}" value="${bodyweightValue||loadValue===null||loadValue===undefined?'':escapeHtml(formatLoad(loadValue))}" ${canCustomize&&!bodyweightValue?'':'disabled'}></label>
  </div>
  <label class="set-entry-bodyweight"><input id="setEntryBodyweight" type="checkbox" ${bodyweightValue?'checked':''}> <span>Peso corporal (sem carga externa)</span></label>
  <p class="set-entry-note" id="setEntryNote">${bodyweightValue?'Peso corporal selecionado. Não é necessário informar carga.':canCustomize?'Os valores ficam registrados somente nesta série.':'A personalização está desativada; serão usados os valores padrão.'}</p>
  ${wasDone?'<button type="button" class="set-entry-unmark">Desmarcar esta série</button>':''}
  <div class="app-dialog-actions"><button type="button" class="app-dialog-cancel">Cancelar</button><button type="button" class="primary-btn app-dialog-confirm">${wasDone?'Salvar alterações':'Concluir série'}</button></div>
 </section>`;
 document.body.append(modal);
 requestAnimationFrame(()=>modal.classList.add('is-visible'));
 const close=()=>closeAppDialog(modal);
 modal.querySelector('.modal-close').onclick=close;
 modal.querySelector('.app-dialog-cancel').onclick=close;
 modal.addEventListener('click',event=>{if(event.target===modal)close();});
 const bodyweightToggle=modal.querySelector('#setEntryBodyweight'),loadInput=modal.querySelector('#setEntryLoad'),note=modal.querySelector('#setEntryNote');
 const priorLoadText=loadValue===null||loadValue===undefined?'':formatLoad(loadValue);
 bodyweightToggle.addEventListener('change',()=>{
  loadInput.disabled=bodyweightToggle.checked||!canCustomize;
  if(bodyweightToggle.checked){loadInput.value='';loadInput.placeholder='Sem carga externa';}
  else{loadInput.placeholder='Ex.: 12,5';if(!loadInput.value)loadInput.value=priorLoadText;}
  note.textContent=bodyweightToggle.checked?'Peso corporal selecionado. Não é necessário informar carga.':canCustomize?'Os valores ficam registrados somente nesta série.':'A personalização está desativada; serão usados os valores padrão.';
 });
 modal.querySelector('.app-dialog-confirm').onclick=()=>{
  const reps=modal.querySelector('#setEntryReps').value;
  const isBodyweight=bodyweightToggle.checked;
  const parsedLoad=isBodyweight?null:parseLoad(loadInput.value);
  if(Number.isNaN(parsedLoad)){showAppToast('Digite uma carga válida, por exemplo 12,5.');loadInput.focus();return;}
  if(commitSetRecord(key,n,reps,parsedLoad,{startRest:true,bodyweight:isBodyweight}))close();
 };
 const unmark=modal.querySelector('.set-entry-unmark');
 if(unmark)unmark.onclick=()=>{
  checks[key]=(checks[key]||[]).filter(value=>value!==n);
  updateWorkoutExerciseFocus(key);
  saveChecks();refreshCompletedWorkoutSnapshot();close();updateSetCompletionUI(key,n);syncWorkoutStateToWatch();
 };
}

function renderWorkout(){
 if(!current)return;
 const doneCount=current.items.reduce((n,item)=>n+(checks[item.uid]||[]).length,0);
 const totalSets=current.items.reduce((n,item)=>n+effectiveSeries(item),0);
 const completedToday=workoutCompletedToday(current.id);
 $('#workout').classList.toggle('is-editing-workout',workoutEditMode);
 $('#workoutHead').innerHTML=`<div class="workout-title">
  <small>${completedToday&&!workoutEditMode?'CONFERÊNCIA DO TREINO · CONCLUÍDO':workoutWeekday(current.id)?`TREINO DE ${workoutWeekday(current.id).toUpperCase()} · `:''}${(current.duration||'~ 60 min').toUpperCase()}</small>
  <div class="workout-name-row"><h2>${escapeHtml(workoutDisplayName(current))}</h2></div>
  <div class="workout-name-actions">
   <button type="button" id="editWorkoutTitle" class="edit-title-btn" aria-label="Editar título do treino" title="Editar título">Editar título</button>
   <button type="button" id="toggleWorkoutEdit" class="workout-mode-toggle ${workoutEditMode?'editing':''}">${workoutEditMode?'Concluir edição':'Editar treino'}</button>
  </div>
  ${completedToday&&!workoutEditMode?'<button type="button" id="restartCompletedWorkout" class="danger-btn workout-restart-btn">Reiniciar treino</button>':''}
  <p><b>Grupos musculares:</b> ${escapeHtml(workoutMuscleSummary(current))}<br><br><b>Foco:</b> ${escapeHtml(current.focus)}</p>
  ${!workoutEditMode&&workoutStopwatchSession?.workoutId===String(current.id)?`<section class="view-card activity-stopwatch-card workout-stopwatch-card is-running"><span class="eyebrow">TREINO EM ANDAMENTO</span><strong id="workoutStopwatchDisplay">${activityStopwatchDisplay(stopwatchElapsedSeconds(workoutStopwatchSession))}</strong><small>O cronômetro continua contando mesmo com a tela bloqueada ou ao trocar de tela.</small><button type="button" class="danger-btn workout-stopwatch-discard" id="workoutDiscardSession">Descartar treino</button></section>`:''}
  ${!workoutEditMode?`<div class="workout-progress"><div><span>Progresso desta sessão</span><b>${doneCount}/${totalSets} itens</b></div><div class="mini-track"><i style="width:${totalSets?Math.min(100,doneCount/totalSets*100):0}%"></i></div></div>`:''}
  ${workoutEditMode?'<div class="workout-edit-hint">Organize seus exercícios: use as setas para alterar a posição ou remova os que não deseja. Para adicionar, use o botão ao final da lista.</div>':''}
 </div>`;
 const finishWrap=$('#finishBtn')?.closest('.finish-wrap');
 if(finishWrap)finishWrap.classList.toggle('hidden',completedToday&&!workoutEditMode);
 if($('#finishBtn'))$('#finishBtn').textContent=completedToday?'Treino concluído':'Concluir treino';
 if(workoutEditMode&&finishWrap)finishWrap.classList.remove('hidden');
 if(workoutEditMode){
  $('#exerciseList').innerHTML=`<div class="exercise-editor-list">${current.items.map((item,index)=>`<article class="exercise-editor-row" data-uid="${item.uid}">
   <span class="exercise-editor-position">${String(index+1).padStart(2,'0')}</span>
   <strong>${escapeHtml(item.name)}</strong>
   <div class="exercise-management">
    <div class="exercise-reorder-buttons">
     <button type="button" data-move-exercise="up" data-key="${item.uid}" aria-label="Mover ${escapeHtml(item.name)} para cima" title="Mover para cima" ${index===0?'disabled':''}>↑</button>
     <button type="button" data-move-exercise="down" data-key="${item.uid}" aria-label="Mover ${escapeHtml(item.name)} para baixo" title="Mover para baixo" ${index===current.items.length-1?'disabled':''}>↓</button>
    </div>
    <button type="button" class="remove-exercise" data-remove-exercise="${item.uid}" aria-label="Remover ${escapeHtml(item.name)}">Remover</button>
   </div>
  </article>`).join('')||'<p class="note">Ainda não há exercícios neste treino. Adicione um pela biblioteca.</p>'}</div>
  <div class="add-exercise-wrap"><button id="addExerciseBtn" class="primary-btn">Adicionar exercício da biblioteca</button></div>`;
 }else{
  $('#exerciseList').innerHTML=current.items.map((item,index)=>{
   const key=item.uid,count=checks[key]||[],series=effectiveSeries(item),pic=imagePath(item.image);
   return `<article class="exercise exercise-v5" data-uid="${key}">
    <div class="exercise-media-v5"><img data-image-key="${escapeHtml(item.image)}" src="${pic}" alt="Demonstração de ${escapeHtml(item.name)}" loading="lazy" onerror="this.onerror=null;this.src='assets/exercises/custom.svg'"><span class="exercise-number">${String(index+1).padStart(2,'0')}</span></div>
    <div class="exercise-image-action-row"><button type="button" class="exercise-detail-under-image" data-exercise-detail="${key}">Ver detalhes do exercício</button></div>
    <div class="exercise-v5-content"><div class="exercise-v5-title"><div><span class="eyebrow">${escapeHtml(item.muscle||'EXERCÍCIO')}</span><h3>${escapeHtml(item.name)}</h3></div></div>
     <p class="exercise-tip-v5">${escapeHtml(item.tip||'Execute o movimento com controle e amplitude confortável.')}</p>
     ${item.kind==='cardio'?`<div class="exercise-meta-v5 cardio-meta"><span>◷ Registro cardiovascular</span></div>
     <div class="cardio-entry-summary">${cardioSummaryMarkup(setDetails[key]?.[0])}</div>
     <div class="cardio-entry-actions">${cardioStopwatchSession?.workoutId===String(current.id)&&cardioStopwatchSession?.exerciseKey===key? (cardioStopwatchSession.finishedAtMs?`<button type="button" class="cardio-register-btn" data-cardio-details="${key}" aria-haspopup="dialog">Completar registro · ${activityStopwatchDisplay(stopwatchElapsedSeconds(cardioStopwatchSession))}</button><button type="button" class="danger-btn cardio-discard-btn" data-cardio-discard="${key}">Descartar sessão</button>`:`<span class="cardio-session-clock"><strong id="cardioStopwatchDisplay">${activityStopwatchDisplay(stopwatchElapsedSeconds(cardioStopwatchSession))}</strong><small>SESSÃO EM ANDAMENTO</small></span><button type="button" class="cardio-register-btn" data-cardio-finish="${key}">Finalizar sessão</button><button type="button" class="danger-btn cardio-discard-btn" data-cardio-discard="${key}">Descartar sessão</button>`):cardioStopwatchSession?`<span class="cardio-session-pending">Conclua primeiro: ${escapeHtml(cardioStopwatchSession.exerciseName||'outra sessão de cardio')}</span>`:count.includes(0)?`<button type="button" class="cardio-register-btn" data-cardio-details="${key}" aria-haspopup="dialog">Editar detalhes da sessão</button><span class="cardio-complete-label">Registrado</span>`:`<button type="button" class="cardio-register-btn" data-cardio-start="${key}">Iniciar sessão</button>`}</div>`:
     `<div class="exercise-meta-v5"><span>◷ Descanso ${escapeHtml(item.rest||'60–90 s')}</span>${item.bodyweight?'<span class="bodyweight-status">Peso corporal</span>':''}</div>
     <div class="sets-v5" style="--set-count:${series}" aria-label="${series} séries">${Array.from({length:series},(_,n)=>`<button class="set ${count.includes(n)?'checked':''}" type="button" data-key="${key}" data-n="${n}" aria-label="Abrir registro da série ${n+1}" aria-pressed="${count.includes(n)}" title="Série ${n+1}"><span class="set-indicator">${count.includes(n)?'●':'○'}</span><span>Série ${n+1}</span></button>`).join('')}</div>
     <div class="exercise-actions"><span class="rest">${count.length===series?'Séries concluídas':`${count.length} de ${series} séries marcadas`}</span><div><button type="button" data-rest="${restSeconds(item.rest)}">Iniciar descanso</button></div></div>`}
    </div></article>`;
  }).join('');
 }
 // Registros de musculação e cardio usam fluxos distintos.
 document.querySelectorAll('.set[data-key][data-n]').forEach(btn=>btn.onclick=()=>openSetCompletionDialog(btn.dataset.key,Number(btn.dataset.n)));
 // O botão de cardio recebe seu próprio listener a cada renderização do treino.
 // Isso evita depender de delegação global e garante o vínculo com o exercício atual.
 document.querySelectorAll('button[data-cardio-details]').forEach(btn=>{
  btn.onclick=event=>{
   event.preventDefault();
   event.stopPropagation();
   const key=btn.getAttribute('data-cardio-details');
   const workout=current;
   if(!key||!workout||!workout.items.some(entry=>entry.uid===key)){
    showAppToast('Não foi possível identificar esta atividade. Atualize a tela e tente novamente.');
    return;
   }
   try{openCardioDetailsDialog(key);}
   catch(error){console.error('Falha ao abrir registro de cardio:',error);showAppToast('Não foi possível abrir o registro. Tente novamente.');}
  };
 });
 document.querySelectorAll('[data-cardio-start]').forEach(btn=>btn.onclick=()=>{
  const key=btn.dataset.cardioStart,item=current?.items.find(entry=>entry.uid===key);if(!item)return;
  if(cardioStopwatchSession&&(cardioStopwatchSession.workoutId!==String(current.id)||cardioStopwatchSession.exerciseKey!==key)){showAppToast('Finalize e registre a sessão de cardio que já está em andamento antes de iniciar outra.','error');return;}
  if(cardioStopwatchSession?.finishedAtMs){showAppToast('Complete o registro da sessão de cardio já finalizada.','error');return;}
  if(!cardioStopwatchSession){cardioStopwatchSession={workoutId:String(current.id),exerciseKey:key,exerciseName:item.name,startedAtMs:Date.now()};persistCardioStopwatch();}
  startCardioStopwatchTicker();renderWorkout();showAppToast('Cronômetro do cardio iniciado.','success');
 });
 document.querySelectorAll('[data-cardio-finish]').forEach(btn=>btn.onclick=()=>{
  const key=btn.dataset.cardioFinish;if(!cardioStopwatchSession||cardioStopwatchSession.exerciseKey!==key)return;
  cardioStopwatchSession.elapsedSeconds=stopwatchElapsedSeconds(cardioStopwatchSession);cardioStopwatchSession.finishedAtMs=Date.now();persistCardioStopwatch();stopCardioStopwatchTicker();
  const duration=Math.max(0.1,Math.round(cardioStopwatchSession.elapsedSeconds/6)/10);renderWorkout();openCardioDetailsDialog(key,duration);
 });
 document.querySelectorAll('[data-cardio-discard]').forEach(btn=>btn.onclick=()=>{
  const key=btn.dataset.cardioDiscard;if(!cardioStopwatchSession||cardioStopwatchSession.exerciseKey!==key)return;
  const sessionName=cardioStopwatchSession.exerciseName||'sessão de cardio';
  showAppDialog({title:'Descartar sessão de cardio?',message:`O tempo e os detalhes ainda não salvos de “${sessionName}” serão descartados. Nenhum registro será adicionado ao histórico.`,confirmLabel:'Descartar sessão',cancelLabel:'Continuar sessão',onConfirm:()=>{cardioStopwatchSession=null;persistCardioStopwatch();stopCardioStopwatchTicker();renderWorkout();showAppToast('Sessão de cardio descartada.','success');}});
 });
 const discardWorkoutStopwatch=$('#workoutDiscardSession');
 if(discardWorkoutStopwatch)discardWorkoutStopwatch.onclick=()=>discardWorkoutSession(current.id);
 document.querySelectorAll('[data-rest]').forEach(btn=>btn.onclick=()=>startTimer(Number(btn.dataset.rest)));
 document.querySelectorAll('[data-remove-exercise]').forEach(btn=>btn.onclick=()=>removeExercise(btn.dataset.removeExercise));
 document.querySelectorAll('[data-move-exercise]').forEach(btn=>btn.onclick=()=>moveExercise(btn.dataset.key,btn.dataset.moveExercise));
 document.querySelectorAll('[data-exercise-detail]').forEach(btn=>btn.onclick=()=>{const item=current.items.find(e=>e.uid===btn.dataset.exerciseDetail);if(item)showExerciseDetail(item);});
 const addExercise=$('#addExerciseBtn');if(addExercise)addExercise.onclick=()=>{libraryDayId=current.id;showMain('biblioteca');};
 const toggleEdit=$('#toggleWorkoutEdit');
 if(toggleEdit)toggleEdit.onclick=()=>{workoutEditMode=!workoutEditMode;renderWorkout();showAppToast(workoutEditMode?'Modo de edição ativado.':'Edição concluída.','success');};
 const editTitle=$('#editWorkoutTitle');
 if(editTitle)editTitle.onclick=()=>showTextInputDialog({title:'Editar nome do treino',message:'Digite o nome que deseja exibir na sua programação.',value:workoutDisplayName(current),placeholder:'Ex.: Superiores A',onSave:cleaned=>{current.name=cleaned;saveWorkouts();renderWorkout();renderDays();renderHome();showAppToast('Nome do treino atualizado.','success');}});
 const restartButton=$('#restartCompletedWorkout');
 if(restartButton)restartButton.onclick=()=>restartCompletedWorkout(current.id);
 syncWorkoutStateToWatch();window.scrollTo(0,0);
}
function updateWorkoutProgress(){
 if(!current)return;const done=current.items.reduce((n,item)=>n+(checks[item.uid]||[]).length,0),total=current.items.reduce((n,item)=>n+effectiveSeries(item),0);const bar=$('#workoutHead .mini-track i'),label=$('#workoutHead .workout-progress b');if(bar)bar.style.width=`${total?Math.min(100,done/total*100):0}%`;if(label)label.textContent=`${done}/${total} itens`;
}
function showExerciseDetail(item){
 const catalog=CATALOG_BY_ID[item.catalogId||item.image]||{};
 const detail={...catalog,...item};
 const alternatives=(detail.alternatives||[]).map(id=>CATALOG_BY_ID[id]).filter(Boolean);
 const visualNote='';
 const modal=document.createElement('div');modal.className='app-modal';modal.innerHTML=`<div class="modal-sheet exercise-detail-sheet"><div class="modal-head"><div><small>GUIA DO EXERCÍCIO</small><h2>${escapeHtml(detail.name)}</h2></div><button type="button" class="modal-close" aria-label="Fechar">×</button></div><img class="detail-image" data-image-key="${escapeHtml(detail.image)}" src="${imagePath(detail.image)}" alt="Imagem ilustrativa de ${escapeHtml(detail.name)}"><div class="detail-chips"><span>${escapeHtml(detail.muscle||'Exercício')}</span><span>${escapeHtml(detail.equipmentGroup||detail.equipment||'Equipamento a definir')}</span><span>${escapeHtml(detail.difficulty||'Intermediário')}</span><span>${effectiveSeries(detail)} séries</span>${isCardioExercise(detail)?'':`<span>Descanso ${escapeHtml(detail.rest||'1,5 min')}</span>`}</div>${visualNote}<div class="detail-muscle-panel"><div><small>MÚSCULO PRINCIPAL</small><strong>${escapeHtml(detail.muscle||'Não informado')}</strong></div><div><small>MÚSCULOS SECUNDÁRIOS</small><strong>${escapeHtml(detail.secondary||'Estabilizadores')}</strong></div><div><small>EQUIPAMENTO</small><strong>${escapeHtml(detail.equipment||'A definir')}</strong></div><div><small>NÍVEL SUGERIDO</small><strong>${escapeHtml(detail.difficulty||'Intermediário')}</strong></div></div><div class="detail-instructions"><h3>Como executar</h3><p>${escapeHtml(detail.tip||'Faça o movimento com controle, sem impulso e respeitando sua amplitude confortável.')}</p><p>Use uma carga que permita manter a técnica durante todas as repetições. Interrompa se sentir dor aguda ou desconforto incomum.</p></div>${alternatives.length?`<div class="detail-alternatives"><h3>Exercícios equivalentes</h3><div>${alternatives.map(a=>`<span>${escapeHtml(a.name)}</span>`).join('')}</div></div>`:''}<a class="primary-btn video-open-btn" href="${videoSearchUrl(detail.name)}" target="_self" rel="noopener noreferrer">▶ Pesquisar vídeo</a><p class="note">A pesquisa abre vídeos publicados por terceiros. Confira a técnica e adapte o exercício à sua condição e orientação profissional.</p></div>`;
 document.body.append(modal);modal.querySelector('.modal-close').onclick=()=>modal.remove();modal.addEventListener('click',e=>{if(e.target===modal)modal.remove();});
}
function openWorkout(id,{planSlotIndex=null,startTimer=false,startedAtMs=null,exerciseIndex=null}={}){
 const target=getWorkout(id);if(!target)return;
 if(startTimer&&workoutStopwatchSession&&workoutStopwatchSession.workoutId!==String(target.id)){
  showAppDialog({title:'Outro treino ainda está em andamento',message:`O cronômetro de “${workoutStopwatchSession.workoutName||'outro treino'}” ainda está ativo. Para iniciar este treino, será necessário descartar somente o cronômetro anterior; os exercícios e registros já salvos serão preservados. Deseja continuar?`,confirmLabel:'Iniciar este treino',cancelLabel:'Manter sessão anterior',onConfirm:()=>{workoutStopwatchSession=null;persistWorkoutStopwatch();stopWorkoutStopwatchTicker();openWorkout(id,{planSlotIndex,startTimer:true});}});
  return;
 }
 current=target;const inferred=weekSchedule.findIndex(value=>String(value)===String(id));currentPlanSlotIndex=Number.isInteger(planSlotIndex)&&planSlotIndex>=0&&planSlotIndex<7?planSlotIndex:(inferred>=0?inferred:null);if(startTimer&&!workoutStopwatchSession){workoutStopwatchSession={workoutId:String(current.id),workoutName:current.name,startedAtMs:Number(startedAtMs)||Date.now()};persistWorkoutStopwatch();}workoutStartedAt=workoutStopwatchSession?.workoutId===String(current.id)?(Number(workoutStopwatchSession.startedAtMs)||Date.now()):null;finishPromptShown=false;workoutEditMode=false;
 const savedPosition=safeRead('watchWorkoutPositionV1',null);
 const sameSessionPosition=savedPosition&&String(savedPosition.workoutId)===String(current.id)&&
  Number(savedPosition.startedAtMs)===Number(workoutStopwatchSession?.workoutId===String(current.id)?workoutStopwatchSession.startedAtMs:0);
 const requestedIndex=exerciseIndex!==null&&exerciseIndex!==undefined&&Number.isInteger(Number(exerciseIndex))?Number(exerciseIndex):null;
 watchExerciseIndex=requestedIndex!==null?Math.max(0,Math.min(current.items.length-1,requestedIndex)):
  (sameSessionPosition?Math.max(0,Math.min(current.items.length-1,Number(savedPosition.exerciseIndex)||0)):0);
 pushAppRoute({view:'workout',id});homeView.classList.add('hidden');$('#days').classList.add('hidden');$('#workoutListHead').classList.add('hidden');$('#workoutHistory')?.classList.add('hidden');extraView.classList.add('hidden');$('#workout').classList.remove('hidden');setActiveNav('treinos');renderWorkout();if(workoutStopwatchSession?.workoutId===String(current.id))startWorkoutStopwatchTicker();if(cardioStopwatchSession?.workoutId===String(current.id))startCardioStopwatchTicker();
}
function saveIndividualExercise(key){
 const item=current?.items.find(e=>e.uid===key);if(!item)return;
 const s=$(`[data-edit-field="series"][data-uid="${key}"]`),r=$(`[data-edit-field="reps"][data-uid="${key}"]`);
 if(!s||!r)return;
 if(!setExerciseSettings(item,s.value,r.value))return;
 renderWorkout();
}
function saveLoadInput(input){
 const key=input.dataset.loadInput, value=parseLoad(input.value);
 if(Number.isNaN(value)){showAppToast('Digite uma carga válida, por exemplo 12,5.');input.focus();return;}
 if(value===null)delete exerciseLoads[key];else exerciseLoads[key]=value;
 saveLoads();input.value=value===null?'':formatLoad(value);syncWorkoutStateToWatch();
}
function adjustLoad(key,delta){
 const value=Number(exerciseLoads[key]||0)+delta;exerciseLoads[key]=Math.max(0,Math.round(value*100)/100);saveLoads();
 const input=$(`#load-${key}`);if(input)input.value=formatLoad(exerciseLoads[key]);syncWorkoutStateToWatch();
}
function removeExercise(key){
 const index=current.items.findIndex(e=>e.uid===key);if(index<0)return;
 const name=current.items[index].name;
 showAppDialog({title:'Remover exercício?',message:`Deseja remover “${name}” deste treino? Os registros individuais das séries e a carga deste exercício também serão removidos.`,confirmLabel:'Remover exercício',cancelLabel:'Manter',onConfirm:()=>{
  const currentIndex=current.items.findIndex(e=>e.uid===key);if(currentIndex<0)return;
  current.items.splice(currentIndex,1);if(cardioStopwatchSession?.exerciseKey===key){cardioStopwatchSession=null;persistCardioStopwatch();stopCardioStopwatchTicker();}delete checks[key];delete exerciseLoads[key];delete setDetails[key];refreshWorkoutDuration(current);saveWorkouts();saveChecks();saveLoads();saveSetDetails();renderWorkout();renderDays();showAppToast(`${name} foi removido do treino.`,'success');
 }});
}
function showAddExerciseModal(dayId){
 const modal=document.createElement('div');modal.className='app-modal';modal.id='exerciseModal';
 modal.innerHTML=`<div class="modal-sheet"><div class="modal-head"><div><small>PERSONALIZAR TREINO</small><h2>Adicionar exercício</h2></div><button type="button" class="modal-close" id="closeExerciseModal">×</button></div>
  <form id="addExerciseForm"><label>Escolha um exercício<select id="exerciseCatalogSelect">${CATALOG.map(item=>`<option value="${item.id}">${item.name} · ${item.muscle}</option>`).join('')}</select></label>
  <div id="customExerciseFields" class="hidden"><label>Nome do exercício<input id="customExerciseName" maxlength="60" placeholder="Ex.: Abdução no cabo"></label><label>Grupo muscular<input id="customExerciseMuscle" maxlength="40" placeholder="Ex.: Glúteos"></label></div>
  <div class="form-grid"><label>Séries<input id="newExerciseSeries" type="number" min="1" max="10" value="${prefs.series}" required></label><label>Repetições / duração<input id="newExerciseReps" type="text" value="${prefs.reps}" maxlength="24" required></label></div>
  <button class="primary-btn" type="submit">Adicionar ao treino</button></form></div>`;
 document.body.append(modal);
 $('#closeExerciseModal').onclick=()=>modal.remove();modal.addEventListener('click',e=>{if(e.target===modal)modal.remove();});
 $('#exerciseCatalogSelect').onchange=()=>{$('#customExerciseFields').classList.toggle('hidden',$('#exerciseCatalogSelect').value!=='custom');const item=CATALOG_BY_ID[$('#exerciseCatalogSelect').value];if(item){$('#newExerciseReps').value=item.reps;}};
 $('#addExerciseForm').onsubmit=(event)=>{
  event.preventDefault();const choice=$('#exerciseCatalogSelect').value;let data;
  if(choice==='custom'){
   const name=$('#customExerciseName').value.trim(),muscle=$('#customExerciseMuscle').value.trim();if(!name||!muscle){showAppToast('Informe o nome do exercício e o grupo muscular.');return;}
   data={name,muscle,kind:'strength',image:'custom',rest:'60–90 s',tip:'Execute com controle, respeitando sua amplitude confortável.',equipment:'Equipamento personalizado',equipmentGroup:'Outros',secondary:'Músculos estabilizadores',difficulty:'Intermediário'};
  }else{const c=CATALOG_BY_ID[choice];data={...c};}
  const item={uid:uid('custom'),name:data.name,muscle:data.muscle,kind:data.kind,series:Math.max(1,Math.min(10,Number($('#newExerciseSeries').value)||3)),reps:$('#newExerciseReps').value.trim(),rest:exerciseRestLabel(data),tip:data.tip,image:data.image,individual:true};
  if(!item.reps){showAppToast('Informe as repetições ou duração.');return;}
  const target=getWorkout(dayId);if(!target){showAppToast('Não foi possível localizar o treino selecionado.','error');return;}target.items.push(item);checks[item.uid]=[];refreshWorkoutDuration(target);saveWorkouts();saveChecks();modal.remove();goBackInApp();renderDays();showAppToast(`${item.name} foi adicionado a ${workoutWeekday(target.id)||'treino'} · ${workoutDisplayName(target)}.`,'success');
 };
}
function backToDays(){current=null;homeView.classList.add('hidden');$('#workout').classList.add('hidden');$('#days').classList.remove('hidden');$('#workoutListHead').classList.remove('hidden');$('#workoutHistory')?.classList.remove('hidden');extraView.classList.add('hidden');setActiveNav('treinos');renderDays();window.scrollTo(0,0);}
$('#backBtn').onclick=goBackInApp;
function openWorkoutFinishDialog(){
 if(!current)return;
 finishPromptShown=true;
 const strengthItems=current.items.filter(item=>!isCardioExercise(item));
 const hasCardioItems=current.items.some(item=>isCardioExercise(item));
 const allBodyweight=strengthItems.length>0&&!hasCardioItems&&strengthItems.every(item=>item.bodyweight===true);
 const defaultFinishMet=allBodyweight?'3':'3.5';
 const elapsed=workoutStopwatchSession?.workoutId===String(current.id)?Math.max(1,Math.round(stopwatchElapsedSeconds(workoutStopwatchSession)/60)):(workoutStartedAt?Math.max(1,Math.round((Date.now()-workoutStartedAt)/60000)):Number(prefs.sessionMinutes)||60);
 const modal=document.createElement('div');modal.className='app-modal app-dialog-overlay';
 modal.innerHTML=`<section class="modal-sheet app-dialog-sheet workout-finish-sheet" role="dialog" aria-modal="true" aria-label="Concluir treino">
  <div class="modal-head"><div><small>SESSÃO CONCLUÍDA</small><h2>Registrar resultado</h2></div><button type="button" class="modal-close" aria-label="Fechar">×</button></div>
  <p class="app-dialog-message">Você concluiu as atividades do treino. Deseja finalizar a sessão? A duração já foi calculada desde o início do treino; ajuste apenas se necessário. Informe também a intensidade aproximada para estimarmos o gasto energético. O cálculo usa o peso corporal salvo no perfil e valores MET de referência.</p>
  <div class="finish-fields">
   <label>Duração (min)<input id="finishDuration" type="number" inputmode="numeric" min="1" max="600" step="1" value="${Math.min(600,elapsed)}"></label>
   <label>Calorias estimadas<input id="finishCalories" type="text" value="" placeholder="—" readonly aria-live="polite"></label>
   <label class="finish-intensity-field">Tipo / intensidade<select id="finishMet"><option value="3.5" ${defaultFinishMet==='3.5'?'selected':''}>Musculação geral (MET 3,5)</option><option value="6">Musculação vigorosa (MET 6,0)</option><option value="5.8">Circuito / superséries (MET 5,8)</option><option value="7.3">Aeróbico geral (MET 7,3)</option><option value="3" ${defaultFinishMet==='3'?'selected':''}>Peso corporal (MET 3,0)</option></select></label>
  </div>
  <p class="note">${bodyProfile.weight>0?`Peso usado no cálculo: ${fmtKg(bodyProfile.weight)}.`:'Para calcular calorias, cadastre seu peso em Progresso. A sessão será salva mesmo sem esse dado.'} O resultado é uma estimativa, não uma medição direta.</p>
  <label class="finish-extra-session"><input type="checkbox" id="finishAsExtra"> Registrar como sessão extra, sem atualizar o treino planejado existente.</label>
  <div class="app-dialog-actions"><button type="button" class="app-dialog-cancel">Continuar no treino</button><button type="button" class="primary-btn app-dialog-confirm">Sim, concluir treino</button></div>
 </section>`;
 document.body.append(modal);applyNumericInputModes(modal);requestAnimationFrame(()=>modal.classList.add('is-visible'));
 const finishDurationInput=modal.querySelector('#finishDuration');
 const finishMetInput=modal.querySelector('#finishMet');
 const finishCaloriesInput=modal.querySelector('#finishCalories');
 const updateFinishCalories=()=>{
  const duration=Number(finishDurationInput.value),met=Number(finishMetInput.value);
  const estimate=bodyProfile.weight>0&&Number.isFinite(duration)&&duration>0?calculateMETCalories(met,bodyProfile.weight,duration):null;
  finishCaloriesInput.value=estimate?`${estimate.active} kcal`:'';
  finishCaloriesInput.placeholder=bodyProfile.weight>0?'—':'Cadastre o peso no perfil';
  finishCaloriesInput.dataset.estimatedCalories=estimate?String(estimate.active):'';
 };
 finishDurationInput.addEventListener('input',updateFinishCalories);
 finishMetInput.addEventListener('change',updateFinishCalories);
 updateFinishCalories();
 const close=()=>closeAppDialog(modal);modal.querySelector('.modal-close').onclick=close;modal.querySelector('.app-dialog-cancel').onclick=close;
 modal.addEventListener('click',event=>{if(event.target===modal)close();});
 modal.querySelector('.app-dialog-confirm').onclick=()=>{
  const duration=Number(modal.querySelector('#finishDuration').value),met=Number(modal.querySelector('#finishMet').value);
  if(!Number.isFinite(duration)||duration<1||duration>600){showAppToast('Informe uma duração entre 1 e 600 minutos.','error');return;}
  const estimate=bodyProfile.weight>0?calculateMETCalories(met,bodyProfile.weight,duration):null;
  const completedAt=new Date(),planContext=planDayContext(completedAt),asExtra=modal.querySelector('#finishAsExtra')?.checked===true;
  const inferredSlot=weekSchedule.findIndex(value=>String(value)===String(current.id));
  const planSlotIndex=Number.isInteger(currentPlanSlotIndex)?currentPlanSlotIndex:(inferredSlot>=0?inferredSlot:null);
  const plannedSessionKey=planContext.started&&Number.isInteger(planSlotIndex)?`${planCycleId}:week-${planContext.weekNumber}:slot-${planSlotIndex}`:null;
  const exerciseSnapshot=current.items.map(item=>workoutExerciseSnapshot(item));
  const startedAtMs=Number(workoutStopwatchSession?.workoutId===String(current.id)?workoutStopwatchSession.startedAtMs:workoutStartedAt)||completedAt.getTime();
  const sourceSessionId='phone:'+String(current.id)+':'+String(startedAtMs);
  const nextRecord={id:uid('activity'),sourceSessionId,startedAtMs,kind:'workout',workoutId:current.id,name:current.name,date:completedAt.toISOString(),durationMinutes:duration,met,weightKg:bodyProfile.weight||null,caloriesGross:estimate?.gross??null,caloriesActive:estimate?.active??null,exerciseSnapshot,planCycleId:planCycleId,planStartDateAtRecord:planContext.startDate,planWeekNumber:planContext.weekNumber,planSlotIndex,plannedSessionKey:asExtra?null:plannedSessionKey,isExtraSession:asExtra};
  const saveResult=upsertPlannedWorkoutRecord(activityLog,nextRecord,{sessionKey:plannedSessionKey,cycleId:planCycleId,weekNumber:planContext.weekNumber,slotIndex:planSlotIndex,planStartDateAtRecord:planContext.startDate,workoutId:current.id,workoutName:current.name});
  activityLog=saveResult.records;
  if(saveResult.updated)showAppToast('Registro do treino planejado atualizado, sem criar duplicata.','success');
  localStorage.setItem('activityLogV1',JSON.stringify(activityLog));
  syncDailyGoalsCompletionHistory();
  syncCompletedWorkoutToWatch(nextRecord);
  if(!completed.includes(current.id))completed.push(current.id);
  localStorage.setItem('doneDays',JSON.stringify(completed));workoutStartedAt=null;workoutStopwatchSession=null;persistWorkoutStopwatch();stopWorkoutStopwatchTicker();if(!$('#timer').classList.contains('hidden'))skipTimer();close();
  const message=estimate?`Treino salvo. Gasto ativo estimado: ${formatKcal(estimate.active)}.`:'Treino salvo. Cadastre seu peso para habilitar a estimativa de calorias.';
  currentPlanSlotIndex=null;showMain('inicio');renderHome();showAppToast(message,'success');
 };
}
$('#finishBtn').onclick=()=>{if(!workoutEditMode)openWorkoutFinishDialog();};
function startTimer(s){
 clearInterval(timerInt);
 seconds=Math.max(1,Math.round(Number(s)||1));
 timerPaused=false;
 $('#timer').classList.remove('hidden');
 updateTimer();
 updateTimerControls();
 timerInt=setInterval(()=>{
  if(timerPaused)return;
  seconds=Math.max(0,seconds-1);
  updateTimer();
  if(seconds<=0){
   clearInterval(timerInt);timerInt=null;timerPaused=false;
   $('#timerStatus').textContent='Descanso concluído';
   $('#timerPause').textContent='Concluído';
   $('#timerPause').disabled=true;
   if(navigator.vibrate)navigator.vibrate([180,100,180,100,260]);
   showAppToast('Descanso concluído. Pode continuar!','success');
   syncWorkoutStateToWatch();
  }
 },1000);
 syncWorkoutStateToWatch();
}
function updateTimer(){
 $('#timerValue').textContent=`${String(Math.floor(seconds/60)).padStart(2,'0')}:${String(seconds%60).padStart(2,'0')}`;
}
function updateTimerControls(){
 const pause=$('#timerPause'),status=$('#timerStatus'),skip=$('#timerSkip');
 if(pause){pause.disabled=seconds<=0;pause.textContent=timerPaused?'Retomar':'Pausar';}
 if(status)status.textContent=seconds<=0?'Descanso concluído':timerPaused?'Cronômetro pausado':'Descansando';
 if(skip)skip.textContent=seconds<=0?'Fechar':'Pular';
}
function toggleTimerPause(){
 if(seconds<=0||$('#timer').classList.contains('hidden'))return;
 timerPaused=!timerPaused;
 updateTimerControls();
 syncWorkoutStateToWatch();
}
function addTimer15(){
 if($('#timer').classList.contains('hidden')||seconds<=0){startTimer(15);return;}
 seconds+=15;updateTimer();updateTimerControls();syncWorkoutStateToWatch();
}
function skipTimer(){
 clearInterval(timerInt);timerInt=null;timerPaused=false;seconds=0;
 $('#timer').classList.add('hidden');
 updateTimerControls();
 syncWorkoutStateToWatch();
}
$('#timerPause').onclick=toggleTimerPause;
$('#timerAdd').onclick=addTimer15;
$('#timerSkip').onclick=skipTimer;
$('#timerClose').onclick=skipTimer;
navItems.forEach(btn=>btn.addEventListener('click',()=>showMain(btn.dataset.view)));
document.querySelectorAll('[data-go]').forEach(btn=>btn.onclick=()=>showMain(btn.dataset.go));

function bmiValue(){return bodyProfile.height>0&&bodyProfile.weight>0?bodyProfile.weight/((bodyProfile.height/100)**2):null;}
function ageFromBirthDate(value){if(!/^\d{4}-\d{2}-\d{2}$/.test(String(value||'')))return null;const [year,month,day]=String(value).split('-').map(Number);const birth=new Date(year,month-1,day);if(birth.getFullYear()!==year||birth.getMonth()!==month-1||birth.getDate()!==day)return null;const today=new Date();let age=today.getFullYear()-year;if(today.getMonth()<month-1||(today.getMonth()===month-1&&today.getDate()<day))age--;return age>=0&&age<=120?age:null;}
function profileAge(){return prefs.birthDate?ageFromBirthDate(prefs.birthDate):Number(prefs.age)||null;}
// A dieta só é liberada após o preenchimento e salvamento dos dados essenciais do perfil.
// Foto e medidas opcionais não bloqueiam o acesso.
function isDietProfileComplete(){
 const weight=Number(bodyProfile?.weight),height=Number(bodyProfile?.height);
 const age=prefs.birthDate?ageFromBirthDate(prefs.birthDate):null;
 return !bodyProfileEditing
  &&String(prefs.displayName||'').trim().length>0
  &&['masculino','feminino'].includes(String(prefs.gender||''))
  &&weight>=20&&weight<=350
  &&height>=80&&height<=250
  &&Number.isInteger(age)&&age>=19&&age<=78;
}
function workoutDisplayName(workout){let name=String(workout?.name||'Treino');name=name.replace(/^\s*(?:treino\s*)?dia\s*\d+\s*(?:[—–:-]\s*)?/i,'').replace(/\s*(?:[-–—(]\s*)?dia\s*\d+\s*\)?\s*$/i,'').trim();return name||String(workout?.name||'Treino');}
function workoutMuscleSummary(workout){
 const items=Array.isArray(workout?.items)?workout.items:[];
 const groups=[],seen=new Set();
 items.forEach(item=>{
  let label=String(item?.muscle||'').trim();
  if(!label&&isCardioExercise(item))label='Cardio';
  // Simplifica variações como “Antebraço • flexores” para um único grupo.
  label=label.split(/\s*[•·]\s*/)[0].trim();
  if(!label)return;
  const key=label.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('pt-BR').replace(/\s+/g,' ');
  if(seen.has(key))return;
  seen.add(key);groups.push(label);
 });
 return groups.length?groups.join(', '):String(workout?.sub||'Grupos musculares não informados');
}
function workoutWeekday(workoutId){const index=weekSchedule.findIndex(id=>String(id)===String(workoutId));return index>=0?WEEKDAY_NAMES[index]:'';}
function bmiLabel(value){if(value===null)return 'Informe altura e peso';if(value<18.5)return 'Abaixo do peso';if(value<25)return 'Faixa adequada';if(value<30)return 'Sobrepeso';if(value<35)return 'Obesidade grau I';if(value<40)return 'Obesidade grau II';return 'Obesidade grau III';}
function fmtKg(v){return Number(v).toLocaleString('pt-BR',{minimumFractionDigits:1,maximumFractionDigits:1})+' kg';}
function completedWeeksCount(){return new Set([...weightLog.filter(x=>!x.isCarryForward).map(x=>Number(x.week)||0),...measureLog.filter(x=>!x.isCarryForward).map(x=>Number(x.week)||0)].filter(Boolean)).size;}
function estimatedRepsDone(){
 let total=0;
 for(const w of workouts) for(const item of w.items){
  if(isFixedReps(item))continue;
  const done=(checks[item.uid]||[]).length;
  if(!done)continue;
  const nums=String(effectiveReps(item)).match(/\d+/g);
  if(!nums)continue;
  const perSet=nums.length>1&&String(effectiveReps(item)).includes('–')?Math.round((Number(nums[0])+Number(nums[1]))/2):Number(nums[0]);
  total+=done*perSet;
 }
 return total;
}
function trendChart(points,cls='weight-chart',empty='Registre pelo menos dois pesos semanais para visualizar a evolução.'){
 if(!points.length)return `<p class="note">${empty}</p>`;
 const values=points.map(p=>Number(p.y)).filter(Number.isFinite),min=Math.min(...values)-1,max=Math.max(...values)+1;
 const coords=points.map((p,i)=>({x:22+i*(284/Math.max(1,points.length-1)),y:135-(Number(p.y)-min)/(max-min||1)*115,label:p.x}));
 return `<svg class="${cls}" viewBox="0 0 320 160" role="img" aria-label="Gráfico de evolução"><line x1="22" y1="12" x2="22" y2="135"/><line x1="22" y1="135" x2="306" y2="135"/><polyline points="${coords.map(p=>`${p.x},${p.y}`).join(' ')}"/>${coords.map(p=>`<circle cx="${p.x}" cy="${p.y}" r="4"/><text x="${p.x}" y="153" text-anchor="middle">${escapeHtml(p.label)}</text>`).join('')}</svg>`;
}
function metricLabel(key){return Object.fromEntries(PROGRESS_MEASURE_KEYS)[key]||key;}
const PROGRESS_MEASURE_KEYS=[['waist','Cintura'],['abdomen','Abdômen'],['hip','Quadril'],['chest','Peito'],['armLeft','Braço esquerdo'],['armRight','Braço direito'],['thighLeft','Coxa esquerda'],['thighRight','Coxa direita'],['calfLeft','Panturrilha esquerda'],['calfRight','Panturrilha direita']];
function nextProgressWeekFor(kind){
 const own=kind==='weight'?weightLog:measureLog,other=kind==='weight'?measureLog:weightLog;
 const ownWeeks=new Set(own.map(row=>Number(row.week)||0).filter(Boolean));
 const otherWeeks=new Set(other.map(row=>Number(row.week)||0).filter(Boolean));
 const max=Math.max(0,...ownWeeks,...otherWeeks);
 for(let week=1;week<=max;week++)if(!ownWeeks.has(week))return week;
 return max+1||1;
}
function planDayContext(date=new Date()){
 const todayKey=localDateValue(date),startKey=planStartDate||todayKey;
 const today=new Date(`${todayKey}T12:00:00`),start=new Date(`${startKey}T12:00:00`);
 const elapsed=Math.floor((today-start)/86400000),totalDays=Math.max(1,Number(planWeeks)||1)*7;
 return {dayNumber:elapsed+1,weekNumber:elapsed>=0?Math.floor(elapsed/7)+1:null,weekdayIndex:date.getDay(),weekday:WEEKDAY_NAMES[date.getDay()],started:elapsed>=0,active:elapsed>=0&&elapsed<totalDays,finished:elapsed>=totalDays,startDate:startKey,totalDays};
}

function normalizePlannedSessionName(value){
 return String(value||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/^\s*(?:treino\s*)?dia\s*\d+\s*(?:[—–:-]\s*)?/i,'').replace(/\s+/g,' ').trim();
}
function findPlannedWorkoutRecordIndexes(records,{sessionKey,cycleId,weekNumber,slotIndex,planStartDateAtRecord,workoutId,workoutName}){
 return (Array.isArray(records)?records:[]).map((row,index)=>({row,index})).filter(({row})=>{
  if(!row||row.isExtraSession||row.recordType==='free-activity'||(row.kind&&row.kind!=='workout'))return false;
  if(row.plannedSessionKey===sessionKey)return true;
  const sameCycleWeek=row.planCycleId===cycleId&&Number(row.planWeekNumber)===Number(weekNumber);
  if(sameCycleWeek&&Number.isInteger(row.planSlotIndex)&&row.planSlotIndex===slotIndex)return true;
  const recordedDate=new Date(row.date);if(Number.isNaN(recordedDate.getTime()))return false;
  const recordedPlan=planDayContext(recordedDate);
  const samePlanWeek=recordedPlan.started&&recordedPlan.startDate===planStartDateAtRecord&&recordedPlan.weekNumber===weekNumber;
  if(!samePlanWeek)return false;
  const sameWorkout=String(row.workoutId)===String(workoutId);
  const sameName=normalizePlannedSessionName(row.name)===normalizePlannedSessionName(workoutName);
  const sameSlot=row.planSlotIndex===slotIndex||(!Number.isInteger(row.planSlotIndex)&&recordedDate.getDay()===slotIndex);
  return sameSlot&&(sameWorkout||sameName);
 }).map(({index})=>index);
}

function upsertPlannedWorkoutRecord(records,nextRecord,sessionContext){
 const currentRecords=Array.isArray(records)?records.slice():[];
 if(!sessionContext?.sessionKey||nextRecord?.isExtraSession){currentRecords.push(nextRecord);return {records:currentRecords,updated:false};}
 const matchingIndexes=findPlannedWorkoutRecordIndexes(currentRecords,sessionContext);
 if(!matchingIndexes.length){currentRecords.push(nextRecord);return {records:currentRecords,updated:false};}
 // Preserve the first session's ID and original date; corrections update its
 // details instead of creating another history row. Collapse legacy duplicates
 // for the same planned slot, but never touch explicitly extra sessions.
 const orderedMatches=matchingIndexes.slice().sort((a,b)=>String(currentRecords[a].date).localeCompare(String(currentRecords[b].date)));
 const existing=currentRecords[orderedMatches[0]],removeSet=new Set(orderedMatches.slice(1));
 const merged=currentRecords.filter((row,index)=>!removeSet.has(index));
 const canonicalIndex=merged.findIndex(row=>row.id===existing.id);
 if(canonicalIndex<0){merged.push(nextRecord);return {records:merged,updated:false};}
 merged[canonicalIndex]={...existing,...nextRecord,id:existing.id,date:existing.date,createdAt:existing.createdAt||existing.date,planCycleId:existing.planCycleId||sessionContext.cycleId,planStartDateAtRecord:existing.planStartDateAtRecord||sessionContext.planStartDateAtRecord,planWeekNumber:existing.planWeekNumber||sessionContext.weekNumber,planSlotIndex:sessionContext.slotIndex,plannedSessionKey:sessionContext.sessionKey};
 return {records:merged,updated:true};
}

function parsePtNumber(raw){const value=String(raw??'').trim().replace(/\s/g,'').replace(',','.');if(!/^\d+(\.\d{1,2})?$/.test(value))return NaN;return Number(value);}
// --- Dieta: estimativa educativa e plano editável baseado em alimentos da TACO ---
// Composição por 100 g de parte comestível. Fonte principal: TACO, 4ª ed., NEPA/Unicamp (2011).
const DIET_BASE_FOODS=[
 {id:'rice',name:'Arroz tipo 1 cozido',kcal:128,p:2.5,f:.2,c:28.1,unit:'porção',unitGrams:100},
 {id:'brown-rice',name:'Arroz integral cozido',kcal:124,p:2.6,f:1,c:25.8,unit:'porção',unitGrams:100},
 {id:'beans',name:'Feijão carioca cozido',kcal:76,p:4.8,f:.5,c:13.6,unit:'concha',unitGrams:140},
 {id:'chicken',name:'Peito de frango grelhado',kcal:159,p:32,f:2.5,c:0,unit:'filé',unitGrams:100},
 {id:'oats',name:'Aveia em flocos',kcal:394,p:13.9,f:8.5,c:66.6,unit:'colher de sopa',unitGrams:15},
 {id:'egg',name:'Ovo cozido',kcal:146,p:13.3,f:9.5,c:.6,unit:'unidade',unitGrams:50},
 {id:'banana',name:'Banana-prata',kcal:98,p:1.3,f:.1,c:26,unit:'unidade',unitGrams:90},
 {id:'apple',name:'Maçã Fuji com casca',kcal:56,p:.3,f:.05,c:15.2,unit:'unidade',unitGrams:130},
 {id:'papaya',name:'Mamão formosa',kcal:45,p:.8,f:.1,c:11.6,unit:'porção',unitGrams:150},
 {id:'yogurt',name:'Iogurte natural',kcal:51,p:4.1,f:3,c:1.9,unit:'pote',unitGrams:170},
 {id:'yogurt-skim',name:'Iogurte natural desnatado',kcal:41,p:3.8,f:.3,c:5.8,unit:'pote',unitGrams:170},
 {id:'bread',name:'Pão integral',kcal:253,p:9.4,f:3.7,c:49.9,unit:'fatia',unitGrams:25},
 {id:'cheese',name:'Queijo minas frescal',kcal:264,p:17.4,f:20.2,c:3.2,unit:'fatia',unitGrams:30},
 {id:'sweet-potato',name:'Batata-doce cozida',kcal:77,p:.6,f:.1,c:18.4,unit:'porção',unitGrams:100},
 {id:'potato',name:'Batata inglesa cozida',kcal:52,p:1.2,f:.1,c:11.9,unit:'porção',unitGrams:100},
 {id:'cassava',name:'Mandioca cozida',kcal:125,p:.6,f:.3,c:30.1,unit:'porção',unitGrams:100},
 {id:'peanuts',name:'Amendoim torrado salgado',kcal:606,p:22.5,f:54,c:18.7,unit:'colher de sopa',unitGrams:15},
 {id:'olive-oil',name:'Azeite de oliva',kcal:884,p:0,f:100,c:0,unit:'colher de chá',unitGrams:5},
 {id:'tomato',name:'Tomate para salada cru',kcal:21,p:.8,f:.05,c:5.1,unit:'porção',unitGrams:100},
 {id:'ricotta',name:'Ricota',kcal:140,p:12.6,f:8.1,c:3.8,unit:'porção',unitGrams:40}
];
let DIET_CUSTOM_FOODS=safeRead('dietFoodCatalogV1',[]);
if(!Array.isArray(DIET_CUSTOM_FOODS))DIET_CUSTOM_FOODS=[];
DIET_CUSTOM_FOODS=DIET_CUSTOM_FOODS.filter(food=>food&&typeof food.id==='string'&&typeof food.name==='string'&&[food.kcal,food.p,food.f,food.c].every(value=>Number.isFinite(Number(value))));
// Migração não destrutiva: bebidas cadastradas nas versões anteriores passam a usar ml.
// Os nutrientes antigos permanecem referenciados por 100 g, com densidade aproximada de 1 g/ml.
DIET_CUSTOM_FOODS=DIET_CUSTOM_FOODS.map(food=>{
 const item={...food};
 if(item.productType!=='industrialized'&&dietLooksLikeBeverage(item)){
  const oldBasis=item.nutritionBasis||'100g';
  item.measureUnit='ml';item.nutritionBasis=oldBasis==='100ml'?'100ml':'100g';
  if(item.nutritionBasis==='100g'){item.densityGPerMl=Number(item.densityGPerMl)||1;item.densityEstimated=true;}
  item.unit='copo';item.unitGrams=200;item.servingAmount=Number(item.servingAmount)||200;item.incrementGrams=25;
 }
 return item;
});
function dietBaseFoodCategory(id){
 const map={'rice':'Cereais e derivados','brown-rice':'Cereais e derivados','beans':'Leguminosas','chicken':'Carnes e aves','oats':'Cereais e derivados','egg':'Ovos','banana':'Frutas','apple':'Frutas','papaya':'Frutas','yogurt':'Leites e derivados','yogurt-skim':'Leites e derivados','bread':'Cereais e derivados','cheese':'Leites e derivados','sweet-potato':'Raízes e tubérculos','potato':'Raízes e tubérculos','cassava':'Raízes e tubérculos','peanuts':'Oleaginosas','olive-oil':'Óleos e gorduras','tomato':'Verduras e hortaliças','ricotta':'Leites e derivados'};
 return map[id]||'Alimentos diversos';
}
let DIET_EXTERNAL_FOODS=[];
let DIET_EXTERNAL_INDUSTRIAL_FOODS=[];
let DIET_STATIC_SOURCE_MAP={};
let DIET_FOODS=[...DIET_BASE_FOODS.map(food=>({...food,category:food.category||dietBaseFoodCategory(food.id)})),...DIET_CUSTOM_FOODS];
let DIET_FOOD_BY_ID=Object.fromEntries(DIET_FOODS.map(food=>[food.id,food]));
function refreshDietFoodCatalog(){DIET_FOODS=[...DIET_BASE_FOODS.map(food=>({...food,category:food.category||dietBaseFoodCategory(food.id)})),...DIET_EXTERNAL_FOODS,...DIET_EXTERNAL_INDUSTRIAL_FOODS,...DIET_CUSTOM_FOODS];DIET_FOOD_BY_ID=Object.fromEntries(DIET_FOODS.map(food=>[food.id,food]));}
function dietResolveStaticFoodSources(foods){
 const ignored=new Set(['com','para','por','sem','tipo','de','da','do','em','e','cru','crua','cozido','cozida']);
 const next={};
 DIET_BASE_FOODS.forEach(base=>{
  const normalizeTokens=value=>dietNormalizeText(value).replace(/[^a-z0-9]+/g,' ').trim();
  const tokens=normalizeTokens(base.name).split(/\s+/).filter(token=>token.length>1&&!ignored.has(token));
  let best=null,bestScore=0;
  foods.forEach(food=>{
   const haystack=normalizeTokens(`${food.originalName||''} ${food.name||''}`);
   if(base.id==='yogurt'&&/desnatado/.test(haystack))return;
   if(base.id==='yogurt-skim'&&!/desnatado/.test(haystack))return;
   const matched=tokens.filter(token=>haystack.includes(token)).length;
   const score=tokens.length?matched/tokens.length:0;
   if(score>bestScore){best=food;bestScore=score;}
  });
  if(best&&bestScore>=.8)next[base.id]=best.id;
 });
 DIET_STATIC_SOURCE_MAP=next;
}
function dietFoodForCalculation(foodId){const mappedId=DIET_STATIC_SOURCE_MAP[foodId]||foodId;return DIET_FOOD_BY_ID[mappedId]||DIET_FOOD_BY_ID[foodId]||null;}
function dietInstallExternalFoods(foods){DIET_EXTERNAL_FOODS=Array.isArray(foods)?foods:[];dietResolveStaticFoodSources(DIET_EXTERNAL_FOODS);refreshDietFoodCatalog();}
function saveDietFoodCatalog(){localStorage.setItem('dietFoodCatalogV1',JSON.stringify(DIET_CUSTOM_FOODS));}
function dietNormalizeText(value){return String(value||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('pt-BR').trim();}
function dietLooksLikeBeverage(value){
 const text=dietNormalizeText(typeof value==='string'?value:`${value?.name||''} ${value?.category||''} ${value?.categoryDetails||''}`);
 if(/\b(em po|po para|po instantaneo|leite condensado|leite em po|cafe em po|cha em folhas|caldo em cubo|caldo em po|suco em po|refresco em po)\b/.test(text))return false;
 return /\b(bebida|suco|nectar|refrigerante|agua|leite|cafe|cha|caldo|isotonico|energetico|refresco|cerveja|vinho|kombucha|bebida lactea|agua de coco|polpa para beber)\b/.test(text);
}
function dietApplyFoodMeasureMetadata(food){
 if(!food||typeof food!=='object')return food;
 if(!food.measureUnit&&dietLooksLikeBeverage(food)){
  food.measureUnit='ml';
  food.nutritionBasis=food.nutritionBasis||'100g';
  food.densityGPerMl=1;
  food.densityEstimated=true;
  food.unit=food.unit&&food.unit!=='porção'?food.unit:'copo';
  food.unitGrams=Number(food.unitGrams)||200;
  food.servingAmount=Number(food.servingAmount)||200;
  food.incrementGrams=25;
 }
 if(!food.measureUnit)food.measureUnit='g';
 if(!food.nutritionBasis)food.nutritionBasis=food.measureUnit==='ml'?'100ml':'100g';
 return food;
}
function dietFoodAmountFactor(food,amount){
 const quantity=Math.max(0,Number(amount)||0);
 if(food?.nutritionBasis==='100ml')return quantity/100;
 if(food?.measureUnit==='ml'){
  const density=Number(food?.densityGPerMl);
  return quantity*(Number.isFinite(density)&&density>0?density:1)/100;
 }
 return quantity/100;
}
function dietSuggestedStep(food){
 const text=dietNormalizeText(`${food?.name||''} ${food?.category||''}`);
 if(/azeite|oleo|manteiga|margarina|castanha|amendoim|semente|mel |acucar|geleia|pasta|tempero|molho|sal /.test(text))return 5;
 if(/fruta|verdura|hortalica|arroz|feij|leguminosa|carne|ave|frango|peito|bife|peixe|raiz|tuberculo|batata|mandioca|macarrao|massa/.test(text))return 50;
 return 25;
}
function dietSafeNumber(value){if(value==='tr'||value===null||value===undefined||value==='')return 0;const number=Number(value);return Number.isFinite(number)&&number>0?number:0;}
const DIET_NUTRIENT_FIELDS=[
 {key:'water',label:'Água estimada',unit:'g',sourceKey:'umidade_pct'},
 {key:'ash',label:'Cinzas',unit:'g',sourceKey:'cinzas_g'},
 {key:'fiber',label:'Fibras',unit:'g',sourceKey:'fibras_g'},
 {key:'saturatedFat',label:'Gorduras saturadas',unit:'g',sourceKey:'gorduras_saturadas_g'},
 {key:'monounsaturatedFat',label:'Gorduras monoinsaturadas',unit:'g',sourceKey:'gorduras_mono_g'},
 {key:'polyunsaturatedFat',label:'Gorduras poli-insaturadas',unit:'g',sourceKey:'gorduras_poli_g'},
 {key:'cholesterol',label:'Colesterol',unit:'mg',sourceKey:'colesterol_mg'},
 {key:'calcium',label:'Cálcio',unit:'mg',sourceKey:'calcio_mg'},
 {key:'magnesium',label:'Magnésio',unit:'mg',sourceKey:'magnesio_mg'},
 {key:'manganese',label:'Manganês',unit:'mg',sourceKey:'manganes_mg'},
 {key:'phosphorus',label:'Fósforo',unit:'mg',sourceKey:'fosforo_mg'},
 {key:'iron',label:'Ferro',unit:'mg',sourceKey:'ferro_mg'},
 {key:'sodium',label:'Sódio',unit:'mg',sourceKey:'sodio_mg'},
 {key:'potassium',label:'Potássio',unit:'mg',sourceKey:'potassio_mg'},
 {key:'copper',label:'Cobre',unit:'mg',sourceKey:'cobre_mg'},
 {key:'zinc',label:'Zinco',unit:'mg',sourceKey:'zinco_mg'},
 {key:'retinol',label:'Retinol',unit:'µg',sourceKey:'retinol_mcg'},
 {key:'vitaminARE',label:'Vitamina A (RE)',unit:'µg',sourceKey:'vit_a_re_mcg'},
 {key:'vitaminARAE',label:'Vitamina A (RAE)',unit:'µg',sourceKey:'vit_a_rae_mcg'},
 {key:'thiamin',label:'Tiamina (B1)',unit:'mg',sourceKey:'tiamina_mg'},
 {key:'riboflavin',label:'Riboflavina (B2)',unit:'mg',sourceKey:'riboflavina_mg'},
 {key:'pyridoxine',label:'Piridoxina (B6)',unit:'mg',sourceKey:'piridoxina_mg'},
 {key:'niacin',label:'Niacina (B3)',unit:'mg',sourceKey:'niacina_mg'},
 {key:'vitaminC',label:'Vitamina C',unit:'mg',sourceKey:'vitamina_c_mg'}
];
function dietParseCompositionValue(raw){
 if(raw===null||raw===undefined||raw==='')return {value:null,status:'not_analyzed'};
 if(typeof raw==='string'&&/^(?:tr|tra[cç]os?)$/i.test(raw.trim()))return {value:0,status:'trace'};
 if(typeof raw==='string'&&/^nd$/i.test(raw.trim()))return {value:null,status:'not_determined'};
 const value=Number(raw);return Number.isFinite(value)?{value,status:'measured'}:{value:null,status:'not_analyzed'};
}
function dietFoodCompositionFromMapaNutri(data={}){
 const nutrients={};
 DIET_NUTRIENT_FIELDS.forEach(field=>{nutrients[field.key]={...dietParseCompositionValue(data[field.sourceKey]),unit:field.unit};});
 return nutrients;
}
function dietFoodFromMapaNutri(entry){
 const data=entry?.por_100g||{};const slug=String(entry?.slug||'').trim();const name=String(entry?.nome||'').trim();
 if(!slug||!name||data.kcal==null||data.proteinas_g==null||data.carboidratos_g==null||data.gorduras_totais_g==null)return null;
 const nutrients=dietFoodCompositionFromMapaNutri(data);
 const fiberValue=nutrients.fiber?.value,sodiumValue=nutrients.sodium?.value;
 const food={id:`mapanutri-${slug}`,slug,name,originalName:String(entry.nome_original_taco||name),tacoId:entry.taco_id??null,category:String(entry.categoria||'Outros'),kcal:dietSafeNumber(data.kcal),p:dietSafeNumber(data.proteinas_g),c:dietSafeNumber(data.carboidratos_g),f:dietSafeNumber(data.gorduras_totais_g),fiber:fiberValue,sodiumMg:sodiumValue,nutrients,unit:'porção',unitGrams:100,measureUnit:'g',nutritionBasis:'100g',source:'MapaNutri',sourceName:'MapaNutri (dados TACO/NEPA-UNICAMP)',sourceType:'nutrition_database',sourceUrl:String(entry.url||`https://mapanutri.com.br/calorias/${slug}/`),sourceLicense:'CC BY 4.0',sourceAccessedAt:new Date().toISOString().slice(0,10),sourceVerification:'published_database',sourcePer100g:true};
 if(dietLooksLikeBeverage({name,category:food.category}))Object.assign(food,{measureUnit:'ml',nutritionBasis:'100g',densityGPerMl:1,densityEstimated:true,unit:'copo',unitGrams:200,servingAmount:200});
 food.measureSuggestions=Array.isArray(entry.medidas_caseiras)?entry.medidas_caseiras.filter(item=>item&&Number(item.gramas)>0).map(item=>({label:String(item.medida||''),grams:Number(item.gramas),reference:String(item.fonte||'')})):[];
 food.incrementGrams=dietSuggestedStep(food);return food;
}
const DIET_MEALS=[
 {id:'breakfast',label:'Café da manhã',share:.25,recipes:[
  {name:'Aveia, iogurte e banana',items:[['oats',40],['yogurt',170],['banana',90]]},
  {name:'Pão integral com ovos e mamão',items:[['bread',50],['egg',100],['papaya',100]]},
  {name:'Iogurte com aveia e amendoim',items:[['yogurt-skim',170],['oats',30],['peanuts',12],['apple',80]]}
 ]},
 {id:'morning-snack',label:'Lanche da manhã',share:.10,recipes:[
  {name:'Banana com amendoim',items:[['banana',90],['peanuts',12]]},
  {name:'Iogurte com mamão',items:[['yogurt-skim',170],['papaya',120]]},
  {name:'Pão integral com ricota',items:[['bread',40],['ricotta',40]]}
 ]},
 {id:'lunch',label:'Almoço',share:.30,recipes:[
  {name:'Arroz, feijão e frango',items:[['rice',120],['beans',100],['chicken',120],['tomato',100],['olive-oil',5]]},
  {name:'Arroz integral, feijão e frango',items:[['brown-rice',130],['beans',100],['chicken',120],['tomato',100],['olive-oil',5]]},
  {name:'Batata-doce com frango e feijão',items:[['sweet-potato',180],['chicken',130],['beans',80],['tomato',100],['olive-oil',5]]}
 ]},
 {id:'afternoon-snack',label:'Lanche da tarde',share:.10,recipes:[
  {name:'Iogurte com banana e aveia',items:[['yogurt-skim',170],['banana',70],['oats',15]]},
  {name:'Pão integral com queijo minas',items:[['bread',50],['cheese',25],['tomato',50]]},
  {name:'Ovo, fruta e amendoim',items:[['egg',50],['apple',100],['peanuts',8]]}
 ]},
 {id:'dinner',label:'Jantar',share:.20,recipes:[
  {name:'Frango com batata-doce',items:[['chicken',120],['sweet-potato',160],['tomato',120],['olive-oil',5]]},
  {name:'Arroz, feijão e omelete',items:[['rice',90],['beans',80],['egg',100],['tomato',100]]},
  {name:'Mandioca com frango e ricota',items:[['cassava',130],['chicken',100],['ricotta',35],['tomato',100]]}
 ]},
 {id:'supper',label:'Ceia',share:.05,recipes:[
  {name:'Iogurte natural',items:[['yogurt-skim',120],['oats',10]]},
  {name:'Mamão com iogurte',items:[['papaya',120],['yogurt-skim',100]]},
  {name:'Banana com ricota',items:[['banana',60],['ricotta',35]]}
 ]}
];
function dietEmptyTotals(){return {kcal:0,p:0,c:0,f:0,fiber:0,sodiumMg:0,nutrients:Object.fromEntries(DIET_NUTRIENT_FIELDS.map(field=>[field.key,{value:0,known:0,measured:0,trace:0,missing:0,unit:field.unit}]))};}
function dietFoodNutrient(food,key){
 const entry=food?.nutrients?.[key];
 if(entry&&typeof entry==='object')return entry;
 if(key==='fiber'&&food&&food.fiber!==undefined)return dietParseCompositionValue(food.fiber);
 if(key==='sodium'&&food&&food.sodiumMg!==undefined)return dietParseCompositionValue(food.sodiumMg);
 return {value:null,status:'not_available'};
}
function dietFoodTotals(items){
 const sum=dietEmptyTotals();
 (items||[]).forEach(item=>{
  const food=dietFoodForCalculation(item.foodId);if(!food)return;
  const factor=dietFoodAmountFactor(food,item.grams);
  sum.kcal+=Number(food.kcal||0)*factor;sum.p+=Number(food.p||0)*factor;sum.c+=Number(food.c||0)*factor;sum.f+=Number(food.f||0)*factor;
  DIET_NUTRIENT_FIELDS.forEach(field=>{
   const raw=dietFoodNutrient(food,field.key),slot=sum.nutrients[field.key];
   if(raw.status==='trace'){slot.trace+=1;slot.known+=1;return;}
   if(raw.value!==null&&Number.isFinite(Number(raw.value))){slot.value+=Number(raw.value)*factor;slot.known+=1;slot.measured+=1;}
   else slot.missing+=1;
  });
 });
 sum.fiber=sum.nutrients.fiber?.value||0;sum.sodiumMg=sum.nutrients.sodium?.value||0;
 return sum;
}
function dietMergeTotals(target,source){
 const result=target||dietEmptyTotals();['kcal','p','c','f'].forEach(key=>result[key]=(Number(result[key])||0)+(Number(source?.[key])||0));
 DIET_NUTRIENT_FIELDS.forEach(field=>{const a=result.nutrients[field.key]||(result.nutrients[field.key]={value:0,known:0,measured:0,trace:0,missing:0,unit:field.unit}),b=source?.nutrients?.[field.key];if(!b)return;a.value+=Number(b.value)||0;a.known+=Number(b.known)||0;a.measured+=Number(b.measured)||0;a.trace+=Number(b.trace)||0;a.missing+=Number(b.missing)||0;});
 result.fiber=result.nutrients.fiber?.value||0;result.sodiumMg=result.nutrients.sodium?.value||0;return result;
}
function dietNutrientDetailsContentMarkup(totals){
 // Exibe somente nutrientes com pelo menos um valor numérico analisado; campos ausentes,
 // não analisados ou classificados apenas como traços não ocupam espaço na lista.
 const rows=DIET_NUTRIENT_FIELDS.filter(field=>{
  const slot=totals?.nutrients?.[field.key];
  return slot&&Number(slot.measured)>0&&Number.isFinite(Number(slot.value));
 }).map(field=>{
  const slot=totals.nutrients[field.key];
  return `<div class="diet-nutrient-detail-row"><span>${escapeHtml(field.label)}</span><b>${dietRound(slot.value,1)} ${field.unit}</b></div>`;
 }).join('');
 if(!rows)return '';
 return `<div class="diet-nutrient-detail-grid">${rows}</div>`;
}
function dietNutrientDetailsMarkup(totals,context=''){
 const content=dietNutrientDetailsContentMarkup(totals);
 if(!content)return '';
 return `<details class="diet-nutrient-details ${context}"><summary>Ver fibras, gorduras, minerais, vitaminas e outros componentes</summary>${content}</details>`;
}
function dietRound(value,digits=0){const n=Number(value)||0;return n.toLocaleString('pt-BR',{minimumFractionDigits:digits,maximumFractionDigits:digits});}
function dietFoodPortion(food,grams){const amount=Math.max(0,Number(grams)||0),unit=food?.measureUnit==='ml'?'ml':'g';if(food?.unitGrams&&amount>=food.unitGrams*.65){const count=amount/food.unitGrams;if(Math.abs(count-Math.round(count))<.08){const plural={'unidade':'unidades','fatia':'fatias','concha':'conchas','pote':'potes','copo':'copos','colher de sopa':'colheres de sopa','porção':'porções'}[food.unit]||food.unit;return `${Math.round(count)} ${Math.round(count)>1?plural:food.unit} · ${dietRound(amount)} ${unit}`;}}return `${dietRound(amount)} ${unit}`;}
function dietEstimate(){
 const weight=Number(bodyProfile.weight),height=Number(bodyProfile.height),age=Number(profileAge()),gender=prefs.gender;
 if(!(weight>=20&&weight<=350&&height>=80&&height<=250&&age>=19&&age<=78))return null;
 const sexConstant=gender==='masculino'?5:gender==='feminino'?-161:-78;
 const bmr=10*weight+6.25*height-5*age+sexConstant;
 const factor=Number(dietPreferences.activityFactor)||1.375;
 const tdee=bmr*factor;
 const goal=dietPreferences.goal||({emagrecimento:'loss',hipertrofia:'gain'}[prefs.goal]||'maintenance');
 const target=tdee*(goal==='loss'?.85:goal==='gain'?1.08:1);
 let protein=weight*(goal==='maintenance'?1.6:1.8),fat=weight*.8;
 let carb=Math.max(0,(target-protein*4-fat*9)/4);
 if(carb<.5){protein=weight*1.6;fat=weight*.65;carb=Math.max(0,(target-protein*4-fat*9)/4);}
 return {weight,height,age,gender,genderAssumed:!gender,bmr,tdee,target:Math.round(target/25)*25,goal,macros:{p:protein,c:carb,f:fat}};
}
function dietRecipeFitScore(totals,target,items=[],seedItems=[]){
 const relative=(actual,goal)=>Math.abs((Number(actual)||0)-(Number(goal)||0))/Math.max(1,Number(goal)||1);
 const macroError=relative(totals.kcal,target.kcal)*2.2+relative(totals.p,target.p)*2.0+relative(totals.c,target.c)*1.0+relative(totals.f,target.f)*1.1;
 const portionDrift=items.reduce((sum,item,index)=>{const seed=Math.max(5,Number(seedItems[index]?.grams)||5);return sum+Math.abs(Math.log(Math.max(1,Number(item.grams)||1)/seed));},0)/Math.max(1,items.length);
 return macroError+portionDrift*.22;
}
function dietOptimizeRecipePortions(originalItems,target){
 const initialKcal=dietFoodTotals(originalItems).kcal;
 const calorieFactor=Math.min(2,Math.max(.55,target.kcal/Math.max(1,initialKcal)));
 const seedItems=originalItems.map(item=>({foodId:item.foodId,grams:Math.max(5,Math.round(item.grams*calorieFactor/5)*5)}));
 let items=seedItems.map(item=>({...item}));
 let totals=dietFoodTotals(items),score=dietRecipeFitScore(totals,target,items,seedItems);
 // Ajuste limitado por ingrediente: procura melhorar os macros sem transformar a receita em porções extremas.
 for(let pass=0;pass<3;pass++){
  let changed=false;
  for(let index=0;index<items.length;index++){
   const seed=Math.max(5,Number(seedItems[index].grams)||5);
   const min=Math.max(5,Math.round(seed*.72/5)*5),max=Math.min(1200,Math.round(seed*1.28/5)*5);
   const candidates=[items[index].grams-10,items[index].grams-5,items[index].grams,items[index].grams+5,items[index].grams+10,seed].map(value=>Math.min(max,Math.max(min,Math.round(value/5)*5)));
   let best={grams:items[index].grams,totals,score};
   [...new Set(candidates)].forEach(grams=>{
    const trial=items.map((item,itemIndex)=>itemIndex===index?{...item,grams}:item);
    const trialTotals=dietFoodTotals(trial),trialScore=dietRecipeFitScore(trialTotals,target,trial,seedItems);
    if(trialScore<best.score)best={grams,totals:trialTotals,score:trialScore};
   });
   if(best.grams!==items[index].grams){items[index]={...items[index],grams:best.grams};totals=best.totals;score=best.score;changed=true;}
  }
  if(!changed)break;
 }
 return {items,totals,macroFitScore:score};
}
function createDietPlan(){
 const estimate=dietEstimate();if(!estimate)return null;
 const meals=DIET_MEALS.map(meal=>{
  const target={kcal:estimate.target*meal.share,p:estimate.macros.p*meal.share,c:estimate.macros.c*meal.share,f:estimate.macros.f*meal.share};
  const options=meal.recipes.map(recipe=>{
   const originalItems=recipe.items.map(([foodId,grams])=>({foodId,grams}));
   const optimized=dietOptimizeRecipePortions(originalItems,target);
   return {name:recipe.name,items:optimized.items,macroFitScore:optimized.macroFitScore};
  }).sort((a,b)=>a.macroFitScore-b.macroFitScore);
  return {id:meal.id,label:meal.label,selected:0,visible:true,target,options};
 });
 const dataMode=DIET_EXTERNAL_FOODS.length?`MapaNutri/TACO ampliada (${DIET_EXTERNAL_FOODS.length} registros consultados)`:'Tabela local de referência TACO';
 return {schemaVersion:2,createdAt:new Date().toISOString(),source:dataMode,sourceVersion:'TACO 4ª edição / MapaNutri CC BY 4.0',estimate,meals};
}
function dietOptionKey(option){return dietNormalizeText(option?.name||'');}
function dietOptionSnapshot(option){
 if(!option||typeof option!=='object')return null;
 return {name:String(option.name||'Alternativa favorita'),items:Array.isArray(option.items)?JSON.parse(JSON.stringify(option.items)):[],macroFitScore:Number.isFinite(Number(option.macroFitScore))?Number(option.macroFitScore):undefined};
}
function dietFavoriteOptionMatches(meal,option){
 const favorite=meal?.favoriteOption;
 return !!favorite&&!!dietOptionKey(favorite)&&dietOptionKey(favorite)===dietOptionKey(option);
}
function preserveDietFavorites(nextPlan,previousPlan){
 if(!nextPlan?.meals||!previousPlan?.meals)return;
 nextPlan.meals.forEach(meal=>{
  const previous=previousPlan.meals.find(item=>item.id===meal.id),favorite=dietOptionSnapshot(previous?.favoriteOption);
  if(!favorite)return;
  let matching=meal.options.find(option=>dietOptionKey(option)===dietOptionKey(favorite));
  if(!matching){
   // Se a lista de receitas mudar em uma versão futura, mantém a favorita salva disponível.
   matching=dietOptionSnapshot(favorite);
   matching.isSavedFavorite=true;
   meal.options.push(matching);
  }
  meal.favoriteOption=dietOptionSnapshot(matching);
 });
}
function toggleDietFavorite(mealId){
 const meal=dietPlan?.meals.find(item=>item.id===mealId);if(!meal)return;
 const option=meal.options?.[Number(meal.selected)||0];if(!option)return;
 const removing=dietFavoriteOptionMatches(meal,option);
 meal.favoriteOption=removing?null:dietOptionSnapshot(option);
 saveDietPlan();renderDiet();
 showAppToast(removing?'Favorito removido desta refeição.':'Alternativa salva como favorita.','success');
}
function saveDietPlan(){localStorage.setItem('dietPlanV1',JSON.stringify(dietPlan));}
function saveDietPreferences(){localStorage.setItem('dietPreferencesV1',JSON.stringify(dietPreferences));}
function openDietGeneratorModal(){
 if(!isDietProfileComplete()){showAppToast('Complete e salve os dados essenciais do Perfil para liberar a dieta.','info');return;}
 const goal=dietPreferences.goal||({emagrecimento:'loss',hipertrofia:'gain'}[prefs.goal]||'maintenance');
 const goalOptions=[{value:'loss',label:'Emagrecimento'},{value:'maintenance',label:'Manutenção'},{value:'gain',label:'Ganho de massa'}];
 const factorOptions=[{value:'1.2',label:'Baixo · pouca atividade fora dos treinos'},{value:'1.375',label:'Leve · 1 a 3 dias por semana'},{value:'1.55',label:'Moderado · 3 a 5 dias por semana'},{value:'1.725',label:'Alto · 6 a 7 dias por semana'}];
 const estimate=dietEstimate();
 const modal=document.createElement('div');modal.className='app-modal app-dialog-overlay diet-generator-modal';
 modal.innerHTML=`<section class="modal-sheet app-dialog-sheet diet-generator-sheet" role="dialog" aria-modal="true" aria-label="Atualizar sugestão de dieta"><div class="modal-head"><div><small>PLANEJAMENTO ALIMENTAR</small><h2>Atualizar sugestão de dieta</h2></div><button type="button" class="modal-close" aria-label="Fechar">×</button></div><p class="app-dialog-message">A sugestão utiliza seus dados corporais do Perfil. Escolha o objetivo e o nível de atividade fora dos treinos.</p>${!estimate?'<p class="diet-profile-inline"><a href="#" id="dietGeneratorProfile">Completar dados no Perfil</a></p>':''}<div class="diet-generator-fields">${appSelectMarkup('dietModalGoal','Objetivo',goal,goalOptions)}${appSelectMarkup('dietModalActivity','Nível de atividade',String(dietPreferences.activityFactor||1.55),factorOptions)}</div>${estimate?`<div class="diet-profile-reference"><span><small>PESO</small><b>${dietRound(estimate.weight,1)} kg</b></span><span><small>ALTURA</small><b>${dietRound(estimate.height)} cm</b></span><span><small>IDADE</small><b>${estimate.age} anos</b></span></div>`:'<div class="diet-profile-reference diet-profile-missing"><strong>Complete peso, altura e data de nascimento para calcular sua sugestão.</strong></div>'}<div class="diet-generator-actions"><button type="button" class="primary-btn workout-generator-submit" id="dietGenerateConfirm">Atualizar sugestão de dieta</button><button type="button" class="app-dialog-cancel diet-generator-cancel">Cancelar</button></div></section>`;
 document.body.append(modal);requestAnimationFrame(()=>modal.classList.add('is-visible'));
 const close=()=>closeAppDialog(modal);modal.querySelector('.modal-close').onclick=close;modal.querySelector('.app-dialog-cancel').onclick=close;modal.addEventListener('click',event=>{if(event.target===modal)close();});
 bindAppSelects();
 const profileLink=modal.querySelector('#dietGeneratorProfile');if(profileLink)profileLink.onclick=event=>{event.preventDefault();close();showMain('ajustes');};
 modal.querySelector('#dietGenerateConfirm').onclick=()=>{
  const nextGoal=modal.querySelector('#dietModalGoal').value,nextFactor=Number(modal.querySelector('#dietModalActivity').value);
  dietPreferences={...dietPreferences,goal:nextGoal,activityFactor:nextFactor};saveDietPreferences();
  const nextEstimate=dietEstimate();
  if(!nextEstimate){showAppToast('Informe peso, altura e data de nascimento válida no Perfil para calcular a sugestão.','error');return;}
  const build=async()=>{
   const confirmButton=modal.querySelector('#dietGenerateConfirm');if(confirmButton){confirmButton.disabled=true;confirmButton.textContent='Atualizando composição nutricional…';}
   try{await loadDietFoodDatabase();}catch(error){console.warn('Usando a tabela local de referência porque a base ampliada não pôde ser consultada.',error);}
   const previousPlan=dietPlan?JSON.parse(JSON.stringify(dietPlan)):null;
   const previousVisibility=new Map((previousPlan?.meals||[]).map(meal=>[meal.id,meal.visible!==false]));
   dietPlan=createDietPlan();
   if(!dietPlan){showAppToast('Não foi possível calcular a sugestão com os dados atuais.','error');return;}
   preserveDietFavorites(dietPlan,previousPlan);
   dietPlan.meals.forEach(meal=>{if(previousVisibility.has(meal.id))meal.visible=previousVisibility.get(meal.id);});
   dietOriginalPlan=JSON.parse(JSON.stringify(dietPlan));saveDietPlan();localStorage.setItem('dietPlanOriginalV1',JSON.stringify(dietOriginalPlan));dietEditMode=false;close();renderDiet();renderHome();showAppToast('Sugestão de dieta gerada.','success');
  };
  if(dietPlan){close();showAppDialog({title:'Atualizar sugestão de dieta?',message:'A nova sugestão substituirá as quantidades e edições manuais do plano atual. A ingestão já registrada continuará no histórico.',confirmLabel:'Atualizar sugestão',cancelLabel:'Manter plano atual',onConfirm:build});}else build();
 };
}
function outsideDietFoodSnapshot(item){
 const food=dietFoodForCalculation(item.foodId);if(!food)return null;
 const amount=Math.max(0,Number(item.grams)||0),factor=dietFoodAmountFactor(food,amount);
 return {
  name:String(food.name||'Alimento'),grams:amount,unit:food.measureUnit==='ml'?'ml':'g',
  kcal:Math.max(0,Number(food.kcal)||0)*factor,p:Math.max(0,Number(food.p)||0)*factor,
  c:Math.max(0,Number(food.c)||0)*factor,f:Math.max(0,Number(food.f)||0)*factor,
  sourceName:String(food.sourceName||food.source||''),sourceUrl:String(food.sourceUrl||''),
  barcode:String(food.barcode||''),brand:String(food.brand||'')
 };
}
function openDietOutsideMealModal(){
 const modal=document.createElement('div');modal.className='app-modal app-dialog-overlay diet-outside-meal-modal';
 modal.innerHTML=`<section class=\"modal-sheet diet-outside-meal-sheet\" role=\"dialog\" aria-modal=\"true\" aria-label=\"Registrar refeição fora da dieta\">
  <div class=\"modal-head\"><div><small>REGISTRO ALIMENTAR · ${escapeHtml(historyDateLabel(localDateValue()))}</small><h2>Refeição fora da dieta</h2></div><button type=\"button\" class=\"modal-close\" aria-label=\"Fechar\">×</button></div>
  <p class=\"app-dialog-message\">Registre o que você consumiu. Este lançamento será somado ao histórico e ao comparativo energético, sem alterar sua sugestão de dieta.</p>
  <label class=\"diet-outside-meal-slot\">Qual refeição foi realizada?<select id=\"dietOutsideMealSlot\"><option value=\"\" selected disabled>Selecione uma refeição</option>${DIET_MEALS.map(meal=>`<option value=\"${escapeHtml(meal.id)}\">${escapeHtml(meal.label)}</option>`).join('')}</select></label>
  <div class=\"diet-outside-meal-foods-head\"><strong>Alimentos consumidos</strong><span id=\"dietOutsideFoodCount\">Nenhum alimento adicionado</span></div>
  <div class=\"diet-outside-meal-food-list\" id=\"dietOutsideMealFoodList\"><p class=\"note\">Adicione os alimentos e informe a quantidade consumida.</p></div>
  <button type=\"button\" class=\"setting-btn diet-outside-add-food\" id=\"dietOutsideAddFood\">Adicionar alimento</button>
  <div class=\"diet-outside-meal-totals\" id=\"dietOutsideMealTotals\"><div><span>Calorias</span><strong>0 kcal</strong></div><div><span>Proteínas</span><strong>0 g</strong></div><div><span>Carboidratos</span><strong>0 g</strong></div><div><span>Gorduras</span><strong>0 g</strong></div></div>
  <p class=\"note diet-outside-meal-note\">Os valores são estimativas com base nos alimentos selecionados e nas quantidades informadas. Confira rótulos de produtos industrializados.</p>
  <div class=\"app-dialog-actions\"><button type=\"button\" class=\"app-dialog-cancel\">Cancelar</button><button type=\"button\" class=\"primary-btn app-dialog-confirm\" id=\"dietOutsideSave\" disabled>Salvar refeição</button></div>
 </section>`;
 document.body.append(modal);requestAnimationFrame(()=>modal.classList.add('is-visible'));
 const close=()=>closeAppDialog(modal);
 modal.querySelector('.modal-close').onclick=close;modal.querySelector('.app-dialog-cancel').onclick=close;
 modal.addEventListener('click',event=>{if(event.target===modal)close();});
 const foodList=modal.querySelector('#dietOutsideMealFoodList'),totalsBox=modal.querySelector('#dietOutsideMealTotals'),saveButton=modal.querySelector('#dietOutsideSave'),countLabel=modal.querySelector('#dietOutsideFoodCount');
 const draft=[];
 const calculate=()=>dietFoodTotals(draft);
 const updateTotals=()=>{
  const totals=calculate();
  totalsBox.innerHTML=`<div><span>Calorias</span><strong>${formatKcal(totals.kcal)}</strong></div><div><span>Proteínas</span><strong>${dietRound(totals.p,1)} g</strong></div><div><span>Carboidratos</span><strong>${dietRound(totals.c,1)} g</strong></div><div><span>Gorduras</span><strong>${dietRound(totals.f,1)} g</strong></div>`;
  countLabel.textContent=draft.length?`${draft.length} ${draft.length===1?'alimento':'alimentos'}`:'Nenhum alimento adicionado';
  saveButton.disabled=!modal.querySelector('#dietOutsideMealSlot').value||!draft.some(item=>Number(item.grams)>0&&dietFoodForCalculation(item.foodId));
 };
 const renderFoods=()=>{
  if(!draft.length){foodList.innerHTML='<p class=\"note\">Adicione os alimentos e informe a quantidade consumida.</p>';updateTotals();return;}
  foodList.innerHTML=draft.map((item,index)=>{
   const food=dietFoodForCalculation(item.foodId);if(!food)return '';
   const unit=food.measureUnit==='ml'?'ml':'g',factor=dietFoodAmountFactor(food,item.grams),kcal=(Number(food.kcal)||0)*factor,step=[5,25,50].includes(Number(item.stepGrams))?Number(item.stepGrams):dietSuggestedStep(food);
   return `<article class=\"diet-outside-food-row\" data-outside-food-row=\"${index}\"><div class=\"diet-editor-food-head diet-outside-food-info\"><div><strong>${escapeHtml(food.name)}</strong><small>${dietRound(kcal)} kcal · P ${dietRound((Number(food.p)||0)*factor,1)} g · C ${dietRound((Number(food.c)||0)*factor,1)} g · G ${dietRound((Number(food.f)||0)*factor,1)} g</small></div><button type=\"button\" class=\"danger-btn diet-outside-food-remove\" data-outside-food-remove=\"${index}\" aria-label=\"Remover ${escapeHtml(food.name)}\">Remover</button></div><div class=\"diet-editor-food-controls\"><label class=\"diet-editor-quantity-label\">Quantidade (${unit})<span class=\"diet-grams-stepper\"><button type=\"button\" data-outside-food-adjust=\"-1\" data-outside-food-index=\"${index}\" aria-label=\"Diminuir ${step} ${unit}\">−</button><input data-outside-food-quantity=\"${index}\" type=\"number\" min=\"1\" max=\"10000\" step=\"1\" inputmode=\"decimal\" value=\"${escapeHtml(String(item.grams))}\"><button type=\"button\" data-outside-food-adjust=\"1\" data-outside-food-index=\"${index}\" aria-label=\"Aumentar ${step} ${unit}\">＋</button></span></label><label class=\"diet-editor-step-label\">Incremento<select data-outside-food-step=\"${index}\"><option value=\"5\" ${step===5?'selected':''}>5 ${unit}</option><option value=\"25\" ${step===25?'selected':''}>25 ${unit}</option><option value=\"50\" ${step===50?'selected':''}>50 ${unit}</option></select></label></div></article>`;
  }).join('');
  const updateFoodRow=index=>{
   const item=draft[index],row=foodList.querySelector(`[data-outside-food-row=\"${index}\"]`),food=item&&dietFoodForCalculation(item.foodId);if(!item||!row||!food)return;
   const factor=dietFoodAmountFactor(food,item.grams),label=row.querySelector('.diet-outside-food-info small');
   if(label)label.textContent=`${dietRound((Number(food.kcal)||0)*factor)} kcal · P ${dietRound((Number(food.p)||0)*factor,1)} g · C ${dietRound((Number(food.c)||0)*factor,1)} g · G ${dietRound((Number(food.f)||0)*factor,1)} g`;
   updateTotals();
  };
  foodList.querySelectorAll('[data-outside-food-quantity]').forEach(input=>input.addEventListener('input',()=>{
   const index=Number(input.dataset.outsideFoodQuantity),amount=Number(input.value);if(!draft[index])return;
   draft[index].grams=Number.isFinite(amount)&&amount>=0?Math.min(10000,amount):0;updateFoodRow(index);
  }));
  foodList.querySelectorAll('[data-outside-food-step]').forEach(select=>select.onchange=()=>{const index=Number(select.dataset.outsideFoodStep);if(draft[index])draft[index].stepGrams=Number(select.value)||25;});
  foodList.querySelectorAll('[data-outside-food-adjust]').forEach(button=>button.onclick=()=>{
   const index=Number(button.dataset.outsideFoodIndex),item=draft[index];if(!item)return;
   const row=button.closest('[data-outside-food-row]'),input=row?.querySelector('[data-outside-food-quantity]'),step=[5,25,50].includes(Number(item.stepGrams))?Number(item.stepGrams):25;
   const next=Math.min(10000,Math.max(1,(Number(item.grams)||1)+Number(button.dataset.outsideFoodAdjust)*step));item.grams=next;if(input)input.value=String(next);updateFoodRow(index);
  });
  foodList.querySelectorAll('[data-outside-food-remove]').forEach(button=>button.onclick=()=>{draft.splice(Number(button.dataset.outsideFoodRemove),1);renderFoods();});
  updateTotals();
 };
 modal.querySelector('#dietOutsideMealSlot').onchange=updateTotals;
 modal.querySelector('#dietOutsideAddFood').onclick=()=>openDietFoodPickerModal(food=>{
  if(!food?.id)return;
  const defaultAmount=Math.max(1,Number(food.servingAmount)||Number(food.unitGrams)||100);
  draft.push({foodId:food.id,grams:defaultAmount,stepGrams:Number(food.incrementGrams)||dietSuggestedStep(food)});renderFoods();
 });
 saveButton.onclick=()=>{
  const selected=DIET_MEALS.find(meal=>meal.id===modal.querySelector('#dietOutsideMealSlot').value);
  const items=draft.filter(item=>Number(item.grams)>0).map(outsideDietFoodSnapshot).filter(Boolean);
  if(!selected||!items.length){showAppToast('Adicione ao menos um alimento antes de salvar.');return;}
  const totals=calculate(),date=localDateValue();
  if(!dietConsumptionLog||typeof dietConsumptionLog!=='object'||Array.isArray(dietConsumptionLog))dietConsumptionLog={};
  if(!dietConsumptionLog[date]||typeof dietConsumptionLog[date]!=='object'||Array.isArray(dietConsumptionLog[date]))dietConsumptionLog[date]={};
  const recordId=`outside-${Date.now()}-${Math.random().toString(36).slice(2,8)}`;
  dietConsumptionLog[date][recordId]={
   outOfDiet:true,mealSlotId:selected.id,mealLabel:selected.label,recordType:'outside_diet',
   kcal:Math.max(0,Number(totals.kcal)||0),p:Math.max(0,Number(totals.p)||0),c:Math.max(0,Number(totals.c)||0),f:Math.max(0,Number(totals.f)||0),
   nutrients:JSON.parse(JSON.stringify(totals.nutrients||{})),items,recordedAt:new Date().toISOString()
  };
  try{localStorage.setItem('dietConsumptionLogV1',JSON.stringify(dietConsumptionLog));}
  catch(error){delete dietConsumptionLog[date][recordId];if(!Object.keys(dietConsumptionLog[date]||{}).length)delete dietConsumptionLog[date];showAppToast('Não foi possível salvar. O armazenamento do aparelho pode estar cheio.');return;}
  selectedDietHistoryDate=date;close();renderDiet();renderHome();
  showAppToast('Refeição fora da dieta registrada no histórico.','success');
 };
 updateTotals();
}

function renderDiet(){
 const profileComplete=isDietProfileComplete();
 const estimate=profileComplete?dietEstimate():null;
 const goal=dietPreferences.goal||({emagrecimento:'loss',hipertrofia:'gain'}[prefs.goal]||'maintenance');
 const incomplete=!estimate;
 const planMeals=profileComplete?(dietPlan?.meals||[]):[];
 const visiblePlanMeals=planMeals.filter(meal=>meal.visible!==false);
 const daily=dietPlan?visiblePlanMeals.reduce((sum,meal)=>{const option=meal.options[meal.selected||0]||meal.options[0];return dietMergeTotals(sum,dietFoodTotals(option?.items));},dietEmptyTotals()):dietEmptyTotals();
 const today=localDateValue(),todayMeals=dietConsumptionLog?.[today]||{};
 const mealsToRender=dietEditMode?planMeals:visiblePlanMeals;
 const mealMarkup=mealsToRender.map(meal=>{
  const mealIndex=planMeals.findIndex(item=>item.id===meal.id);
  const visible=meal.visible!==false;
  const option=meal.options[meal.selected||0]||meal.options[0],totals=dietFoodTotals(option.items),consumed=!!todayMeals[meal.id];
  const ingredients=option.items.map(item=>{const food=dietFoodForCalculation(item.foodId);return food?`<div class="diet-food-row"><span><b>${escapeHtml(food.name)}</b><small>${dietFoodPortion(food,item.grams)}</small></span><strong>${dietRound(food.kcal*dietFoodAmountFactor(food,item.grams))} kcal</strong></div>`:'';}).join('');
  const visibilityButton=dietEditMode?`<button type="button" class="diet-visibility-toggle ${visible?'is-visible':'is-hidden'}" data-diet-visibility="${escapeHtml(meal.id)}" aria-pressed="${visible}" aria-label="${visible?'Ocultar':'Tornar visível'} a refeição ${escapeHtml(meal.label)}" title="${visible?'Ocultar refeição':'Tornar refeição visível'}">${visible?'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.2 12s3.4-6.5 9.8-6.5 9.8 6.5 9.8 6.5-3.4 6.5-9.8 6.5S2.2 12 2.2 12Z"/><circle cx="12" cy="12" r="3"/></svg>':'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m3 3 18 18M10.6 5.7A10.7 10.7 0 0 1 12 5.5c6.4 0 9.8 6.5 9.8 6.5a16 16 0 0 1-3.1 3.8M6.2 6.2C3.6 8 2.2 12 2.2 12s3.4 6.5 9.8 6.5a10 10 0 0 0 4.2-.9"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg>'}</button>`:'';
  const actionButtons=`<div class="diet-meal-actions">${dietEditMode?`<button type="button" class="setting-btn diet-edit-btn" data-diet-edit="${meal.id}">Editar esta alternativa</button>`:`<button type="button" class="setting-btn diet-consumed-btn ${consumed?'is-consumed':''}" data-diet-consumed="${meal.id}" aria-pressed="${consumed}">${consumed?'Consumida hoje':'Marcar como consumida'}</button>`}</div>`;
  const isFavorite=dietFavoriteOptionMatches(meal,option);
  const favoriteButton=`<button type="button" class="diet-option-favorite ${isFavorite?'is-favorite':''}" data-diet-favorite="${escapeHtml(meal.id)}" aria-pressed="${isFavorite}" aria-label="${isFavorite?'Remover alternativa dos favoritos':'Salvar alternativa como favorita'}" title="${isFavorite?'Remover dos favoritos':'Salvar como favorita'}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2.8 2.8 5.7 6.3.9-4.6 4.5 1.1 6.3-5.6-3-5.6 3 1.1-6.3L2.9 9.4l6.3-.9L12 2.8Z"/></svg></button>`;
  return `<article class="diet-meal-card ${dietEditMode&&!visible?'is-meal-hidden':''}" data-diet-meal="${meal.id}"><div class="diet-meal-heading"><div class="diet-meal-heading-copy"><small>REFEIÇÃO ${String(mealIndex+1).padStart(2,'0')}</small><h3>${escapeHtml(meal.label)}</h3>${dietEditMode&&!visible?'<span class="diet-meal-hidden-note">Oculta na dieta</span>':''}</div><div class="diet-meal-heading-actions">${visibilityButton}<strong>${dietRound(totals.kcal)} <small>kcal</small></strong></div></div><div class="diet-option-nav"><div class="diet-option-tabs">${meal.options.map((item,index)=>`<button type="button" class="diet-option-tab ${index===(meal.selected||0)?'selected':''}" data-diet-select="${meal.id}" data-option="${index}" aria-pressed="${index===(meal.selected||0)}">${item.isSavedFavorite?'Favorita':`Opção ${index+1}`}</button>`).join('')}</div>${favoriteButton}</div><div class="diet-option-name">${escapeHtml(option.name)}</div><div class="diet-food-list">${ingredients}</div><div class="diet-meal-macros"><span><b>${dietRound(totals.c,1)} g</b> carboidratos</span><span><b>${dietRound(totals.p,1)} g</b> proteínas</span><span><b>${dietRound(totals.f,1)} g</b> gorduras</span></div>${actionButtons}</article>`;
 }).join('');
 const dietTopActions=profileComplete&&(estimate||dietPlan)?`<div class="diet-top-actions ${estimate&&dietPlan?'':'diet-top-actions-single'}">${estimate?`<button type="button" class="workout-generator-shortcut diet-open-generator" id="dietOpenGenerator" aria-label="${dietPlan?'Atualizar sugestão de dieta':'Gerar sugestão de dieta'}"><span class="diet-action-content"><span class="diet-action-icon" aria-hidden="true">✦</span><span class="diet-action-label">${dietPlan?'Atualizar sugestão de dieta':'Gerar sugestão de dieta'}</span></span></button>`:''}${dietPlan?'<button type="button" class="library-list-shortcut diet-open-catalog" id="dietOpenFoodCatalog" aria-label="Catálogo de alimentos">▦ Catálogo de alimentos</button>':''}</div>`:'';
 const assumptionNotes=estimate?`${estimate.genderAssumed?' Gênero não informado; foi usado um coeficiente intermediário para uma estimativa inicial.':''}`:'';
 const summary=estimate?`<div class="diet-target-strip"><div><small>Meta calórica estimada</small><strong>${dietRound(estimate.target)} kcal</strong></div><div><small>Plano selecionado</small><strong>${dietPlan?`${dietRound(daily.kcal)} kcal`:'Aguardando geração'}</strong></div></div><div class="diet-macro-goals"><div><span>Carboidratos</span><b>${dietRound(dietPlan?daily.c:estimate.macros.c)} g</b><small>${dietPlan?'no plano':'meta aproximada'}</small></div><div><span>Proteínas</span><b>${dietRound(dietPlan?daily.p:estimate.macros.p)} g</b><small>${dietPlan?'no plano':'meta aproximada'}</small></div><div><span>Gorduras</span><b>${dietRound(dietPlan?daily.f:estimate.macros.f)} g</b><small>${dietPlan?'no plano':'meta aproximada'}</small></div></div>${inlineMoreDetailsMarkup('diet-summary-more','Detalhes nutricionais da estimativa.',`${dietPlan?dietNutrientDetailsContentMarkup(daily):''}<p class="note">${escapeHtml(assumptionNotes)} A meta usa a equação de Mifflin–St Jeor e um fator de atividade selecionável. Os macros são parâmetros iniciais, não uma prescrição nutricional.</p>`)}`:'';
 extraView.innerHTML=`<div class="view-heading diet-view-heading"><small>ALIMENTAÇÃO</small><h2>Minha Dieta</h2></div>${dietTopActions}${profileComplete?`<section class="view-card diet-generate-card">${inlineMoreDetailsMarkup('app-more-details','Gere uma sugestão com base nos seus dados.',`<p class="note">Registre as refeições consumidas ao longo do dia. A sugestão pode ser atualizada sem apagar o histórico de refeições que você marcou como consumidas.</p>`)}</section>`:``}${estimate?`<section class="view-card diet-daily-summary"><div class="diet-daily-head"><div><small>RESUMO DO DIA</small><h3>Calorias e macronutrientes</h3></div><span>Estimativa</span></div>${summary}</section>`:`<section class="view-card diet-incomplete"><strong>Complete seu Perfil para calcular a sugestão.</strong><p>Informe seu nome de preferência, gênero, peso, altura e data de nascimento no Perfil. A foto e as medidas complementares são opcionais. Para esta estimativa, é necessário ter entre 19 e 78 anos.</p><button type="button" class="primary-btn" id="dietGoProfile">Abrir Perfil</button></section>`}<section class="diet-outside-meal-entry"><button type="button" class="primary-btn diet-outside-meal-trigger" id="dietOutsideMealOpen">Registrar refeição fora da dieta</button><p>Registre alimentos consumidos sem alterar sua sugestão alimentar.</p></section>${profileComplete&&dietPlan?`<div class="diet-meals-heading"><div><small>SUGESTÃO DE REFEIÇÕES DIÁRIAS</small><h3>Escolha uma alternativa em cada refeição</h3></div><div class="diet-meal-header-actions"><button type="button" class="setting-btn" id="dietEditToggle">${dietEditMode?'Concluir alterações':'Alterar sugestão'}</button><button type="button" class="setting-btn" id="dietRestore">Restaurar original</button></div></div>${!dietEditMode&&!visiblePlanMeals.length?'<div class="diet-hidden-meals-empty">Todas as refeições estão ocultas. Use “Alterar sugestão” para escolher quais deseja exibir.</div>':''}${mealMarkup}`:''}${renderDietHistorySection()}<section class="diet-source-access"><button type="button" class="setting-btn" id="dietOpenSources">Fontes e créditos</button><p class="diet-disclaimer-note">Sugestões informativas; não substituem avaliação médica ou nutricional.</p></section>`;
 bindDietHistoryWeekControls(extraView);
 const openGenerator=$('#dietOpenGenerator');if(openGenerator)openGenerator.onclick=openDietGeneratorModal;
 const openFoodCatalog=$('#dietOpenFoodCatalog');if(openFoodCatalog)openFoodCatalog.onclick=()=>showMain('alimentos');
 const openDietSources=$('#dietOpenSources');if(openDietSources)openDietSources.onclick=openDietSourcesModal;
 const outsideMealOpen=$('#dietOutsideMealOpen');if(outsideMealOpen)outsideMealOpen.onclick=openDietOutsideMealModal;
 const profileBtn=$('#dietGoProfile');if(profileBtn)profileBtn.onclick=()=>showMain('ajustes');
 const editToggle=$('#dietEditToggle');if(editToggle)editToggle.onclick=()=>{dietEditMode=!dietEditMode;renderDiet();};
 extraView.querySelectorAll('[data-diet-select]').forEach(button=>button.onclick=()=>{const meal=dietPlan.meals.find(item=>item.id===button.dataset.dietSelect);if(!meal)return;meal.selected=Number(button.dataset.option);saveDietPlan();renderDiet();});
 extraView.querySelectorAll('[data-diet-favorite]').forEach(button=>button.onclick=()=>toggleDietFavorite(button.dataset.dietFavorite));
 extraView.querySelectorAll('[data-diet-edit]').forEach(button=>button.onclick=()=>openDietOptionEditor(button.dataset.dietEdit));
 extraView.querySelectorAll('[data-diet-visibility]').forEach(button=>button.onclick=()=>{
  const meal=dietPlan?.meals.find(item=>item.id===button.dataset.dietVisibility);if(!meal)return;
  meal.visible=meal.visible===false;saveDietPlan();renderDiet();
  showAppToast(meal.visible?'Refeição ficará visível na dieta.':'Refeição ocultada da dieta.','success');
 });
 extraView.querySelectorAll('[data-diet-consumed]').forEach(button=>button.onclick=()=>{
  const meal=dietPlan?.meals.find(item=>item.id===button.dataset.dietConsumed);if(!meal)return;
  const option=meal.options[meal.selected||0]||meal.options[0],totals=dietFoodTotals(option.items);
  const items=(option.items||[]).map(item=>{const food=dietFoodForCalculation(item.foodId);if(!food)return null;const factor=dietFoodAmountFactor(food,item.grams);return {name:food.name,grams:Number(item.grams)||0,unit:food.measureUnit==='ml'?'ml':'g',kcal:food.kcal*factor,p:food.p*factor,c:food.c*factor,f:food.f*factor};}).filter(Boolean);
  toggleDietMealConsumed(meal.id,{...totals,nutrients:totals.nutrients,mealLabel:meal.label,optionName:option.name,items});renderDiet();renderHome();
 });
 const restore=$('#dietRestore');if(restore)restore.onclick=()=>showAppDialog({title:'Restaurar sugestão original?',message:'As alterações feitas manualmente nas refeições serão substituídas pela sugestão original gerada para este plano. A visibilidade e os favoritos escolhidos por você serão mantidos.',confirmLabel:'Restaurar',cancelLabel:'Cancelar',onConfirm:()=>{if(!dietOriginalPlan)return;const currentMeals=new Map((dietPlan?.meals||[]).map(meal=>[meal.id,meal]));dietPlan=JSON.parse(JSON.stringify(dietOriginalPlan));dietPlan.meals.forEach(meal=>{const current=currentMeals.get(meal.id);if(current){meal.visible=current.visible!==false;meal.favoriteOption=dietOptionSnapshot(current.favoriteOption);}});saveDietPlan();dietEditMode=false;renderDiet();showAppToast('Sugestão original restaurada.','success');}});
}
let dietCatalogSearch='';
let dietCatalogType='natural';
let dietCatalogVisibleLimit=60;
let dietCatalogDatabaseLoadInProgress=false;
let dietFoodDatabasePromise=null;
const DIET_FOOD_DB_CACHE_KEY='mapaNutriFoodDatabaseV1';
const DIET_FOOD_DB_URL='https://mapanutri.com.br/dados/alimentos.json';
async function loadDietFoodDatabase(){
 const install=(foods,accessedAt='')=>{const prepared=(Array.isArray(foods)?foods:[]).map(food=>{const item=dietApplyFoodMeasureMetadata({...food});if(item.source==='MapaNutri'||String(item.id||'').startsWith('mapanutri-')){item.sourceName=item.sourceName||'MapaNutri (dados TACO/NEPA-UNICAMP)';item.sourceType=item.sourceType||'nutrition_database';item.sourceUrl=item.sourceUrl||(item.slug?`https://mapanutri.com.br/calorias/${encodeURIComponent(item.slug)}/`:'https://mapanutri.com.br/dados/');item.sourceLicense=item.sourceLicense||'CC BY 4.0';item.sourceAccessedAt=item.sourceAccessedAt||accessedAt;item.sourceVerification=item.sourceVerification||'published_database';}return item;});dietInstallExternalFoods(prepared);return prepared;};
 const cached=safeRead(DIET_FOOD_DB_CACHE_KEY,null);
 if(cached?.schemaVersion>=3&&Array.isArray(cached.foods)&&cached.foods.length&&Date.now()-Number(cached.savedAt||0)<30*86400000)return install(cached.foods,new Date(Number(cached.savedAt)||Date.now()).toISOString().slice(0,10));
 if(dietFoodDatabasePromise)return dietFoodDatabasePromise;
 dietFoodDatabasePromise=(async()=>{
  try{
   const response=await fetch(DIET_FOOD_DB_URL,{method:'GET',headers:{Accept:'application/json'}});
   if(!response.ok)throw new Error(`Não foi possível consultar a base nutricional (${response.status}).`);
   const payload=await response.json();
   if(!Array.isArray(payload?.alimentos))throw new Error('A base nutricional retornou um formato inesperado.');
   const foods=payload.alimentos.map(dietFoodFromMapaNutri).filter(Boolean);
   if(!foods.length)throw new Error('A base nutricional não retornou alimentos válidos.');
   try{localStorage.setItem(DIET_FOOD_DB_CACHE_KEY,JSON.stringify({schemaVersion:4,savedAt:Date.now(),foods,source:'MapaNutri/TACO',license:'CC BY 4.0',total:Number(payload.total)||foods.length}));}catch(error){console.warn('Não foi possível armazenar o cache nutricional.',error);}
   return install(foods,new Date().toISOString().slice(0,10));
  }catch(error){
   if(Array.isArray(cached?.foods)&&cached.foods.length){
    console.warn('A fonte nutricional não respondeu; será utilizada a última cópia armazenada.',error);
    return install(cached.foods,new Date(Number(cached.savedAt)||Date.now()).toISOString().slice(0,10));
   }
   throw error;
  }
 })().finally(()=>{dietFoodDatabasePromise=null;});
 return dietFoodDatabasePromise;
}
function dietCatalogDisplayFoods(type='natural'){
 if(type==='industrialized'){
  const unique=new Map();
  [...DIET_EXTERNAL_INDUSTRIAL_FOODS,...DIET_CUSTOM_FOODS.filter(food=>food.productType==='industrialized')].forEach(food=>{
   if(!food)return;
   const barcode=String(food.barcode||'').replace(/\D/g,'');
   const key=barcode?`ean:${barcode}`:`name:${dietNormalizeText(food.name)}|${dietNormalizeText(food.brand)}`;
   let item={...food};
   if(!item.sourceVerification){
    if(String(item.source||'').includes('Open Food Facts'))item={...item,sourceName:item.sourceName||'Open Food Facts',sourceType:item.sourceType||'open_food_facts',sourceUrl:item.sourceUrl||(barcode?`https://world.openfoodfacts.org/product/${encodeURIComponent(barcode)}`:''),sourceLicense:item.sourceLicense||'ODbL 1.0 / DbCL 1.0',sourceVerification:'community_database'};
    else item={...item,sourceName:item.sourceName||item.source||'Origem não registrada (cadastro anterior)',sourceVerification:'legacy_unverified'};
   }
   unique.set(key,item);
  });
  return [...unique.values()];
 }
 const custom=DIET_CUSTOM_FOODS.filter(food=>food.productType!=='industrialized').map(food=>{if(food.sourceVerification)return food;if(food.sourceName||food.source)return {...food,sourceVerification:'legacy_unverified'};return {...food,sourceName:'Origem não registrada (cadastro anterior)',sourceVerification:'legacy_unverified'};});
 const unmappedBase=DIET_BASE_FOODS.filter(food=>!DIET_STATIC_SOURCE_MAP[food.id]).map(food=>({...food,category:food.category||dietBaseFoodCategory(food.id),source:'TACO',sourceName:'TACO · NEPA/UNICAMP (4ª edição, 2011)',sourceType:'nutrition_database',sourceUrl:'https://nepa.unicamp.br/wp-content/uploads/sites/27/2023/10/taco_4_edicao_ampliada_e_revisada.pdf',sourceLicense:'Referência bibliográfica TACO; ver condições de reutilização',sourceVerification:'published_database'}));
 const candidates=[...custom,...DIET_EXTERNAL_FOODS,...unmappedBase];
 const unique=new Map();
 candidates.forEach(food=>{
  if(!food||!food.id)return;
  const normalizedName=dietNormalizeText(food.name);
  const key=food.barcode?`ean:${String(food.barcode).replace(/\D/g,'')}`:`natural:${normalizedName}`;
  if(!unique.has(key))unique.set(key,food);
 });
 return [...unique.values()];
}
function dietSourceMetaMarkup(food){
 const source=String(food?.sourceName||food?.source||'Origem não registrada (cadastro anterior)').trim();
 const rawUrl=String(food?.sourceUrl||'').trim();
 const safeUrl=/^https?:\/\//i.test(rawUrl)?rawUrl:'';
 const accessed=String(food?.sourceAccessedAt||'').slice(0,10);
 const formattedDate=/^\d{4}-\d{2}-\d{2}$/.test(accessed)?new Date(`${accessed}T12:00:00`).toLocaleDateString('pt-BR'):'';
 const updated=String(food?.sourceRecordUpdatedAt||'').slice(0,10);
 const formattedUpdated=/^\d{4}-\d{2}-\d{2}$/.test(updated)?new Date(`${updated}T12:00:00`).toLocaleDateString('pt-BR'):'';
 const sourceTypes={product_label:'Rótulo físico',manufacturer:'Fabricante',nutrition_database:'Base nutricional',scientific_publication:'Publicação científica',open_food_facts:'Base colaborativa',other:'Outra fonte'};
 const sourceType=sourceTypes[String(food?.sourceType||'')]||'';
 const license=String(food?.sourceLicense||'').trim();
 const verification=food?.sourceVerification==='community_database'?'Base colaborativa; confira com o rótulo':food?.sourceVerification==='label_checked'?'Dados conferidos com o rótulo':food?.sourceVerification==='official_source'?'Fonte oficial do fabricante':food?.sourceVerification==='scientific_source'?'Publicação científica indicada':food?.sourceVerification==='user_entered'?'Fonte informada no cadastro':food?.sourceVerification==='published_database'?'Base nutricional publicada':food?.sourceVerification==='legacy_unverified'?'Origem não registrada no cadastro anterior; confira os valores':'';
 return `<div class=\"diet-catalog-provenance\"><span>Fonte: ${escapeHtml(source)}</span>${sourceType?`<small>Tipo: ${escapeHtml(sourceType)}</small>`:''}${safeUrl?`<a href=\"${escapeHtml(safeUrl)}\" target=\"_blank\" rel=\"noopener noreferrer\">Ver origem</a>`:''}${formattedDate?`<small>Consulta: ${formattedDate}</small>`:''}${formattedUpdated?`<small>Última atualização na fonte: ${formattedUpdated}</small>`:''}${license?`<small>Licença: ${escapeHtml(license)}</small>`:''}${verification?`<small>${escapeHtml(verification)}</small>`:''}</div>`;
}
function renderDietFoodCatalog(){
 if(!isDietProfileComplete()){renderDiet();return;}
 const products=dietCatalogType==='industrialized';
 if(!products&&!DIET_EXTERNAL_FOODS.length){
  const cached=safeRead(DIET_FOOD_DB_CACHE_KEY,null);
  if(Array.isArray(cached?.foods)&&cached.foods.length)dietInstallExternalFoods(cached.foods.map(food=>dietApplyFoodMeasureMetadata({...food})));
 }
 if(products&&!DIET_EXTERNAL_INDUSTRIAL_FOODS.length){
  const cached=safeRead(DIET_INDUSTRIAL_DB_CACHE_KEY,null);
  if(Array.isArray(cached?.foods)&&cached.foods.length)dietInstallExternalIndustrialFoods(cached.foods);
 }
 const query=dietNormalizeText(dietCatalogSearch);
 const all=dietCatalogDisplayFoods(dietCatalogType);
 const filtered=all.filter(food=>!query||dietNormalizeText(`${food.name} ${food.brand||''} ${food.barcode||''} ${food.category||''} ${food.originalName||''}`).includes(query)).sort((a,b)=>a.name.localeCompare(b.name,'pt-BR'));
 const visible=filtered.slice(0,dietCatalogVisibleLimit);
 const foodRows=visible.map(food=>{
  const image=food.imageUrl?`<img class=\"diet-catalog-product-image\" src=\"${escapeHtml(food.imageUrl)}\" alt=\"Embalagem de ${escapeHtml(food.name)}\" loading=\"lazy\" referrerpolicy=\"no-referrer\" onerror=\"const card=this.closest('.diet-catalog-food');if(card){card.classList.remove('has-product-image');card.classList.add('no-product-image')}this.remove()\">`:'';
  const basis=food.nutritionBasis==='100ml'?'100 ml':'100 g';
  const densityNote=food.densityEstimated?' · conversão ml aproximada (densidade estimada de 1 g/ml)':'';
  const brand=food.brand?` · ${escapeHtml(food.brand)}`:'';
  const packageText=food.packageSize?` · ${escapeHtml(food.packageSize)}`:'';
  const fiber=food.fiber!==null&&food.fiber!==undefined?`<span><b>${dietRound(food.fiber,1)} g</b> fibras</span>`:'';
  const sodium=food.sodiumMg!==null&&food.sodiumMg!==undefined?`<span><b>${dietRound(food.sodiumMg,0)} mg</b> sódio</span>`:'';
  const warning=food.nutritionComplete===false?`<p class=\"diet-product-warning\">Dados incompletos: ${escapeHtml(offNutritionMissingLabel(food)||'confira o rótulo antes de usar na dieta')}.</p>`:'';
  const productVerification=products&&food.sourceVerification==='community_database'?'<p class=\"diet-product-warning\">Registro colaborativo: confira todos os valores com o rótulo da embalagem.</p>':'';
  return `<article class=\"diet-catalog-food ${products?'is-industrial-product':''} ${image?'has-product-image':''}\">${image}<div class=\"diet-catalog-food-main\"><div class=\"diet-catalog-food-head\"><div><strong>${escapeHtml(food.name)}</strong><small>${escapeHtml(food.categoryDetails||food.category||'Alimento')}${brand}${packageText}</small><small>${food.barcode?`EAN ${escapeHtml(food.barcode)}`:''}</small></div><b>${dietRound(food.kcal,1)} <small>kcal</small></b></div><div class=\"diet-catalog-macros\"><span><b>${dietRound(food.p,1)} g</b> proteínas</span><span><b>${dietRound(food.c,1)} g</b> carboidratos</span><span><b>${dietRound(food.f,1)} g</b> gorduras</span>${fiber}${sodium}</div><small class=\"diet-catalog-per-100\">Valores por ${basis}${densityNote}${food.servingSize?` · Porção informada: ${escapeHtml(food.servingSize)}`:''}</small>${dietSourceMetaMarkup(food)}${warning}${productVerification}${products?`<button type=\"button\" class=\"setting-btn diet-product-edit\" data-diet-product-edit=\"${escapeHtml(food.id)}\">Conferir / editar rótulo</button>`:''}</div></article>`;
 }).join('');
 const naturalBaseCount=DIET_EXTERNAL_FOODS.length;
 const industrialBaseCount=DIET_EXTERNAL_INDUSTRIAL_FOODS.length;
 const customIndustrialCount=DIET_CUSTOM_FOODS.filter(food=>food.productType==='industrialized').length;
 const countLabel=products?`${filtered.length} produto(s) disponível(is) · ${industrialBaseCount} da base Open Food Facts · ${customIndustrialCount} personalizado(s)`:`${filtered.length} alimento(s) natural(is) disponíveis${naturalBaseCount?` · ${naturalBaseCount} registros da base MapaNutri/TACO`:''}`;
 const emptyText=products?'Nenhum produto corresponde à busca. Pesquise por nome, marca ou código de barras.':'Nenhum alimento corresponde à busca. Tente outro nome ou cadastre um alimento manualmente.';
 const loadNote=!products&&!naturalBaseCount?'<p class="diet-catalog-loading-note" id="dietCatalogLoadingNote">Carregando a base ampliada de alimentos naturais…</p>':products&&!industrialBaseCount?'<p class="diet-catalog-loading-note" id="dietIndustrialCatalogLoadingNote" role="status">Carregando o catálogo compartilhado de produtos brasileiros…</p>':'';
 const moreButton=filtered.length>visible.length?`<button type="button" class="setting-btn diet-catalog-more" id="dietCatalogShowMore">Mostrar mais ${products?'produtos':'alimentos'} (${filtered.length-visible.length} restantes)</button>`:'';
 extraView.innerHTML=`<div class=\"diet-catalog-heading\"><div class=\"diet-catalog-heading-copy\"><small>ALIMENTAÇÃO • BIBLIOTECA</small><h2>Catálogo de alimentos</h2><p>${products?'Catálogo compartilhado de produtos brasileiros, atualizado periodicamente, mais seus registros personalizados. Confira os dados colaborativos com o rótulo da embalagem.':'Base brasileira ampliada de alimentos e preparações, além dos registros personalizados que você cadastrar.'}</p></div><button type=\"button\" class=\"setting-btn library-back-btn heading-back-tile\" id=\"dietFoodCatalogBack\" aria-label=\"Voltar à dieta\"><b><span>Voltar</span><span class="back-arrow" aria-hidden="true">←</span></b></button></div>
 <div class=\"diet-catalog-tabs\" role=\"group\" aria-label=\"Tipo de alimento\"><button type=\"button\" class=\"diet-catalog-tab ${!products?'is-active':''}\" id=\"dietCatalogNatural\" aria-pressed=\"${!products}\">Alimentos naturais</button><button type=\"button\" class=\"diet-catalog-tab ${products?'is-active':''}\" id=\"dietCatalogIndustrial\" aria-pressed=\"${products}\">Produtos industrializados</button></div>
 <div class=\"diet-catalog-toolbar\"><label class=\"diet-catalog-search\">⌕ <input id=\"dietFoodCatalogSearch\" type=\"search\" placeholder=\"${products?'Buscar produto, marca ou código...':'Buscar no catálogo de alimentos...'}\" value=\"${escapeHtml(dietCatalogSearch)}\"></label>${products?'<div class=\"diet-catalog-product-actions\"><button type=\"button\" class=\"primary-btn\" id=\"dietAddIndustrialProduct\">Buscar produto</button><button type=\"button\" class=\"setting-btn\" id=\"dietRefreshIndustrialBase\">Recarregar base</button></div>':'<button type=\"button\" class=\"primary-btn\" id=\"dietAddFoodFromApi\">Cadastrar alimento</button>'}</div>
 <div class=\"diet-catalog-count\">${countLabel}</div>${loadNote}
 <div class=\"diet-catalog-list\">${foodRows||`<div class=\"view-card\"><p class=\"note\">${emptyText}</p></div>`}</div>${moreButton}`;
 $('#dietFoodCatalogBack').onclick=goBackInApp;
 $('#dietCatalogNatural').onclick=()=>{dietCatalogType='natural';dietCatalogSearch='';dietCatalogVisibleLimit=60;renderDietFoodCatalog();};
 $('#dietCatalogIndustrial').onclick=()=>{dietCatalogType='industrialized';dietCatalogSearch='';dietCatalogVisibleLimit=60;renderDietFoodCatalog();};
 const addNatural=$('#dietAddFoodFromApi');if(addNatural)addNatural.onclick=openDietFoodSearchModal;
 const addIndustrial=$('#dietAddIndustrialProduct');if(addIndustrial)addIndustrial.onclick=()=>openIndustrialFoodSearchModal();
 const refreshIndustrial=$('#dietRefreshIndustrialBase');if(refreshIndustrial)refreshIndustrial.onclick=()=>{if(dietIndustrialDatabaseLoadInProgress)return;dietIndustrialDatabaseLoadInProgress=true;refreshIndustrial.disabled=true;let note=extraView.querySelector('#dietIndustrialCatalogLoadingNote');if(!note){note=document.createElement('p');note.id='dietIndustrialCatalogLoadingNote';note.className='diet-catalog-loading-note';note.setAttribute('role','status');extraView.querySelector('.diet-catalog-count')?.after(note);}note.textContent='Atualizando a base de produtos…';loadDietIndustrialProductDatabase({forceRefresh:true,onProgress:progress=>{const target=extraView.querySelector('#dietIndustrialCatalogLoadingNote');if(target)target.textContent=progress.status==='ready'?`${progress.found} produtos carregados da base publicada.`:'Buscando a versão mais recente do catálogo publicado…';}}).then(()=>{dietCatalogVisibleLimit=60;renderDietFoodCatalog();showAppToast(`${DIET_EXTERNAL_INDUSTRIAL_FOODS.length} produtos disponíveis na base ampliada.`,'success');}).catch(error=>{showAppToast(error.message||'Não foi possível atualizar a base de produtos.','error');const target=extraView.querySelector('#dietIndustrialCatalogLoadingNote');if(target)target.textContent='Não foi possível atualizar a base agora. Os produtos já cadastrados foram preservados.';}).finally(()=>{dietIndustrialDatabaseLoadInProgress=false;if(refreshIndustrial)refreshIndustrial.disabled=false;});};
 $('#dietFoodCatalogSearch').oninput=event=>{dietCatalogSearch=event.target.value;dietCatalogVisibleLimit=60;const cursor=event.target.selectionStart;renderDietFoodCatalog();const input=$('#dietFoodCatalogSearch');input.focus();input.setSelectionRange(cursor,cursor);};
 const more=$('#dietCatalogShowMore');if(more)more.onclick=()=>{dietCatalogVisibleLimit+=60;renderDietFoodCatalog();};
 extraView.querySelectorAll('[data-diet-product-edit]').forEach(button=>button.onclick=()=>{const food=DIET_FOOD_BY_ID[button.dataset.dietProductEdit];if(food)openIndustrialProductEditor(food,()=>renderDietFoodCatalog());});
 if(dietCatalogType==='natural'&&!DIET_EXTERNAL_FOODS.length&&!dietCatalogDatabaseLoadInProgress){
  dietCatalogDatabaseLoadInProgress=true;
  loadDietFoodDatabase().then(()=>{dietCatalogDatabaseLoadInProgress=false;if(dietCatalogType==='natural'&&extraView.querySelector('#dietFoodCatalogSearch'))renderDietFoodCatalog();}).catch(error=>{dietCatalogDatabaseLoadInProgress=false;console.warn('Não foi possível atualizar a base natural agora.',error);const note=extraView.querySelector('#dietCatalogLoadingNote');if(note)note.textContent='Não foi possível atualizar a base agora. Os alimentos já armazenados e cadastrados continuam disponíveis.';});
 }
 if(products&&!DIET_EXTERNAL_INDUSTRIAL_FOODS.length&&!dietIndustrialDatabaseLoadInProgress){
  dietIndustrialDatabaseLoadInProgress=true;
  loadDietIndustrialProductDatabase({onProgress:progress=>{const note=extraView.querySelector('#dietIndustrialCatalogLoadingNote');if(note)note.textContent='Carregando a base compartilhada de produtos industrializados…';}}).then(()=>{if(dietCatalogType==='industrialized'&&extraView.querySelector('#dietFoodCatalogSearch'))renderDietFoodCatalog();}).catch(error=>{console.warn('Não foi possível carregar a base inicial de produtos.',error);const note=extraView.querySelector('#dietIndustrialCatalogLoadingNote');if(note)note.textContent='A base compartilhada ainda não foi carregada. No GitHub, abra Actions > Atualizar catálogo industrializado > Run workflow. Seus produtos cadastrados permanecem disponíveis.';});
 }
}

function dietFoodAlreadyInCatalog(food){
 const name=dietNormalizeText(food?.name),barcode=String(food?.barcode||'').trim(),isIndustrial=food?.productType==='industrialized';
 return DIET_FOODS.find(item=>{
  if(item.id===food?.id)return true;
  const itemIsIndustrial=item.productType==='industrialized';
  if(isIndustrial!==itemIsIndustrial)return false;
  if(barcode&&String(item.barcode||'').trim()===barcode)return true;
  if(!name||name!==dietNormalizeText(item.name))return false;
  return !isIndustrial||dietNormalizeText(item.brand)===dietNormalizeText(food.brand);
 });
}
function addDietCatalogFood(food,quiet=false){
 if(!food)return false;
 const existing=dietFoodAlreadyInCatalog(food);
 if(existing){if(!quiet)showAppToast(`“${existing.name}” já está no catálogo.`,'info');return false;}
 DIET_CUSTOM_FOODS.push({...food});saveDietFoodCatalog();refreshDietFoodCatalog();
 if(!quiet)showAppToast(`${food.name} adicionado ao catálogo.`,'success');return true;
}
function upsertIndustrialDietFood(food){
 if(!food)return null;
 const existing=dietFoodAlreadyInCatalog(food);
 if(existing){const index=DIET_CUSTOM_FOODS.findIndex(item=>item.id===existing.id);if(index>=0){DIET_CUSTOM_FOODS[index]={...DIET_CUSTOM_FOODS[index],...food,id:existing.id};}else{DIET_CUSTOM_FOODS.push({...existing,...food,id:existing.id});}saveDietFoodCatalog();refreshDietFoodCatalog();return DIET_FOOD_BY_ID[existing.id];}
 DIET_CUSTOM_FOODS.push({...food});saveDietFoodCatalog();refreshDietFoodCatalog();return DIET_FOOD_BY_ID[food.id];
}
const OFF_PRODUCT_FIELDS='code,product_name,product_name_pt,generic_name,generic_name_pt,brands,quantity,serving_size,nutriments,image_front_small_url,image_front_url,nutrition_data_per,categories,categories_tags,countries,countries_tags,last_modified_t';
const OFF_PRODUCT_CACHE_KEY='openFoodFactsProductCacheV3';
const OFF_SEARCH_MIN_INTERVAL_MS=6500;
const DIET_INDUSTRIAL_DB_CACHE_KEY='openFoodFactsIndustrialDatabaseV1';
const DIET_INDUSTRIAL_DB_CACHE_TTL=30*86400000;
let offProductSearchLastAt=0;
let dietIndustrialDatabasePromise=null;
let dietIndustrialDatabaseLoadInProgress=false;
function offFieldNumber(nutriments,keys){
 for(const key of keys){const value=nutriments?.[key];if(value!==null&&value!==undefined&&value!==''&&Number.isFinite(Number(value)))return Number(value);}
 return null;
}
function offServingAmount(value){
 const match=String(value||'').match(/(\d+(?:[.,]\d+)?)\s*(kg|g|gr|ml|l|cl)\b/i);if(!match)return null;
 let amount=Number(match[1].replace(',','.'));const unit=match[2].toLowerCase();if(!Number.isFinite(amount)||amount<=0)return null;
 if(unit==='kg')amount*=1000;else if(unit==='l')amount*=1000;else if(unit==='cl')amount*=10;
 return {amount,unit:unit==='ml'||unit==='l'||unit==='cl'?'ml':'g'};
}
function offProductToDietFood(product){
 if(!product||typeof product!=='object')return null;
 const name=String(product.product_name_pt||product.product_name||product.generic_name_pt||product.generic_name||'').trim();
 const barcode=String(product.code||'').trim();if(!name||!barcode)return null;
 const n=product.nutriments||{};
 const hasMl=String(product.nutrition_data_per||'').toLowerCase().includes('ml')||['energy-kcal_100ml','energy-kj_100ml','proteins_100ml','carbohydrates_100ml','fat_100ml'].some(key=>n[key]!==undefined&&n[key]!==null&&n[key]!=='');
 const suffix=hasMl?'100ml':'100g';
 let kcal=offFieldNumber(n,[`energy-kcal_${suffix}`,`energy-kcal_value_${suffix}`]);
 if(kcal===null){const kj=offFieldNumber(n,[`energy-kj_${suffix}`,`energy_${suffix}`]);if(kj!==null)kcal=kj/4.184;}
 const p=offFieldNumber(n,[`proteins_${suffix}`]),c=offFieldNumber(n,[`carbohydrates_${suffix}`]),f=offFieldNumber(n,[`fat_${suffix}`]);
 const fiber=offFieldNumber(n,[`fiber_${suffix}`]);let sodium=offFieldNumber(n,[`sodium_${suffix}`]);
 if(sodium===null){const salt=offFieldNumber(n,[`salt_${suffix}`]);if(salt!==null)sodium=salt*400;else sodium=null;}else sodium*=1000;
 const missing=[];if(kcal===null)missing.push('calorias');if(p===null)missing.push('proteínas');if(c===null)missing.push('carboidratos');if(f===null)missing.push('gorduras');
 const serving=offServingAmount(product.serving_size);const servingAmount=serving&&serving.unit===(hasMl?'ml':'g')?serving.amount:100;
 const categories=String(product.categories||'').split(',').map(value=>value.trim()).filter(Boolean).slice(0,2).join(' · ');
 const food={id:`off-${barcode}`,barcode,name,brand:String(product.brands||'').split(',')[0].trim(),packageSize:String(product.quantity||'').trim(),servingSize:String(product.serving_size||'').trim(),servingAmount,measureUnit:hasMl?'ml':'g',nutritionBasis:hasMl?'100ml':'100g',unit:'porção',unitGrams:servingAmount,kcal:kcal??0,p:p??0,c:c??0,f:f??0,fiber:fiber??null,sodiumMg:sodium===null?null:sodium,category:'Produto industrializado',categoryDetails:categories,productType:'industrialized',imageUrl:String(product.image_front_small_url||product.image_front_url||'').replace(/^http:/i,'https:'),source:'Open Food Facts',sourceName:'Open Food Facts',sourceType:'open_food_facts',sourceUrl:`https://world.openfoodfacts.org/product/${barcode}`,sourceLicense:'ODbL 1.0 / DbCL 1.0',sourceAccessedAt:new Date().toISOString().slice(0,10),sourceVerification:'community_database',nutritionMissing:missing,nutritionComplete:missing.length===0,incrementGrams:servingAmount<15?5:25};
 return food;
}
async function offFetchJson(url){
 const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),16000);
 try{const response=await fetch(url,{method:'GET',headers:{Accept:'application/json'},cache:'no-store',signal:controller.signal});if(!response.ok)throw new Error(`Consulta de produtos indisponível (${response.status}).`);return await response.json();}
 finally{clearTimeout(timeout);}
}
function dietIndustrialProductHasBrazilSource(product){
 const countries=`${product?.countries||''} ${(Array.isArray(product?.countries_tags)?product.countries_tags:[]).join(' ')}`;
 return /(?:^|[\s,;])(?:brazil|brasil|en:brazil|pt:brasil)(?:$|[\s,;])/i.test(countries);
}
function dietIndustrialProductPassesQuality(food){
 if(!food||!food.barcode||!food.name||food.productType!=='industrialized'||food.nutritionComplete!==true)return false;
 const values=[food.kcal,food.p,food.c,food.f].map(Number);
 if(values.some(value=>!Number.isFinite(value)||value<0))return false;
 if(values[0]>900||values.slice(1).some(value=>value>100)||values[1]+values[2]+values[3]>110)return false;
 return true;
}
function dietInstallExternalIndustrialFoods(foods){
 const prepared=(Array.isArray(foods)?foods:[]).map(food=>({
  ...dietApplyFoodMeasureMetadata({...food}),productType:'industrialized',category:'Produto industrializado',
  source:'Open Food Facts',sourceName:'Open Food Facts',sourceType:'open_food_facts',
  sourceUrl:food.sourceUrl||(food.barcode?`https://world.openfoodfacts.org/product/${encodeURIComponent(food.barcode)}`:''),
  sourceLicense:'ODbL 1.0 / DbCL 1.0',sourceVerification:'community_database',sourceRegion:'Brasil'
 })).filter(dietIndustrialProductPassesQuality);
 const unique=new Map();prepared.forEach(food=>unique.set(String(food.barcode||food.id),food));
 DIET_EXTERNAL_INDUSTRIAL_FOODS=[...unique.values()];refreshDietFoodCatalog();
 return DIET_EXTERNAL_INDUSTRIAL_FOODS;
}
async function loadDietIndustrialProductDatabase({forceRefresh=false,onProgress=null}={}){
 const cached=safeRead(DIET_INDUSTRIAL_DB_CACHE_KEY,null);
 if(dietIndustrialDatabasePromise)return dietIndustrialDatabasePromise;
 dietIndustrialDatabasePromise=(async()=>{
  try{
   if(typeof onProgress==='function')onProgress({status:'download',found:0});
   // The repository workflow downloads and validates the shared catalog server-side,
   // where the Open Food Facts custom User-Agent can be sent correctly.
   const response=await fetch('./data/industrial-products.json?v=1.41.0',{method:'GET',headers:{Accept:'application/json'},cache:'no-store'});
   if(response.ok){
    const payload=await response.json();
    const sourceFoods=Array.isArray(payload?.products)?payload.products:[];
    const foods=sourceFoods.filter(food=>food&&food.productType==='industrialized'&&dietIndustrialProductPassesQuality(food));
    if(foods.length){
     const cacheRecord={schemaVersion:2,savedAt:Date.now(),generatedAt:String(payload.generatedAt||''),foods,source:'Open Food Facts',license:'ODbL 1.0 / DbCL 1.0',recordsScanned:Number(payload.recordsScanned)||0,totalAvailable:Number(payload.totalAvailable)||0};
     try{localStorage.setItem(DIET_INDUSTRIAL_DB_CACHE_KEY,JSON.stringify(cacheRecord));}catch(error){console.warn('Não foi possível guardar toda a base industrializada no cache local.',error);}
     if(typeof onProgress==='function')onProgress({status:'ready',found:foods.length});
     return dietInstallExternalIndustrialFoods(foods);
    }
   }
   if(Array.isArray(cached?.foods)&&cached.foods.length){
    console.warn('O catálogo publicado não respondeu ou ainda não foi preenchido; usando a última cópia local.',response?.status);
    return dietInstallExternalIndustrialFoods(cached.foods);
   }
   throw new Error('A base compartilhada de produtos ainda não foi publicada. Execute “Atualizar catálogo industrializado” na aba Actions do repositório GitHub e tente novamente.');
  }catch(error){
   if(Array.isArray(cached?.foods)&&cached.foods.length){
    console.warn('O catálogo compartilhado não respondeu; será usada a última cópia armazenada.',error);
    return dietInstallExternalIndustrialFoods(cached.foods);
   }
   throw error;
  }
 })().finally(()=>{dietIndustrialDatabasePromise=null;dietIndustrialDatabaseLoadInProgress=false;});
 return dietIndustrialDatabasePromise;
}
async function searchOpenFoodFactsProducts(term){
 const query=String(term||'').trim();if(query.length<2) return [];
 const now=Date.now(),wait=OFF_SEARCH_MIN_INTERVAL_MS-(now-offProductSearchLastAt);
 if(wait>0)throw new Error(`Aguarde ${Math.ceil(wait/1000)} s antes de fazer outra busca externa.`);
 offProductSearchLastAt=now;
 const url=`https://br.openfoodfacts.org/cgi/search.pl?search_terms=${encodeURIComponent(query)}&search_simple=1&action=process&json=1&page_size=18&fields=${encodeURIComponent(OFF_PRODUCT_FIELDS)}`;
 const payload=await offFetchJson(url);if(!Array.isArray(payload?.products))throw new Error('A fonte de produtos retornou uma resposta inesperada.');
 const foods=payload.products.map(offProductToDietFood).filter(Boolean);
 foods.forEach(food=>{food.sourceRegion='Brasil';});
 const normalizedQuery=dietNormalizeText(query);
 foods.sort((a,b)=>{
  const aName=dietNormalizeText(`${a.name} ${a.brand||''}`),bName=dietNormalizeText(`${b.name} ${b.brand||''}`);
  const rank=value=>value===normalizedQuery?0:value.startsWith(normalizedQuery)?1:value.includes(normalizedQuery)?2:3;
  const aMissing=offNutritionMissingLabel(a).split(',').filter(Boolean).length,bMissing=offNutritionMissingLabel(b).split(',').filter(Boolean).length;
  return rank(aName)-rank(bName)||aMissing-bMissing||aName.localeCompare(bName,'pt-BR');
 });
 return foods;
}
async function lookupOpenFoodFactsBarcode(barcode){
 const code=String(barcode||'').replace(/\D/g,'');if(!/^\d{8,14}$/.test(code))throw new Error('Informe um código de barras com 8 a 14 números.');
 const cache=safeRead(OFF_PRODUCT_CACHE_KEY,{});const cached=cache&&cache[code];if(cached&&Date.now()-Number(cached.savedAt||0)<7*86400000)return cached.food;
 let payload=null,lookupHost='https://br.openfoodfacts.org',foreignMarketDetected=false;
 for(const host of ['https://br.openfoodfacts.org','https://world.openfoodfacts.org']){
  try{
   const candidate=await offFetchJson(`${host}/api/v3/product/${encodeURIComponent(code)}?fields=${encodeURIComponent(OFF_PRODUCT_FIELDS)}`);
   if(Number(candidate?.status)!==1||!candidate?.product)continue;
   const countryText=`${candidate.product.countries||''} ${(candidate.product.countries_tags||[]).join(' ')}`;
   const hasCountry=Boolean(countryText.trim()),isBrazil=/(brazil|brasil|en:brazil|pt:brasil)/i.test(countryText);
   if(hasCountry&&!isBrazil){foreignMarketDetected=true;continue;}
   payload=candidate;lookupHost=host;break;
  }catch(error){console.warn(`Falha na consulta regional de produto (${host}).`,error);}
 }
 if(!payload?.product){
  if(foreignMarketDetected)throw new Error('O código foi localizado, mas o cadastro indica outro mercado. Para evitar valores de uma formulação diferente, confira e cadastre os dados do rótulo brasileiro.');
  throw new Error('Produto não encontrado no catálogo brasileiro pelo código de barras. Confira o código ou cadastre os dados do rótulo manualmente.');
 }
 const countryText=`${payload.product.countries||''} ${(payload.product.countries_tags||[]).join(' ')}`;
 const isBrazil=/(brazil|brasil|en:brazil|pt:brasil)/i.test(countryText);
 const food=offProductToDietFood({...payload.product,code:payload.code||code});if(!food)throw new Error('O produto foi localizado, mas não possui identificação suficiente.');
 food.sourceRegion=isBrazil?'Brasil':'Brasil não confirmado';
 try{const next={...(cache||{}),[code]:{savedAt:Date.now(),food}};const keys=Object.keys(next);while(keys.length>20)delete next[keys.shift()];localStorage.setItem(OFF_PRODUCT_CACHE_KEY,JSON.stringify(next));}catch(error){console.warn('Não foi possível armazenar o produto em cache.',error);}
 return food;
}
function openDietBarcodeScanner(onDetected=null,onCancel=null){
 const modal=document.createElement('div');modal.className='app-modal app-dialog-overlay diet-barcode-scanner-modal';
 modal.innerHTML=`<section class="modal-sheet diet-barcode-scanner-sheet" role="dialog" aria-modal="true" aria-label="Ler código de barras"><div class="modal-head"><div><small>ADICIONAR PRODUTO</small><h2>Ler código de barras</h2></div><button type="button" class="modal-close" aria-label="Fechar">×</button></div><div class="diet-barcode-camera-frame"><video id="dietBarcodeVideo" autoplay muted playsinline></video><span class="diet-barcode-scan-line" aria-hidden="true"></span></div><p class="diet-barcode-camera-status" id="dietBarcodeCameraStatus" role="status" aria-live="polite">Preparando a câmera traseira…</p><div class="diet-barcode-manual-row"><label>Ou digite o código EAN / GTIN<input id="dietBarcodeManualInput" type="text" inputmode="numeric" autocomplete="off" maxlength="14" placeholder="8 a 14 números"></label><button type="button" class="primary-btn" id="dietBarcodeManualSearch">Buscar</button></div><div class="app-dialog-actions"><button type="button" class="app-dialog-cancel">Cancelar</button></div></section>`;
 document.body.append(modal);requestAnimationFrame(()=>modal.classList.add('is-visible'));
 const video=modal.querySelector('#dietBarcodeVideo'),status=modal.querySelector('#dietBarcodeCameraStatus'),manualInput=modal.querySelector('#dietBarcodeManualInput');
 let stream=null,detector=null,frameId=0,stopped=false,detecting=false;
 const stopCamera=()=>{
  stopped=true;if(frameId)cancelAnimationFrame(frameId);
  if(stream){stream.getTracks().forEach(track=>track.stop());stream=null;}
  if(video)video.srcObject=null;
 };
 const close=()=>{stopCamera();closeAppDialog(modal);};
 modal.querySelector('.modal-close').onclick=()=>{close();if(typeof onCancel==='function')onCancel();};
 modal.querySelector('.app-dialog-cancel').onclick=()=>{close();if(typeof onCancel==='function')onCancel();};
 modal.addEventListener('click',event=>{if(event.target===modal){close();if(typeof onCancel==='function')onCancel();}});
 const finish=code=>{
  if(!modal.isConnected)return;stopCamera();closeAppDialog(modal);
  if(typeof onDetected==='function')onDetected(code);
 };
 const submitManualCode=()=>{const code=String(manualInput.value||'').replace(/\D/g,'');manualInput.value=code;if(!/^\d{8,14}$/.test(code)){status.textContent='Informe um código válido com 8 a 14 números.';manualInput.focus();return;}finish(code);};
 modal.querySelector('#dietBarcodeManualSearch').onclick=submitManualCode;
 manualInput.addEventListener('keydown',event=>{if(event.key==='Enter'){event.preventDefault();submitManualCode();}});
 const scan=async()=>{
  if(stopped)return;
  if(!detecting&&video.readyState>=2&&detector){
   detecting=true;
   try{
    const hits=await detector.detect(video);
    const hit=hits.find(item=>/^\d{8,14}$/.test(String(item.rawValue||'').replace(/\D/g,'')));
    if(hit){const code=String(hit.rawValue||'').replace(/\D/g,'');finish(code);return;}
   }catch(error){console.warn('Falha ao ler código pela câmera.',error);}
   finally{detecting=false;}
  }
  if(!stopped)frameId=requestAnimationFrame(scan);
 };
 const start=async()=>{
  try{
   if(!window.isSecureContext||!navigator.mediaDevices?.getUserMedia){status.textContent='A câmera exige que o aplicativo esteja aberto em uma conexão segura (HTTPS). Digite o código manualmente.';return;}
   if(typeof window.BarcodeDetector!=='function'){status.textContent='Este navegador não oferece leitura de código de barras pela câmera. Use o campo para digitar o EAN ou abra o aplicativo no Chrome atualizado.';return;}
   const available=typeof window.BarcodeDetector.getSupportedFormats==='function'?await window.BarcodeDetector.getSupportedFormats():[];
   const preferred=['ean_13','ean_8','upc_a','upc_e','itf','code_128','code_39','codabar'];
   const formats=available.length?preferred.filter(format=>available.includes(format)):['ean_13','ean_8','upc_a','upc_e'];
   if(!formats.length){status.textContent='A leitura de códigos EAN não é compatível com este navegador. Digite o código manualmente.';return;}
   detector=new window.BarcodeDetector({formats});
   stream=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:'environment'},width:{ideal:1280},height:{ideal:720}}});
   if(stopped){stream.getTracks().forEach(track=>track.stop());return;}
   video.srcObject=stream;await video.play();
   status.textContent='Câmera ativa. Centralize o código de barras na linha de leitura.';
   scan();
  }catch(error){
   console.warn('Não foi possível iniciar a câmera para leitura do código.',error);
   const message=error?.name==='NotAllowedError'?'Permita o acesso à câmera nas configurações do navegador e tente novamente.':error?.name==='NotFoundError'?'Nenhuma câmera foi encontrada neste dispositivo.':'Não foi possível iniciar a câmera. Verifique a permissão de acesso e tente novamente.';
   status.textContent=`${message} Você também pode digitar o código manualmente.`;
   stopCamera();
  }
 };
 start();
}
function dietSourceTypeOptions(selected,includeOpenFoodFacts=false){
 const options=[['product_label','Rótulo físico do produto'],['manufacturer','Site do fabricante'],['nutrition_database','Base de composição nutricional'],['scientific_publication','Publicação científica'],...(includeOpenFoodFacts?[['open_food_facts','Open Food Facts']]:[]),['other','Outra fonte']];
 return options.map(([value,label])=>`<option value=\"${value}\" ${selected===value?'selected':''}>${label}</option>`).join('');
}
function offNutritionMissingLabel(food){return Array.isArray(food?.nutritionMissing)&&food.nutritionMissing.length?food.nutritionMissing.join(', '):'';}
function openIndustrialProductEditor(initialFood=null,onSave=null){
 const original=initialFood?{...initialFood}:{};
 const modal=document.createElement('div');modal.className='app-modal app-dialog-overlay diet-product-editor-modal';
 const value=(key,fallback='')=>{const missingKey={kcal:'calorias',p:'proteínas',c:'carboidratos',f:'gorduras'}[key];if(missingKey&&Array.isArray(original.nutritionMissing)&&original.nutritionMissing.includes(missingKey))return '';return original[key]===null||original[key]===undefined?fallback:String(original[key]);};
 const isExistingProduct=Boolean(original.id||original.sourceUrl||original.source);
 const defaultSourceType=String(original.sourceType||(String(original.source||'').startsWith('Open Food Facts')?'open_food_facts':'product_label'));
 const defaultSourceName=String(original.sourceName||original.source||(defaultSourceType==='open_food_facts'?'Open Food Facts':'Rótulo físico da embalagem'));
 modal.innerHTML=`<section class="modal-sheet diet-product-editor-sheet" role="dialog" aria-modal="true" aria-label="Cadastrar produto industrializado">
  <div class="modal-head"><div><small>MEU CATÁLOGO</small><h2>${isExistingProduct?'Conferir produto':'Cadastrar produto industrializado'}</h2></div><button type="button" class="modal-close" aria-label="Fechar">×</button></div>
  <div class="diet-product-name-block">
   <label class="diet-product-name-label">Nome do produto<input id="offEditName" type="text" maxlength="120" value="${escapeHtml(value('name'))}" placeholder="Ex.: Granola tradicional" required></label>
   <div class="diet-manual-food-web-search"><button type="button" class="setting-btn" id="offEditWebSearch">Pesquisar na internet</button><small>A pesquisa considera o nome, a marca e a unidade nutricional, quando informados.</small></div>
  </div>
  <label class="diet-product-unit-row">Unidade / base dos valores<select id="offEditUnit"><option value="g" ${value('measureUnit','g')==='g'?'selected':''}>Por 100 g (produtos sólidos)</option><option value="ml" ${value('measureUnit','g')==='ml'?'selected':''}>Por 100 ml (bebidas e líquidos)</option></select></label>
  <h3 class="diet-product-nutrition-title" id="offEditNutritionTitle">Macronutrientes por 100 ${value('measureUnit','g')==='ml'?'ml':'g'}</h3>
  <div class="diet-product-nutrition-grid diet-product-required-macros">
   <label>Calorias (kcal)<input id="offEditKcal" type="number" min="0" max="1000" step="0.1" inputmode="decimal" value="${value('kcal')}" required></label>
   <label>Proteínas (g)<input id="offEditProtein" type="number" min="0" max="100" step="0.1" inputmode="decimal" value="${value('p')}" required></label>
   <label>Carboidratos (g)<input id="offEditCarbs" type="number" min="0" max="100" step="0.1" inputmode="decimal" value="${value('c')}" required></label>
   <label>Gorduras (g)<input id="offEditFat" type="number" min="0" max="100" step="0.1" inputmode="decimal" value="${value('f')}" required></label>
  </div>
  <details class="diet-product-details">
   <summary>Detalhes do produto (opcional)</summary>
   <div class="diet-product-edit-grid">
    <label>Marca<input id="offEditBrand" type="text" maxlength="100" value="${escapeHtml(value('brand'))}" placeholder="Ex.: Marca do produto"></label>
    <label>Código de barras<input id="offEditBarcode" type="text" inputmode="numeric" maxlength="14" value="${escapeHtml(value('barcode'))}" placeholder="EAN / GTIN"></label>
    <label>Embalagem / quantidade<input id="offEditPackage" type="text" maxlength="80" value="${escapeHtml(value('packageSize'))}" placeholder="Ex.: 350 g, 1 litro"></label>
    <label>Porção indicada no rótulo<input id="offEditServing" type="text" maxlength="60" value="${escapeHtml(value('servingSize'))}" placeholder="Ex.: 30 g (2 colheres)"></label>
   </div>
  </details>
  <details class="diet-product-details diet-product-extra-nutrients">
   <summary>Outros nutrientes (opcional)</summary>
   <div class="diet-product-nutrition-grid">
    <label>Fibras (g)<input id="offEditFiber" type="number" min="0" max="100" step="0.1" inputmode="decimal" value="${value('fiber')}" placeholder="Não informado"></label>
    <label>Sódio (mg)<input id="offEditSodium" type="number" min="0" max="100000" step="1" inputmode="numeric" value="${value('sodiumMg')}" placeholder="Não informado"></label>
   </div>
  </details>
  <details class="diet-product-details diet-product-source-details" open>
   <summary>Origem dos dados nutricionais</summary>
   <div class="diet-product-edit-grid"><label>Tipo de fonte<select id="offEditSourceType">${dietSourceTypeOptions(defaultSourceType,true)}</select></label><label>Fonte consultada<input id="offEditSourceName" type="text" maxlength="140" value="${escapeHtml(defaultSourceName)}" placeholder="Ex.: rótulo físico, fabricante ou Open Food Facts" required></label><label class="diet-source-url-field">Link da fonte (opcional)<input id="offEditSourceUrl" type="url" maxlength="500" value="${escapeHtml(value('sourceUrl'))}" placeholder="https://..."></label></div>
   <p class="note">O Google é um mecanismo de busca, não a fonte nutricional. Registre o fabricante, o rótulo ou a publicação original consultada. Se usar dados colaborativos, confira os valores na embalagem brasileira.</p>
  </details>
  ${inlineMoreDetailsMarkup('diet-product-help','Confira estas orientações antes de cadastrar o produto.',`<p>Informe os valores de calorias, proteínas, carboidratos e gorduras na mesma base selecionada: por 100 g ou por 100 ml. Use os valores do rótulo ou de uma fonte primária confiável. Marca, código de barras, embalagem e porção ajudam a identificar a versão correta em futuras pesquisas.</p>`,'Ver mais orientações')}
  <div class="app-dialog-actions"><button type="button" class="app-dialog-cancel">Cancelar</button><button type="button" class="primary-btn app-dialog-confirm">Salvar produto</button></div>
 </section>`;
 document.body.append(modal);requestAnimationFrame(()=>modal.classList.add('is-visible'));
 const close=()=>closeAppDialog(modal);modal.querySelector('.modal-close').onclick=close;modal.querySelector('.app-dialog-cancel').onclick=close;modal.addEventListener('click',event=>{if(event.target===modal)close();});
 const unitInput=modal.querySelector('#offEditUnit'),nutritionTitle=modal.querySelector('#offEditNutritionTitle');
 const syncProductUnit=()=>{nutritionTitle.textContent=`Macronutrientes por 100 ${unitInput.value==='ml'?'ml':'g'}`;};
 unitInput.addEventListener('change',syncProductUnit);syncProductUnit();
 modal.querySelector('#offEditWebSearch').onclick=()=>{
  const name=modal.querySelector('#offEditName').value.trim(),brand=modal.querySelector('#offEditBrand').value.trim(),barcode=modal.querySelector('#offEditBarcode').value.replace(/\D/g,''),packageSize=modal.querySelector('#offEditPackage').value.trim(),servingSize=modal.querySelector('#offEditServing').value.trim(),unit=unitInput.value==='ml'?'100 ml':'100 g';
  if(!name&&!barcode){showAppToast('Informe primeiro o nome do produto para pesquisar.','info');modal.querySelector('#offEditName').focus();return;}
  const identity=[name,brand?`marca ${brand}`:'',barcode?`código de barras EAN ${barcode}`:'',packageSize?`embalagem ${packageSize}`:'',servingSize?`porção ${servingSize}`:''].filter(Boolean).join(' ');
  openDietInternetSearchPopup(`composição nutricional ${identity} produto industrializado por ${unit} calorias kcal proteínas carboidratos gorduras fibras sódio tabela nutricional rótulo`);
 };
 modal.querySelector('.app-dialog-confirm').onclick=()=>{
  const name=modal.querySelector('#offEditName').value.trim(),brand=modal.querySelector('#offEditBrand').value.trim(),barcode=modal.querySelector('#offEditBarcode').value.replace(/\D/g,'');
  const raw=['Kcal','Protein','Carbs','Fat'].map(key=>modal.querySelector(`#offEdit${key}`).value.trim());const nums=raw.map(Number);
  if(!name||raw.some(item=>item==='')||nums.some(item=>!Number.isFinite(item)||item<0)||nums[0]>1000||nums.slice(1).some(item=>item>100)){showAppToast('Preencha nome, calorias e os três macronutrientes com valores válidos.','error');return;}
  if(barcode&&!/^\d{8,14}$/.test(barcode)){showAppToast('Confira o código de barras: use de 8 a 14 números.','error');return;}
  const measureUnit=modal.querySelector('#offEditUnit').value,servingSize=modal.querySelector('#offEditServing').value.trim(),serving=offServingAmount(servingSize),servingAmount=serving&&serving.unit===measureUnit?serving.amount:(Number(original.servingAmount)||100);
  const optionalNumber=id=>{const rawValue=modal.querySelector(id).value.trim();if(!rawValue)return null;const number=Number(rawValue);return Number.isFinite(number)&&number>=0?number:null;};
  const sourceType=modal.querySelector('#offEditSourceType').value,sourceName=modal.querySelector('#offEditSourceName').value.trim(),sourceUrl=modal.querySelector('#offEditSourceUrl').value.trim();
  if(!sourceName){showAppToast('Informe a fonte de onde vieram os valores nutricionais.','error');modal.querySelector('#offEditSourceName').focus();return;}
  if(sourceUrl&&!/^https?:\/\//i.test(sourceUrl)){showAppToast('Informe um link iniciado por https:// ou deixe o campo vazio.','error');modal.querySelector('#offEditSourceUrl').focus();return;}
  const food={...original,id:original.id||`off-manual-${Date.now().toString(36)}-${Math.random().toString(36).slice(2,7)}`,name,brand,barcode,packageSize:modal.querySelector('#offEditPackage').value.trim(),servingSize,servingAmount,measureUnit,nutritionBasis:measureUnit==='ml'?'100ml':'100g',unit:'porção',unitGrams:servingAmount,kcal:nums[0],p:nums[1],c:nums[2],f:nums[3],fiber:optionalNumber('#offEditFiber'),sodiumMg:optionalNumber('#offEditSodium'),category:'Produto industrializado',productType:'industrialized',source:sourceName,sourceName,sourceType,sourceUrl,sourceLicense:sourceType==='open_food_facts'?'ODbL 1.0 / DbCL 1.0':'Fonte informada no cadastro',sourceAccessedAt:new Date().toISOString().slice(0,10),sourceVerification:sourceType==='open_food_facts'?'community_database':sourceType==='product_label'?'label_checked':sourceType==='manufacturer'?'official_source':sourceType==='scientific_publication'?'scientific_source':'user_entered',nutritionMissing:[],nutritionComplete:true,incrementGrams:servingAmount<15?5:25};
  const saved=upsertIndustrialDietFood(food);close();showAppToast('Produto salvo no catálogo.','success');if(typeof onSave==='function')onSave(saved||food);
 };
}
async function openIndustrialFoodSearchModal(onSelect=null){
 const modal=document.createElement('div');modal.className='app-modal app-dialog-overlay diet-industrial-search-modal';
 modal.innerHTML=`<section class="modal-sheet diet-industrial-search-sheet" role="dialog" aria-modal="true" aria-label="Buscar produto industrializado"><div class="modal-head"><div><small>PRODUTOS INDUSTRIALIZADOS</small><h2>Buscar produto</h2></div><button type="button" class="modal-close" aria-label="Fechar">×</button></div><label class="diet-food-search-input">Nome do produto ou marca<input id="offProductSearch" type="search" placeholder="Ex.: iogurte, pão, whey, biscoito..."></label><div class="diet-food-api-status" id="offProductStatus" role="status">Pesquise pelo nome ou pela marca. Use os resultados como referência e confira sempre os dados do rótulo.</div><div class="diet-food-api-results diet-off-product-results" id="offProductResults"></div><div class="diet-food-search-actions"><button type="button" class="setting-btn" id="offProductManual">Cadastrar manualmente</button><button type="button" class="app-dialog-cancel">Fechar</button></div></section>`;
 document.body.append(modal);requestAnimationFrame(()=>modal.classList.add('is-visible'));
 const close=()=>closeAppDialog(modal);modal.querySelector('.modal-close').onclick=close;modal.querySelector('.app-dialog-cancel').onclick=close;modal.addEventListener('click',event=>{if(event.target===modal)close();});
 const input=modal.querySelector('#offProductSearch'),status=modal.querySelector('#offProductStatus'),results=modal.querySelector('#offProductResults');let sequence=0,lastFoods=[],searching=false;
 const selectFood=food=>{
  if(!food)return;
  const known=dietFoodAlreadyInCatalog(food);
  if(known&&known.nutritionComplete!==false&&!offNutritionMissingLabel(known)){
   close();if(typeof onSelect==='function'){showAppToast(`${known.name} pronto para adicionar à refeição.`,'success');onSelect(known);}else{showAppToast(`${known.name} já está no catálogo.`,'info');renderDietFoodCatalog();}return;
  }
  if(food.nutritionComplete===false||offNutritionMissingLabel(food)||(food.sourceType==='open_food_facts'&&!known)){
   close();openIndustrialProductEditor(known||food,saved=>{const selected=dietFoodAlreadyInCatalog(saved)||saved;if(typeof onSelect==='function'){showAppToast(`${selected.name} conferido e pronto para a refeição.`,'success');onSelect(selected);}else renderDietFoodCatalog();});return;
  }
  let selected=known;if(!selected){addDietCatalogFood(food,true);selected=dietFoodAlreadyInCatalog(food)||food;}
  close();if(typeof onSelect==='function'){showAppToast(`${selected.name} pronto para adicionar à refeição.`,'success');onSelect(selected);}else{showAppToast(`${selected.name} adicionado ao catálogo.`,'success');renderDietFoodCatalog();}
 };
 const renderResults=foods=>{
  lastFoods=foods||[];
  if(!lastFoods.length){results.innerHTML='<div class="diet-picker-empty">Nenhum produto encontrado. Confira a grafia ou cadastre o produto usando as informações do rótulo.</div>';return;}
  results.innerHTML=lastFoods.map((food,index)=>{
   const existing=dietFoodAlreadyInCatalog(food),image=food.imageUrl?`<img src="${escapeHtml(food.imageUrl)}" alt="Embalagem de ${escapeHtml(food.name)}" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">`:'';
   const existingComplete=existing&&existing.nutritionComplete!==false&&!offNutritionMissingLabel(existing);
   const missing=existingComplete?'':offNutritionMissingLabel(food),packageText=[food.brand,food.packageSize].filter(Boolean).map(escapeHtml).join(' · '),portion=food.servingSize?`Porção: ${escapeHtml(food.servingSize)}`:'',marketWarning=food.sourceRegion&&food.sourceRegion!=='Brasil'?'<p class="diet-product-warning">Mercado de origem não confirmado. Confira o rótulo brasileiro antes de utilizar os valores.</p>':'';
   const buttonLabel=missing?'Completar dados do rótulo':existing?(onSelect?'Adicionar à refeição':'Já está no catálogo'):(onSelect?'Adicionar à refeição':'Adicionar produto');
   return `<article class="diet-off-product-card">${image}<div class="diet-off-product-info"><strong>${escapeHtml(food.name)}</strong><small>${packageText||'Marca não informada'}${food.barcode?` · EAN ${escapeHtml(food.barcode)}`:''}</small>${portion?`<small>${portion}</small>`:''}<div class="diet-off-macros"><span>${dietRound(food.kcal,1)} kcal</span><span>P ${dietRound(food.p,1)} g</span><span>C ${dietRound(food.c,1)} g</span><span>G ${dietRound(food.f,1)} g</span></div>${food.fiber!==null&&food.fiber!==undefined?`<small>Fibras ${dietRound(food.fiber,1)} g</small>`:''}${food.sodiumMg!==null&&food.sodiumMg!==undefined?`<small>Sódio ${dietRound(food.sodiumMg,0)} mg</small>`:''}${marketWarning}<p class="diet-product-warning">Fonte: Open Food Facts · base colaborativa. Confira a formulação e os valores no rótulo brasileiro.</p>${missing?`<p class="diet-product-warning">Dados incompletos: ${escapeHtml(missing)}. Preencha os campos faltantes no cadastro.</p>`:''}<button type="button" class="setting-btn" data-off-select="${index}" ${existing&&!missing&&!onSelect?'disabled':''}>${!existing&&!onSelect?'Conferir e adicionar':buttonLabel}</button></div></article>`;
  }).join('');
  results.querySelectorAll('[data-off-select]').forEach(button=>button.onclick=()=>{const food=lastFoods[Number(button.dataset.offSelect)];if(food)selectFood(food);});
 };
 const search=async()=>{
  if(searching)return;
  const term=input.value.trim(),requestId=++sequence;
  if(term.length<2){status.textContent='Digite pelo menos duas letras para pesquisar.';results.innerHTML='';return;}
  const local=DIET_FOODS.filter(food=>food.productType==='industrialized'&&dietFoodSearchTokensMatch(food,term));
  status.textContent='Consultando produtos comercializados no Brasil…';results.innerHTML='<div class="diet-picker-loading">Buscando produtos…</div>';
  searching=true;modal.querySelector('#offProductManual').disabled=true;
  try{
   const foods=await searchOpenFoodFactsProducts(term);if(requestId!==sequence)return;
   const combined=[...local,...foods.filter(food=>!local.some(item=>(item.barcode&&item.barcode===food.barcode)||(dietNormalizeText(item.name)===dietNormalizeText(food.name)&&dietNormalizeText(item.brand)===dietNormalizeText(food.brand))))];
   status.textContent=combined.length?`${combined.length} produto(s) encontrado(s). Confira o rótulo antes de adicionar.`:'Nenhum produto encontrado na base. Você pode cadastrar os dados do rótulo.';renderResults(combined);
  }catch(error){
   if(requestId!==sequence)return;console.warn('Falha ao consultar a base brasileira de produtos.',error);
   if(local.length){status.textContent=`Sem consulta externa no momento. Exibindo ${local.length} produto(s) já salvos no catálogo.`;renderResults(local);}
   else{status.textContent=error.message||'Não foi possível consultar a base agora. Você pode cadastrar o produto com o rótulo em mãos.';results.innerHTML='';}
  }finally{searching=false;const button=modal.querySelector('#offProductManual');if(button)button.disabled=false;}
 };
 input.addEventListener('keydown',event=>{if(event.key==='Enter'){event.preventDefault();search();}});
 input.addEventListener('input',()=>{if(input.value.trim().length<2){sequence++;results.innerHTML='';status.textContent='Pesquise pelo nome ou pela marca. Use os resultados como referência e confira sempre os dados do rótulo.';}});
 modal.querySelector('#offProductManual').onclick=()=>{const name=input.value.trim();close();openIndustrialProductEditor(name?{name,productType:'industrialized'}:null,saved=>{if(typeof onSelect==='function')onSelect(saved);else renderDietFoodCatalog();});};
 input.focus();
}
async function openDietFoodSearchModal(){
 const modal=document.createElement('div');modal.className='app-modal app-dialog-overlay diet-food-search-modal';
 modal.innerHTML=`<section class="modal-sheet diet-food-search-sheet" role="dialog" aria-modal="true" aria-label="Adicionar alimento ao catálogo"><div class="modal-head"><div><small>BASE NUTRICIONAL BRASILEIRA</small><h2>Adicionar alimento</h2></div><button type="button" class="modal-close" aria-label="Fechar">×</button></div><p class="app-dialog-message">Pesquise nos 597 registros da base ampliada MapaNutri/TACO. Os alimentos publicados já estão disponíveis no catálogo; use o cadastro manual apenas quando não localizar o item desejado.</p><label class="diet-food-search-input">Pesquisar alimento<input id="dietFoodApiSearch" type="search" placeholder="Ex.: batata-doce, frango, abacate..."></label><div class="diet-food-api-status" id="dietFoodApiStatus" role="status">Carregando a base nutricional...</div><div class="diet-food-api-results" id="dietFoodApiResults"></div><div class="diet-food-search-actions"><button type="button" class="setting-btn" id="dietFoodManualEntry">Cadastrar manualmente</button><button type="button" class="app-dialog-cancel">Fechar</button></div></section>`;
 document.body.append(modal);requestAnimationFrame(()=>modal.classList.add('is-visible'));
 const close=()=>{closeAppDialog(modal);renderDietFoodCatalog();};modal.querySelector('.modal-close').onclick=close;modal.querySelector('.app-dialog-cancel').onclick=close;modal.addEventListener('click',event=>{if(event.target===modal)close();});
 const input=modal.querySelector('#dietFoodApiSearch'),status=modal.querySelector('#dietFoodApiStatus'),results=modal.querySelector('#dietFoodApiResults');
 let database=[];
 const renderResults=()=>{
  if(!database.length){results.innerHTML='';return;}
  const term=dietNormalizeText(input.value);
  if(term.length<2){status.textContent='Digite pelo menos duas letras para pesquisar na base ampliada de alimentos.';results.innerHTML='';return;}
  const found=database.filter(food=>dietNormalizeText(`${food.name} ${food.category}`).includes(term)).slice(0,35);
  status.textContent=found.length?`${found.length} resultado(s) exibido(s) da base ampliada.`:'Nenhum alimento encontrado. Você pode cadastrar manualmente.';
  results.innerHTML=found.map(food=>{const isPublished=food.source==='MapaNutri',existing=dietFoodAlreadyInCatalog(food);const disabled=isPublished||existing;return `<article class="diet-api-result"><div class="diet-api-result-head"><div><strong>${escapeHtml(food.name)}</strong><small>${escapeHtml(food.category)}</small></div><b>${dietRound(food.kcal,1)} kcal</b></div><div class="diet-api-result-macros"><span>P ${dietRound(food.p,1)} g</span><span>C ${dietRound(food.c,1)} g</span><span>G ${dietRound(food.f,1)} g</span></div><small class="diet-api-source-label">Fonte: ${escapeHtml(food.sourceName||food.source||'Base nutricional')}</small><button type="button" class="setting-btn ${disabled?'is-added':''}" data-diet-api-add="${escapeHtml(food.id)}" ${disabled?'disabled':''}>${isPublished?'Disponível no catálogo':existing?'Já está no catálogo':'Adicionar ao catálogo'}</button></article>`;}).join('');
  results.querySelectorAll('[data-diet-api-add]').forEach(button=>button.onclick=()=>{const food=database.find(item=>item.id===button.dataset.dietApiAdd);if(addDietCatalogFood(food)){button.textContent='Adicionado ao catálogo';button.disabled=true;button.classList.add('is-added');}});
 };
 input.oninput=renderResults;
 modal.querySelector('#dietFoodManualEntry').onclick=()=>openManualDietFoodModal(()=>{renderResults();});
 try{database=await loadDietFoodDatabase();status.textContent=`Base carregada: ${database.length} alimentos. Digite para pesquisar.`;renderResults();}
 catch(error){console.error(error);const cached=safeRead(DIET_FOOD_DB_CACHE_KEY,null);if(cached?.foods?.length){database=cached.foods.map(food=>dietApplyFoodMeasureMetadata({...food}));status.textContent='Sem conexão com a fonte agora. Exibindo a última base armazenada.';renderResults();}else{status.textContent='Não foi possível acessar a base agora. Verifique sua conexão ou cadastre o alimento manualmente.';results.innerHTML='';}}
 input.focus();
}
function openDietInternetSearchPopup(query){
 const encoded=encodeURIComponent(String(query||'').trim());
 const searchUrl=`https://www.google.com/search?igu=1&q=${encoded}`;
 const externalUrl=`https://www.google.com/search?q=${encoded}`;
 const modal=document.createElement('div');modal.className='app-modal app-dialog-overlay diet-web-search-modal';
 modal.innerHTML=`<section class="modal-sheet diet-web-search-sheet" role="dialog" aria-modal="true" aria-label="Pesquisa na internet"><div class="modal-head diet-web-search-head"><div><h2>Pesquisa na internet</h2></div><button type="button" class="modal-close" aria-label="Fechar pesquisa">×</button></div><iframe title="Resultados da pesquisa de composição nutricional" loading="eager" referrerpolicy="no-referrer" src="${searchUrl}"></iframe><div class="diet-web-search-footer"><small>Use o Google para localizar a página original do fabricante, do rótulo ou da base nutricional. O resultado da busca não substitui a fonte original.</small><a href="${externalUrl}" target="_blank" rel="noopener noreferrer">Abrir no navegador</a></div></section>`;
 document.body.append(modal);requestAnimationFrame(()=>modal.classList.add('is-visible'));
 const close=()=>closeAppDialog(modal);modal.querySelector('.modal-close').onclick=close;
 modal.addEventListener('click',event=>{if(event.target===modal)close();});
}
function openManualDietFoodModal(afterSave=null,initialName=''){
 const modal=document.createElement('div');modal.className='app-modal app-dialog-overlay diet-manual-food-modal';
 modal.innerHTML=`<section class="modal-sheet diet-manual-food-sheet" role="dialog" aria-modal="true" aria-label="Cadastrar alimento manualmente">
  <div class="modal-head"><div><small>MEU CATÁLOGO</small><h2>Novo alimento</h2></div><button type="button" class="modal-close" aria-label="Fechar">×</button></div>
  <div class="diet-manual-food-form-panel diet-manual-food-form-single">
   <label class="diet-manual-food-name-label">Nome do alimento<input id="manualDietFoodName" type="text" maxlength="90" value="${escapeHtml(initialName)}" placeholder="Ex.: Leite, suco de laranja, iogurte"></label>
   <div class="diet-manual-food-web-search"><button type="button" class="setting-btn" id="manualDietFoodWebSearch">Pesquisar na internet</button><small>Use a busca para localizar a fonte original. O Google, sozinho, não é a fonte nutricional.</small></div>
   <label class="diet-manual-food-unit-label">Unidade / base dos valores<select id="manualDietFoodUnit"><option value="g">Por 100 g (alimentos sólidos)</option><option value="ml">Por 100 ml (bebidas e líquidos)</option></select></label>
   <div class="diet-manual-food-grid"><label>Calorias (kcal)<input id="manualDietFoodKcal" type="number" min="0" max="1000" step="0.1" inputmode="decimal"></label><label>Proteínas (g)<input id="manualDietFoodProtein" type="number" min="0" max="100" step="0.1" inputmode="decimal"></label><label>Carboidratos (g)<input id="manualDietFoodCarbs" type="number" min="0" max="100" step="0.1" inputmode="decimal"></label><label>Gorduras (g)<input id="manualDietFoodFat" type="number" min="0" max="100" step="0.1" inputmode="decimal"></label></div>
   <p class="note" id="manualDietFoodBasisNote">Os valores serão salvos por 100 g. As quantidades poderão ser ajustadas em cada refeição.</p>
   <details class="diet-product-details diet-manual-food-source" open><summary>Origem dos dados nutricionais</summary><div class="diet-product-edit-grid"><label>Tipo de fonte<select id="manualDietFoodSourceType">${dietSourceTypeOptions('nutrition_database',false)}</select></label><label>Fonte consultada<input id="manualDietFoodSourceName" type="text" maxlength="140" placeholder="Ex.: fabricante, rótulo ou base de dados" required></label><label class="diet-source-url-field">Link da fonte (opcional)<input id="manualDietFoodSourceUrl" type="url" maxlength="500" placeholder="https://..."></label></div><p class="note">Informe o nome do fabricante, rótulo físico, base nutricional ou publicação original. O link é opcional quando a fonte for um rótulo físico.</p></details>
   ${inlineMoreDetailsMarkup('diet-product-help diet-manual-food-help','Confira estas orientações antes de cadastrar o alimento.',`<p>Informe a composição nutricional usando a mesma base de medida indicada no rótulo ou na fonte consultada. Calorias, proteínas, carboidratos e gorduras são obrigatórios para calcular a refeição. Não use valores de trechos de busca sem conferir a página original.</p>`,'Ver mais orientações')}
  </div>
  <div class="app-dialog-actions"><button type="button" class="app-dialog-cancel">Cancelar</button><button type="button" class="primary-btn app-dialog-confirm">Adicionar ao catálogo</button></div>
 </section>`;
 document.body.append(modal);requestAnimationFrame(()=>modal.classList.add('is-visible'));
 const close=()=>closeAppDialog(modal);modal.querySelector('.modal-close').onclick=close;modal.querySelector('.app-dialog-cancel').onclick=close;modal.addEventListener('click',event=>{if(event.target===modal)close();});
 const nameInput=modal.querySelector('#manualDietFoodName'),unitInput=modal.querySelector('#manualDietFoodUnit'),basisNote=modal.querySelector('#manualDietFoodBasisNote');
 const syncBasis=()=>{const unit=unitInput.value;basisNote.textContent=unit==='ml'?'Os valores serão salvos por 100 ml. As quantidades e os cálculos das bebidas serão feitos em ml.':'Os valores serão salvos por 100 g. As quantidades poderão ser ajustadas em cada refeição.';};
 nameInput.addEventListener('input',()=>{if(dietLooksLikeBeverage(nameInput.value))unitInput.value='ml';syncBasis();});
 unitInput.onchange=syncBasis;syncBasis();
 const startManualFoodSearch=()=>{
  const name=nameInput.value.trim();
  if(!name){showAppToast('Informe primeiro o nome do alimento para pesquisar.','info');nameInput.focus();return;}
  const unit=unitInput.value==='ml'?'100 ml':'100 g';
  const query=`composição nutricional de ${name} por ${unit} calorias kcal proteínas carboidratos gorduras`;
  openDietInternetSearchPopup(query);
 };
 modal.querySelector('#manualDietFoodWebSearch').onclick=startManualFoodSearch;
 nameInput.addEventListener('keydown',event=>{if(event.key==='Enter'){event.preventDefault();startManualFoodSearch();}});
 modal.querySelector('.app-dialog-confirm').onclick=()=>{
  const name=nameInput.value.trim(),unit=unitInput.value;
  const rawValues=['Kcal','Protein','Carbs','Fat'].map(key=>modal.querySelector(`#manualDietFood${key}`).value.trim());
  const values=rawValues.map(value=>Number(value));
  if(!name||rawValues.some(value=>value==='')||values.some(value=>!Number.isFinite(value)||value<0)){showAppToast('Informe o nome e todos os valores nutricionais válidos.','error');return;}
  if(values[0]>1000||values.slice(1).some(value=>value>100)){showAppToast(`Confira os valores por 100 ${unit} antes de salvar.`,'error');return;}
  const sourceType=modal.querySelector('#manualDietFoodSourceType').value,sourceName=modal.querySelector('#manualDietFoodSourceName').value.trim(),sourceUrl=modal.querySelector('#manualDietFoodSourceUrl').value.trim();
  if(!sourceName){showAppToast('Informe a fonte de onde vieram os valores nutricionais.','error');modal.querySelector('#manualDietFoodSourceName').focus();return;}
  if(sourceUrl&&!/^https?:\/\//i.test(sourceUrl)){showAppToast('Informe um link iniciado por https:// ou deixe o campo vazio.','error');modal.querySelector('#manualDietFoodSourceUrl').focus();return;}
  const id=`manual-${Date.now().toString(36)}-${Math.random().toString(36).slice(2,6)}`;
  const beverage=unit==='ml',food={id,name,category:'Personalizado',kcal:values[0],p:values[1],c:values[2],f:values[3],measureUnit:unit,nutritionBasis:beverage?'100ml':'100g',unit:beverage?'copo':'porção',unitGrams:beverage?200:100,servingAmount:beverage?200:100,source:sourceName,sourceName,sourceType,sourceUrl,sourceLicense:'Fonte informada no cadastro',sourceAccessedAt:new Date().toISOString().slice(0,10),sourceVerification:sourceType==='product_label'?'label_checked':sourceType==='manufacturer'?'official_source':sourceType==='scientific_publication'?'scientific_source':'user_entered'};food.incrementGrams=beverage?25:dietSuggestedStep(food);
  const existing=dietFoodAlreadyInCatalog(food);
  if(existing){close();showAppToast(`${existing.name} já está no catálogo; o registro existente foi mantido.`,'info');if(afterSave)afterSave(existing);return;}
  if(addDietCatalogFood(food)){close();if(afterSave)afterSave(dietFoodAlreadyInCatalog(food)||food);}
 };
}
const DIET_FOOD_SYNONYMS={
 aipim:['mandioca','macaxeira'],macaxeira:['mandioca','aipim'],mandioca:['aipim','macaxeira'],
 'batata baroa':['mandioquinha'],mandioquinha:['batata baroa'],jerimum:['abobora'],abobora:['jerimum'],
 mexerica:['tangerina'],bergamota:['tangerina'],tangerina:['mexerica','bergamota'],
 inhame:['cará'],cara:['inhame'],vagem:['feijao vagem'], 'feijao verde':['feijao fradinho']
};
function dietFoodSearchTokensMatch(food,query){
 const baseText=dietNormalizeText(`${food?.name||''} ${food?.originalName||''} ${food?.slug||''} ${food?.brand||''} ${food?.barcode||''} ${food?.packageSize||''} ${food?.category||''} ${(food?.aliases||[]).join(' ')}`);
 const normalizedQuery=dietNormalizeText(query);if(!normalizedQuery)return true;
 const variants=[normalizedQuery];
 Object.entries(DIET_FOOD_SYNONYMS).forEach(([key,aliases])=>{
  const normalizedKey=dietNormalizeText(key);
  if(normalizedQuery.includes(normalizedKey))aliases.forEach(alias=>variants.push(normalizedQuery.replace(normalizedKey,dietNormalizeText(alias))));
  aliases.forEach(alias=>{const normalizedAlias=dietNormalizeText(alias);if(normalizedQuery.includes(normalizedAlias))variants.push(normalizedQuery.replace(normalizedAlias,normalizedKey));});
 });
 return variants.some(variant=>variant.split(/\s+/).filter(Boolean).every(token=>baseText.includes(token)));
}
function openDietFoodPickerModal(onSelect){
 const modal=document.createElement('div');modal.className='app-modal app-dialog-overlay diet-food-picker-modal';
 modal.innerHTML=`<section class="modal-sheet diet-food-picker-sheet" role="dialog" aria-modal="true" aria-label="Adicionar alimento à refeição"><div class="modal-head"><div><small>PERSONALIZAR REFEIÇÃO</small><h2>Adicionar alimento</h2></div><button type="button" class="modal-close" aria-label="Fechar">×</button></div><label class="diet-food-search-input">Pesquisar alimento<input id="dietMealFoodSearch" type="search" placeholder="Ex.: arroz integral, ovo cozido, granola..."></label><div class="diet-food-picker-status" id="dietMealFoodStatus" role="status">Digite o nome para pesquisar nas bases do Meu Treino.</div><div class="diet-food-picker-results" id="dietMealFoodResults"></div><div class="diet-food-picker-fallback" id="dietMealFoodFallback" hidden><p>Não encontramos esse alimento nas bases de dados do Meu Treino. Como deseja continuar?</p><div class="diet-food-search-actions diet-picker-main-actions"><button type="button" class="setting-btn" id="dietMealFoodManual">Cadastrar alimento natural</button><button type="button" class="setting-btn" id="dietMealIndustrialSearch">Cadastrar produto industrializado</button></div></div><div class="diet-food-search-actions diet-picker-cancel-actions"><button type="button" class="app-dialog-cancel">Cancelar</button></div></section>`;
 document.body.append(modal);requestAnimationFrame(()=>modal.classList.add('is-visible'));
 const close=()=>closeAppDialog(modal);modal.querySelector('.modal-close').onclick=close;modal.querySelector('.app-dialog-cancel').onclick=close;modal.addEventListener('click',event=>{if(event.target===modal)close();});
 const input=modal.querySelector('#dietMealFoodSearch'),status=modal.querySelector('#dietMealFoodStatus'),results=modal.querySelector('#dietMealFoodResults'),fallback=modal.querySelector('#dietMealFoodFallback');
 let database=null,searchTimer=null,requestToken=0;
 const allKnownFoods=()=>{
  const map=new Map();
  [...DIET_FOODS,...DIET_EXTERNAL_FOODS,...(Array.isArray(database)?database:[])].forEach(food=>{if(food&&food.id&&!map.has(food.id))map.set(food.id,food);});
  return [...map.values()];
 };
 const chooseFood=food=>{
  if(!food)return;
  if(food.productType==='industrialized'&&(food.nutritionComplete===false||offNutritionMissingLabel(food))){
   const known=dietFoodAlreadyInCatalog(food);close();openIndustrialProductEditor(known||food,saved=>{const selected=dietFoodAlreadyInCatalog(saved)||saved;if(typeof onSelect==='function')onSelect(selected);});return;
  }
  let selected=dietFoodAlreadyInCatalog(food)||food;
  const isPublishedFood=String(food.source||'')==='MapaNutri';
  if(!dietFoodAlreadyInCatalog(food)&&!isPublishedFood){addDietCatalogFood(food);selected=dietFoodAlreadyInCatalog(food)||food;}
  const wasExternal=isPublishedFood&&!DIET_BASE_FOODS.some(item=>item.id===food.id);
  close();if(typeof onSelect==='function')onSelect(selected);
  if(wasExternal)showAppToast(`${selected.name} foi incluído na refeição a partir da base ampliada.`,'success');
 };
 const renderFoodResults=foods=>{
  fallback.hidden=true;
  if(!foods.length){results.innerHTML='';return;}
  results.innerHTML=foods.slice(0,30).map(food=>`<article class="diet-picker-result"><div class="diet-picker-result-info"><strong>${escapeHtml(food.name)}</strong><small>${escapeHtml(food.category||'Alimento')}${food.productType==='industrialized'?' · Produto industrializado':' · Alimento natural'}</small><span>${dietRound(food.kcal,1)} kcal · P ${dietRound(food.p,1)} g · C ${dietRound(food.c,1)} g · G ${dietRound(food.f,1)} g <small>por 100 ${food.nutritionBasis==='100ml'?'ml':'g'} · quantidade em ${food.measureUnit==='ml'?'ml':'g'}${food.densityEstimated?' · conversão aproximada':''}</small></span></div><button type="button" class="setting-btn" data-diet-picker-select="${escapeHtml(food.id)}">Adicionar</button></article>`).join('');
  results.querySelectorAll('[data-diet-picker-select]').forEach(button=>button.onclick=()=>{const selected=foods.find(food=>food.id===button.dataset.dietPickerSelect);chooseFood(selected);});
 };
 const showCreateOptions=message=>{
  status.textContent=message;results.innerHTML='';fallback.hidden=false;
 };
 const search=async()=>{
  const term=input.value.trim(),token=++requestToken;
  fallback.hidden=true;
  if(term.length<2){status.textContent='Digite pelo menos duas letras para pesquisar nas bases do Meu Treino.';results.innerHTML='';return;}
  status.textContent='Pesquisando nas bases do Meu Treino…';results.innerHTML='<div class="diet-picker-loading">Consultando catálogo e base nutricional…</div>';
  try{
   if(!database)database=await loadDietFoodDatabase();
   if(token!==requestToken)return;
   if(!DIET_EXTERNAL_INDUSTRIAL_FOODS.length){try{await loadDietIndustrialProductDatabase();}catch(error){console.warn('A base industrializada não está disponível nesta pesquisa.',error);}}
   if(token!==requestToken)return;
   const matches=allKnownFoods().filter(food=>dietFoodSearchTokensMatch(food,term)).sort((a,b)=>a.name.localeCompare(b.name,'pt-BR')).slice(0,30);
   if(matches.length){status.textContent=`${matches.length} alimento(s) encontrado(s).`;renderFoodResults(matches);}
   else showCreateOptions('Não encontramos esse alimento nas bases de dados do Meu Treino.');
  }catch(error){
   console.warn('Falha ao consultar a base nutricional.',error);
   if(token!==requestToken)return;
   const cached=safeRead(DIET_FOOD_DB_CACHE_KEY,null),fallbackFoods=Array.isArray(cached?.foods)?cached.foods.map(food=>dietApplyFoodMeasureMetadata({...food})):[];
   const map=new Map();[...DIET_FOODS,...DIET_EXTERNAL_FOODS,...fallbackFoods].forEach(food=>{if(food?.id&&!map.has(food.id))map.set(food.id,food);});
   const matches=[...map.values()].filter(food=>dietFoodSearchTokensMatch(food,term)).sort((a,b)=>a.name.localeCompare(b.name,'pt-BR')).slice(0,30);
   if(matches.length){status.textContent='Sem conexão com a base atual. Exibindo os alimentos locais e armazenados.';renderFoodResults(matches);}
   else showCreateOptions('Não foi possível consultar toda a base agora. Não encontramos correspondência no catálogo disponível; você pode cadastrar o alimento.');
  }
 };
 input.oninput=()=>{requestToken++;clearTimeout(searchTimer);if(input.value.trim().length<2){fallback.hidden=true;results.innerHTML='';status.textContent='Digite pelo menos duas letras para pesquisar nas bases do Meu Treino.';return;}searchTimer=setTimeout(search,240);};
 input.addEventListener('keydown',event=>{if(event.key==='Enter'){event.preventDefault();clearTimeout(searchTimer);search();}});
 modal.querySelector('#dietMealFoodManual').onclick=()=>{const name=input.value.trim();close();openManualDietFoodModal(food=>{if(food&&typeof onSelect==='function')onSelect(food);},name);};
 modal.querySelector('#dietMealIndustrialSearch').onclick=()=>{const name=input.value.trim();close();openIndustrialProductEditor({name,productType:'industrialized'},saved=>{if(typeof onSelect==='function')onSelect(saved);});};
 input.focus();
}
function openDietOptionEditor(mealId){
 const meal=dietPlan?.meals.find(item=>item.id===mealId);if(!meal)return;
 const option=meal.options[meal.selected||0];if(!option)return;
 let draft=JSON.parse(JSON.stringify(option));
 draft.items=(Array.isArray(draft.items)?draft.items:[]).map(item=>({...item,stepGrams:[5,25,50].includes(Number(item.stepGrams))?Number(item.stepGrams):dietSuggestedStep(dietFoodForCalculation(item.foodId))}));
 const modal=document.createElement('div');modal.className='app-modal app-dialog-overlay';
 const rows=()=>draft.items.map((item,index)=>{
  const food=dietFoodForCalculation(item.foodId)||DIET_FOODS[0];
  const step=Number(item.stepGrams)||Number(food?.incrementGrams)||dietSuggestedStep(food);
  const unit=food?.measureUnit==='ml'?'ml':'g';
  return `<article class="diet-editor-food-card" data-editor-row="${index}"><div class="diet-editor-food-head"><div><strong>${escapeHtml(food?.name||'Alimento indisponível')}</strong><small>${escapeHtml(food?.brand?`${food.brand} · `:'')}${escapeHtml(food?.category||'Catálogo')} · ${dietRound(food?.kcal||0,1)} kcal por 100 ${food?.nutritionBasis==='100ml'?'ml':'g'}${food?.densityEstimated?' · quantidade em ml com conversão estimada':''}</small></div><button type="button" class="danger-btn diet-editor-remove" data-editor-remove="${index}" aria-label="Remover ${escapeHtml(food?.name||'alimento')}">Remover</button></div><div class="diet-editor-food-controls"><label class="diet-editor-quantity-label">Quantidade (${unit})<span class="diet-grams-stepper"><button type="button" data-editor-adjust="-1" data-editor-index="${index}" aria-label="Diminuir ${step} ${unit}">−</button><input data-editor-grams="${index}" type="number" min="1" max="1500" step="1" value="${Math.round(item.grams)}"><button type="button" data-editor-adjust="1" data-editor-index="${index}" aria-label="Aumentar ${step} ${unit}">＋</button></span></label><label class="diet-editor-step-label">Incremento<select data-editor-step-size="${index}"><option value="5" ${step===5?'selected':''}>5 ${unit}</option><option value="25" ${step===25?'selected':''}>25 ${unit}</option><option value="50" ${step===50?'selected':''}>50 ${unit}</option></select></label></div></article>`;
 }).join('');
 const renderRows=()=>{
  const target=modal.querySelector('#dietEditorRows');
  target.innerHTML=draft.items.length?rows():'<div class="diet-editor-empty">Nenhum alimento nesta alternativa. Use o botão abaixo para adicionar alimentos do catálogo ou pesquisar na base nutricional.</div>';
  target.querySelectorAll('[data-editor-remove]').forEach(btn=>btn.onclick=()=>{readRows();draft.items.splice(Number(btn.dataset.editorRemove),1);renderRows();});
  target.querySelectorAll('[data-editor-step-size]').forEach(select=>select.onchange=()=>{readRows();const index=Number(select.dataset.editorStepSize);if(draft.items[index])draft.items[index].stepGrams=Number(select.value);});
  target.querySelectorAll('[data-editor-adjust]').forEach(button=>button.onclick=()=>{readRows();const index=Number(button.dataset.editorIndex),input=target.querySelector(`[data-editor-grams="${index}"]`),step=Number(draft.items[index]?.stepGrams)||25;const next=Math.min(1500,Math.max(1,(Number(input.value)||1)+Number(button.dataset.editorAdjust)*step));input.value=String(next);draft.items[index].grams=next;});
 };
 modal.innerHTML=`<section class="modal-sheet diet-editor-sheet" role="dialog" aria-modal="true" aria-label="Editar alternativa alimentar"><div class="modal-head"><div><small>${escapeHtml(meal.label)}</small><h2>Editar alternativa</h2></div><button type="button" class="modal-close" aria-label="Fechar">×</button></div><label class="diet-editor-name">Nome da alternativa<input id="dietEditorName" type="text" maxlength="70" value="${escapeHtml(draft.name)}"></label><div id="dietEditorRows" class="diet-editor-food-list"></div><div class="diet-editor-add-actions"><button type="button" class="setting-btn diet-add-food" id="dietAddFood">Adicionar alimento</button><button type="button" class="primary-btn diet-scan-food" id="dietScanFoodBarcode">Ler código de barras</button></div>${inlineMoreDetailsMarkup('diet-editor-help','Consulte orientações para ajustar as quantidades.',`<p>Ajuste as quantidades manualmente ou use − e +. Escolha incrementos de 5, 25 ou 50 g/ml, conforme a unidade de cada alimento. Os nutrientes serão recalculados ao salvar.</p>`,'Ver mais orientações')}<div class="app-dialog-actions"><button type="button" class="app-dialog-cancel">Cancelar</button><button type="button" class="primary-btn app-dialog-confirm">Salvar</button></div></section>`;
 document.body.append(modal);requestAnimationFrame(()=>modal.classList.add('is-visible'));
 const close=()=>closeAppDialog(modal);modal.querySelector('.modal-close').onclick=close;modal.querySelector('.app-dialog-cancel').onclick=close;modal.addEventListener('click',event=>{if(event.target===modal)close();});
 function readRows(){
  modal.querySelectorAll('[data-editor-grams]').forEach(input=>{const index=Number(input.dataset.editorGrams);if(draft.items[index])draft.items[index].grams=Number(input.value)||0;});
  modal.querySelectorAll('[data-editor-step-size]').forEach(select=>{const index=Number(select.dataset.editorStepSize);if(draft.items[index])draft.items[index].stepGrams=Number(select.value)||25;});
 }
 renderRows();
 const appendFoodToDraft=food=>{
  if(!food)return;
  const selected=dietFoodAlreadyInCatalog(food)||food;
  const existing=draft.items.find(item=>item.foodId===selected.id);
  if(existing){showAppToast('Esse alimento já está nesta alternativa.','info');return;}
  draft.items.push({foodId:selected.id,grams:Math.max(1,Number(selected.servingAmount)||100),stepGrams:Number(selected.incrementGrams)||dietSuggestedStep(selected)});
  renderRows();showAppToast(`${selected.name} adicionado à alternativa.`,'success');
 };
 modal.querySelector('#dietAddFood').onclick=()=>{readRows();openDietFoodPickerModal(appendFoodToDraft);};
 modal.querySelector('#dietScanFoodBarcode').onclick=()=>{
  readRows();
  openDietBarcodeScanner(async code=>{
   try{
    const scanned=await lookupOpenFoodFactsBarcode(code),known=dietFoodAlreadyInCatalog(scanned);
    const completeKnown=known&&known.nutritionComplete!==false&&!offNutritionMissingLabel(known);
    const candidate=completeKnown?known:scanned;
    if(candidate.nutritionComplete===false||offNutritionMissingLabel(candidate)){
     openIndustrialProductEditor(candidate,saved=>appendFoodToDraft(saved));
     return;
    }
    const saved=upsertIndustrialDietFood(candidate)||candidate;appendFoodToDraft(saved);
   }catch(error){
    showAppDialog({title:'Produto não localizado',message:error?.message||'Não foi possível consultar esse código de barras. Confira o código e tente novamente.',confirmLabel:'Cadastrar pelo rótulo',cancelLabel:'Voltar à edição',onConfirm:()=>openIndustrialProductEditor({barcode:code,productType:'industrialized'},saved=>appendFoodToDraft(saved))});
   }
  });
 };
 modal.querySelector('.app-dialog-confirm').onclick=()=>{
  readRows();
  if(!draft.items.length||draft.items.some(item=>!DIET_FOOD_BY_ID[item.foodId]||!Number.isFinite(Number(item.grams))||Number(item.grams)<=0||Number(item.grams)>1500)){showAppToast('Confira os alimentos e informe quantidades entre 1 e 1.500 g ou ml, conforme cada alimento.','error');return;}
  const wasFavorite=dietFavoriteOptionMatches(meal,option);
  draft.name=modal.querySelector('#dietEditorName').value.trim()||'Alternativa personalizada';
  option.name=draft.name;option.items=draft.items.map(item=>({foodId:item.foodId,grams:Math.round(Number(item.grams)),stepGrams:[5,25,50].includes(Number(item.stepGrams))?Number(item.stepGrams):dietSuggestedStep(dietFoodForCalculation(item.foodId))}));
  if(wasFavorite)meal.favoriteOption=dietOptionSnapshot(option);
  saveDietPlan();close();renderDiet();showAppToast('Alternativa atualizada.','success');
 };
}

// --- Conquistas: insígnias colecionáveis calculadas a partir dos registros do Meu Treino ---
const ACHIEVEMENT_RARITIES={bronze:{label:'Bronze',points:10},silver:{label:'Prata',points:25},gold:{label:'Ouro',points:50},diamond:{label:'Diamante',points:100}};
const ACHIEVEMENT_CATEGORIES=['Todas','Treinamento','Cardio e atividades','Constância','Alimentação','Evolução pessoal','Metas diárias','Wear OS','Explorador','Distância','Versatilidade'];
function achievementDateKey(value){
 if(!value)return '';
 const raw=String(value);
 if(/^\d{4}-\d{2}-\d{2}/.test(raw))return raw.slice(0,10);
 const date=new Date(raw);return Number.isNaN(date.getTime())?'':localDateValue(date);
}
function achievementSortedEvents(rows){return rows.map(row=>({date:achievementDateKey(row.date),row})).filter(item=>item.date).sort((a,b)=>a.date.localeCompare(b.date));}
function achievementRarity(index,total){
 if(index===0)return 'bronze';
 // Keep the rarity and points of the original 40 achievements unchanged.
 const legacyRarity={4:{index:1,rarity:'silver'},5:{index:2,rarity:'gold'},6:{index:3,rarity:'diamond'},7:{index:4,rarity:'diamond'},8:{index:5,rarity:'diamond'}}[total];
 if(legacyRarity&&index===legacyRarity.index)return legacyRarity.rarity;
 if(total>=4&&index===total-1)return 'diamond';
 if(index===1)return 'silver';
 return 'gold';
}
function achievementMilestones({prefix,category,title,description,icon,events,targets,unit='registros'}){
 const sorted=achievementSortedEvents(events||[]),current=sorted.length;
 return targets.map((target,index)=>{
  const rarity=achievementRarity(index,targets.length);
  return {id:`${prefix}-${target}`,category,title:typeof title==='function'?title(target):title,description:typeof description==='function'?description(target):description,icon,rarity,points:ACHIEVEMENT_RARITIES[rarity].points,current,target,progressText:`${Math.min(current,target)} de ${target} ${unit}`,unlockedAt:current>=target?sorted[target-1]?.date||localDateValue():null};
 });
}
function achievementLongestWeeklyStreak(rows){
 const weeks=new Map();
 achievementSortedEvents(rows).forEach(item=>{
  const date=new Date(`${item.date}T12:00:00`);date.setDate(date.getDate()-date.getDay());
  const key=localDateValue(date);if(!weeks.has(key))weeks.set(key,[]);weeks.get(key).push(item.date);
 });
 const keys=[...weeks.keys()].sort(),firstDateForLength={};let best=0,run=0,previous='';
 keys.forEach(key=>{
  if(previous){const expected=new Date(`${previous}T12:00:00`);expected.setDate(expected.getDate()+7);run=localDateValue(expected)===key?run+1:1;}else run=1;
  best=Math.max(best,run);
  if(!firstDateForLength[run])firstDateForLength[run]=weeks.get(key).sort().slice(-1)[0];
  previous=key;
 });
 const weekEvents=Array.from({length:best},(_,index)=>({date:firstDateForLength[index+1]})).filter(item=>item.date);
 return {best,weekEvents};
}
function buildAchievementCatalog(){
 const workoutEvents=achievementSortedEvents(activityLog).map(item=>({date:item.date}));
 const freeEvents=achievementSortedEvents([...runLog,...freeActivityLog]).map(item=>({date:item.date}));
 const cardioWorkoutEvents=achievementSortedEvents(activityLog.filter(row=>{
  const savedWorkout=getWorkout(row.workoutId);
  return /cardio/i.test(String(row.name||''))||(savedWorkout?.items||[]).some(item=>item.kind==='cardio');
 })).map(item=>({date:item.date}));
 const cardioEvents=achievementSortedEvents([...cardioWorkoutEvents,...freeEvents]).map(item=>({date:item.date}));
 const activityEvents=achievementSortedEvents([...activityLog,...runLog,...freeActivityLog]).map(item=>({date:item.date}));
 const watchActivityEvents=achievementSortedEvents(freeActivityLog.filter(row=>row.startedFromWatch===true)).map(item=>({date:item.date}));
 const watchWorkoutEvents=achievementSortedEvents(activityLog.filter(row=>row.completedOnDevice==='watch')).map(item=>({date:item.date}));
 const completedGoalDates=syncDailyGoalsCompletionHistory();
 const completedGoalEvents=achievementSortedEvents(completedGoalDates.map(date=>({date}))).map(item=>({date:item.date}));
 const completedGoalMonthEvents=dailyGoalsMonthlyCompletionEvents(completedGoalDates);
 const streak=achievementLongestWeeklyStreak(activityEvents);
 const meals=typeof dietConsumptionRecords==='function'?dietConsumptionRecords():[];
 const mealEvents=achievementSortedEvents(meals).map(item=>({date:item.date}));
 const dietDays=[...new Set(meals.map(item=>achievementDateKey(item.date)).filter(Boolean))].sort().map(date=>({date}));
 const weeklyWeights=achievementSortedEvents(weightLog.filter(row=>!row.isBaseline&&!row.isCarryForward));
 const measurementEvents=achievementSortedEvents(measureLog.filter(row=>!row.isCarryForward));
 const distanceRows=achievementSortedEvents([...runLog,...freeActivityLog].filter(row=>Number(row.distanceKm)>0));
 const distanceMilestones=[5,10,25,50,100,250].map(target=>{
  let cumulative=0,achievedAt=null;
  for(const item of distanceRows){cumulative+=Number(item.row.distanceKm)||0;if(cumulative>=target){achievedAt=item.date;break;}}
  return {target,achievedAt};
 });
 const totalDistance=[...runLog,...freeActivityLog].reduce((sum,row)=>sum+Math.max(0,Number(row.distanceKm)||0),0);
 const distinctWorkoutDates=new Map();
 activityLog.forEach(row=>{const workoutKey=String(row.workoutId||row.name||'').trim(),date=achievementDateKey(row.date);if(workoutKey&&date&&!distinctWorkoutDates.has(workoutKey))distinctWorkoutDates.set(workoutKey,date);});
 const workoutVarietyEvents=[...distinctWorkoutDates.values()].sort().map(date=>({date}));
 const entries=[];
 entries.push(...achievementMilestones({prefix:'workouts',category:'Treinamento',title:t=>t===1?'Primeiro passo':`${t} treinos concluídos`,description:t=>t===1?'Conclua e salve seu primeiro treino.':`Conclua e salve ${t} treinos no aplicativo.`,icon:'🏋️',events:workoutEvents,targets:[1,10,25,50,75,100]}));
 entries.push(...achievementMilestones({prefix:'cardio',category:'Cardio e atividades',title:t=>t===1?'Movimento começou':`${t} atividades registradas`,description:t=>t===1?'Registre sua primeira sessão de cardio ou atividade livre.':`Registre ${t} sessões de cardio ou atividades livres.`,icon:'👟',events:cardioEvents,targets:[1,5,10,25,50,75]}));
 entries.push(...achievementMilestones({prefix:'streak',category:'Constância',title:t=>`${t} semanas em movimento`,description:t=>`Complete ao menos uma atividade em ${t} semanas consecutivas.`,icon:'🗓️',events:streak.weekEvents,targets:[2,4,8,12,26,52],unit:'semanas'}));
 entries.push(...achievementMilestones({prefix:'meals',category:'Alimentação',title:t=>t===1?'Primeira refeição registrada':`${t} refeições acompanhadas`,description:t=>t===1?'Marque sua primeira refeição como consumida na Minha Dieta.':`Registre ${t} refeições consumidas na Minha Dieta.`,icon:'🍽️',events:mealEvents,targets:[1,7,30,100,180,365],unit:'refeições'}));
 entries.push(...achievementMilestones({prefix:'diet-days',category:'Alimentação',title:t=>`${t} dias de alimentação`,description:t=>`Registre refeições consumidas em ${t} dias diferentes.`,icon:'🥗',events:dietDays,targets:[7,30,60,90,180,365],unit:'dias'}));
 entries.push(...achievementMilestones({prefix:'weight',category:'Evolução pessoal',title:t=>`${t} registros de peso`,description:t=>`Registre seu peso em ${t} semanas de acompanhamento (sem contar o dado inicial).`,icon:'⚖️',events:weeklyWeights,targets:[2,4,12,24,52],unit:'registros'}));
 entries.push(...achievementMilestones({prefix:'measures',category:'Evolução pessoal',title:t=>t===1?'Primeiras medidas':`${t} registros de medidas`,description:t=>t===1?'Registre suas primeiras medidas corporais.':`Atualize suas medidas corporais em ${t} semanas diferentes.`,icon:'📏',events:measurementEvents,targets:[1,4,12,24,52],unit:'registros'}));
 entries.push(...achievementMilestones({prefix:'workout-variety',category:'Versatilidade',title:t=>`${t} treinos diferentes`,description:t=>`Conclua ${t} planos de treino diferentes da sua programação.`,icon:'🧩',events:workoutVarietyEvents,targets:[1,2,3,4,5],unit:'planos'}));
 entries.push(...achievementMilestones({prefix:'daily-goal-days',category:'Metas diárias',title:t=>t===1?'Primeiro dia completo':`${t} dias com as 4 metas`,description:t=>t===1?'Atinga passos, tempo ativo, calorias ativas e hidratação no mesmo dia.':`Atinga as três metas diárias em ${t} dias diferentes.`,icon:'🎯',events:completedGoalEvents,targets:[1,7,25,50,100,150,200,250,300],unit:'dias completos'}));
 entries.push(...achievementMilestones({prefix:'daily-goal-months',category:'Metas diárias',title:t=>t===1?'Desafio mensal concluído':`${t} meses com metas completas`,description:t=>`Atinga as quatro metas em pelo menos 25 dias dentro de ${t} mês(es).`,icon:'📅',events:completedGoalMonthEvents,targets:[1,3,6,12],unit:'meses'}));
 const monthNames=['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];
 const monthDateGroups=new Map();completedGoalDates.forEach(date=>{const key=date.slice(0,7);if(!monthDateGroups.has(key))monthDateGroups.set(key,[]);monthDateGroups.get(key).push(date);});
 const nowKey=localDateValue().slice(0,7);
 monthNames.forEach((monthName,index)=>{const monthNumber=String(index+1).padStart(2,'0');const groups=[...monthDateGroups.entries()].filter(([key])=>key.endsWith('-'+monthNumber)).sort(([a],[b])=>a.localeCompare(b));const unlockedGroup=groups.find(([,dates])=>dates.length>=DAILY_GOALS_COMPLETION_TARGET);const currentDates=(monthDateGroups.get(nowKey)||[]).filter(date=>date.slice(5,7)===monthNumber);const monthIsCurrent=nowKey.endsWith('-'+monthNumber);const currentCount=unlockedGroup?DAILY_GOALS_COMPLETION_TARGET:monthIsCurrent?Math.min(currentDates.length,DAILY_GOALS_COMPLETION_TARGET):0;const unlockedAt=unlockedGroup?unlockedGroup[1].slice().sort()[DAILY_GOALS_COMPLETION_TARGET-1]:null;const rarity=achievementRarity(index,monthNames.length);entries.push({id:'daily-goal-month-'+monthNumber,category:'Metas diárias',title:monthName+' completo',description:'Conclua as quatro metas diárias em pelo menos 25 dias de '+monthName+'. Se não alcançar em '+monthName+', a próxima oportunidade será no mesmo mês do próximo ano.',icon:'🗓️',rarity,points:ACHIEVEMENT_RARITIES[rarity].points,current:currentCount,target:DAILY_GOALS_COMPLETION_TARGET,progressText:currentCount+' de '+DAILY_GOALS_COMPLETION_TARGET+' dias',unlockedAt});});
 entries.push(...achievementMilestones({prefix:'watch-gps-activities',category:'Wear OS',title:t=>t===1?'Primeira atividade no relógio':`${t} atividades pelo relógio`,description:t=>t===1?'Inicie e salve uma atividade monitorada pelo Meu Treino Watch.':`Inicie e salve ${t} atividades monitoradas pelo relógio.`,icon:'⌚',events:watchActivityEvents,targets:[1,3,5,10,15,25],unit:'atividades'}));
 entries.push(...achievementMilestones({prefix:'watch-workouts',category:'Wear OS',title:t=>t===1?'Primeiro treino no relógio':`${t} treinos concluídos no relógio`,description:t=>t===1?'Conclua e sincronize seu primeiro treino pelo Meu Treino Watch.':`Conclua e sincronize ${t} treinos pelo relógio.`,icon:'🏋️',events:watchWorkoutEvents,targets:[1,3,5,10,15,25],unit:'treinos'}));
 const profileReady=typeof isDietProfileComplete==='function'&&isDietProfileComplete();
 const explorer=[
  {id:'explorer-profile',title:'Perfil completo',description:'Preencha e salve os dados essenciais do seu Perfil.',icon:'🪪',done:profileReady,date:localDateValue()},
  {id:'explorer-diet',title:'Planejamento alimentar',description:'Gere e salve sua primeira sugestão de dieta.',icon:'🥑',done:!!(dietPlan&&Array.isArray(dietPlan.meals)&&dietPlan.meals.length),date:localDateValue()},
  {id:'explorer-favorite',title:'Treino de estimação',description:'Salve seu primeiro treino favorito.',icon:'⭐',done:favoritePlans.some(Boolean),date:localDateValue()},
  {id:'explorer-collection',title:'Colecionador de planos',description:'Preencha as quatro posições de Treinos Favoritos.',icon:'📚',done:favoritePlans.filter(Boolean).length===4,date:localDateValue()},
  {id:'explorer-food',title:'Meu catálogo',description:'Adicione seu primeiro alimento personalizado ao catálogo.',icon:'🧺',done:Array.isArray(DIET_CUSTOM_FOODS)&&DIET_CUSTOM_FOODS.length>0,date:localDateValue()},
  {id:'explorer-photo',title:'Identidade completa',description:'Adicione uma foto ao seu Perfil.',icon:'📸',done:!!String(prefs.photo||'').trim(),date:localDateValue()},
  {id:'explorer-meal-plan',title:'Cardápio organizado',description:'Tenha pelo menos quatro refeições configuradas no seu planejamento alimentar.',icon:'🗂️',done:!!(dietPlan&&Array.isArray(dietPlan.meals)&&dietPlan.meals.length>=4),date:localDateValue()},
  {id:'explorer-food-stock',title:'Despensa diversificada',description:'Cadastre cinco ou mais alimentos personalizados no seu catálogo.',icon:'🥦',done:Array.isArray(DIET_CUSTOM_FOODS)&&DIET_CUSTOM_FOODS.length>=5,date:localDateValue()}
 ];
 explorer.forEach((item,index)=>{const rarity=achievementRarity(index,explorer.length);entries.push({...item,category:'Explorador',rarity,points:ACHIEVEMENT_RARITIES[rarity].points,current:item.done?1:0,target:1,progressText:item.done?'Concluído':'Aguardando',unlockedAt:item.done?item.date:null});});
 const stepSensor=safeRead('dailyStepCounterStatusV1',null)||{},stepSensorReady=!!(stepSensor.available&&(stepSensor.active||Number(stepSensor.lastReadingAt)>0||Number(stepSensor.dailySteps)>0));
 entries.push({id:'step-sensor-activated',category:'Metas diárias',title:'Passos conectados',description:'Ative o sensor de passos do celular e registre sua primeira leitura.',icon:'👣',rarity:'bronze',points:ACHIEVEMENT_RARITIES.bronze.points,current:stepSensorReady?1:0,target:1,progressText:stepSensorReady?'Concluído':'Aguardando',unlockedAt:stepSensorReady?achievementDateKey(stepSensor.updatedAt?new Date(Number(stepSensor.updatedAt)).toISOString():localDateValue()):null});
 const distanceMilestoneEvents=distanceMilestones.map(item=>({date:item.achievedAt})).filter(item=>item.date);
 [5,10,25,50,100,250].forEach((target,index)=>{const rarity=achievementRarity(index,6),milestone=distanceMilestones[index]||(()=>{let cumulative=0,achievedAt=null;for(const item of distanceRows){cumulative+=Number(item.row.distanceKm)||0;if(cumulative>=target){achievedAt=item.date;break;}}return {target,achievedAt};})();entries.push({id:`distance-${target}`,category:'Distância',title:`${target} km acumulados`,description:`Some ${target} km em corridas e atividades livres registradas.`,icon:'🛣️',rarity,points:ACHIEVEMENT_RARITIES[rarity].points,current:totalDistance,target,progressText:`${Math.min(totalDistance,target).toLocaleString('pt-BR',{maximumFractionDigits:1})} de ${target} km`,unlockedAt:milestone?.achievedAt||null});});
 return entries;
}
function syncAchievementUnlocks(showNotice=false){
 const catalog=buildAchievementCatalog(),saved=safeRead('achievementUnlocksV1',{}),unlocks=saved&&typeof saved==='object'&&!Array.isArray(saved)?{...saved}:{};
 const newlyUnlocked=[];
 const legacyTargets={workouts:[1,10,25,50,75,100],cardio:[1,5,10,25,50,75],streak:[2,4,8,12,26,52],meals:[1,7,30,100,180,365],'diet-days':[7,30,60,90,180,365],'workout-variety':[1,2,3,4,5],'daily-goal-days':[1,7,25,50,100,150,200,250,300],'daily-goal-months':[1,3,6,12],'watch-gps-activities':[1,3,5,10,15,25],'watch-workouts':[1,3,5,10,15,25],distance:[5,10,25,50,100,250]};
 Object.entries(unlocks).forEach(([id,record])=>{if(catalog.some(item=>item.id===id))return;const match=id.match(/^(workouts|cardio|streak|meals|diet-days|workout-variety|daily-goal-days|daily-goal-months|watch-gps-activities|watch-workouts|distance)-(\d+)$/);if(!match)return;const [,prefix,raw]=match,oldTarget=Number(raw),targets=legacyTargets[prefix]||[],mapped=targets.filter(value=>value<=oldTarget).pop()||targets[0];if(!mapped)return;const newId=prefix+'-'+mapped;if(!unlocks[newId]||String(record&&record.unlockedAt||'')<String(unlocks[newId]&&unlocks[newId].unlockedAt||''))unlocks[newId]=record;delete unlocks[id];});
 catalog.forEach(item=>{if(item.unlockedAt&&!unlocks[item.id]){unlocks[item.id]={unlockedAt:item.unlockedAt,points:item.points};newlyUnlocked.push(item);}});
 const validIds=new Set(catalog.map(item=>item.id));
 Object.keys(unlocks).forEach(id=>{if(!validIds.has(id))delete unlocks[id];});
 if(JSON.stringify(saved)!==JSON.stringify(unlocks))localStorage.setItem('achievementUnlocksV1',JSON.stringify(unlocks));
 if(showNotice&&newlyUnlocked.length){
  const notice=newlyUnlocked.length===1?`Nova conquista desbloqueada: ${newlyUnlocked[0].title}!`:`${newlyUnlocked.length} conquistas reconhecidas com seu histórico!`;
  setTimeout(()=>showAppToast(notice,'success'),180);
 }
 return catalog.map(item=>({...item,unlocked:!!unlocks[item.id],unlockedAt:unlocks[item.id]?.unlockedAt||item.unlockedAt||null}));
}
function syncAchievementCompletionBadge(items){
 const key='achievementCompletionBadgeV1',saved=safeRead(key,null),allUnlocked=items.length>0&&items.every(item=>item.unlocked);
 if(allUnlocked&&!saved){localStorage.setItem(key,JSON.stringify({unlockedAt:localDateValue(),achievementCount:items.length}));setTimeout(()=>showAppToast('Insígnia especial desbloqueada: Lenda do Meu Treino!','success'),180);}
 const stored=safeRead(key,null),previousCollection=!!stored&&Number(stored.achievementCount||60)<items.length;
 return {unlocked:!!stored,unlockedAt:stored?.unlockedAt||null,current:items.filter(item=>item.unlocked).length,target:items.length,previousCollection};
}
function renderAchievements(activeCategory='Todas',sortMode='default'){
 const items=syncAchievementUnlocks(),unlocked=items.filter(item=>item.unlocked),points=unlocked.reduce((sum,item)=>sum+item.points,0),categories=ACHIEVEMENT_CATEGORIES;
 const visible=activeCategory==='Todas'?items:items.filter(item=>item.category===activeCategory);
 const statusRank={locked:0,progress:1,unlocked:2},sortRanks={locked:{locked:0,progress:1,unlocked:2},progress:{progress:0,locked:1,unlocked:2},unlocked:{unlocked:0,progress:1,locked:2}};
 const sortStatus=item=>item.unlocked?'unlocked':item.current>0?'progress':'locked';
 if(sortMode!=='default')visible.sort((a,b)=>(sortRanks[sortMode]?.[sortStatus(a)]??statusRank[sortStatus(a)])-(sortRanks[sortMode]?.[sortStatus(b)]??statusRank[sortStatus(b)])||a.title.localeCompare(b.title,'pt-BR'));
 const completionBadge=syncAchievementCompletionBadge(items);
 const categoryCounts=categories.map(category=>({category,count:category==='Todas'?items.length:items.filter(item=>item.category===category).length,earned:category==='Todas'?unlocked.length:unlocked.filter(item=>item.category===category).length}));
 const cards=visible.map(item=>{
  const rarity=ACHIEVEMENT_RARITIES[item.rarity],percent=item.unlocked?100:Math.min(100,Math.round(item.current/Math.max(1,item.target)*100)),state=item.unlocked?'Desbloqueada':item.current>0?'Em andamento':'Bloqueada';
  return `<article class="achievement-card ${item.unlocked?'is-unlocked':''} ${item.current>0&&!item.unlocked?'is-progressing':''}" data-achievement="${item.id}">
   <div class="achievement-medal achievement-${item.rarity} ${item.unlocked?'is-earned':''}" aria-hidden="true"><span>${item.icon}</span><i></i></div>
   <div class="achievement-copy"><div class="achievement-card-top"><span class="achievement-rarity">${rarity.label} · ${item.points} pts</span><span class="achievement-state ${item.unlocked?'state-earned':''}">${state}</span></div>
    <h3>${escapeHtml(item.title)}</h3><p>${escapeHtml(item.description)}</p>
    <div class="achievement-progress-line"><span>${escapeHtml(item.unlocked?'Conquista concluída':item.progressText)}</span><b>${percent}%</b></div><div class="achievement-progress-track"><i style="width:${percent}%"></i></div>
    ${item.unlocked?`<small class="achievement-date">Desbloqueada em ${dateLabel(item.unlockedAt)}</small>`:''}
   </div></article>`;
 }).join('');
 extraView.innerHTML=`<div class="library-heading achievement-library-heading"><div class="library-heading-copy"><span class="eyebrow">OBJETIVOS E RECOMPENSAS</span><h2>Minhas Conquistas</h2><p>Transforme seus registros em objetivos e insígnias colecionáveis.</p></div><button type="button" class="setting-btn library-back-btn heading-back-tile" id="achievementsBack" aria-label="Voltar"><b><span>Voltar</span><span class="back-arrow" aria-hidden="true">←</span></b></button></div>
  <section class="view-card achievement-summary-card"><div class="achievement-summary-top"><div class="achievement-trophy" aria-hidden="true">🏆</div><div><span class="eyebrow">SUA COLEÇÃO</span><h3>${unlocked.length} de ${items.length} conquistas</h3><p>${points.toLocaleString('pt-BR')} pontos acumulados</p></div></div><div class="achievement-summary-track"><i style="width:${Math.round(unlocked.length/Math.max(1,items.length)*100)}%"></i></div><div class="achievement-summary-foot"><span>${Math.round(unlocked.length/Math.max(1,items.length)*100)}% da coleção</span><span>${items.length-unlocked.length} a desbloquear</span></div></section>
  <div class="achievement-category-filters" role="group" aria-label="Filtrar conquistas por categoria">${categoryCounts.map(item=>`<button type="button" class="achievement-filter ${item.category===activeCategory?'is-active':''}" data-achievement-filter="${escapeHtml(item.category)}" aria-pressed="${item.category===activeCategory}">${escapeHtml(item.category)} <span>${item.earned}/${item.count}</span></button>`).join('')}</div>
  <label class="achievement-sort-control"><span>Ordenar por situação</span><select id="achievementSort"><option value="default" ${sortMode==='default'?'selected':''}>Ordem original</option><option value="locked" ${sortMode==='locked'?'selected':''}>Bloqueadas primeiro</option><option value="progress" ${sortMode==='progress'?'selected':''}>Em andamento primeiro</option><option value="unlocked" ${sortMode==='unlocked'?'selected':''}>Desbloqueadas primeiro</option></select></label>
  <div class="achievement-collection-heading"><h3>${activeCategory==='Todas'?'Todas as conquistas':escapeHtml(activeCategory)}</h3><span>${visible.filter(item=>item.unlocked).length} desbloqueada(s)</span></div>
  <div class="achievement-grid">${cards||'<div class="workout-history-empty"><strong>Nenhuma conquista nesta categoria.</strong></div>'}</div>
  <section class="achievement-grand-badge ${completionBadge.unlocked?'is-earned':''}"><div class="achievement-grand-medal" aria-hidden="true">👑</div><div class="achievement-grand-copy"><span class="eyebrow">INSÍGNIA ESPECIAL</span><h3>Lenda do Meu Treino</h3><p>${completionBadge.previousCollection?'Insígnia conquistada na coleção original de 60 conquistas. Complete as novas conquistas para alcançar o total atualizado.':completionBadge.unlocked?`Você completou todas as ${items.length} conquistas. Esta insígnia especial é sua!`:`Desbloqueie as ${items.length} conquistas para receber a insígnia especial.`}</p><div class="achievement-grand-progress"><i style="width:${Math.round(completionBadge.current/completionBadge.target*100)}%"></i></div><small>${completionBadge.unlocked?`Conquistada em ${dateLabel(completionBadge.unlockedAt)}`:`${completionBadge.current} de ${items.length} conquistas`}</small></div></section>
  <p class="note achievement-footnote">As conquistas usam seus registros salvos neste aparelho, incluindo o histórico anterior. Uma insígnia já desbloqueada permanece na sua coleção mesmo se você alterar a programação ou remover registros posteriormente.</p>`;
 const back=$('#achievementsBack');if(back)back.onclick=()=>showMain('progresso');
 extraView.querySelectorAll('[data-achievement-filter]').forEach(button=>button.onclick=()=>renderAchievements(button.dataset.achievementFilter,sortMode));
 const sortSelect=$('#achievementSort');if(sortSelect)sortSelect.onchange=()=>renderAchievements(activeCategory,sortSelect.value);
}

function renderProgress(){
 const metrics=PROGRESS_MEASURE_KEYS;
 if(!metrics.some(([key])=>key===selectedMeasure))selectedMeasure='abdomen';
 const allRows=activityRows();
 const todayKey=localDateValue(),todaySunday=weekStartSunday(todayKey);
 const weekly=selectedProgressPeriod!=='Mensal';
 const periodStart=weekly?weekStartSunday(selectedProgressWeekDate||todayKey):new Date(Number(selectedProgressMonthKey.slice(0,4)),Number(selectedProgressMonthKey.slice(5,7))-1,1,12);
 const periodEnd=weekly?new Date(periodStart.getTime()):new Date(periodStart.getFullYear(),periodStart.getMonth()+1,1,12);
 if(weekly)periodEnd.setDate(periodEnd.getDate()+7);
 const startKey=localDateValue(periodStart),endKey=localDateValue(periodEnd);
 const canGoForward=weekly?periodStart<todaySunday:selectedProgressMonthKey<todayKey.slice(0,7);
 const fmt=new Intl.DateTimeFormat('pt-BR',{day:'2-digit',month:'short'});
 const periodLabel=weekly?`${fmt.format(periodStart).replace('.','')} – ${fmt.format(new Date(periodEnd.getTime()-86400000)).replace('.','')}`:monthYearLabel(periodStart);
 const periodRows=allRows.filter(row=>{const key=activityDateKey(row.date);return key>=startKey&&key<endKey;});
 const workouts=periodRows.filter(row=>row.recordType==='workout');
 const activities=periodRows.filter(row=>row.recordType!=='workout');
 const activeCalories=periodRows.reduce((sum,row)=>sum+(Number(row.caloriesActive)||0),0);
 const minutes=periodRows.reduce((sum,row)=>sum+(Number(row.durationMinutes)||0),0);
 const distance=activities.reduce((sum,row)=>sum+(Number(row.distanceKm)||0),0);
 const intakeRecords=dietConsumptionRecords().filter(row=>row.date>=startKey&&row.date<endKey);
 const intake=intakeRecords.reduce((sum,row)=>sum+(Number(row.kcal)||0),0);
 const macros=intakeRecords.reduce((sum,row)=>({p:sum.p+(Number(row.p)||0),c:sum.c+(Number(row.c)||0),f:sum.f+(Number(row.f)||0)}),{p:0,c:0,f:0});
 const daysInPeriod=weekly?7:new Date(periodStart.getFullYear(),periodStart.getMonth()+1,0).getDate();
 const endBoundary=new Date(Math.min(Date.now(),periodEnd.getTime()-1));
 const daysElapsed=periodStart>new Date(todayKey+'T12:00:00')?0:Math.max(0,Math.min(daysInPeriod,Math.floor((new Date(endBoundary.getFullYear(),endBoundary.getMonth(),endBoundary.getDate(),12).getTime()-periodStart.getTime())/86400000)+1));
 const basalPerDay=basalCaloriesEstimate();
 const basal=basalPerDay===null?null:basalPerDay*daysElapsed;
 const totalBurn=basal===null?null:activeCalories+basal;
 const bucketCount=weekly?7:Math.ceil(daysInPeriod/7);
 const bucketLabels=weekly?['Dom','Seg','Ter','Qua','Qui','Sex','Sáb']:Array.from({length:bucketCount},(_,i)=>`${i*7+1}–${Math.min(daysInPeriod,(i+1)*7)}`);
 const bucketRows=Array.from({length:bucketCount},()=>[]);
 periodRows.forEach(row=>{const key=activityDateKey(row.date);const date=dateFromLocalKey(key);const index=weekly?date.getDay():Math.min(bucketCount-1,Math.floor((date.getDate()-1)/7));bucketRows[index].push(row);});
 const activityPoints=bucketRows.map((rows,index)=>({x:bucketLabels[index],y:rows.length}));
 const intakeByDate=new Map();intakeRecords.forEach(row=>intakeByDate.set(row.date,(intakeByDate.get(row.date)||0)+(Number(row.kcal)||0)));
 const intakePoints=bucketLabels.map((label,index)=>{const bucketStart=weekly?new Date(periodStart):new Date(periodStart.getFullYear(),periodStart.getMonth(),index*7+1,12);const bucketEnd=weekly?new Date(bucketStart.getTime()):new Date(periodStart.getFullYear(),periodStart.getMonth(),Math.min(daysInPeriod,index*7+7)+1,12);if(weekly)bucketEnd.setDate(bucketEnd.getDate()+1);let total=0;for(const [date,kcal] of intakeByDate){const d=dateFromLocalKey(date);if(d>=bucketStart&&d<bucketEnd)total+=kcal;}return {x:label,y:total};});
 const chart=(points,cls='progress-dashboard-chart',empty='Não há dados registrados neste período.')=>points.some(point=>point.y>0)?trendChart(points,cls,empty):`<p class="note">${empty}</p>`;
 const stat=(label,value,sub='')=>`<div class="progress-dashboard-stat"><span>${label}</span><strong>${value}</strong>${sub?`<small>${sub}</small>`:''}</div>`;
 const formatMinutes=value=>value>=60?`${Math.floor(value/60)}h ${Math.round(value%60)}min`:`${Math.round(value)} min`;
 const dayDetails=periodRows.length?`<div class="progress-dashboard-records">${periodRows.slice().sort((a,b)=>String(b.date).localeCompare(String(a.date))).map(row=>`<div class="activity-log-item"><span><b>${escapeHtml(row.name||row.sourceLabel||'Atividade')}</b><small>${escapeHtml(historyDateLabel(row.date))} · ${Number(row.durationMinutes)||0} min · ${escapeHtml(row.sourceLabel||'Atividade')}</small></span><strong>${row.caloriesActive==null?'—':formatKcal(row.caloriesActive)}</strong></div>`).join('')}</div>`:'<p class="note">Nenhum treino ou atividade registrado neste período.</p>';
 const bodyRows=(rows)=>rows.filter(row=>activityDateKey(row.date)&&activityDateKey(row.date)<endKey).sort((a,b)=>String(a.date).localeCompare(String(b.date))||Number(a.week)-Number(b.week));
 const sortedWeights=bodyRows(weightLog),sortedMeasures=bodyRows(measureLog);
 const latestWeight=sortedWeights.slice(-1)[0];
 const selectedMeasureLabel=metrics.find(([key])=>key===selectedMeasure)?.[1]||'Abdômen';
 const latestMeasureValue=[...sortedMeasures].reverse().find(row=>Number(row[selectedMeasure])>0);
 const measureValue=latestMeasureValue?`${Number(latestMeasureValue[selectedMeasure]).toLocaleString('pt-BR',{maximumFractionDigits:1})} cm`:'—';
 const measureSource=latestMeasureValue?.isCarryForward||latestMeasureValue?.carryForwardFields?.includes(selectedMeasure)?'Mantido da semana anterior':latestMeasureValue?'Último registro informado':'Sem registro';
 const weightPoints=sortedWeights.slice(-12).filter(row=>Number(row.weight)>0).map(row=>({x:row.date?localDateLabelShort(row.date):`S${row.week}`,y:Number(row.weight)}));
 const measurePoints=sortedMeasures.slice(-12).filter(row=>Number(row[selectedMeasure])>0).map(row=>({x:row.date?localDateLabelShort(row.date):`S${row.week}`,y:Number(row[selectedMeasure])}));
 const achievementOverview=syncAchievementUnlocks(true);const achievementEarned=achievementOverview.filter(item=>item.unlocked).length;syncAchievementCompletionBadge(achievementOverview);
 let domainContent='';
 if(selectedProgressDomain==='Treinos'){
  domainContent=`<div class="progress-dashboard-stats">${stat('Treinos concluídos',workouts.length)}${stat('Tempo de treino',formatMinutes(workouts.reduce((n,row)=>n+(Number(row.durationMinutes)||0),0)))}${stat('Calorias ativas',workouts.length?formatKcal(workouts.reduce((n,row)=>n+(Number(row.caloriesActive)||0),0)):'—')}</div><section class="progress-dashboard-panel"><h3>Frequência de treinos</h3>${chart(bucketRows.map((rows,index)=>({x:bucketLabels[index],y:rows.filter(row=>row.recordType==='workout').length})),'progress-dashboard-chart','Nenhum treino registrado neste período.')}</section><section class="progress-dashboard-panel"><h3>Registros do período</h3>${dayDetails}</section>`;
 }else if(selectedProgressDomain==='Atividades'){
  domainContent=`<div class="progress-dashboard-stats">${stat('Atividades livres',activities.length)}${stat('Tempo em atividade',formatMinutes(activities.reduce((n,row)=>n+(Number(row.durationMinutes)||0),0)))}${stat('Distância',`${distance.toLocaleString('pt-BR',{maximumFractionDigits:1})} km`)}${stat('Calorias ativas',activities.length?formatKcal(activities.reduce((n,row)=>n+(Number(row.caloriesActive)||0),0)):'—')}</div><section class="progress-dashboard-panel"><h3>Tempo de atividade por semana/dia</h3>${chart(bucketRows.map((rows,index)=>({x:bucketLabels[index],y:rows.filter(row=>row.recordType!=='workout').reduce((n,row)=>n+(Number(row.durationMinutes)||0),0)})),'progress-dashboard-chart','Nenhuma atividade livre registrada neste período.')}</section><section class="progress-dashboard-panel"><h3>Registros do período</h3>${dayDetails}</section>`;
 }else if(selectedProgressDomain==='Dieta'){
  const loggedDays=new Set(intakeRecords.map(row=>row.date)).size;
  domainContent=`<div class="progress-dashboard-stats">${stat('Calorias ingeridas',intakeRecords.length?formatKcal(intake):'—')}${stat('Média por dia registrado',loggedDays?formatKcal(intake/loggedDays):'—')}${stat('Proteínas',intakeRecords.length?`${macros.p.toLocaleString('pt-BR',{maximumFractionDigits:1})} g`:'—')}${stat('Dias com registro',`${loggedDays}/${daysElapsed||daysInPeriod}`)}</div><section class="progress-dashboard-panel"><h3>Consumo de calorias</h3>${chart(intakePoints,'progress-dashboard-chart','Marque refeições como consumidas na tela Minha Dieta para preencher este gráfico.')}</section><section class="progress-dashboard-panel"><h3>Macronutrientes registrados</h3><div class="diet-intake-macro-summary"><span>Proteínas <b>${intakeRecords.length?`${macros.p.toLocaleString('pt-BR',{maximumFractionDigits:1})} g`:'—'}</b></span><span>Carboidratos <b>${intakeRecords.length?`${macros.c.toLocaleString('pt-BR',{maximumFractionDigits:1})} g`:'—'}</b></span><span>Gorduras <b>${intakeRecords.length?`${macros.f.toLocaleString('pt-BR',{maximumFractionDigits:1})} g`:'—'}</b></span></div></section>`;
 }else if(selectedProgressDomain==='Corpo'){
  const bodyHistoryItems=[
   ...sortedWeights.map(row=>({kind:'weight',row,index:weightLog.indexOf(row),label:`Peso · ${fmtKg(row.weight)}`,source:row.isBaseline?'Referência inicial':row.isCarryForward?'Mantido da semana anterior':'Informado'})),
   ...sortedMeasures.filter(row=>Number(row[selectedMeasure])>0).map(row=>({kind:'measure',row,index:measureLog.indexOf(row),label:`${selectedMeasureLabel} · ${Number(row[selectedMeasure]).toLocaleString('pt-BR',{maximumFractionDigits:1})} cm`,source:row.isBaseline?'Referência inicial':row.isCarryForward||row.carryForwardFields?.includes(selectedMeasure)?'Mantido da semana anterior':'Informado'}))
  ].filter(item=>activityDateKey(item.row.date)&&activityDateKey(item.row.date)<endKey).sort((a,b)=>String(b.row.date).localeCompare(String(a.row.date))).slice(0,14);
  const bodyHistoryMarkup=bodyHistoryItems.length?`<section class="progress-dashboard-panel progress-body-history"><h3>Registros corporais</h3><div class="progress-body-history-list">${bodyHistoryItems.map(item=>`<div class="progress-body-history-row"><span><b>${escapeHtml(item.label)}</b><small>${escapeHtml(historyDateLabel(item.row.date))} · ${escapeHtml(item.source)}</small></span><button type="button" class="danger-icon-btn history-delete-btn" data-delete-body-kind="${item.kind}" data-delete-body-index="${item.index}" aria-label="Excluir ${escapeHtml(item.label)}">×</button></div>`).join('')}</div></section>`:'<p class="note">Ainda não há registros corporais neste período.</p>';
  domainContent=`<div class="progress-dashboard-stats">${stat('Peso conhecido',latestWeight?fmtKg(latestWeight.weight):'—',latestWeight?.isCarryForward?'Mantido da semana anterior':latestWeight?'Informado':'Sem registro')}${stat(selectedMeasureLabel,measureValue,measureSource)}</div><section class="progress-dashboard-panel"><h3>Evolução corporal · Peso</h3>${chart(weightPoints,'progress-dashboard-chart','Registre seu peso em Meu Progresso para acompanhar a evolução.')}</section><section class="progress-dashboard-panel"><div class="progress-dashboard-panel-heading"><h3>Evolução corporal · Medidas</h3><label class="progress-measure-picker"><span>Medida</span><select id="progressMeasureMetric">${metrics.map(([key,label])=>`<option value="${key}" ${key===selectedMeasure?'selected':''}>${escapeHtml(label)}</option>`).join('')}</select></label></div>${chart(measurePoints,'progress-dashboard-chart',`Registre ${selectedMeasureLabel.toLowerCase()} para visualizar sua evolução.`)}</section>${bodyHistoryMarkup}<p class="note">Valores identificados como mantidos foram repetidos automaticamente porque não houve uma nova medição. Isso não representa uma nova pesagem ou medição física.</p>`;
 }else{
  domainContent=`<div class="progress-dashboard-stats">${stat('Treinos',workouts.length)}${stat('Atividades livres',activities.length)}${stat('Calorias ingeridas',intakeRecords.length?formatKcal(intake):'—')}${stat('Gasto energético total',totalBurn===null?'—':formatKcal(totalBurn),basal===null?'Basal indisponível no perfil':`Inclui ${formatKcal(activeCalories)} ativas + ${formatKcal(basal)} basal estimado`)}</div><section class="progress-dashboard-panel"><h3>Comparativo energético</h3><div class="home-energy-legend"><span><i class="energy-legend-consumed"></i>Calorias ingeridas</span><span><i class="energy-legend-burn"></i>Gasto energético total</span></div>${(()=>{const points=weekly?energyComparisonWeek(startKey):Array.from({length:bucketCount},(_,index)=>{const from=new Date(periodStart.getFullYear(),periodStart.getMonth(),index*7+1,12),to=new Date(periodStart.getFullYear(),periodStart.getMonth(),Math.min(daysInPeriod,index*7+7)+1,12);const a=periodRows.filter(row=>{const d=dateFromLocalKey(row.date);return d>=from&&d<to;}).reduce((n,row)=>n+(Number(row.caloriesActive)||0),0);let i=0;for(const row of intakeRecords){const d=dateFromLocalKey(row.date);if(d>=from&&d<to)i+=Number(row.kcal)||0;}const todayLocal=new Date(`${todayKey}T12:00:00`);const lastDay=new Date(Math.min(to.getTime()-86400000,todayLocal.getTime()));const activeDays=from>todayLocal?0:Math.max(0,Math.min(7,Math.floor((new Date(lastDay.getFullYear(),lastDay.getMonth(),lastDay.getDate(),12).getTime()-from.getTime())/86400000)+1));const b=basalPerDay===null?null:basalPerDay*activeDays+a;return {x:bucketLabels[index],date:localDateValue(from),intake:i>0?i:null,active:a,burn:b};});return energyComparisonChart(points,weekly?selectedEnergyDate:null);})()}<p class="note">O gasto total soma calorias ativas registradas e metabolismo basal estimado. Não são presumidos treinos, atividades ou refeições não registrados.</p></section><section class="progress-dashboard-panel"><h3>Movimento no período</h3><div class="progress-dashboard-stats progress-dashboard-stats-inline">${stat('Tempo ativo',formatMinutes(minutes))}${stat('Distância livre',`${distance.toLocaleString('pt-BR',{maximumFractionDigits:1})} km`)}</div>${chart(activityPoints,'progress-dashboard-chart','Nenhum registro de movimento neste período.')}</section>`;
 }
 const periodNav=weekly?`<div class="progress-dashboard-period-nav"><button type="button" class="setting-btn" data-progress-week-shift="-7" aria-label="Semana anterior">‹</button><strong>${periodLabel}</strong><button type="button" class="setting-btn" data-progress-week-shift="7" aria-label="Próxima semana" ${!canGoForward?'disabled':''}>›</button></div>`:`<div class="progress-dashboard-period-nav"><button type="button" class="setting-btn" data-progress-month-shift="-1" aria-label="Mês anterior">‹</button><strong>${escapeHtml(periodLabel)}</strong><button type="button" class="setting-btn" data-progress-month-shift="1" aria-label="Próximo mês" ${!canGoForward?'disabled':''}>›</button></div>`;
 extraView.innerHTML=`<div class="view-heading"><small>VISÃO CONSOLIDADA</small><h2>Meu Progresso</h2></div><div class="progress-top-actions"><button type="button" class="workout-generator-shortcut diet-open-generator" id="openProgressRegistration" aria-label="Registrar progresso"><span class="diet-action-content"><span class="diet-action-icon" aria-hidden="true">＋</span><span class="diet-action-label">Registrar progresso</span></span></button><button type="button" class="workout-generator-shortcut diet-open-generator" id="openAchievements" aria-label="Minhas conquistas"><span class="diet-action-content"><span class="diet-action-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M8 4h8v3h3v2a4 4 0 0 1-4 4h-1v3h3v3H7v-3h3v-3H9a4 4 0 0 1-4-4V7h3V4Z"/><path d="M5 7H3v2a4 4 0 0 0 4 4M19 7h2v2a4 4 0 0 1-4 4"/></svg></span><span class="diet-action-label">Minhas conquistas</span></span><b class="progress-achievement-count" aria-label="Conquistas desbloqueadas">${achievementEarned}/${achievementOverview.length}</b></button></div><section class="view-card progress-dashboard-card"><div class="progress-dashboard-toolbar"><div class="progress-dashboard-period-toggle"><button type="button" class="${weekly?'selected':''}" data-progress-period="Semanal" aria-pressed="${weekly}">Semanal</button><button type="button" class="${!weekly?'selected':''}" data-progress-period="Mensal" aria-pressed="${!weekly}">Mensal</button></div>${periodNav}</div><div class="progress-dashboard-domain-tabs" role="group" aria-label="Categoria de progresso">${['Geral','Treinos','Atividades','Dieta','Corpo'].map(label=>`<button type="button" data-progress-domain="${label}" class="${selectedProgressDomain===label?'selected':''}" aria-pressed="${selectedProgressDomain===label}">${label}</button>`).join('')}</div><p class="progress-dashboard-caption">${weekly?'Resumo de domingo a sábado.':'Resumo consolidado do mês selecionado.'} Os dados refletem somente o que foi registrado no período.</p>${domainContent}</section>`;
 const openAchievements=$('#openAchievements');if(openAchievements)openAchievements.onclick=()=>showMain('conquistas');
 const openProgressRegistration=$('#openProgressRegistration');if(openProgressRegistration)openProgressRegistration.onclick=()=>openProgressRegistrationModal();
 extraView.querySelectorAll('[data-progress-period]').forEach(button=>button.onclick=()=>{selectedProgressPeriod=button.dataset.progressPeriod;if(selectedProgressPeriod==='Mensal')selectedProgressMonthKey=todayKey.slice(0,7);else selectedProgressWeekDate=todayKey;renderProgress();});
 extraView.querySelectorAll('[data-progress-domain]').forEach(button=>button.onclick=()=>{selectedProgressDomain=button.dataset.progressDomain;renderProgress();});
 extraView.querySelectorAll('[data-progress-week-shift]').forEach(button=>button.onclick=()=>{const next=shiftLocalDate(selectedProgressWeekDate,Number(button.dataset.progressWeekShift));selectedProgressWeekDate=next>todayKey?todayKey:next;renderProgress();});
 extraView.querySelectorAll('[data-progress-month-shift]').forEach(button=>button.onclick=()=>{const [y,m]=selectedProgressMonthKey.split('-').map(Number);const d=new Date(y,m-1+Number(button.dataset.progressMonthShift),1);const next=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`;if(next<=todayKey.slice(0,7)){selectedProgressMonthKey=next;renderProgress();}});
 const measureSelect=$('#progressMeasureMetric');if(measureSelect)measureSelect.onchange=()=>{selectedMeasure=measureSelect.value;localStorage.setItem('measureMetricSelectedV1',JSON.stringify(selectedMeasure));renderProgress();};
 extraView.querySelectorAll('[data-delete-body-kind]').forEach(button=>button.onclick=()=>{
  const kind=button.dataset.deleteBodyKind,index=Number(button.dataset.deleteBodyIndex);if(!Number.isInteger(index))return;
  const source=kind==='weight'?weightLog:measureLog,row=source[index];if(!row)return;
  const label=kind==='weight'?`peso de ${fmtKg(row.weight)}`:`registro de ${selectedMeasureLabel.toLowerCase()}`;
  showAppDialog({title:'Excluir registro corporal?',message:`O ${label} de ${dateLabel(row.date)} será removido do histórico e dos gráficos.`,confirmLabel:'Excluir',cancelLabel:'Manter',onConfirm:()=>{
   if(kind==='weight'){weightLog.splice(index,1);localStorage.setItem('weightLogV3',JSON.stringify(weightLog));const latest=weightLog.filter(item=>Number(item.weight)>0).sort((a,b)=>String(a.date).localeCompare(String(b.date))||Number(a.week)-Number(b.week)).slice(-1)[0];bodyProfile.weight=latest?Number(latest.weight):0;saveBody();}
   else{measureLog.splice(index,1);localStorage.setItem('measureLogV1',JSON.stringify(measureLog));const nextMeasures={...bodyMeasures};for(const [key] of PROGRESS_MEASURE_KEYS){const latest=measureLog.filter(item=>Number(item[key])>0).sort((a,b)=>String(a.date).localeCompare(String(b.date))||Number(a.week)-Number(b.week)).slice(-1)[0];if(latest)nextMeasures[key]=Number(latest[key]);else delete nextMeasures[key];}bodyMeasures=nextMeasures;saveBodyMeasures();}
   renderHome();renderProgress();showAppToast('Registro corporal removido.','success');
  }});
 });
}
function openProgressRecordModal(kind){
 const isWeight=kind==='weight',week=nextProgressWeekFor(kind),date=localDateValue();
 const metrics=PROGRESS_MEASURE_KEYS;
 const fields=isWeight?`<label>Peso desta semana<input id="progressWeightValue" type="text" inputmode="decimal" placeholder="Peso em kg"></label>`: `<div class="measurement-form progress-popup-measurements">${metrics.map(([key,label])=>{const displayLabel=label==='Panturrilha esquerda'?'Panturrilha esq.':label==='Panturrilha direita'?'Panturrilha dir.':label;return `<label><span>${displayLabel}</span><input type="text" inputmode="decimal" data-progress-measure="${key}" placeholder="Medida em cm"></label>`;}).join('')}</div>`;
 const modal=document.createElement('div');modal.className='app-modal app-dialog-overlay';
 modal.innerHTML=`<section class="modal-sheet app-dialog-sheet progress-record-sheet" role="dialog" aria-modal="true" aria-label="Registrar ${isWeight?'peso':'medidas'} da semana"><div class="modal-head"><div><small>PROGRESSO · SEMANA ${week}</small><h2>Registrar ${isWeight?'peso':'medidas'}</h2></div><button type="button" class="modal-close" aria-label="Fechar">×</button></div><p class="app-dialog-message">${isWeight?'Registre seu peso para acompanhar a evolução a partir dos dados iniciais.':'Preencha as medidas que deseja acompanhar. Os campos em branco não serão alterados.'}</p>${fields}<div class="app-dialog-actions"><button type="button" class="app-dialog-cancel">Cancelar</button><button type="button" class="primary-btn" id="saveProgressRecord">Salvar registro</button></div></section>`;
 document.body.append(modal);requestAnimationFrame(()=>modal.classList.add('is-visible'));
 const close=()=>closeAppDialog(modal);modal.querySelector('.modal-close').onclick=close;modal.querySelector('.app-dialog-cancel').onclick=close;modal.addEventListener('click',event=>{if(event.target===modal)close();});
 modal.querySelector('#saveProgressRecord').onclick=()=>{
  if(isWeight){
   const weight=parsePtNumber(modal.querySelector('#progressWeightValue').value);
   if(!Number.isFinite(weight)||weight<20||weight>350){showAppToast('Informe um peso válido entre 20 e 350 kg.','error');return;}
   const existing=weightLog.findIndex(row=>Number(row.week)===week),entry={...(existing>=0?weightLog[existing]:{}),week,weight,date,isBaseline:false};
   if(existing>=0)weightLog[existing]=entry;else weightLog.push(entry);
   weightLog.sort((a,b)=>(Number(a.week)||0)-(Number(b.week)||0));bodyProfile.weight=weight;saveBody();localStorage.setItem('weightLogV3',JSON.stringify(weightLog));
  }else{
   const values={};let hasValue=false;
   for(const [key,label] of metrics){const input=modal.querySelector(`[data-progress-measure="${key}"]`),raw=input?.value.trim()||'';if(!raw)continue;const value=parsePtNumber(raw);if(!Number.isFinite(value)||value<10||value>250){showAppToast(`Informe um valor válido para ${label}, entre 10 e 250 cm.`,'error');return;}values[key]=value;hasValue=true;}
   if(!hasValue){showAppToast('Preencha pelo menos uma medida.','error');return;}
   const existing=measureLog.findIndex(row=>Number(row.week)===week),entry={...(existing>=0?measureLog[existing]:{}),week,...values,date,isBaseline:false};
   if(existing>=0)measureLog[existing]=entry;else measureLog.push(entry);
   measureLog.sort((a,b)=>(Number(a.week)||0)-(Number(b.week)||0));bodyMeasures={...bodyMeasures,...values};saveBodyMeasures();localStorage.setItem('measureLogV1',JSON.stringify(measureLog));
  }
  close();renderHome();if(!extraView.classList.contains('hidden')&&$('#progressMeasureMetric'))renderProgress();showAppToast('Registro semanal salvo.','success');
 };
}

function openStandardDatePicker({subtitle='DATA',title='Selecionar data',selectedDate=localDateValue(),minDate=null,maxDate=null,allowClear=false,trigger=null,onSelect=()=>{},onToday=null,onClear=null}={}){
 const selectedKey=/^\d{4}-\d{2}-\d{2}$/.test(String(selectedDate||''))?String(selectedDate):localDateValue();
 let shownMonth=dateFromLocalKey(selectedKey);shownMonth=new Date(shownMonth.getFullYear(),shownMonth.getMonth(),1);
 const minKey=minDate?String(minDate):null,maxKey=maxDate?String(maxDate):null;
 const modal=document.createElement('div');modal.className='app-modal app-dialog-overlay standard-date-picker-modal';
 modal.innerHTML=`<section class="modal-sheet app-dialog-sheet calendar-sheet" role="dialog" aria-modal="true" aria-label="${escapeHtml(title)}"><div class="modal-head"><div><small>${escapeHtml(subtitle)}</small><h2>${escapeHtml(title)}</h2></div><button type="button" class="modal-close" aria-label="Fechar">×</button></div><div class="calendar-month-head plan-calendar-month-head"><button type="button" data-standard-month-shift="-12" aria-label="Ano anterior">«</button><button type="button" data-standard-month-shift="-1" aria-label="Mês anterior">‹</button><strong data-standard-month-label></strong><button type="button" data-standard-month-shift="1" aria-label="Próximo mês">›</button><button type="button" data-standard-month-shift="12" aria-label="Ano seguinte">»</button></div><div class="calendar-weekdays"><span>DOM</span><span>SEG</span><span>TER</span><span>QUA</span><span>QUI</span><span>SEX</span><span>SÁB</span></div><div class="calendar-days" data-standard-calendar-days></div><div class="app-dialog-actions calendar-standard-actions"><button type="button" class="app-dialog-cancel">Cancelar</button>${allowClear?'<button type="button" class="setting-btn" data-standard-clear>Limpar data</button>':''}<button type="button" class="setting-btn" data-standard-today>Hoje</button></div></section>`;
 document.body.append(modal);requestAnimationFrame(()=>modal.classList.add('is-visible'));
 let closed=false;
 const close=()=>{if(closed)return;closed=true;document.removeEventListener('keydown',onKey);closeAppDialog(modal);};
 const onKey=event=>{if(event.key==='Escape'&&document.body.contains(modal))close();};
 document.addEventListener('keydown',onKey);
 modal.querySelector('.modal-close').onclick=close;modal.querySelector('.app-dialog-cancel').onclick=close;modal.addEventListener('click',event=>{if(event.target===modal)close();});
 const withinLimits=value=>(!minKey||value>=minKey)&&(!maxKey||value<=maxKey);
 const render=()=>{
  const year=shownMonth.getFullYear(),month=shownMonth.getMonth();modal.querySelector('[data-standard-month-label]').textContent=monthYearLabel(shownMonth);
  const first=new Date(year,month,1),offset=first.getDay(),daysInMonth=new Date(year,month+1,0).getDate(),prevDays=new Date(year,month,0).getDate(),cells=[];
  for(let i=0;i<42;i++){
   let date,outside=false;
   if(i<offset){date=new Date(year,month-1,prevDays-offset+i+1);outside=true;}
   else if(i>=offset+daysInMonth){date=new Date(year,month+1,i-offset-daysInMonth+1);outside=true;}
   else date=new Date(year,month,i-offset+1);
   const value=localDateValue(date),disabled=!withinLimits(value),selected=value===selectedKey,today=value===localDateValue();
   cells.push(`<button type="button" class="calendar-day ${outside?'outside-month':''} ${selected?'selected':''} ${today?'today':''}" data-standard-calendar-date="${value}" aria-pressed="${selected}" ${disabled?'disabled':''}>${date.getDate()}</button>`);
  }
  modal.querySelector('[data-standard-calendar-days]').innerHTML=cells.join('');
  modal.querySelectorAll('[data-standard-calendar-date]:not(:disabled)').forEach(button=>button.onclick=()=>{const value=button.dataset.standardCalendarDate;close();onSelect(value);if(trigger?.isConnected)trigger.focus();});
  const todayButton=modal.querySelector('[data-standard-today]');if(todayButton){todayButton.disabled=!withinLimits(localDateValue());todayButton.onclick=()=>{const value=localDateValue();close();(onToday||onSelect)(value);if(trigger?.isConnected)trigger.focus();};}
 };
 modal.querySelectorAll('[data-standard-month-shift]').forEach(button=>button.onclick=()=>{shownMonth=new Date(shownMonth.getFullYear(),shownMonth.getMonth()+Number(button.dataset.standardMonthShift),1);render();});
 const clear=modal.querySelector('[data-standard-clear]');if(clear)clear.onclick=()=>{close();onClear?.();if(trigger?.isConnected)trigger.focus();};
 render();
}
function showProgressRecordDatePicker(ownerModal){
 const input=ownerModal?.querySelector('#progressCombinedDate'),trigger=ownerModal?.querySelector('#progressCombinedDateTrigger');if(!input||!trigger)return;
 openStandardDatePicker({subtitle:'MEU PROGRESSO',title:'Data do registro',selectedDate:input.value||localDateValue(),trigger,onSelect:value=>setDateInputPair(ownerModal,'progressCombinedDateText','progressCombinedDate',value)});
}

function openProgressRegistrationModal(){
 const existingWeeks=[...weightLog,...measureLog].map(row=>Number(row.week)||0).filter(Boolean);
 const date=localDateValue();
 const weekStartKey=localDateValue(weekStartSunday(date)),weekEndDate=new Date(`${weekStartKey}T12:00:00`);weekEndDate.setDate(weekEndDate.getDate()+7);const weekEndKey=localDateValue(weekEndDate);
 const existingCurrentWeek=[...weightLog,...measureLog].find(row=>!row.isBaseline&&(()=>{const key=activityDateKey(row.date);return key>=weekStartKey&&key<weekEndKey;})());
 const week=existingCurrentWeek?Number(existingCurrentWeek.week)||Math.max(1,...existingWeeks)+1:Math.max(1,...existingWeeks)+1;
 const metrics=PROGRESS_MEASURE_KEYS;
 const modal=document.createElement('div');modal.className='app-modal app-dialog-overlay progress-record-modal';
 modal.innerHTML=`<section class="modal-sheet app-dialog-sheet progress-record-sheet progress-combined-record-sheet" role="dialog" aria-modal="true" aria-label="Registrar progresso">
  <div class="modal-head"><div><small>MEU PROGRESSO · SEMANA ${week}</small><h2>Registrar progresso</h2></div><button type="button" class="modal-close" aria-label="Fechar">×</button></div>
  <p class="app-dialog-message">Registre seu peso e as medidas corporais desta semana. Você pode preencher somente os campos que deseja atualizar.</p>
  <div class="progress-combined-weight"><label for="progressCombinedWeight">Peso desta semana</label><input id="progressCombinedWeight" type="text" inputmode="decimal" placeholder="Ex.: 90,5"></div>
  <h3 class="progress-combined-section-title">Medidas corporais (cm)</h3>
  <div class="measurement-form progress-popup-measurements">${metrics.map(([key,label])=>{const displayLabel=label==='Panturrilha esquerda'?'Panturrilha esq.':label==='Panturrilha direita'?'Panturrilha dir.':label;return `<label><span>${escapeHtml(displayLabel)}</span><input type="text" inputmode="decimal" data-progress-combined-measure="${key}" placeholder="Ex.: 90,0"></label>`;}).join('')}</div>
  <div class="progress-combined-date-label"><span>Data do registro</span><input type="hidden" id="progressCombinedDate" value="${date}"><div class="app-date-control"><input id="progressCombinedDateText" class="app-date-text" type="text" inputmode="numeric" autocomplete="off" maxlength="10" placeholder="DD/MM/AAAA" aria-label="Data do registro" value="${dateInputDisplay(date)}"><button type="button" id="progressCombinedDateTrigger" class="app-date-trigger app-date-icon-trigger" aria-label="Abrir calendário da data do registro" title="Abrir calendário"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="16" rx="2"/><path d="M7.5 3v4M16.5 3v4M3.5 9.5h17M7.5 13h2M12 13h2M16.5 13h.1M7.5 16.5h2M12 16.5h2"/></svg></button></div></div>
  <div class="app-dialog-actions progress-combined-actions"><button type="button" class="primary-btn" id="saveCombinedProgress">Salvar progresso</button><button type="button" class="app-dialog-cancel">Cancelar</button></div>
 </section>`;
 document.body.append(modal);requestAnimationFrame(()=>modal.classList.add('is-visible'));
 const close=()=>closeAppDialog(modal);
 modal.querySelector('.modal-close').onclick=close;
 modal.querySelector('.app-dialog-cancel').onclick=close;
 modal.addEventListener('click',event=>{if(event.target===modal)close();});
 bindDateTextInput(modal,'progressCombinedDateText','progressCombinedDate');
 modal.querySelector('#progressCombinedDateTrigger').onclick=()=>showProgressRecordDatePicker(modal);
 modal.querySelector('#saveCombinedProgress').onclick=()=>{
  const dateText=modal.querySelector('#progressCombinedDateText'),dateValue=modal.querySelector('#progressCombinedDate').value;if(dateText?.value.trim()&&!dateValue){showAppToast('Digite uma data válida no formato DD/MM/AAAA.','error');dateText.focus();return;}if(!dateValue){showAppToast('Informe a data do registro.','error');dateText?.focus();return;}
  const weightRaw=modal.querySelector('#progressCombinedWeight').value.trim();
  const weight=weightRaw?parsePtNumber(weightRaw):null;
  if(weightRaw&&(!Number.isFinite(weight)||weight<20||weight>350)){
   showAppToast('Informe um peso válido entre 20 e 350 kg.','error');return;
  }
  const values={};let hasMeasure=false;
  for(const [key,label] of metrics){
   const raw=modal.querySelector(`[data-progress-combined-measure="${key}"]`).value.trim();
   if(!raw)continue;
   const value=parsePtNumber(raw);
   if(!Number.isFinite(value)||value<10||value>250){
    showAppToast(`Informe um valor válido para ${label}, entre 10 e 250 cm.`,'error');return;
   }
   values[key]=value;hasMeasure=true;
  }
  if(!weightRaw&&!hasMeasure){
   showAppToast('Informe o peso ou pelo menos uma medida para salvar o progresso.','error');return;
  }
  const recordDate=dateValue||date;
  const recordWeekStart=localDateValue(weekStartSunday(recordDate)),recordWeekEndDate=new Date(`${recordWeekStart}T12:00:00`);recordWeekEndDate.setDate(recordWeekEndDate.getDate()+7);const recordWeekEnd=localDateValue(recordWeekEndDate);
  const existingWeekRow=[...weightLog,...measureLog].find(row=>!row.isBaseline&&(()=>{const key=activityDateKey(row.date);return key>=recordWeekStart&&key<recordWeekEnd;})());
  const targetWeek=existingWeekRow?Number(existingWeekRow.week)||week:Math.max(0,...weightLog.map(row=>Number(row.week)||0),...measureLog.map(row=>Number(row.week)||0))+1;
  if(weightRaw){
   let existing=weightLog.findIndex(row=>!row.isBaseline&&activityDateKey(row.date)>=recordWeekStart&&activityDateKey(row.date)<recordWeekEnd);
   if(existing<0)existing=weightLog.findIndex(row=>Number(row.week)===targetWeek);
   const entry={...(existing>=0?weightLog[existing]:{}),week:targetWeek,weight,date:recordDate,isBaseline:false,isCarryForward:false};
   if(existing>=0)weightLog[existing]=entry;else weightLog.push(entry);
   weightLog.sort((a,b)=>(Number(a.week)||0)-(Number(b.week)||0));
   bodyProfile.weight=weight;saveBody();
   localStorage.setItem('weightLogV3',JSON.stringify(weightLog));
  }
  if(hasMeasure){
   let existing=measureLog.findIndex(row=>!row.isBaseline&&activityDateKey(row.date)>=recordWeekStart&&activityDateKey(row.date)<recordWeekEnd);
   if(existing<0)existing=measureLog.findIndex(row=>Number(row.week)===targetWeek);
   const entry={...(existing>=0?measureLog[existing]:{}),week:targetWeek,...values,date:recordDate,isBaseline:false,isCarryForward:false};
   if(existing>=0)measureLog[existing]=entry;else measureLog.push(entry);
   measureLog.sort((a,b)=>(Number(a.week)||0)-(Number(b.week)||0));
   bodyMeasures={...bodyMeasures,...values};saveBodyMeasures();
   localStorage.setItem('measureLogV1',JSON.stringify(measureLog));
  }
  close();renderHome();renderProgress();
  showAppToast('Progresso semanal salvo.','success');
 };
}
function showBirthDatePicker(){
 const input=$('#birthDateInput'),trigger=$('#birthDateTrigger');if(!input||!trigger)return;
 const today=localDateValue(),todayDate=dateFromLocalKey(today),min=new Date(todayDate.getFullYear()-120,todayDate.getMonth(),todayDate.getDate());
 openStandardDatePicker({subtitle:'PERFIL',title:'Data de nascimento',selectedDate:input.value||today,minDate:localDateValue(min),maxDate:today,allowClear:true,trigger,onSelect:value=>setDateInputPair(document,'birthDateInputText','birthDateInput',value),onClear:()=>setDateInputPair(document,'birthDateInputText','birthDateInput','')});
}
function showActivityDatePicker(){
 const input=$('#activityDate'),trigger=$('#activityDateTrigger');if(!input||!trigger)return;
 openStandardDatePicker({subtitle:'REGISTRO DE ATIVIDADE',title:'Escolher data',selectedDate:input.value||localDateValue(),trigger,onSelect:value=>setDateInputPair(document,'activityDateText','activityDate',value)});
}

function activityRecordIcon(row){
 const type=row.recordType==='workout'?'workout':row.activityType||({Corrida:'corrida',Caminhada:'caminhada',Bicicleta:'bicicleta',Natação:'natacao',Elíptico:'eliptico'}[row.sourceLabel]||'outra');
 const icons={
  workout:'<path d="M3 9v6M6 6v12M9 10v4M15 10v4M18 6v12M21 9v6M6 12h12"/>',
  corrida:'<path d="m4 17 3-1 3-4 3 2 3 0 4 2M8 12l2-4 3 1M13 6h.01M3 20h18"/>',
  caminhada:'<circle cx="14" cy="4.5" r="2"/><path d="m12 8-2 4 3 2 1 5m-4-7-4 3-2 4m7-5 4-2 3 3"/>',
  bicicleta:'<circle cx="6" cy="17" r="3.2"/><circle cx="18" cy="17" r="3.2"/><path d="m6 17 4-7h4l4 7m-8-7-2-3H5m5 3-4 7m9-7 3-3h2"/>',
  natacao:'<path d="M3 17c2 0 2-1.5 4-1.5S9 17 11 17s2-1.5 4-1.5 2 1.5 4 1.5 2-1.5 2-1.5M5 12l3-3 3 2 3-4 5 2"/><circle cx="17" cy="4.5" r="1.5"/>',
  eliptico:'<circle cx="12" cy="12" r="8.5"/><path d="M8 16 16 8M8 8l8 8"/>',
  outra:'<path d="M12 3v4m0 10v4M3 12h4m10 0h4M5.6 5.6l2.8 2.8m7.2 7.2 2.8 2.8m0-12.8-2.8 2.8m-7.2 7.2-2.8 2.8"/>'
 };
 return `<svg viewBox="0 0 24 24" aria-hidden="true">${icons[type]||icons.outra}</svg>`;
}

function renderRunTracker(){renderActivities();}
function activityHistoryWeekMarkup(rows,anchorDate=selectedActivityHistoryDate){
 const sunday=weekStartSunday(anchorDate),saturday=new Date(sunday);saturday.setDate(saturday.getDate()+6);
 const fmt=new Intl.DateTimeFormat('pt-BR',{day:'2-digit',month:'short'}),range=`${fmt.format(sunday).replace('.','')} – ${fmt.format(saturday).replace('.','')}`;
 const currentSunday=weekStartSunday(localDateValue()),nextWeek=new Date(sunday);nextWeek.setDate(nextWeek.getDate()+7);
 const days=Array.from({length:7},(_,index)=>{
  const date=new Date(sunday);date.setDate(date.getDate()+index);
  const key=localDateValue(date),items=rows.filter(row=>activityDateKey(row.date)===key);
  const calories=items.reduce((sum,row)=>sum+(Number(row.caloriesActive)||0),0),minutes=items.reduce((sum,row)=>sum+(Number(row.durationMinutes)||0),0);
  if(!items.length)return `<article class="activity-week-history-day history-day-empty"><strong>${escapeHtml(historyDateLabel(key))}</strong><small>Sem registros</small></article>`;
  return `<article class="activity-week-history-day"><div class="activity-week-history-day-head"><div><strong>${escapeHtml(historyDateLabel(key))}</strong><small>${items.length} registro(s) · ${minutes?`${minutes} min`:'sem duração registrada'}</small></div><div class="history-day-detail-column"><b>${calories?formatKcal(calories):'—'}</b><button type="button" class="activity-day-detail-btn" data-activity-day-details="${key}" aria-label="Ver detalhes de ${escapeHtml(historyDateLabel(key))}">Ver detalhes</button></div></div></article>`;
 }).join('');
 return `<div class="activity-history-week-controls"><div class="activity-history-week-nav"><button type="button" class="setting-btn" data-activity-week-shift="-7" aria-label="Semana anterior">‹</button><strong>${range}</strong><button type="button" class="setting-btn" data-activity-week-shift="7" aria-label="Próxima semana" ${nextWeek>currentSunday?'disabled':''}>›</button></div><button type="button" class="setting-btn energy-date-trigger" data-activity-date-trigger>Consultar data · ${dateInputDisplay(anchorDate)}</button></div><div class="activity-week-history-days">${days}</div>`;
}
function bindActivityHistoryControls(container,rows){
 container.querySelectorAll('[data-activity-week-shift]').forEach(button=>button.onclick=()=>{const next=shiftLocalDate(selectedActivityHistoryDate,Number(button.dataset.activityWeekShift));selectedActivityHistoryDate=next>localDateValue()?localDateValue():next;renderActivities();});
 const dateButton=container.querySelector('[data-activity-date-trigger]');if(dateButton)dateButton.onclick=()=>openStandardDatePicker({subtitle:'ATIVIDADES LIVRES',title:'Consultar histórico',selectedDate:selectedActivityHistoryDate,maxDate:localDateValue(),trigger:dateButton,onSelect:value=>{selectedActivityHistoryDate=value;renderActivities();}});
 // Associa a ação diretamente a cada botão recém-renderizado. Isso evita que o
 // toque dependa de propagação por elementos intermediários no histórico móvel.
 container.querySelectorAll('[data-activity-day-details]').forEach(button=>{
  button.onclick=event=>{
   event.preventDefault();event.stopPropagation();
   const date=button.getAttribute('data-activity-day-details');
   if(!/^\d{4}-\d{2}-\d{2}$/.test(String(date||'')))return;
   openActivityDayDetailsModal(date,{includeMeals:false,rows,onDataChange:renderActivities});
  };
 });
}

function renderActivities(refreshNativeState=true){
 // A troca de semana/data re-renderiza a tela; remova o modal antigo para evitar IDs duplicados.
 document.querySelectorAll('.activity-entry-modal').forEach(modal=>modal.remove());
 const rows=activityRows().filter(row=>row.recordType!=='workout');
 const freeRows=rows;
 const totalMinutes=freeRows.reduce((sum,row)=>sum+(Number(row.durationMinutes)||0),0);
 const totalDistance=freeRows.reduce((sum,row)=>sum+(Number(row.distanceKm)||0),0);
 const totalCalories=freeRows.reduce((sum,row)=>sum+(Number(row.caloriesActive)||0),0);
 const runningRows=freeRows.filter(row=>row.activityType==='corrida'||row.recordType==='legacy-run');
 const runningSeconds=row=>Number(row.durationSeconds)||((Number(row.durationMinutes)||0)*60);
 const paceRows=runningRows.filter(row=>Number(row.distanceKm)>0&&runningSeconds(row)>0);
 const runningDistance=paceRows.reduce((sum,row)=>sum+Number(row.distanceKm),0);
 const runningTime=paceRows.reduce((sum,row)=>sum+runningSeconds(row),0);
 const runningAveragePace=runningDistance>0?runningTime/runningDistance:null;
 const runningBestPace=paceRows.reduce((best,row)=>Math.min(best??Infinity,runningSeconds(row)/Number(row.distanceKm)),null);
 const runningEfforts=[{km:1,label:'1 km'},{km:5,label:'5 km'},{km:10,label:'10 km'}].map(target=>({ ...target,record:paceRows.filter(row=>Math.abs(Number(row.distanceKm)-target.km)<=target.km*.02).sort((a,b)=>runningSeconds(a)-runningSeconds(b))[0]||null }));
 const runningTrend=paceRows.slice().sort((a,b)=>String(a.date).localeCompare(String(b.date))).slice(-8).map((row,index)=>({x:String(index+1),y:Number(row.distanceKm)}));
 const runningInsight=runningRows.length?`<div class="view-card activity-running-summary"><div class="run-records-heading"><span class="eyebrow">CORRIDAS</span><h3>Resumo de corrida</h3></div><div class="run-stats-grid"><div class="run-stat"><span>Distância registrada</span><strong>${runningDistance.toLocaleString('pt-BR',{maximumFractionDigits:1})} <small>km</small></strong></div><div class="run-stat"><span>Tempo em corridas com distância</span><strong>${runDurationLabel(runningTime)}</strong></div><div class="run-stat"><span>Ritmo médio</span><strong>${formatPace(runningAveragePace)}</strong></div><div class="run-stat"><span>Melhor ritmo de sessão</span><strong>${formatPace(runningBestPace)}</strong></div></div>${runningTrend.length?trendChart(runningTrend,'run-distance-chart','Registre distância em corridas para ver sua evolução.') : ''}<div class="run-record-grid">${runningEfforts.map(item=>`<div class="run-record-best"><span>${item.label}</span><strong>${item.record?runDurationLabel(runningSeconds(item.record)):'—'}</strong><small>${item.record?`${dateLabel(item.record.date)} · ${Number(item.record.distanceKm).toLocaleString('pt-BR',{maximumFractionDigits:2})} km`:'Sem registro compatível'}</small></div>`).join('')}</div><p class="note">O ritmo e as marcas consideram somente corridas com distância e duração preenchidas. Registros antigos continuam disponíveis no histórico.</p></div>`:'';
 const activityOptions=[['corrida','Corrida'],['caminhada','Caminhada'],['passeio_pet','Passeio com pet'],['bicicleta','Bicicleta'],['patins','Patins'],['natacao','Natação'],['outra','Outra']];
 const environmentLabel=value=>value==='equipment'?'Equipamento':'Ao ar livre';
 const history=rows.map(row=>{
  const hasActiveMinutes=row.activeMinutes!==undefined&&row.activeMinutes!==null&&row.activeMinutes!=='';
  const activeLabel=hasActiveMinutes?`${Math.max(0,Math.round(Number(row.activeMinutes)||0))} min ativo`:null;
  const stepsLabel=Number(row.stepsEstimated)>0?`${Math.round(Number(row.stepsEstimated)).toLocaleString('pt-BR')} passos estimados`:null;
  const meta=[dateLabel(row.date),`${Number(row.durationMinutes)||0} min`,activeLabel,stepsLabel,row.environment?environmentLabel(row.environment):null,row.equipment||null,Number(row.distanceKm)>0?`${Number(row.distanceKm).toLocaleString('pt-BR',{maximumFractionDigits:2})} km${row.distanceEstimated?' est.':''}`:null,Number(row.speedKmh)>0?`${Number(row.speedKmh).toLocaleString('pt-BR',{maximumFractionDigits:1})} km/h`:null].filter(Boolean).join(' · ');
  const extra=row.notes?`<small class="run-notes">${escapeHtml(row.notes)}</small>`:'';
  const calories=row.caloriesActive==null?'—':formatKcal(row.caloriesActive);
  const del=row.recordType==='legacy-run'?`<button type="button" class="danger-icon-btn" data-delete-run-index="${row.sourceIndex}" aria-label="Excluir corrida de ${dateLabel(row.date)}">×</button>`:row.recordType==='free-activity'?`<button type="button" class="danger-icon-btn" data-delete-activity-index="${row.sourceIndex}" aria-label="Excluir ${escapeHtml(row.name||row.sourceLabel)} de ${dateLabel(row.date)}">×</button>`:'';
  return `<article class="run-record activity-record"><div class="run-record-icon">${activityRecordIcon(row)}</div><div class="run-record-main"><strong>${escapeHtml(row.name||row.sourceLabel||'Atividade')}</strong><span>${escapeHtml(meta)}</span>${row.recordType==='free-activity'&&row.environment?`<small>${escapeHtml(environmentLabel(row.environment))}${row.equipment?` · ${escapeHtml(row.equipment)}`:''}</small>`:''}${row.activityType==='corrida'||row.recordType==='legacy-run'?`<small>${formatPace(row.paceSecondsPerKm||((Number(row.durationMinutes)||0)*60/(Number(row.distanceKm)||0)))}</small>`:''}${extra}</div><div class="run-record-energy"><b>${calories}</b><small>${row.caloriesActive==null?'sem estimativa':row.caloriesEstimated?(row.caloriesEstimateBasis==='moderate-default'?'estimadas · intensidade padrão':'estimadas'):'informadas'}</small>${del}</div></article>`;
 }).join('');
 extraView.innerHTML=`
 <div class="view-heading"><small>MOVIMENTO E EVOLUÇÃO</small><h2>Atividades Livres</h2></div><div class="activity-cta-row"><button type="button" class="workout-generator-shortcut activity-open-entry" id="activityStartButton">${!activityStopwatchSession?'＋ Registrar atividade manual':activityStopwatchSession.finishedAtMs?'Completar registro manual':'Finalizar atividade manual'}</button><button type="button" class="workout-generator-shortcut gps-activity-open-entry" id="gpsActivityStartButton">◎ Iniciar atividade monitorada</button></div>${gpsTrackingSession&&['running','paused','finished'].includes(gpsTrackingSession.status)?`<section class="view-card gps-activity-card ${gpsTrackingSession.status==='finished'?'is-finished':gpsTrackingSession.status==='paused'?'is-paused':'is-running'}" id="gpsActivityCard"><div class="gps-activity-card-head"><div><span class="eyebrow">ATIVIDADE MONITORADA</span><h3>${gpsActivityLabel(gpsTrackingSession.activityType)}</h3></div><span class="gps-live-indicator">${gpsTrackingSession.status==='finished'?'Concluída':gpsTrackingSession.status==='paused'?'Pausada':'GPS ativo'}</span></div><strong class="gps-activity-time" id="gpsActivityDuration">${activityStopwatchDisplay(gpsTrackingElapsedSeconds())}</strong><div class="gps-activity-metrics"><div><b id="gpsActivityDistance">${gpsTrackingDistanceKm().toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2})} km</b><small>Distância</small></div><div><b id="gpsActivitySpeed">${gpsTrackingAverageSpeed().toLocaleString('pt-BR',{maximumFractionDigits:1})} km/h</b><small>Velocidade média</small></div><div><b id="gpsActivityPace">${gpsTrackingAverageSpeed()>0?formatPace(3600/gpsTrackingAverageSpeed()):'—'}</b><small>Ritmo médio</small></div></div><small class="gps-activity-signal" id="gpsActivitySignal">${escapeHtml(gpsTrackingSession.gpsMessage||'Procurando sinal de GPS...')}</small><div class="gps-activity-controls">${gpsTrackingSession.status==='running'?'<button type="button" class="setting-btn" id="gpsPauseButton">Pausar</button>':gpsTrackingSession.status==='paused'?'<button type="button" class="setting-btn" id="gpsResumeButton">Retomar</button>':'<button type="button" class="primary-btn" id="gpsSaveButton">Salvar no histórico</button>'}${gpsTrackingSession.status!=='finished'?'<button type="button" class="primary-btn" id="gpsFinishButton">Finalizar atividade</button>':''}<button type="button" class="setting-btn gps-discard-button" id="gpsDiscardButton">Descartar</button></div></section>`:''}${activityStopwatchSession?`<section class="view-card activity-stopwatch-card ${activityStopwatchSession.finishedAtMs?'is-finished':'is-running'}"><span class="eyebrow">${activityStopwatchSession.finishedAtMs?'ATIVIDADE FINALIZADA':'ATIVIDADE EM ANDAMENTO'}</span><strong id="activityStopwatchDisplay">${activityStopwatchDisplay(activityStopwatchElapsedSeconds())}</strong><small>${activityStopwatchSession.finishedAtMs?'Complete os detalhes para salvar no histórico.':'O tempo continua contando mesmo com a tela bloqueada.'}</small><button type="button" class="setting-btn activity-stopwatch-discard" id="activityDiscardSession">Descartar atividade</button></section>`:''}<section class="view-card activity-intro-card">${inlineMoreDetailsMarkup('app-more-details','Registre corrida, caminhada, bicicleta e outras atividades.',`<p class="note">Também é possível registrar patins, natação, elíptico e outras modalidades. Seus registros aparecem no Progresso e no dia correspondente da semana.</p>`)}</section>
 <div class="run-stats-grid activity-stats-grid">
  <div class="run-stat"><span>Atividades registradas</span><strong>${freeRows.length}</strong></div>
  <div class="run-stat"><span>Tempo total</span><strong>${runDurationLabel(totalMinutes*60)}</strong></div>
  <div class="run-stat"><span>Distância registrada</span><strong>${totalDistance.toLocaleString('pt-BR',{maximumFractionDigits:1})} <small>km</small></strong></div>
  <div class="run-stat"><span>kcal registradas/estimadas</span><strong>${formatKcal(totalCalories)}</strong></div>
 </div>
 ${runningInsight}
 <div class="view-card run-form-card activity-form-card"><div class="run-form-title"><div><span class="eyebrow">NOVO REGISTRO</span><h3>Registrar atividade livre</h3></div><span class="run-shoe-icon">✦</span></div>
  <form id="activityForm" novalidate>
   <div class="activity-form-grid">
    <label class="activity-field activity-field-leading activity-field-wide"><span>Atividade</span><select id="activityType" required>${activityOptions.map(([value,label])=>`<option value="${value}">${label}</option>`).join('')}</select></label>
    <label class="activity-field activity-field-leading activity-field-wide activity-environment-field"><span>Ambiente (opcional)</span><select id="activityEnvironment"><option value="">Não informado</option><option value="outdoor">Ao ar livre</option><option value="equipment">Equipamento</option></select></label>
    <label class="activity-field activity-field-leading activity-field-wide activity-date-field"><span>Data</span><input id="activityDate" type="hidden" required value="${localDateValue()}" aria-label="Data da atividade"><div class="app-date-control"><input id="activityDateText" class="app-date-text" type="text" inputmode="numeric" autocomplete="off" maxlength="10" placeholder="DD/MM/AAAA" aria-label="Data da atividade" value="${dateInputDisplay(localDateValue())}" required><button type="button" id="activityDateTrigger" class="app-date-trigger app-date-icon-trigger" aria-label="Abrir calendário da data da atividade" title="Abrir calendário"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="16" rx="2"/><path d="M7.5 3v4M16.5 3v4M3.5 9.5h17M7.5 13h2M12 13h2M16.5 13h.1M7.5 16.5h2M12 16.5h2"/></svg></button></div></label>
    
    
    <label class="activity-field activity-field-wide" id="activityOtherWrap" hidden><span>Nome da atividade</span><input id="activityOther" type="text" maxlength="50" placeholder="Informe o nome da atividade" disabled></label>
    <label class="activity-field activity-field-wide" id="activityEquipmentWrap" hidden><span>Equipamento utilizado (opcional)</span><input id="activityEquipment" type="text" maxlength="60" placeholder="Ex.: esteira, bicicleta ergométrica, piscina"></label>
    <div class="activity-field activity-field-wide"><span>Duração</span><div class="activity-duration-grid"><label>Horas<input id="activityHours" type="number" min="0" max="24" value="0"></label><label>Minutos<input id="activityMinutes" type="number" min="0" max="59" value="30"></label></div></div>
    <label class="activity-field"><span>Velocidade (km/h)</span><input id="activitySpeed" type="text" inputmode="decimal" placeholder="Ex.: 8,0"></label>
    <label class="activity-field"><span>Distância (km)</span><input id="activityDistance" type="text" inputmode="decimal" placeholder="Ex.: 5,2"></label>
    <label class="activity-field activity-field-wide"><span>Calorias gastas (estimativa ajustável)</span><input id="activityCalories" type="number" inputmode="numeric" min="0" max="10000" placeholder="Calculadas automaticamente; você pode corrigir"></label>
    <label class="activity-field activity-field-wide"><span>Observações (opcional)</span><textarea id="activityNotes" rows="2" maxlength="300" placeholder="Como foi a atividade? Ritmo, percurso, sensação..."></textarea></label>
   </div>
   <p id="activityEstimatePreview" class="note activity-estimate-preview">Informe a duração e preencha velocidade ou distância. O outro campo será calculado automaticamente. As calorias também serão estimadas quando houver dados suficientes.</p>
   <div class="activity-form-actions"><button class="primary-btn" type="submit">Salvar atividade</button><button class="app-dialog-cancel activity-cancel-btn" type="button">Cancelar</button></div>
  </form>
 </div>
 <div class="view-card run-history-card activity-history-card"><div class="home-section-head"><div><span class="eyebrow">HISTÓRICO SEMANAL</span><h3>Histórico de atividades</h3></div><span class="run-history-count">${rows.length} registro(s)</span></div>
  ${activityHistoryWeekMarkup(rows,selectedActivityHistoryDate)}
 </div>`;
 const activityFormCard=extraView.querySelector('.activity-form-card');
 const activityModal=document.createElement('div');activityModal.className='app-modal app-dialog-overlay activity-entry-modal';
 const activityModalSheet=document.createElement('section');activityModalSheet.className='modal-sheet app-dialog-sheet activity-entry-sheet';activityModalSheet.setAttribute('role','dialog');activityModalSheet.setAttribute('aria-modal','true');activityModalSheet.setAttribute('aria-label','Registrar uma atividade');
 const activityModalHead=document.createElement('div');activityModalHead.className='modal-head';activityModalHead.innerHTML='<div><small>FINALIZAR REGISTRO</small><h2>Detalhes da atividade</h2></div><button type="button" class="modal-close" aria-label="Fechar">×</button>';
 activityModalSheet.appendChild(activityModalHead);if(activityFormCard)activityModalSheet.appendChild(activityFormCard);activityModal.appendChild(activityModalSheet);document.body.appendChild(activityModal);
 const closeActivityModal=()=>closeAppDialog(activityModal);
 const openActivityDetails=()=>{
  const session=activityStopwatchSession;if(session){
   const elapsedMinutes=Math.max(1,Math.round(activityStopwatchElapsedSeconds(session)/60));
   const stored=session.draft&&typeof session.draft==='object'?session.draft:{};
   const startedDate=session.startedDate||localDateValue(new Date(Number(session.startedAtMs)||Date.now()));
   activityModal.querySelector('#activityDate').value=stored.date||startedDate;
   activityModal.querySelector('#activityDateText').value=dateInputDisplay(stored.date||startedDate);
   activityModal.querySelector('#activityHours').value=stored.hours??Math.floor(elapsedMinutes/60);
   activityModal.querySelector('#activityMinutes').value=stored.minutes??(elapsedMinutes%60);
   ['activityType','activityEnvironment','activityOther','activityEquipment','activitySpeed','activityDistance','activityCalories','activityNotes'].forEach(id=>{const field=activityModal.querySelector('#'+id);if(field&&stored[id]!==undefined)field.value=stored[id];});
   const caloriesField=activityModal.querySelector('#activityCalories');if(stored.activityCaloriesEdited)caloriesField.dataset.userEdited='true';
  }
  activityModal.classList.add('is-visible');
  activityModal.querySelector('#activityType')?.focus();
  updateActivityFields();syncActivityMetrics('duration');
 };
 const activityStartButton=extraView.querySelector('#activityStartButton');
 if(activityStartButton)activityStartButton.onclick=()=>{
  if(!activityStopwatchSession){openActivityDetails();return;}
  if(!activityStopwatchSession.finishedAtMs){activityStopwatchSession.elapsedSeconds=activityStopwatchElapsedSeconds();activityStopwatchSession.finishedAtMs=Date.now();persistActivityStopwatch();stopActivityStopwatchTicker();renderActivities();const modalNow=document.querySelector('.activity-entry-modal');if(modalNow){modalNow.classList.add('is-visible');const elapsed=Math.max(1,Math.round(activityStopwatchElapsedSeconds()/60));modalNow.querySelector('#activityDate').value=activityStopwatchSession.startedDate||localDateValue();modalNow.querySelector('#activityDateText').value=dateInputDisplay(modalNow.querySelector('#activityDate').value);modalNow.querySelector('#activityHours').value=Math.floor(elapsed/60);modalNow.querySelector('#activityMinutes').value=elapsed%60;modalNow.querySelector('#activityType')?.focus();syncActivityMetrics('duration');}return;}
  openActivityDetails();
 };
 const gpsStartButton=extraView.querySelector('#gpsActivityStartButton');if(gpsStartButton)gpsStartButton.onclick=openGpsActivityPicker;
 const gpsPauseButton=extraView.querySelector('#gpsPauseButton');if(gpsPauseButton)gpsPauseButton.onclick=()=>window.NativeBridge?.pauseGpsTracking?.();
 const gpsResumeButton=extraView.querySelector('#gpsResumeButton');if(gpsResumeButton)gpsResumeButton.onclick=()=>window.NativeBridge?.resumeGpsTracking?.();
 const gpsFinishButton=extraView.querySelector('#gpsFinishButton');if(gpsFinishButton)gpsFinishButton.onclick=()=>showAppDialog({title:'Finalizar atividade monitorada?',message:'O GPS será encerrado e o percurso ficará pronto para salvar no histórico.',confirmLabel:'Finalizar',cancelLabel:'Continuar',onConfirm:()=>window.NativeBridge?.finishGpsTracking?.()});
 const gpsSaveButton=extraView.querySelector('#gpsSaveButton');if(gpsSaveButton)gpsSaveButton.onclick=saveGpsActivityToHistory;
 const gpsDiscardButton=extraView.querySelector('#gpsDiscardButton');if(gpsDiscardButton)gpsDiscardButton.onclick=()=>showAppDialog({title:'Descartar atividade monitorada?',message:'O tempo, a distância e o percurso registrado pelo GPS serão descartados.',confirmLabel:'Descartar',cancelLabel:'Manter atividade',onConfirm:()=>{gpsTrackingSession=null;localStorage.removeItem('gpsTrackingSessionV1');if(gpsTrackingUiInterval){clearInterval(gpsTrackingUiInterval);gpsTrackingUiInterval=null;}window.NativeBridge?.discardGpsTracking?.();renderActivities(false);showAppToast('Atividade monitorada descartada.','success');}});
 const discardActivity=extraView.querySelector('#activityDiscardSession');if(discardActivity)discardActivity.onclick=()=>showAppDialog({title:'Descartar atividade?',message:'O tempo registrado até agora e os detalhes ainda não salvos serão descartados.',confirmLabel:'Descartar',cancelLabel:'Continuar',onConfirm:()=>{activityStopwatchSession=null;persistActivityStopwatch(true);stopActivityStopwatchTicker();renderActivities();showAppToast('Atividade descartada.','success');}});
 activityModal.querySelector('.modal-close').onclick=closeActivityModal;activityModal.querySelector('.activity-cancel-btn').onclick=closeActivityModal;activityModal.addEventListener('click',event=>{if(event.target===activityModal)closeActivityModal();});bindDateTextInput(activityModal,'activityDateText','activityDate');
 activityModal.querySelector('#activityDateTrigger').onclick=showActivityDatePicker;
 bindActivityHistoryControls(extraView,rows);
 const type=$('#activityType'),environment=$('#activityEnvironment'),other=$('#activityOther'),otherWrap=$('#activityOtherWrap'),equipmentWrap=$('#activityEquipmentWrap'),equipment=$('#activityEquipment');
 let activityCalcMode='';
 const duration=()=>((Number($('#activityHours').value)||0)*60)+(Number($('#activityMinutes').value)||0);
 const decimalText=value=>Number(value).toLocaleString('pt-BR',{maximumFractionDigits:2});
 const syncActivityMetrics=(changed='')=>{
  const speedInput=$('#activitySpeed'),distanceInput=$('#activityDistance'),total=duration();
  if(changed==='speed')activityCalcMode='speed';
  if(changed==='distance')activityCalcMode='distance';
  if(changed==='speed'&&!speedInput.value.trim()){distanceInput.value='';activityCalcMode='';}
  if(changed==='distance'&&!distanceInput.value.trim()){speedInput.value='';activityCalcMode='';}
  // Ao alterar a duração, recupera a origem pelo campo que já contém valor.
  if(changed==='duration'&&!activityCalcMode){
   if(distanceInput.value.trim())activityCalcMode='distance';
   else if(speedInput.value.trim())activityCalcMode='speed';
  }
  if(total>0&&activityCalcMode==='speed'&&speedInput.value.trim()){
   const speed=parsePtNumber(speedInput.value);if(Number.isFinite(speed)&&speed>0)distanceInput.value=decimalText(speed*total/60);
  }else if(total>0&&activityCalcMode==='distance'&&distanceInput.value.trim()){
   const distance=parsePtNumber(distanceInput.value);if(Number.isFinite(distance)&&distance>0)speedInput.value=decimalText(distance/(total/60));
  }
  updateActivityEstimatePreview();
 };
 const updateActivityFields=()=>{const isOther=type.value==='outra';otherWrap.hidden=!isOther;other.disabled=!isOther;if(!isOther)other.value='';equipmentWrap.hidden=environment.value!=='equipment';if(environment.value!=='equipment')equipment.value='';updateActivityEstimatePreview();};
 const persistActivityDraft=()=>{if(!activityStopwatchSession)return;const form=activityModal.querySelector('#activityForm'),draft={};form?.querySelectorAll('input,select,textarea').forEach(field=>{if(field.id)draft[field.id]=field.value;});draft.activityCaloriesEdited=activityModal.querySelector('#activityCalories')?.dataset.userEdited==='true';activityStopwatchSession.draft=draft;persistActivityStopwatch();};
 activityModal.querySelector('#activityForm')?.addEventListener('input',persistActivityDraft);activityModal.querySelector('#activityForm')?.addEventListener('change',persistActivityDraft);
 type.onchange=()=>{updateActivityFields();updateActivityEstimatePreview();persistActivityDraft();};environment.onchange=()=>{updateActivityFields();persistActivityDraft();};updateActivityFields();
 if(activityStopwatchSession)startActivityStopwatchTicker();
 $('#activitySpeed').addEventListener('input',()=>syncActivityMetrics('speed'));
 $('#activityDistance').addEventListener('input',()=>syncActivityMetrics('distance'));
 ['activityHours','activityMinutes'].forEach(id=>$('#'+id).addEventListener('input',()=>syncActivityMetrics('duration')));
 $('#activityCalories').addEventListener('input',()=>{const field=$('#activityCalories');field.dataset.userEdited='true';field.dataset.autoEstimate='false';updateActivityEstimatePreview();});
 $('#activityForm').addEventListener('submit',event=>{
  event.preventDefault();
  const date=$('#activityDate').value,activityDateText=$('#activityDateText'),activityType=type.value,environmentValue=environment.value;
  const hours=Number($('#activityHours').value)||0,minutes=Number($('#activityMinutes').value)||0,durationMinutes=hours*60+minutes;
  const rawDistance=$('#activityDistance').value.trim(),manualDistance=rawDistance?parsePtNumber(rawDistance):null;
  const rawSpeed=$('#activitySpeed').value.trim(),speed=rawSpeed?parsePtNumber(rawSpeed):null;
  const rawCalories=$('#activityCalories').value.trim(),manualCalories=$('#activityCalories').dataset.userEdited==='true'&&rawCalories!==''?Number(rawCalories):null;
  if(!date){showAppToast('Informe uma data válida no formato DD/MM/AAAA.','error');activityDateText?.focus();return;}
  if(activityType==='outra'&&!other.value.trim()){showAppToast('Informe o nome da outra atividade.','error');other.focus();return;}
  if(hours<0||hours>24||minutes<0||minutes>59||durationMinutes<1||durationMinutes>1440){showAppToast('Informe uma duração entre 1 minuto e 24 horas.','error');return;}
  if(rawDistance&&(!Number.isFinite(manualDistance)||manualDistance<=0||manualDistance>500)){showAppToast('A distância deve ser maior que zero e menor ou igual a 500 km.','error');$('#activityDistance').focus();return;}
  if(rawSpeed&&(!Number.isFinite(speed)||speed<=0||speed>100)){showAppToast('Informe uma velocidade entre 0 e 100 km/h.','error');$('#activitySpeed').focus();return;}
  if(manualCalories!==null&&(!Number.isFinite(manualCalories)||manualCalories<0||manualCalories>10000)){showAppToast('Informe calorias entre 0 e 10.000.','error');$('#activityCalories').focus();return;}
  const estimate=estimateFreeActivity(activityType,durationMinutes,speed);
  const distance=manualDistance??estimate.distanceKm;
  const calories=manualCalories??estimate.caloriesActive;
  const name=activityType==='outra'?other.value.trim():activityTypeLabel(activityType);
  const record={id:uid('activity'),date,activityType,name,environment:environmentValue,equipment:environmentValue==='equipment'?equipment.value.trim():'',durationMinutes,durationSeconds:durationMinutes*60,distanceKm:distance,distanceEstimated:false,speedKmh:speed,caloriesActive:calories,caloriesEstimated:manualCalories==null&&estimate.caloriesActive!=null,caloriesMet:estimate.met||null,caloriesEstimateBasis:manualCalories==null?estimate.caloriesEstimateBasis:'user-entered',caloriesEstimateAssumption:manualCalories==null?estimate.assumption:'',weightAtEstimate:estimate.weightKg||null,notes:$('#activityNotes').value.trim()};
  try{
   const nextLog=[...freeActivityLog,record];localStorage.setItem('freeActivityLogV1',JSON.stringify(nextLog));freeActivityLog=nextLog;
  }catch(error){showAppToast('Não foi possível salvar. Verifique o espaço disponível no navegador e tente novamente.','error');return;}
  try{activityStopwatchSession=null;persistActivityStopwatch(true);stopActivityStopwatchTicker();closeActivityModal();renderActivities();renderHome();renderProgress();showAppToast('Atividade salva com sucesso e adicionada ao Progresso.','success');}
  catch(error){console.error('Falha ao atualizar a lista de atividades após salvar:',error);showAppToast('Atividade salva, mas houve um erro ao atualizar a tela. Reabra Atividades Livres.','error');}
 });
 document.querySelectorAll('[data-delete-activity-index]').forEach(button=>button.onclick=()=>{
  const index=Number(button.dataset.deleteActivityIndex),row=freeActivityLog[index];if(!Number.isInteger(index)||!row)return;
  showAppDialog({title:'Excluir atividade?',message:`O registro de ${row.name||activityTypeLabel(row.activityType)} em ${dateLabel(row.date)} será removido.`,confirmLabel:'Excluir',cancelLabel:'Manter',onConfirm:()=>{freeActivityLog.splice(index,1);localStorage.setItem('freeActivityLogV1',JSON.stringify(freeActivityLog));renderActivities();renderHome();renderProgress();showAppToast('Atividade removida.','success');}});
 });
 if(refreshNativeState&&window.NativeBridge&&typeof window.NativeBridge.getGpsTrackingState==='function')window.NativeBridge.getGpsTrackingState();
 startGpsActivityTicker();
 document.querySelectorAll('[data-delete-run-index]').forEach(button=>button.onclick=()=>{
  const index=Number(button.dataset.deleteRunIndex),row=runLog[index];if(!Number.isInteger(index)||!row)return;
  showAppDialog({title:'Excluir corrida antiga?',message:`O registro de ${Number(row.distanceKm).toLocaleString('pt-BR')} km será removido do histórico.`,confirmLabel:'Excluir',cancelLabel:'Manter',onConfirm:()=>{runLog.splice(index,1);localStorage.setItem('runLogV1',JSON.stringify(runLog));renderActivities();renderHome();renderProgress();showAppToast('Corrida removida.','success');}});
 });
}

function photoMarkup(){return prefs.photo?`<img class="profile-photo" id="profilePhotoPreview" src="${prefs.photo}" alt="Foto do perfil">`:`<div class="profile-placeholder" id="profilePhotoPreview">${prefs.gender==='feminino'?'♀':'♂'}</div>`;}

function appSelectMarkup(id,label,value,options){
 const selected=options.find(option=>String(option.value)===String(value))||options[0];
 return `<div class="app-select-field"><span class="app-select-label">${escapeHtml(label)}</span><div class="app-select" data-app-select="${escapeHtml(id)}">
  <input type="hidden" id="${escapeHtml(id)}" value="${escapeHtml(selected?.value??'')}">
  <button type="button" class="app-select-trigger" aria-haspopup="listbox" aria-expanded="false"><span class="app-select-current">${escapeHtml(selected?.label??'')}</span><span class="app-select-chevron">⌄</span></button>
  <div class="app-select-menu" role="listbox" hidden>${options.map(option=>`<button type="button" class="app-select-option ${String(option.value)===String(value)?'selected':''}" role="option" aria-selected="${String(option.value)===String(value)}" data-select-value="${escapeHtml(option.value)}">${escapeHtml(option.label)}</button>`).join('')}</div>
 </div></div>`;
}
function bindAppSelects(){
 document.querySelectorAll('.app-select').forEach(root=>{
  const hidden=root.querySelector('input[type="hidden"]');
  const trigger=root.querySelector('.app-select-trigger');
  const menu=root.querySelector('.app-select-menu');
  root.dataset.selectOwner=root.dataset.appSelect||hidden.id||'home-measure';menu.dataset.selectOwner=root.dataset.selectOwner;
  const close=()=>{menu.hidden=true;trigger.setAttribute('aria-expanded','false');menu.classList.remove('mobile-floating');menu.style.cssText='';if(menu.parentElement===document.body)root.appendChild(menu);};
  trigger.onclick=event=>{
   event.stopPropagation();
   document.querySelectorAll('.app-select-menu').forEach(other=>{if(other!==menu){other.hidden=true;other.classList.remove('mobile-floating');other.style.cssText='';other.parentElement?.querySelector('.app-select-trigger')?.setAttribute('aria-expanded','false');}});
   menu.hidden=!menu.hidden;
   trigger.setAttribute('aria-expanded',String(!menu.hidden));
   if(!menu.hidden && root.closest('.home-measure-select-block') && window.matchMedia('(max-width: 600px)').matches){
    const rect=trigger.getBoundingClientRect();const gap=6;const below=window.innerHeight-rect.bottom-gap-12;const above=rect.top-gap-12;const openAbove=below<180 && above>below;const maxHeight=Math.max(120,Math.min(300,(openAbove?above:below),window.innerHeight*.45));
    document.body.appendChild(menu);menu.classList.add('mobile-floating');menu.style.position='fixed';menu.style.left=`${Math.max(8,Math.min(rect.left,window.innerWidth-rect.width-8))}px`;menu.style.width=`${Math.min(rect.width,window.innerWidth-16)}px`;menu.style.right='auto';menu.style.maxHeight=`${maxHeight}px`;menu.style.top=openAbove?'auto':`${rect.bottom+gap}px`;menu.style.bottom=openAbove?`${window.innerHeight-rect.top+gap}px`:'auto';menu.style.zIndex='9999';
   }else if(!menu.hidden){menu.classList.remove('mobile-floating');menu.style.cssText='';}
  };
  menu.querySelectorAll('[data-select-value]').forEach(option=>option.onclick=()=>{
   hidden.value=option.dataset.selectValue;
   root.querySelector('.app-select-current').textContent=option.textContent;
   menu.querySelectorAll('.app-select-option').forEach(item=>{
    const selected=item===option;
    item.classList.toggle('selected',selected);
    item.setAttribute('aria-selected',String(selected));
   });
   close();
   hidden.dispatchEvent(new Event('change',{bubbles:true}));
  });
 });
 if(!window.__appSelectOutsideHandler){window.__appSelectOutsideHandler=true;document.addEventListener('click',event=>{document.querySelectorAll('.app-select-menu.mobile-floating').forEach(menu=>{if(menu.contains(event.target))return;const owner=document.querySelector(`.app-select[data-select-owner="${menu.dataset.selectOwner}"]`);menu.hidden=true;menu.classList.remove('mobile-floating');menu.style.cssText='';if(owner)owner.appendChild(menu);owner?.querySelector('.app-select-trigger')?.setAttribute('aria-expanded','false');});});document.addEventListener('keydown',event=>{if(event.key==='Escape')document.querySelectorAll('.app-select-menu.mobile-floating').forEach(menu=>{const owner=document.querySelector(`.app-select[data-select-owner="${menu.dataset.selectOwner}"]`);menu.hidden=true;menu.classList.remove('mobile-floating');menu.style.cssText='';if(owner)owner.appendChild(menu);owner?.querySelector('.app-select-trigger')?.setAttribute('aria-expanded','false');});});}
}

function enhanceNativeSelects(scope=document){
 scope.querySelectorAll('select:not([data-native-enhanced])').forEach(select=>{
  if(select.closest('.app-select'))return;
  select.dataset.nativeEnhanced='true';
  const wrapper=document.createElement('div');wrapper.className='native-app-select';
  const parent=select.parentNode;parent.insertBefore(wrapper,select);wrapper.appendChild(select);
  select.classList.add('native-app-select-source');select.setAttribute('aria-hidden','true');select.tabIndex=-1;
  const trigger=document.createElement('button');trigger.type='button';trigger.className='native-app-select-trigger';trigger.setAttribute('aria-haspopup','listbox');trigger.setAttribute('aria-expanded','false');
  const current=document.createElement('span');current.className='native-app-select-current';
  const chevron=document.createElement('span');chevron.className='native-app-select-chevron';chevron.textContent='⌄';trigger.append(current,chevron);
  const menu=document.createElement('div');menu.className='native-app-select-menu';menu.setAttribute('role','listbox');menu.hidden=true;
  const sync=()=>{const option=select.selectedOptions?.[0];current.textContent=option?.textContent?.trim()||'Selecione';trigger.setAttribute('aria-label',`${select.closest('label')?.textContent?.trim()||select.id||'Selecionar'}: ${current.textContent}`);menu.querySelectorAll('[data-native-option]').forEach(btn=>{const active=btn.dataset.nativeOption===select.value;btn.classList.toggle('selected',active);btn.setAttribute('aria-selected',String(active));});};
  const rebuild=()=>{menu.innerHTML='';Array.from(select.options).forEach(option=>{const btn=document.createElement('button');btn.type='button';btn.className='native-app-select-option';btn.dataset.nativeOption=option.value;btn.setAttribute('role','option');btn.disabled=option.disabled;btn.textContent=option.textContent;btn.onclick=()=>{select.value=option.value;select.dispatchEvent(new Event('change',{bubbles:true}));close();};menu.appendChild(btn);});sync();};
  const close=()=>{menu.hidden=true;trigger.setAttribute('aria-expanded','false');};
  trigger.onclick=event=>{event.preventDefault();event.stopPropagation();document.querySelectorAll('.native-app-select-menu').forEach(other=>{if(other!==menu){other.hidden=true;other.parentElement?.querySelector('.native-app-select-trigger')?.setAttribute('aria-expanded','false');}});if(menu.hidden){rebuild();menu.hidden=false;trigger.setAttribute('aria-expanded','true');}else close();};
  select.addEventListener('change',sync);wrapper.append(trigger,menu);sync();
 });
}
function observeNativeSelects(){
 enhanceNativeSelects(document);
 if(!document.body||window.__nativeSelectObserver)return;
 window.__nativeSelectObserver=new MutationObserver(records=>{for(const record of records){record.addedNodes.forEach(node=>{if(node.nodeType===1){if(node.matches?.('select'))enhanceNativeSelects(node.parentNode||document);enhanceNativeSelects(node);}});}});
 window.__nativeSelectObserver.observe(document.body,{childList:true,subtree:true});
 if(!window.__nativeSelectOutsideHandler){window.__nativeSelectOutsideHandler=true;document.addEventListener('click',event=>{if(!event.target.closest('.native-app-select'))document.querySelectorAll('.native-app-select-menu').forEach(menu=>{menu.hidden=true;menu.parentElement?.querySelector('.native-app-select-trigger')?.setAttribute('aria-expanded','false');});});document.addEventListener('keydown',event=>{if(event.key==='Escape')document.querySelectorAll('.native-app-select-menu').forEach(menu=>{menu.hidden=true;menu.parentElement?.querySelector('.native-app-select-trigger')?.setAttribute('aria-expanded','false');});});}
}

function settingsSectionIcon(name){
 const paths={
  profile:'<path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  workout:'<path d="M3 10v4M6 7v10M9 11v2M15 11v2M18 7v10M21 10v4M6 12h12"/>',
  generator:'<path d="m12 3 1.7 5.3L19 10l-5.3 1.7L12 17l-1.7-5.3L5 10l5.3-1.7L12 3Z"/><path d="m19 15 .8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15Z"/>',
  appearance:'<path d="M12 3a9 9 0 1 0 0 18h1.2a2 2 0 0 0 1.6-3.2 1.8 1.8 0 0 1 1.4-2.9H18a3 3 0 0 0 3-3c0-5-4-8.9-9-8.9Z"/><circle cx="7.5" cy="11" r="1"/><circle cx="10" cy="7.5" r="1"/><circle cx="15" cy="7.5" r="1"/>',
  data:'<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v6c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 11v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6"/>',
  navigation:'<path d="M4 6h16M4 12h16M4 18h16"/><circle cx="7" cy="6" r="1"/><circle cx="17" cy="12" r="1"/><circle cx="10" cy="18" r="1"/>',
  watch:'<rect x="7" y="7" width="10" height="10" rx="2"/><path d="M9 7V3.5h6V7M9 17v3.5h6V17M10 11h4M10 13.5h4"/>'
 };
 return `<span class="settings-section-icon"><svg viewBox="0 0 24 24" aria-hidden="true">${paths[name]||paths.data}</svg></span>`;
}
function settingsPanel(name,title,content){return `<section class="view-card settings-panel settings-panel-${name}"><h3 class="settings-panel-title">${settingsSectionIcon(name)}<span>${title}</span></h3><div class="settings-panel-content">${content}</div></section>`;}
function renderSettings(){
 if(GOOGLE_DRIVE_BACKUP_ENABLED && driveClientId())loadGoogleIdentityServices().catch(()=>{});
 const bmi=bmiValue();
 const birthDate=String(prefs.birthDate||'');
 const age=profileAge();
 const profileMeasureFields=PROFILE_MEASURE_KEYS.map(([key,label])=>`<label><span>${label}</span><input type="text" inputmode="decimal" data-profile-measure="${key}" value="${Number(bodyMeasures[key])>0?String(Number(bodyMeasures[key])).replace('.',','):''}" placeholder="Ex.: 35,5"></label>`).join('');
 const profileMeasureSummary=PROFILE_MEASURE_KEYS.filter(([key])=>Number(bodyMeasures[key])>0).map(([key,label])=>`<div class="stat"><strong>${Number(bodyMeasures[key]).toLocaleString('pt-BR',{maximumFractionDigits:1})} cm</strong><span>${label}</span></div>`).join('');
 const bodySummary=`<div class="profile-body-summary"><div class="stat-grid"><div class="stat"><strong>${Number(bodyProfile.weight)>0?fmtKg(bodyProfile.weight):'—'}</strong><span>Peso inicial</span></div><div class="stat"><strong>${bmi===null?'—':bmi.toFixed(1).replace('.',',')}</strong><span>IMC · ${bmiLabel(bmi)}</span></div><div class="stat"><strong>${Number(bodyProfile.height)>0?`${Number(bodyProfile.height).toLocaleString('pt-BR')} cm`:'—'}</strong><span>Altura</span></div><div class="stat"><strong>${age!=null?`${age} anos`:'—'}</strong><span>Idade</span></div></div>${birthDate?`<p class="note profile-birth-summary">Nascimento: ${dateLabel(birthDate)}</p>`:''}${profileMeasureSummary?`<h4>Medidas iniciais</h4><div class="stat-grid">${profileMeasureSummary}</div>`:'<p class="note">Nenhuma medida corporal inicial foi informada.</p>'}<p class="note">Estes dados formam sua referência inicial (semana 1). Os próximos registros devem ser feitos pelos cards da tela inicial.</p><div class="profile-body-status-actions"><span class="profile-saved-status"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 4 4L19 6"/></svg>Dados iniciais salvos</span><button class="primary-btn profile-edit-body-btn" id="editBodyProfile" type="button" aria-label="Corrigir dados iniciais" title="Corrigir dados iniciais"><span>Corrigir dados iniciais</span></button></div></div>`;
 const bodyEditForm=`<div class="profile-body-edit-form"><div class="form-grid"><label><span>Peso atual (kg)</span><input id="weightInput" type="text" inputmode="decimal" value="${bodyProfile.weight?String(bodyProfile.weight).replace('.',','):''}" placeholder="Ex.: 82,5"></label><label><span>Altura (cm)</span><input id="heightInput" type="text" inputmode="decimal" value="${bodyProfile.height||''}" placeholder="Ex.: 175"></label><div class="profile-birth-date-field"><span>Data de nascimento</span><input id="birthDateInput" type="hidden" value="${escapeHtml(birthDate)}"><div class="app-date-control"><input id="birthDateInputText" class="app-date-text" type="text" inputmode="numeric" autocomplete="off" maxlength="10" placeholder="DD/MM/AAAA" aria-label="Data de nascimento" value="${dateInputDisplay(birthDate)}"><button type="button" id="birthDateTrigger" class="app-date-trigger app-date-icon-trigger" aria-label="Abrir calendário da data de nascimento" title="Abrir calendário"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="16" rx="2"/><path d="M7.5 3v4M16.5 3v4M3.5 9.5h17M7.5 13h2M12 13h2M16.5 13h.1M7.5 16.5h2M12 16.5h2"/></svg></button></div></div></div><div class="profile-current-measures"><div><strong>Medidas atuais</strong><p class="note">Preencha as medidas que deseja acompanhar. Os campos em branco não alteram valores já salvos.</p></div><div class="measurement-form profile-measurement-form">${profileMeasureFields}</div></div><button class="primary-btn" id="saveBodyProfile" type="button">Salvar dados iniciais</button><p class="note">A idade será calculada automaticamente pela data de nascimento. O IMC é um indicador geral e não avalia sozinho a composição corporal.</p></div>`;
 const displayNameEditing=!String(prefs.displayName||'').trim()||localStorage.getItem('displayNameEditingV1')==='true';
 const displayNameContent=`<div class="profile-name-field"><label for="displayNameInput">Como gostaria de ser chamado?</label>${displayNameEditing?`<div class="profile-name-entry"><input id="displayNameInput" type="text" maxlength="32" autocomplete="given-name" value="${escapeHtml(prefs.displayName||'')}" aria-label="Nome de preferência"><button class="primary-btn profile-name-action" id="saveDisplayName" type="button" aria-label="Salvar nome" title="Salvar"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 4 4L19 6"/></svg></button></div>`:`<div class="profile-name-entry profile-name-entry-saved"><div class="profile-name-value">${escapeHtml(prefs.displayName)}</div><button class="primary-btn profile-name-action" id="editDisplayName" type="button" aria-label="Editar nome" title="Editar"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14 5 5 5M4 20l4.2-.8L19 8.4 15.6 5 4.8 15.8 4 20Z"/></svg></button></div>`}<p class="note">Esse nome será usado na saudação da tela inicial.</p></div>`;
 const profileIdentityContent=`<div class="profile-row"><div class="profile-avatar">${photoMarkup()}</div><div class="profile-photo-actions"><div class="photo-source-actions"><button type="button" id="takeProfilePhoto" class="setting-btn">Tirar foto</button><button type="button" id="chooseProfilePhoto" class="setting-btn">Galeria</button></div><input id="profileCameraInput" type="file" accept="image/*" capture="user" class="visually-hidden"><input id="profileGalleryInput" type="file" accept="image/*" class="visually-hidden">${prefs.photo?'<button id="removePhoto" type="button" class="danger-btn">Remover foto</button>':''}<p class="note">Use a câmera ou escolha uma imagem da galeria.</p></div></div><div class="setting-row setting-inline-control"><div><strong>Zoom da foto</strong><p>Ajuste em incrementos de 5%.</p></div><div class="setting-actions"><button class="setting-btn" id="photoZoomDown" type="button" aria-label="Diminuir zoom da foto">−</button><strong id="photoZoomValue">${Math.round((Number(prefs.photoZoom)||1.12)*100)}%</strong><button class="setting-btn" id="photoZoomUp" type="button" aria-label="Aumentar zoom da foto">＋</button></div></div><div class="setting-row setting-inline-control"><div><strong>Gênero</strong><p>Usado nas estimativas e para exibir fotos masculinas ou femininas nos exercícios que já têm as duas versões revisadas.</p></div><div class="segmented"><button data-gender="masculino" class="${prefs.gender==='masculino'?'selected':''}">Masculino</button><button data-gender="feminino" class="${prefs.gender==='feminino'?'selected':''}">Feminino</button></div></div>`;
 const appearanceContent=`<div class="setting-row setting-inline-control"><div><strong>Tema do aplicativo</strong><p>Escolha entre claro e escuro.</p></div><div class="segmented"><button data-theme-choice="light" class="${prefs.theme==='light'?'selected':''}">Claro</button><button data-theme-choice="dark" class="${prefs.theme==='dark'?'selected':''}">Escuro</button></div></div><div class="setting-row setting-inline-control color-row"><div><strong>Cor principal</strong><p>Cor dos destaques e botões.</p></div><div class="swatches">${Object.entries({blue:'#55a8ff',green:'#35d49a',purple:'#b18aff',orange:'#ff9c53',red:'#ff4655'}).map(([name,color])=>`<button class="swatch ${prefs.accent===name?'selected':''}" data-accent="${name}" style="--swatch:${color}" aria-label="Cor ${name}" title="${name}"></button>`).join('')}</div></div><div class="setting-row setting-inline-control"><div><strong>Tamanho dos textos</strong><p>Ajuste de 100% a 150%, em incrementos de 5%. O padrão inicial é 125% e você pode personalizar.</p></div><div class="setting-actions"><button class="setting-btn" id="fontDown" type="button" aria-label="Diminuir tamanho do texto" ${fontScale<=1?'disabled':''}>A−</button><strong id="fontScaleValue">${Math.round(fontScale*100)}%</strong><button class="setting-btn" id="fontUp" type="button" aria-label="Aumentar tamanho do texto" ${fontScale>=1.5?'disabled':''}>A＋</button></div></div>`;
 const savedDriveClientId=escapeHtml(driveClientId());
 const driveFrequencyValue=driveFrequency();
 const savedDriveAccountEmail=driveAccountEmail();
 const dataContent=`<div class="setting-row"><div><strong>Redefinir progresso</strong><p>Apaga treinos concluídos, séries, cargas, peso, medidas e histórico de atividades.</p></div><button class="danger-btn" id="resetProgress">Zerar</button></div><div class="backup-actions"><button class="setting-btn" type="button" id="exportLocalBackup">Exportar backup</button><button class="setting-btn" type="button" id="importLocalBackup">Importar backup</button></div><input id="localBackupFile" type="file" accept=".json,application/json" class="visually-hidden"><p class="note">O backup local inclui os dados e registros armazenados neste aparelho.</p>`;
 const footerOrder=[...footerMenus,...FOOTER_MODULES.map(item=>item.view).filter(view=>!footerMenus.includes(view))];
 const footerNavigationContent=`<p class="note">Escolha quais módulos aparecem nos atalhos rápidos. Use as setas para definir a ordem de exibição. Os demais continuam disponíveis no Menu Principal.</p><div class="footer-menu-options">${footerOrder.map(view=>{const item=FOOTER_MODULES.find(entry=>entry.view===view);const selectedIndex=footerMenus.indexOf(view);return `<div class="footer-menu-row"><label class="footer-menu-option"><input type="checkbox" data-footer-view="${item.view}" ${selectedIndex>=0?'checked':''}><span>${item.label}</span></label><div class="footer-menu-reorder"><button type="button" data-footer-move="${item.view}" data-delta="-1" ${selectedIndex<=0?'disabled':''} aria-label="Mover ${item.label} para cima" title="Mover para cima">↑</button><button type="button" data-footer-move="${item.view}" data-delta="1" ${selectedIndex<0||selectedIndex===footerMenus.length-1?'disabled':''} aria-label="Mover ${item.label} para baixo" title="Mover para baixo">↓</button></div></div>`;}).join('')}</div><p class="note">A foto do cabeçalho permanece como acesso direto ao Perfil.</p>`;
  const watchPanel=window.NativeBridge&&typeof window.NativeBridge.checkConnectedWearables==='function'
   ?settingsPanel('watch','Meu Treino Watch',`<div class="setting-row"><div><strong id="watchConnectionTitle">Wear OS</strong><p id="watchConnectionStatus" role="status">Verifique a conexão com seu relógio Wear OS.</p></div><button class="setting-btn" type="button" id="checkWatchConnection">Verificar</button></div>${inlineMoreDetailsMarkup('watch-more-details','Conecte seu relógio ao Wear OS para acompanhar treinos e atividades monitoradas.', '<p class="note">No relógio, você pode acompanhar o treino do dia, concluir séries, usar o cronômetro de descanso e registrar atividades com GPS pelo celular pareado.</p><p class="note">O botão Verificar consulta a conexão com o relógio. Para sincronizar, mantenha o celular e o relógio pareados e conectados.</p>')}`)
   :'';
 extraView.innerHTML=`<div class="view-heading"><small>PREFERÊNCIAS</small><h2>Perfil e ajustes</h2><p>Seus dados, preferências e atalhos rápidos.</p></div>${settingsPanel('profile','Perfil',displayNameContent+profileIdentityContent+'<div class="profile-body-section"><h3>Dados corporais</h3>'+ (bodyProfileEditing?bodyEditForm:bodySummary) + '</div>')}${settingsPanel('navigation','Atalhos rápidos',footerNavigationContent)}${settingsPanel('appearance','Aparência',appearanceContent)}${watchPanel}${settingsPanel('data','Dados e backup',dataContent)}`;
 updateDriveAccountUI();
 bindAppSelects();
 document.querySelectorAll('[data-footer-view]').forEach(input=>input.addEventListener('change',()=>{
  const view=input.dataset.footerView;const next=new Set(footerMenus);
  if(input.checked){if(!next.has(view))footerMenus.push(view);}
  else{if(next.size<=1){input.checked=true;showAppToast('Mantenha pelo menos um atalho rápido.');return;}footerMenus=footerMenus.filter(item=>item!==view);}
  saveFooterMenus();renderSettings();
 }));
 document.querySelectorAll('[data-footer-move]').forEach(button=>button.onclick=()=>{
  const index=footerMenus.indexOf(button.dataset.footerMove),target=index+Number(button.dataset.delta);
  if(index<0||target<0||target>=footerMenus.length)return;
  [footerMenus[index],footerMenus[target]]=[footerMenus[target],footerMenus[index]];
  saveFooterMenus();renderSettings();
 });
 const bindProfileClick=(selector,handler)=>{const element=$(selector);if(element)element.onclick=handler;};
 window.handleWearConnectionStatus=raw=>{
  let result;try{result=typeof raw==='string'?JSON.parse(raw):raw;}catch{return;}
  const status=$('#watchConnectionStatus'),title=$('#watchConnectionTitle');
  if(!status)return;
  if(result?.error){status.textContent='Não foi possível consultar o relógio. Confira se o Google Play Services está atualizado.';title&&(title.textContent='Conexão indisponível');return;}
  const devices=Array.isArray(result?.devices)?result.devices:[];
  if(!devices.length){
   status.textContent='Nenhum relógio Wear OS conectado no momento. Confira se o Wear OS está ligado, pareado e com Bluetooth/Wi-Fi ativos.';
   if(title)title.textContent='Relógio não conectado';
   return;
  }
  status.textContent=devices.map(device=>String(device.name||'Wear OS')).join(', ')+' · disponível agora';
  if(title)title.textContent='Wear OS disponível';
 };
 bindProfileClick('#checkWatchConnection',()=>{
  const status=$('#watchConnectionStatus');
  if(status)status.textContent='Procurando relógios conectados…';
  try{window.NativeBridge.checkConnectedWearables();}
  catch(error){if(status)status.textContent='Não foi possível consultar o relógio agora.';}
 });
 bindProfileClick('#saveDisplayName',()=>{const input=$('#displayNameInput');if(!input)return;const name=input.value.trim().slice(0,32);if(!name){showAppToast('Informe como gostaria de ser chamado.','error');input.focus();return;}prefs.displayName=name;localStorage.removeItem('displayNameEditingV1');savePrefs();renderSettings();renderHome();showAppToast('Nome de preferência salvo.','success');});
 bindProfileClick('#editDisplayName',()=>{localStorage.setItem('displayNameEditingV1','true');renderSettings();$('#displayNameInput')?.focus();});
 bindDateTextInput(extraView,'birthDateInputText','birthDateInput');
 $('#birthDateTrigger')?.addEventListener('click',showBirthDatePicker);
 const saveBodyButton=$('#saveBodyProfile');if(saveBodyButton)saveBodyButton.onclick=()=>{
  const height=parsePtNumber($('#heightInput').value),weight=parsePtNumber($('#weightInput').value),dob=$('#birthDateInput').value.trim(),birthText=$('#birthDateInputText');
  if(birthText?.value.trim()&&!dob){showAppToast('Digite uma data de nascimento válida no formato DD/MM/AAAA.','error');birthText.focus();return;}
  if(!Number.isFinite(height)||height<80||height>250||!Number.isFinite(weight)||weight<20||weight>350){showAppToast('Informe altura entre 80 e 250 cm e peso entre 20 e 350 kg.','error');return;}
  const derivedAge=dob?ageFromBirthDate(dob):null;
  if(dob&&(!Number.isInteger(derivedAge)||derivedAge<13||derivedAge>110)){showAppToast('Confira a data de nascimento. A idade deve estar entre 13 e 110 anos.','error');return;}
  const updatedMeasures={...bodyMeasures};
  for(const [key,label] of PROFILE_MEASURE_KEYS){const input=$(`[data-profile-measure="${key}"]`);const raw=input?.value.trim()||'';if(!raw)continue;const value=parsePtNumber(raw);if(!Number.isFinite(value)||value<10||value>250){showAppToast(`Informe um valor válido para ${label}, entre 10 e 250 cm.`,'error');return;}updatedMeasures[key]=value;}
  bodyProfile={...bodyProfile,height,weight};bodyMeasures=updatedMeasures;prefs.birthDate=dob;if(derivedAge!==null)prefs.age=derivedAge;else delete prefs.age;
  bodyProfileEditing=false;localStorage.setItem('bodyProfileEditV1','false');savePrefs();saveBody();saveBodyMeasures();saveInitialProgressBaseline();renderSettings();renderHome();showAppToast('Dados iniciais salvos e registrados na semana 1.','success');
 };
 const editBody=$('#editBodyProfile');if(editBody)editBody.onclick=()=>{bodyProfileEditing=true;localStorage.setItem('bodyProfileEditV1','true');renderSettings();};
 document.querySelectorAll('[data-gender]').forEach(btn=>btn.onclick=()=>{prefs.gender=btn.dataset.gender;savePrefs();renderSettings();refreshGenderExerciseImages();renderProfileTopButton();});
 document.querySelectorAll('[data-theme-choice]').forEach(btn=>btn.onclick=()=>{prefs.theme=btn.dataset.themeChoice;savePrefs();applyAppearance();renderSettings();});
 document.querySelectorAll('[data-accent]').forEach(btn=>btn.onclick=()=>{prefs.accent=btn.dataset.accent;savePrefs();applyAppearance();renderSettings();});
 bindProfileClick('#fontDown',()=>changeFont(-.05));bindProfileClick('#fontUp',()=>changeFont(.05));
 bindProfileClick('#photoZoomDown',()=>changePhotoZoom(-.05));bindProfileClick('#photoZoomUp',()=>changePhotoZoom(.05));
 bindProfileClick('#takeProfilePhoto',()=>$('#profileCameraInput')?.click());bindProfileClick('#chooseProfilePhoto',()=>$('#profileGalleryInput')?.click());
 const cameraInput=$('#profileCameraInput'),galleryInput=$('#profileGalleryInput');if(cameraInput)cameraInput.onchange=handleProfilePhoto;if(galleryInput)galleryInput.onchange=handleProfilePhoto;
 const removePhoto=$('#removePhoto');if(removePhoto)removePhoto.onclick=()=>{prefs.photo='';savePrefs();renderSettings();renderHome();};
 bindProfileClick('#exportLocalBackup',exportLocalBackup);
 bindProfileClick('#importLocalBackup',()=>{if(window.NativeBridge&&typeof window.NativeBridge.importBackup==='function')window.NativeBridge.importBackup();else $('#localBackupFile')?.click();});
 const backupInput=$('#localBackupFile');if(backupInput)backupInput.onchange=event=>{const file=event.target.files?.[0];if(!file)return;if(file.size>25*1024*1024){showAppToast('O arquivo de backup excede 25 MB.','error');event.target.value='';return;}const reader=new FileReader();reader.onload=()=>applyLocalBackupText(String(reader.result||''));reader.onerror=()=>showAppToast('Não foi possível ler o arquivo de backup.','error');reader.readAsText(file);event.target.value='';};
 bindProfileClick('#saveDriveOAuthClientId',()=>{
  const value=String($('#driveOAuthClientId')?.value||'').trim();
  if(value&&!value.endsWith('.apps.googleusercontent.com')){showAppToast('Confira o ID do cliente OAuth fornecido pelo Google.','error');return;}
  if(value)localStorage.setItem('googleDriveOAuthClientIdV1',value);else localStorage.removeItem('googleDriveOAuthClientIdV1');
  driveAccessToken='';driveAccessTokenExpiresAt=0;
  localStorage.removeItem('googleDriveAccountEmailV1');localStorage.removeItem('googleDriveAccountSubV1');
  localStorage.removeItem('googleDriveBackupLastAtV1');localStorage.removeItem('googleDriveBackupPendingV1');localStorage.removeItem('googleDriveBackupSaltV1');
  updateDriveAccountUI();renderSettings();showAppToast(value?'Configuração do Google salva neste aparelho.':'ID do Google removido.','success');
 });
 const frequencySelect=$('#driveBackupFrequency');if(frequencySelect)frequencySelect.onchange=()=>{localStorage.setItem('googleDriveBackupFrequencyV1',frequencySelect.value);showAppToast(frequencySelect.value==='manual'?'Backup automático desativado.':'Frequência do backup atualizada.','success');};
 const rememberKey=$('#driveRememberKey');if(rememberKey)rememberKey.onchange=()=>{localStorage.setItem('googleDriveRememberKeyV1',rememberKey.checked?'true':'false');if(!rememberKey.checked){driveCachedCryptoKey=null;driveCachedCryptoSalt='';openDriveKeyDatabase().then(db=>new Promise((resolve,reject)=>{const req=db.transaction(DRIVE_KEY_STORE,'readwrite').objectStore(DRIVE_KEY_STORE).delete('primary');req.onsuccess=()=>resolve();req.onerror=()=>reject(req.error);}).finally(()=>db.close())).catch(()=>{});}};
 bindProfileClick('#connectGoogleDrive',async()=>{try{const switching=Boolean(driveAccountEmail());driveSetStatus(switching?'Escolha a conta Google que deseja usar…':'Escolha a conta Google para conectar…');const file=await connectGoogleDrive({forceSelectAccount:true});renderSettings();showAppToast(file?'Google Drive conectado. Backup encontrado.':'Google Drive conectado. Faça seu primeiro backup.','success');}catch(error){driveSetStatus(error.message,'error');showAppToast(error.message,'error');}});
 bindProfileClick('#disconnectGoogleDrive',()=>showAppDialog({title:'Desconectar conta Google?',message:'A conta será desvinculada deste aparelho e, quando houver um token ativo, a permissão do aplicativo será revogada. A cópia privada já armazenada no Google Drive não será apagada.',confirmLabel:'Desconectar',cancelLabel:'Cancelar',onConfirm:async()=>{try{const result=await disconnectGoogleDrive();renderSettings();showAppToast(result.revoked?'Conta desconectada e permissão revogada.':'Conta desvinculada neste aparelho. Para confirmar a revogação, remova o Meu Treino em Segurança > Conexões de terceiros. ',result.revoked?'success':'info');}catch(error){driveSetStatus(error.message,'error');showAppToast(error.message,'error');}}}));
 bindProfileClick('#driveBackupNow',async()=>{try{driveSetStatus('Preparando e criptografando seus dados…');await requestDriveAccessToken();await performDriveBackup();}catch(error){driveSetStatus(error.message,'error');showAppToast(error.message,'error');}});
 bindProfileClick('#driveRestoreNow',async()=>{try{driveSetStatus('Buscando a cópia privada…');await requestDriveAccessToken();await restoreGoogleDriveBackup();}catch(error){driveSetStatus(error.message,'error');showAppToast(error.message,'error');}});
 bindProfileClick('#resetProgress',()=>showAppDialog({title:'Apagar dados de progresso?',message:'Esta ação remove treinos concluídos, registros individuais das séries, cargas, peso, medidas e dados corporais salvos neste aparelho. Essa operação não pode ser desfeita.',confirmLabel:'Apagar dados',cancelLabel:'Cancelar',onConfirm:()=>{completed=[];checks={};exerciseLoads={};setDetails={};activityStopwatchSession=null;persistActivityStopwatch(true);stopActivityStopwatchTicker();workoutStopwatchSession=null;persistWorkoutStopwatch();stopWorkoutStopwatchTicker();cardioStopwatchSession=null;persistCardioStopwatch();stopCardioStopwatchTicker();weightLog=[];measureLog=[];activityLog=[];runLog=[];freeActivityLog=[];dietConsumptionLog={};bodyProfile={height:0,weight:0};bodyMeasures={};bodyProfileEditing=true;localStorage.setItem('bodyProfileEditV1','true');localStorage.removeItem('initialBodyBaselineV1');localStorage.removeItem('dietConsumptionLogV1');localStorage.removeItem('bodyMeasuresV1');localStorage.removeItem('doneDays');localStorage.removeItem('sets');localStorage.removeItem('exerciseLoadsV3');localStorage.removeItem('measureLogV1');localStorage.removeItem('bodyProgressCloseLedgerV1');localStorage.removeItem('setDetailsV1');saveChecks();saveLoads();saveSetDetails();saveBody();localStorage.setItem('weightLogV3','[]');localStorage.setItem('activityLogV1','[]');localStorage.setItem('runLogV1','[]');localStorage.setItem('freeActivityLogV1','[]');renderSettings();showAppToast('Dados de progresso apagados.','success');}}));
 enhanceNativeSelects(extraView);
}

function setFontScale(value){fontScale=Math.round(Math.min(1.5,Math.max(1,Number(value)||1.25))*20)/20;localStorage.setItem('fontScale',String(fontScale));document.documentElement.style.setProperty('--font-scale',String(fontScaleToInternalScale(fontScale)));renderSettings();}
function changeFont(delta){setFontScale(fontScale+delta);}
function changePhotoZoom(delta){prefs.photoZoom=Math.min(2,Math.max(1,Math.round(((Number(prefs.photoZoom)||1.12)+delta)*100)/100));savePrefs();renderSettings();}
function handleProfilePhoto(event){
 const file=event.target.files?.[0];if(!file)return;
 if(!file.type.startsWith('image/')){showAppToast('Selecione um arquivo de imagem.');return;}
 if(file.size>10*1024*1024){showAppToast('Escolha uma imagem de até 10 MB.');return;}
 const reader=new FileReader();reader.onload=()=>{const img=new Image();img.onload=()=>{const max=900,scale=Math.min(1,max/Math.max(img.width,img.height));const canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(img.width*scale));canvas.height=Math.max(1,Math.round(img.height*scale));const ctx=canvas.getContext('2d',{alpha:false});ctx.fillStyle='#182232';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0,canvas.width,canvas.height);prefs.photo=canvas.toDataURL('image/jpeg',0.86);savePrefs();renderSettings();renderHome();};img.onerror=()=>showAppToast('Não foi possível abrir a imagem.');img.src=reader.result;};reader.onerror=()=>showAppToast('Não foi possível ler o arquivo.');reader.readAsDataURL(file);
}

function selectIds(ids){return ids.map(id=>CATALOG_BY_ID[id]).filter(Boolean);}
function workoutFromCatalog(id,name,sub,focus,catalogIds,goal,level){
 const configs={
  hipertrofia:{series:level==='iniciante'?3:4,reps:'8–12',rest:'60–90 s'},
  emagrecimento:{series:3,reps:'10–15',rest:'60–75 s'},
  forca:{series:level==='avancado'?5:4,reps:'5–8',rest:'120–180 s'},
  condicionamento:{series:2,reps:'12–15',rest:'30–60 s'},
  saude:{series:2,reps:'10–12',rest:'60–90 s'}
 };
 const cfg=configs[goal]||configs.saude;
 const items=selectIds(catalogIds).map((c,i)=>({uid:uid(`g${id}`),name:c.name,series:c.kind==='cardio'?1:Number(prefs.series)||3,reps:defaultCatalogReps(c),muscle:c.muscle,rest:exerciseRestLabel(c),tip:c.tip,image:c.image,kind:c.kind,equipment:c.equipment,equipmentGroup:c.equipmentGroup,secondary:c.secondary,difficulty:c.difficulty,catalogId:c.id,individual:false}));
 return day(id,name,sub,focus,items,goal==='emagrecimento'?'#ff9c53':goal==='hipertrofia'?'#55a8ff':goal==='forca'?'#ff4655':goal==='condicionamento'?'#35d49a':'#b18aff');
}

function closeAppDialog(modal){
 if(!modal)return;
 modal.classList.remove('is-visible');
 setTimeout(()=>modal.remove(),160);
}

/* v1.25.3 — rolagem natural dos popups com teclado, sem comprimir tipografia ou ações. */
(function installAppModalViewportManager(){
 const root=document.documentElement;
 let frame=0;
 const fieldSelector='input, textarea, select, [contenteditable="true"]';
 const modalNodes=()=>[...document.querySelectorAll('.app-modal')].filter(node=>node.isConnected&&!node.classList.contains('closing'));
 const topModal=()=>modalNodes().at(-1)||null;
 const update=()=>{
  frame=0;
  const viewport=window.visualViewport;
  const visibleHeight=Math.max(180,Math.round(viewport?.height||window.innerHeight||600));
  const dialogs=modalNodes();
  const active=dialogs.at(-1)||null;
  // Mantém qualquer popup aberto depois de outro na camada visual superior.
  // É essencial para os seletores/pesquisas acionados dentro de outros modais.
  dialogs.forEach((node,index)=>node.style.setProperty('z-index',String(80+(index*10)),'important'));
  const layoutHeight=Math.max(window.innerHeight||0,root.clientHeight||0);
  const focusedField=active?.contains(document.activeElement)&&document.activeElement?.matches?.(fieldSelector);
  const keyboardOpen=Boolean(viewport&&layoutHeight-visibleHeight>145&&focusedField);
  root.classList.toggle('app-modal-open',dialogs.length>0);
  root.classList.toggle('app-modal-keyboard-open',keyboardOpen);
  dialogs.forEach(node=>node.classList.toggle('keyboard-open',keyboardOpen&&node===active));
  if(keyboardOpen&&document.activeElement)requestAnimationFrame(()=>revealFocusedField(document.activeElement));
 };
 const schedule=()=>{if(!frame)frame=requestAnimationFrame(update);};
 const revealFocusedField=field=>{
  if(!field?.isConnected)return;
  const modal=field.closest('.app-modal');if(!modal)return;
  const viewport=window.visualViewport;
  const visibleTop=Math.max(0,Math.round(viewport?.offsetTop||0))+8;
  const visibleBottom=Math.min(window.innerHeight||Infinity,(viewport?.offsetTop||0)+(viewport?.height||window.innerHeight||0))-18;
  const scrollers=[];let node=field.parentElement;
  while(node&&node!==modal){
   const style=getComputedStyle(node);
   if((style.overflowY==='auto'||style.overflowY==='scroll')&&node.scrollHeight>node.clientHeight+8)scrollers.push(node);
   node=node.parentElement;
  }
  const sheet=field.closest('.modal-sheet');
  if(sheet&&!scrollers.includes(sheet))scrollers.push(sheet);
  if(!scrollers.length)scrollers.push(modal);
  // Try the closest scroll region first, then the sheet, so nested forms stay usable.
  for(const scroller of scrollers){
   const fieldRect=field.getBoundingClientRect(),area=scroller.getBoundingClientRect();
   const topLimit=Math.max(area.top+8,visibleTop);
   const bottomLimit=Math.min(area.bottom-8,visibleBottom);
   let delta=0;
   if(fieldRect.bottom>bottomLimit)delta=fieldRect.bottom-bottomLimit;
   else if(fieldRect.top<topLimit)delta=fieldRect.top-topLimit;
   if(Math.abs(delta)>2)scroller.scrollBy({top:delta,behavior:'auto'});
  }
 };
 window.addEventListener('resize',schedule,{passive:true});
 window.visualViewport?.addEventListener('resize',schedule,{passive:true});
 window.visualViewport?.addEventListener('scroll',schedule,{passive:true});
 document.addEventListener('focusin',event=>{
  const field=event.target?.closest?.(fieldSelector);if(!field)return;
  schedule();
  // Aguarda o Android abrir/estabilizar o teclado e só então rola o campo para a área visível.
  setTimeout(()=>revealFocusedField(field),180);
  setTimeout(()=>{schedule();revealFocusedField(field);},420);
 });
 document.addEventListener('focusout',()=>setTimeout(schedule,120));
 document.addEventListener('keydown',event=>{
  if(event.key!=='Tab')return;
  const modal=topModal();if(!modal)return;
  const focusable=[...modal.querySelectorAll('button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),a[href],[tabindex]:not([tabindex="-1"])')]
   .filter(element=>element.getClientRects().length&&!element.closest('[hidden]'));
  if(!focusable.length)return;
  const first=focusable[0],last=focusable[focusable.length-1];
  if(event.shiftKey&&(document.activeElement===first||!modal.contains(document.activeElement))){event.preventDefault();last.focus();}
  else if(!event.shiftKey&&(document.activeElement===last||!modal.contains(document.activeElement))){event.preventDefault();first.focus();}
 },true);
 if(document.body){new MutationObserver(schedule).observe(document.body,{childList:true,subtree:true});}
 update();
})();
function showAppDialog({title,message,confirmLabel='Entendi',cancelLabel='',onConfirm=null,onCancel=null}){
 const modal=document.createElement('div');
 modal.className='app-modal app-dialog-overlay';
 modal.setAttribute('role','presentation');
 modal.innerHTML=`<section class="modal-sheet app-dialog-sheet" role="dialog" aria-modal="true" aria-label="${escapeHtml(title)}">
  <div class="modal-head"><div><small>MEU TREINO</small><h2>${escapeHtml(title)}</h2></div><button type="button" class="modal-close" aria-label="Fechar">×</button></div>
  <p class="app-dialog-message">${escapeHtml(message)}</p>
  <div class="app-dialog-actions">${cancelLabel?`<button type="button" class="app-dialog-cancel">${escapeHtml(cancelLabel)}</button>`:''}<button type="button" class="primary-btn app-dialog-confirm">${escapeHtml(confirmLabel)}</button></div>
 </section>`;
 document.body.append(modal);
 requestAnimationFrame(()=>modal.classList.add('is-visible'));
 const finish=()=>closeAppDialog(modal);
 modal.querySelector('.modal-close').onclick=finish;
 modal.querySelector('.app-dialog-cancel')?.addEventListener('click',()=>{finish();if(onCancel)onCancel();});
 modal.querySelector('.app-dialog-confirm').onclick=()=>{finish();if(onConfirm)onConfirm();};
 modal.addEventListener('click',event=>{if(event.target===modal)finish();});
 const onKey=event=>{if(event.key==='Escape'){finish();document.removeEventListener('keydown',onKey);}};
 document.addEventListener('keydown',onKey);
 modal.querySelector('.app-dialog-confirm').focus();
}

function showTextInputDialog({title,message,value='',placeholder='Digite aqui',confirmLabel='Salvar',maxLength=70,onSave}){
 const modal=document.createElement('div');
 modal.className='app-modal app-dialog-overlay';
 modal.innerHTML=`<section class="modal-sheet app-dialog-sheet" role="dialog" aria-modal="true" aria-label="${escapeHtml(title)}">
  <div class="modal-head"><div><small>MEU TREINO</small><h2>${escapeHtml(title)}</h2></div><button type="button" class="modal-close" aria-label="Fechar">×</button></div>
  <p class="app-dialog-message">${escapeHtml(message)}</p>
  <input class="app-dialog-input" id="appTextInput" type="text" maxlength="${Math.max(1,Math.min(70,Number(maxLength)||70))}" value="${escapeHtml(value)}" placeholder="${escapeHtml(placeholder)}">
  <div class="app-dialog-actions"><button type="button" class="app-dialog-cancel">Cancelar</button><button type="button" class="primary-btn app-dialog-confirm">${escapeHtml(confirmLabel)}</button></div>
 </section>`;
 document.body.append(modal);requestAnimationFrame(()=>modal.classList.add('is-visible'));
 const finish=()=>closeAppDialog(modal);
 modal.querySelector('.modal-close').onclick=finish;
 modal.querySelector('.app-dialog-cancel').onclick=finish;
 const input=modal.querySelector('#appTextInput');
 const save=()=>{const value=input.value.trim();if(!value){showAppToast('Informe um nome antes de salvar.','error');input.focus();return;}finish();if(onSave)onSave(value);};
 modal.querySelector('.app-dialog-confirm').onclick=save;
 input.addEventListener('keydown',event=>{if(event.key==='Enter'){event.preventDefault();save();}});
 modal.addEventListener('click',event=>{if(event.target===modal)finish();});
 input.focus();input.select();
}
function showPlanStartDatePicker(generatorModal){
 const input=generatorModal.querySelector('#planStartDateInput'),trigger=generatorModal.querySelector('#planStartDateTrigger');if(!input||!trigger)return;
 openStandardDatePicker({subtitle:'PLANEJAMENTO',title:'Início do plano',selectedDate:input.value||localDateValue(),trigger,onSelect:value=>setDateInputPair(generatorModal,'planStartDateText','planStartDateInput',value)});
}
function equipmentAllowedForPlan(item,access){
 const group=item.equipmentGroup||'Outros';
 if(access==='complete')return true;
 if(access==='basic')return ['Máquina','Halteres','Polia','Barra / anilhas','Peso corporal','Cardio'].includes(group);
 if(access==='home-dumbbells')return ['Halteres','Peso corporal','Kettlebell'].includes(group);
 if(access==='bodyweight')return group==='Peso corporal';
 return true;
}
function generatorGroup(item){
 const m=String(item.muscle||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 if(item.kind==='cardio'||/cardio/.test(m))return 'cardio';
 if(/quadriceps/.test(m))return 'quads';
 if(/posteriores/.test(m))return 'hamstrings';
 if(/gluteos|adutores/.test(m))return 'glutes';
 if(/panturrilhas/.test(m))return 'calves';
 if(/peito/.test(m))return 'chest';
 if(/costas/.test(m))return 'back';
 if(/ombros|trapezio/.test(m))return 'shoulders';
 if(/biceps/.test(m))return 'biceps';
 if(/triceps/.test(m))return 'triceps';
 if(/antebraco/.test(m))return 'forearms';
 if(/abdomen|core/.test(m))return 'core';
 return 'other';
}
function exercisePrescriptionNumbers(value){
 const text=String(value??'').trim().toLowerCase().replace(/,/g,'.');
 const match=text.match(/(\d+(?:\.\d+)?)\s*(?:[-–—]|\ba\b)\s*(\d+(?:\.\d+)?)/i);
 if(match)return [(Number(match[1])+Number(match[2]))/2,Number(match[1]),Number(match[2])];
 const single=text.match(/\d+(?:\.\d+)?/);
 const amount=single?Number(single[0]):null;
 return [amount,amount,amount];
}
function prescribedTimedWorkMinutes(value){
 const text=String(value??'').trim().toLowerCase();
 if(!text)return null;
 const isMinutes=/\bmin(?:uto)?s?\b/.test(text);
 const isSeconds=/(?:\bseg(?:undo)?s?\b|\bs\b)/.test(text);
 if(!isMinutes&&!isSeconds)return null;
 const [amount]=exercisePrescriptionNumbers(text);
 if(!Number.isFinite(amount)||amount<=0)return null;
 const multiplier=isSeconds?1/60:1;
 const sides=/cada\s+(?:lado|perna|braço)/i.test(text)?2:1;
 return amount*multiplier*sides;
}
function generatedExerciseMinutes(item){
 const series=Math.max(1,Math.min(10,Number(effectiveSeries(item))||3));
 const repsText=String(effectiveReps(item)||item.reps||prefs.reps||12);
 const timedWork=prescribedTimedWorkMinutes(repsText);
 const cardio=isCardioExercise(item);
 if(cardio){
  const duration=timedWork??12;
  return Math.max(1,duration*series+0.5);
 }
 const rest=restSeconds(item.rest)/60;
 let workPerSet;
 if(timedWork!==null){
  workPerSet=timedWork;
 }else{
  const [reps]=exercisePrescriptionNumbers(repsText);
  const baseReps=Number.isFinite(reps)&&reps>0?reps:12;
  const perSide=/cada\s+(?:lado|perna|braço)/i.test(repsText)?2:1;
  // Média de aproximadamente 3,1 segundos por repetição, incluindo a fase excêntrica.
  workPerSet=Math.max(0.35,Math.min(2.0,baseReps*perSide*3.1/60));
 }
 return Math.max(1,series*workPerSet+Math.max(0,series-1)*rest+1.2);
}
function estimateGeneratedWorkoutMinutes(items){
 const total=5+(Array.isArray(items)?items:[]).reduce((sum,item)=>sum+generatedExerciseMinutes(item),0);
 return Math.max(5,Math.ceil(total));
}
function refreshWorkoutDuration(workout){
 if(!workout)return 0;
 const items=Array.isArray(workout.items)?workout.items:[];
 const minutes=items.length?estimateGeneratedWorkoutMinutes(items):0;
 workout.duration=`~ ${minutes} min`;
 workout.plannedMinutes=minutes;
 return minutes;
}
function refreshAllWorkoutDurations(){
 let changed=false;
 workouts.forEach(workout=>{
  const previousDuration=workout.duration,previousMinutes=Number(workout.plannedMinutes)||0;
  const nextMinutes=refreshWorkoutDuration(workout);
  if(previousDuration!==workout.duration||previousMinutes!==nextMinutes)changed=true;
 });
 if(changed)saveWorkouts();
 return changed;
}
function generatorLevelScore(item,level){
 const d=String(item.difficulty||'Intermediário');
 if(level==='iniciante')return d==='Iniciante'?0:d==='Intermediário'?18:1000;
 if(level==='intermediario')return d==='Intermediário'?0:d==='Iniciante'?8:1000;
 return d==='Avançado'?0:d==='Intermediário'?5:14;
}
function rankGeneratorCatalog(item,style,level,weeklyUse,dayIndex,slot){
 let score=generatorLevelScore(item,level);
 const group=item.equipmentGroup||'';
 if(style==='machines')score+=['Máquina','Polia'].includes(group)?0:['Halteres','Barra / anilhas'].includes(group)?18:8;
 else if(style==='free')score+=['Barra / anilhas','Halteres','Kettlebell','Peso corporal'].includes(group)?0:['Máquina','Polia'].includes(group)?18:8;
 if(weeklyUse.has(item.id))score+=45;
 // Stable rotation prevents the same catalogue order from dominating every generated week.
 score+=((CATALOG.indexOf(item)+dayIndex*3+slot*5)%7)*0.12;
 return score;
}
function generatorTargets(type){
 if(type==='full')return ['quads','chest','back','hamstrings','shoulders','core'];
 if(type==='upper')return ['chest','chest','back','back','shoulders','biceps','triceps'];
 if(type==='lower'||type==='legs')return ['quads','quads','hamstrings','glutes','calves','core'];
 if(type==='push')return ['chest','chest','shoulders','shoulders','triceps'];
 if(type==='pull')return ['back','back','back','biceps','shoulders','forearms'];
 return ['quads','chest','back','hamstrings','shoulders','core'];
}
function generatorExtraTargets(type,timeLimit){
 const count=timeLimit>=90?5:timeLimit>=75?3:timeLimit>=60?2:0;
 const pools={
  full:['glutes','biceps','triceps','calves','chest'],
  upper:['chest','back','shoulders','biceps','triceps'],
  lower:['quads','hamstrings','glutes','calves','core'],
  legs:['quads','hamstrings','glutes','calves','core'],
  push:['chest','shoulders','triceps','chest','shoulders'],
  pull:['back','biceps','shoulders','forearms','back']
 };
 return (pools[type]||pools.full).slice(0,count);
}
function generatorSplit(days){
 const splits={
  2:[['Superiores','upper'],['Inferiores','lower']],
  3:[['Corpo todo A','full'],['Corpo todo B','full'],['Corpo todo C','full']],
  4:[['Superiores A','upper'],['Inferiores A','lower'],['Superiores B','upper'],['Inferiores B','lower']],
  5:[['Superiores A','upper'],['Inferiores A','lower'],['Corpo todo','full'],['Superiores B','upper'],['Inferiores B','lower']],
  6:[['Empurrar A','push'],['Puxar A','pull'],['Pernas A','legs'],['Empurrar B','push'],['Puxar B','pull'],['Pernas B','legs']]
 };
 return splits[days]||splits[4];
}
function goalRepTarget(goal,reps){
 const n=Math.max(8,Math.min(15,Number(reps)||12));
 if(goal==='forca')return `5–${Math.min(8,Math.max(6,n))}`;
 if(goal==='hipertrofia')return `${Math.max(6,n-2)}–${Math.max(8,n)}`;
 if(goal==='emagrecimento')return `${Math.max(10,n-2)}–${Math.max(12,Math.min(15,n+2))}`;
 if(goal==='condicionamento')return `${Math.max(12,n)}–15`;
 return `${Math.max(10,n-2)}–${Math.max(12,n)}`;
}
function goalRestTarget(goal,level){
 if(goal==='forca')return level==='avancado'?'150–180 s':'120–150 s';
 if(goal==='hipertrofia')return level==='iniciante'?'75–90 s':'90–120 s';
 if(goal==='emagrecimento')return '45–75 s';
 if(goal==='condicionamento')return '30–60 s';
 return '60–90 s';
}
function cardioDayIndexes(days,preference){
 if(preference==='none'||preference==='avancado')return [];
 if(preference==='leve'){
  const lightPatterns={3:[0,2],4:[0,3],5:[1,4],6:[1,4]};
  return lightPatterns[days]||[0,2];
 }
 const moderatePatterns={3:[0,2],4:[1,3],5:[0,2,4],6:[1,3,5]};
 return moderatePatterns[days]||[1,3];
}
function advancedCardioDayCount(days,selectedDays=2){
 if(days<=4)return 1;
 return Number(selectedDays)===1?1:2;
}
function buildAdvancedCardioDay(dayNumber,cardioAvailable,weeklyUse,goal,level,timeLimit){
 const title=`Dia ${dayNumber} — Cardio`;
 const sub='Condicionamento cardiovascular';
 const focus='Sessão dedicada ao condicionamento cardiorrespiratório, com intensidade progressiva e ritmo sustentável.';
 const targetCount=timeLimit>=60?2:1;
 const ranked=cardioAvailable.map((item,index)=>({item,score:rankGeneratorCatalog(item,'mixed',level,weeklyUse,dayNumber-1,index)})).sort((a,b)=>a.score-b.score);
 const chosen=[];
 for(const row of ranked){
  if(chosen.length>=targetCount)break;
  if(!chosen.some(item=>item.id===row.item.id))chosen.push(row.item);
 }
 if(!chosen.length)return day(dayNumber,title,sub,focus,[],'#35d49a');
 const totalMinutes=timeLimit>=75?55:45;
 const perExercise=Math.floor(totalMinutes/chosen.length);
 const items=chosen.map((catalogItem,index)=>{
  const item=workoutFromCatalog(dayNumber,title,sub,focus,[catalogItem.id],goal,level).items[0];
  item.series=1;item.reps=`${perExercise+(index===0?totalMinutes%chosen.length:0)} min`;item.rest='—';
  weeklyUse.add(catalogItem.id);return item;
 });
 const workout=day(dayNumber,title,sub,focus,items,'#35d49a');
 workout.duration=`~ ${totalMinutes} min`;workout.plannedMinutes=totalMinutes;return workout;
}
function advancedWeeklySchedule(strengthSplits,days,cardioDays){
 // Distribui os dias exclusivos de cardio ao longo da semana e reserva o último dia
 // para a última sessão quando houver duas sessões (ex.: 6 dias -> dias 3 e 6).
 const cardioIndexes=cardioDays===1
  ? [Math.floor(days/2)]
  : Array.from({length:cardioDays},(_,i)=>Math.floor((i+1)*days/cardioDays)-1);
 const cardioPositions=new Set(cardioIndexes);
 const schedule=[];let strengthIndex=0;
 for(let i=0;i<days;i++){
  if(cardioPositions.has(i))schedule.push({cardioOnly:true});
  else schedule.push({cardioOnly:false,split:strengthSplits[strengthIndex++]});
 }
 return schedule;
}

function generatePersonalizedPlan(config={}){
 const goal=config.goal||prefs.goal||'saude';
 const level=config.level||prefs.level||'iniciante';
 const days=Math.max(3,Math.min(6,Number(config.days||prefs.days)||4));
 const timeLimit=Math.max(30,Number(config.sessionMinutes||prefs.sessionMinutes)||60);
 const access=config.equipmentAccess||prefs.equipmentAccess||'complete';
 const style=config.trainingStyle||prefs.trainingStyle||'mixed';
 const cardioPreference=config.cardioPreference||prefs.cardioPreference||'moderado';
 const selectedPlanWeeks=Math.max(1,Math.min(52,Number(config.planWeeks??planWeeks)||12));
 const selectedPlanStartDate=/^\d{4}-\d{2}-\d{2}$/.test(String(config.planStartDate||''))?config.planStartDate:planStartDate;
 const requestedAdvancedCardioDays=Math.min(2,Math.max(1,Number(config.advancedCardioDays??prefs.advancedCardioDays)||2));
 const advancedCardioDays=cardioPreference==='avancado'?advancedCardioDayCount(days,requestedAdvancedCardioDays):0;
 prefs.goal=goal;prefs.level=level;prefs.days=days;prefs.sessionMinutes=timeLimit;prefs.equipmentAccess=access;prefs.trainingStyle=style;prefs.cardioPreference=cardioPreference;
 // Keep the user's 1/2-day preference for the next 5/6-day plan. For 3/4 days,
 // the generated plan uses one exclusive day without erasing the saved choice.
 if(cardioPreference==='avancado')prefs.advancedCardioDays=requestedAdvancedCardioDays;
 prefs.series=Math.max(1,Math.min(10,Number(config.series??prefs.series)||3));
 prefs.reps=Math.max(1,Math.min(99,Number(config.reps??prefs.reps)||12));
 prefs.customSeries=config.customSeries===undefined?prefs.customSeries!==false:!!config.customSeries;
 prefs.restPattern=normalizeRestPattern(config.restPattern??prefs.restPattern);savePrefs();
 const strengthSplits=generatorSplit(days-advancedCardioDays);
 const schedule=cardioPreference==='avancado'?advancedWeeklySchedule(strengthSplits,days,advancedCardioDays):strengthSplits.map(split=>({cardioOnly:false,split}));
 const weeklyUse=new Set(),cardioIndexes=new Set(cardioDayIndexes(days,cardioPreference));
 const seriesDefault=Math.max(1,Math.min(10,Number(prefs.series)||3));
 const repTarget=goalRepTarget(goal,prefs.reps);
 const focus=goal==='hipertrofia'?'Desenvolvimento muscular com volume equilibrado e progressão gradual.':goal==='forca'?'Desenvolvimento de força com exercícios compostos e pausas adequadas.':goal==='emagrecimento'?'Treinamento de força combinado com condicionamento cardiorrespiratório.':goal==='condicionamento'?'Resistência cardiorrespiratória e muscular distribuída ao longo da semana.':'Condicionamento geral, mobilidade e saúde.';
 const available=CATALOG.filter(item=>equipmentAllowedForPlan(item,access));
 const cardioAvailable=available.filter(item=>item.kind==='cardio');
 let cardioUnavailable=false;
 if(cardioPreference==='avancado'&&!cardioAvailable.length){
  showAppDialog({title:'Equipamento de cardio necessário',message:'Para criar dias exclusivos de cardio, selecione uma opção de equipamentos que inclua aparelhos cardiovasculares, como academia completa ou academia básica.',confirmLabel:'Entendi'});return;
 }
 const next=schedule.map((entry,dayIndex)=>{
  if(entry.cardioOnly){
   if(!cardioAvailable.length){cardioUnavailable=true;return day(dayIndex+1,`Dia ${dayIndex+1} — Cardio`,'Condicionamento cardiovascular','Sessão dedicada ao condicionamento cardiorrespiratório.',[],'#35d49a');}
   return buildAdvancedCardioDay(dayIndex+1,cardioAvailable,weeklyUse,goal,level,timeLimit);
  }
  const [name,type]=entry.split;
  const title=`Dia ${dayIndex+1} — ${name}`;
  const sub=type==='cardio'?'Cardio e fortalecimento do core':type==='lower'||type==='legs'?'Ênfase em membros inferiores':type==='push'?'Peito, ombros e tríceps':type==='pull'?'Costas, bíceps e antebraços':type==='upper'?'Peito, costas, ombros e braços':'Treinamento global';
  const targets=[...generatorTargets(type),...generatorExtraTargets(type,timeLimit)],selected=[],selectedIds=new Set();
  for(let slot=0;slot<targets.length;slot++){
   const target=targets[slot];
   let candidates=available.filter(item=>item.kind!=='cardio'&&generatorGroup(item)===target&&!selectedIds.has(item.id));
   candidates=candidates.map(item=>({item,score:rankGeneratorCatalog(item,style,level,weeklyUse,dayIndex,slot)})).filter(row=>row.score<900).sort((a,b)=>a.score-b.score);
   let chosen=candidates[0]?.item;
   if(!chosen){
    // If the selected equipment/level has no exact match, use the closest safe non-cardio movement.
    const fallback=available.filter(item=>item.kind!=='cardio'&&!selectedIds.has(item.id)&&!['other','cardio'].includes(generatorGroup(item))).map(item=>({item,score:rankGeneratorCatalog(item,style,level,weeklyUse,dayIndex,slot)+(generatorGroup(item)===target?0:80)})).filter(row=>row.score<900).sort((a,b)=>a.score-b.score);
    chosen=fallback[0]?.item;
   }
   if(!chosen)continue;
   const generated=workoutFromCatalog(dayIndex+1,title,sub,focus,[chosen.id],goal,level).items[0];
   generated.series=seriesDefault;
   if(!['cardio'].includes(generated.kind)&&!/^\d+ repetições/.test(generated.reps||''))generated.reps=repTarget;
   generated.rest=exerciseRestLabel(generated);
   selected.push(generated);selectedIds.add(chosen.id);weeklyUse.add(chosen.id);
  }
  if(cardioIndexes.has(dayIndex)&&cardioPreference!=='none'){
   if(cardioAvailable.length){
    const cardioChoice=cardioAvailable.map(item=>({item,score:rankGeneratorCatalog(item,'mixed',level,weeklyUse,dayIndex,99)})).sort((a,b)=>a.score-b.score)[0]?.item;
    if(cardioChoice){
     const minutes=cardioPreference==='leve'?15:25;
     const cardioItem=workoutFromCatalog(dayIndex+1,title,sub,focus,[cardioChoice.id],goal,level).items[0];
     cardioItem.series=1;cardioItem.reps=`${minutes} min`;cardioItem.rest='—';selected.push(cardioItem);weeklyUse.add(cardioChoice.id);
    }
   }else cardioUnavailable=true;
  }
  // Fit the chosen session to the user's time window, removing accessory volume before main patterns.
  const minimum=type==='full'?4:(type==='upper'?4:3);
  while(selected.length>minimum&&estimateGeneratedWorkoutMinutes(selected)>timeLimit){
   const cardioIndex=selected.findIndex(item=>item.kind==='cardio');
   if(cardioIndex>=0){selected.splice(cardioIndex,1);continue;}
   selected.pop();
  }
  if(selected.length&&estimateGeneratedWorkoutMinutes(selected)>timeLimit){
   // Preserve the session's main movements; flag that the selected set/rep standard may exceed the time chosen.
   selected.forEach(item=>{if(item.kind!=='cardio'&&seriesDefault>2)item.series=Math.max(2,seriesDefault-1);});
  }
  const w=day(dayIndex+1,title,sub,focus,selected,goal==='emagrecimento'?'#ff9c53':goal==='hipertrofia'?'#55a8ff':goal==='forca'?'#ff4655':goal==='condicionamento'?'#35d49a':'#b18aff');
  const minutes=estimateGeneratedWorkoutMinutes(selected);w.duration=`~ ${minutes} min`;w.plannedMinutes=minutes;return w;
 });
 const emptyDay=next.find(w=>!w.items.length);
 if(emptyDay){showAppDialog({title:'Ajuste os equipamentos',message:`Não encontrei exercícios suficientes para “${emptyDay.name}” com os equipamentos selecionados. Amplie os equipamentos disponíveis e tente novamente.`});return;}
 const cardioSummary=cardioPreference==='none'?'sem cardio':cardioPreference==='leve'?'cardio leve: 15 min em 2 dias':cardioPreference==='avancado'?`cardio avançado: 45–55 min em ${advancedCardioDays} dia(s) exclusivo(s), sem musculação nesses dias`:'cardio moderado: 25 min em até 3 dias';
 const timeWarning=next.some(w=>w.plannedMinutes>timeLimit)?' Alguns dias podem ultrapassar o tempo selecionado por causa do número de séries escolhido.':'';
 const cardioWarning=cardioUnavailable?' O cardio não foi incluído porque os equipamentos selecionados não oferecem aparelhos cardiovasculares.':'';
 showAppDialog({
  title:'Gerar novo treino?',
  message:`Plano de ${days} dias • ${timeLimit} min por sessão • ${goalLabel(goal)} • nível ${level} • ${cardioSummary}. ${cardioPreference==='avancado'?'Os dias exclusivos de cardio ficam separados dos dias de musculação, mantendo a divisão de força equilibrada. ':'A divisão alterna grupos musculares e distribui os principais movimentos ao longo da semana. '}O gerador evita repetir o mesmo exercício antes de esgotar as opções compatíveis. Equipamentos: ${{complete:'academia completa',basic:'academia básica', 'home-dumbbells':'halteres e peso corporal',bodyweight:'somente peso corporal'}[access]||'equipamentos selecionados'}. Séries padrão: ${seriesDefault}; repetições-alvo: ${repTarget}.${cardioWarning}${timeWarning} O treino atual será substituído, mas seus registros corporais, cargas e histórico serão preservados.`,
  confirmLabel:'Gerar meu treino',cancelLabel:'Revisar depois',
  onConfirm:()=>{planWeeks=selectedPlanWeeks;planStartDate=selectedPlanStartDate;planCycleId=uid('plan-cycle');localStorage.setItem('planCycleIdV1',planCycleId);localStorage.setItem('planWeeksV3',String(planWeeks));localStorage.setItem('planStartDateV1',planStartDate);workouts=next;weekSchedule=createDefaultWeekSchedule(workouts);saveWeekSchedule();completed=[];checks={};setDetails={};workouts.forEach(w=>w.items.forEach(item=>checks[item.uid]=[]));saveSetDetails();localStorage.setItem('doneDays','[]');saveChecks();saveWorkouts();showMain('treinos');}
 });
}
let libraryCurrentItems=[];
function renderLibrary(){
 const defaultDay=libraryDayId||current?.id||workouts.find(w=>!completed.includes(w.id))?.id||workouts[0]?.id||1;
 const newExerciseIds=new Set(['abdominal-machine-crunch','decline-bench-crunch','swiss-ball-crunch','lying-leg-raise','alternating-dumbbell-curl','cross-body-hammer-curl','straight-bar-triceps-pushdown']);
 const orderedCatalog=[...CATALOG].sort((a,b)=>Number(newExerciseIds.has(b.id))-Number(newExerciseIds.has(a.id)));
 const categories=['Todos',...new Set(CATALOG.map(item=>item.muscle))];
 const equipmentOptions=['Todos','Máquina','Barra / anilhas','Halteres','Polia','Peso corporal','Kettlebell','Cardio'];
 const difficultyOptions=['Todos','Iniciante','Intermediário','Avançado'];
 const normalize=value=>String(value||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 const filtered=orderedCatalog.filter(item=>(libraryCategory==='Todos'||item.muscle===libraryCategory)&&(libraryEquipment==='Todos'||item.equipmentGroup===libraryEquipment)&&(libraryDifficulty==='Todos'||item.difficulty===libraryDifficulty)&&(!librarySearch||normalize(`${item.name} ${item.muscle} ${item.kind} ${item.equipment} ${item.secondary} ${item.difficulty}`).includes(normalize(librarySearch))));
 libraryCurrentItems=filtered;
 extraView.innerHTML=`<div class="library-heading"><div class="library-heading-copy"><span class="eyebrow">BANCO COMPLETO • V1.20.0</span><h2>Biblioteca de exercícios</h2><p>${CATALOG.length} exercícios cadastrados, com filtros por equipamento e nível. As fotos com versões específicas acompanham o gênero selecionado no Perfil.</p></div><button type="button" class="setting-btn library-back-btn heading-back-tile" id="libraryBack" aria-label="Voltar"><b><span>Voltar</span><span class="back-arrow" aria-hidden="true">←</span></b></button></div>
 <div class="library-toolbar"><div class="library-search-wrap"><label class="library-search">⌕ <input id="librarySearch" type="search" placeholder="Buscar exercício..." value="${escapeHtml(librarySearch)}"></label><small>Pesquise por nome, grupo muscular ou equipamento.</small></div><label class="library-target"><span>Adicionar em</span><select id="libraryTargetDay">${workouts.map(w=>`<option value="${w.id}" ${Number(defaultDay)===w.id?'selected':''}>${escapeHtml(`${workoutWeekday(w.id)||'Sem dia'} · ${workoutDisplayName(w)}`)}</option>`).join('')}</select></label></div>
 <div class="library-filter-block"><small>GRUPO MUSCULAR</small><div class="library-filters">${categories.map(category=>`<button class="filter-chip ${libraryCategory===category?'selected':''}" type="button" data-library-category="${escapeHtml(category)}">${escapeHtml(category)}</button>`).join('')}</div></div>
 <div class="library-filter-block"><small>EQUIPAMENTO</small><div class="library-filters">${equipmentOptions.map(category=>`<button class="filter-chip ${libraryEquipment===category?'selected':''}" type="button" data-library-equipment="${escapeHtml(category)}">${escapeHtml(category)}</button>`).join('')}</div></div>
 <div class="library-filter-block"><small>NÍVEL</small><div class="library-filters">${difficultyOptions.map(level=>`<button class="filter-chip ${libraryDifficulty===level?'selected':''}" type="button" data-library-difficulty="${escapeHtml(level)}">${escapeHtml(level)}</button>`).join('')}</div></div>
 <div class="library-count">${filtered.length} de ${CATALOG.length} exercícios encontrados • imagens masculinas/femininas para 2 exercícios</div>
 <div class="library-grid">${filtered.map(item=>`<article class="library-card"><div class="library-image" aria-hidden="true"><img data-image-key="${escapeHtml(item.image)}" src="${imagePath(item.image)}" alt="Demonstração de ${escapeHtml(item.name)}" loading="lazy" onerror="this.onerror=null;this.src='assets/exercises/custom.svg'"></div><div class="library-card-body"><span class="library-muscle">${escapeHtml(item.muscle)}</span><h3>${escapeHtml(item.name)}</h3><p>${escapeHtml(item.equipmentGroup)} • ${escapeHtml(item.difficulty)}</p><div class="library-card-actions"><button type="button" data-catalog-detail="${item.id}">Detalhes</button><button type="button" class="add-catalog-btn" data-add-catalog="${item.id}">Adicionar</button></div></div></article>`).join('')}</div>`;
 $('#libraryBack').onclick=goBackInApp;
 $('#librarySearch').oninput=e=>{librarySearch=e.target.value;const cursor=e.target.selectionStart;renderLibrary();const input=$('#librarySearch');input.focus();input.setSelectionRange(cursor,cursor);};
 $('#libraryTargetDay').onchange=e=>{libraryDayId=Number(e.target.value);};
 document.querySelectorAll('[data-library-category]').forEach(btn=>btn.onclick=()=>{libraryCategory=btn.dataset.libraryCategory;renderLibrary();});
 document.querySelectorAll('[data-library-equipment]').forEach(btn=>btn.onclick=()=>{libraryEquipment=btn.dataset.libraryEquipment;renderLibrary();});
 document.querySelectorAll('[data-library-difficulty]').forEach(btn=>btn.onclick=()=>{libraryDifficulty=btn.dataset.libraryDifficulty;renderLibrary();});
 document.querySelectorAll('[data-catalog-detail]').forEach(btn=>btn.onclick=()=>{const item=CATALOG_BY_ID[btn.dataset.catalogDetail];if(item)showExerciseDetail({...item,uid:item.id,series:prefs.series,reps:defaultCatalogReps(item),rest:exerciseRestLabel(item),individual:false});});
 document.querySelectorAll('[data-add-catalog]').forEach(btn=>btn.onclick=()=>addCatalogExercise(btn.dataset.addCatalog,Number($('#libraryTargetDay').value)));
}
function addCatalogExercise(id,dayId){
 const data=CATALOG_BY_ID[id],target=getWorkout(dayId);if(!data||!target)return;
 const item={uid:uid('lib'),catalogId:data.id,name:data.name,muscle:data.muscle,kind:data.kind,series:data.kind==='cardio'?1:Number(prefs.series)||3,reps:defaultCatalogReps(data),rest:exerciseRestLabel(data),tip:data.tip,image:data.image,equipment:data.equipment,equipmentGroup:data.equipmentGroup,secondary:data.secondary,difficulty:data.difficulty,visualExact:data.visualExact,alternatives:data.alternatives,individual:false};
 target.items.push(item);checks[item.uid]=[];refreshWorkoutDuration(target);saveWorkouts();saveChecks();
 showAppToast(`${item.name} foi adicionado a ${target.name}. A duração estimada foi atualizada.`,'success');renderLibrary();
}
function goalLabel(goal){return ({emagrecimento:'emagrecimento/definição',hipertrofia:'hipertrofia',forca:'força',condicionamento:'condicionamento',saude:'saúde e bem-estar'})[goal]||goal;}

let deferredPrompt;window.addEventListener('beforeinstallprompt',event=>{event.preventDefault();deferredPrompt=event;$('#installBtn').classList.remove('hidden');});
$('#installBtn').onclick=async()=>{if(deferredPrompt){deferredPrompt.prompt();await deferredPrompt.userChoice;deferredPrompt=null;$('#installBtn').classList.add('hidden');}};
bindInlineMoreCollapse();observeNativeSelects();applyAppearance();applyFooterNavigation();renderProfileTopButton();const profileTopBtn=$('#profileTopBtn');if(profileTopBtn)profileTopBtn.onclick=()=>showMain('ajustes');const settingsTopBtn=$('#settingsTopBtn');if(settingsTopBtn)settingsTopBtn.onclick=openGlobalMenu;
const globalMenu=$('#globalMenu');if(globalMenu){globalMenu.addEventListener('click',event=>{if(event.target===globalMenu)closeGlobalMenu();});$('#closeGlobalMenu')?.addEventListener('click',closeGlobalMenu);$('#globalMenuItems')?.addEventListener('click',event=>{const button=event.target.closest('[data-menu-route]');if(!button)return;const route=button.dataset.menuRoute;closeGlobalMenu();showMain(route);});document.addEventListener('keydown',event=>{if(event.key==='Escape'&&!globalMenu.classList.contains('hidden'))closeGlobalMenu();});}
refreshAllWorkoutDurations();processWeeklyBodyProgressSnapshots();renderDays();showMain('inicio');syncWorkoutCatalogToWatch();syncActivityStateToWatch();
if(GOOGLE_DRIVE_BACKUP_ENABLED)setTimeout(()=>maybeRunScheduledDriveBackup(),1800);
history.replaceState({myTreinoBase:true},'',location.href);history.pushState({myTreinoExitGuard:true},'',location.href);appHistoryReady=true;
if('serviceWorker' in navigator){
 let serviceWorkerReloading=false;
 navigator.serviceWorker.addEventListener('controllerchange',()=>{if(serviceWorkerReloading)return;serviceWorkerReloading=true;window.location.reload();});
 window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js?v=1.41.0',{updateViaCache:'none'}).then(registration=>registration.update()).catch(error=>console.error('Não foi possível atualizar o cache do Meu Treino:',error)));
}

