export const categories = [
  {id:'redes',label:'Redes sociais',icon:'📱',detail:'Diminuir o uso automático e o tempo de tela.'},
  {id:'jogos',label:'Jogos',icon:'🎮',detail:'Criar uma relação mais equilibrada com jogos.'},
  {id:'apostas',label:'Apostas',icon:'🎲',detail:'Buscar apoio para interromper apostas e jogos de azar.'},
  {id:'pornografia',label:'Pornografia',icon:'🌱',detail:'Entender gatilhos e construir hábitos alternativos.'},
  {id:'cigarro',label:'Cigarro / nicotina',icon:'🚭',detail:'Planejar uma mudança com apoio adequado.'},
  {id:'alcool',label:'Álcool',icon:'🥤',detail:'Refletir sobre o consumo e buscar apoio seguro.'},
  {id:'compras',label:'Compras',icon:'🛍️',detail:'Evitar compras impulsivas.'},
  {id:'outro',label:'Outro hábito',icon:'✨',detail:'Definir um objetivo pessoal.'}
];

export const generalTips = [
  {tag:'Autoconhecimento',title:'Identifique seus gatilhos',text:'Observe em quais momentos a vontade aparece: tédio, estresse, solidão, ansiedade ou determinados lugares. Perceber padrões sem se julgar pode ajudar.'},
  {tag:'Ambiente',title:'Mude pequenas coisas ao redor',text:'Crie barreiras práticas: remova atalhos, silencie notificações, evite situações de risco ou deixe o aparelho em outro cômodo por um período.'},
  {tag:'Momento difícil',title:'Faça uma pausa',text:'Quando a vontade aparecer, tente adiar a decisão por alguns minutos, respirar naturalmente e observar como você está se sentindo.'},
  {tag:'Planejamento',title:'Tenha uma alternativa pronta',text:'Escolha uma atividade simples para esses momentos: caminhar, ouvir música, conversar com alguém ou sair do ambiente.'},
  {tag:'Rede de apoio',title:'Peça ajuda',text:'Compartilhar seu objetivo com alguém de confiança pode tornar o processo menos solitário. UBS e CAPS podem orientar o próximo passo.'},
  {tag:'Sem culpa',title:'Recomeçar também é progresso',text:'Um deslize não apaga aprendizados nem define você. Tente entender o que aconteceu e o que poderia ajudar na próxima situação.'}
];

export const categoryGuides = {
  redes:[
    {icon:'🔕',title:'Reduza os gatilhos digitais',text:'Desative notificações não essenciais e retire aplicativos mais tentadores da tela inicial.'},
    {icon:'⏰',title:'Defina momentos sem tela',text:'Experimente períodos curtos sem redes, como durante refeições ou antes de dormir.'},
    {icon:'🧭',title:'Entre com uma intenção',text:'Antes de abrir um aplicativo, pense no que deseja fazer e tente sair quando concluir.'}
  ],
  jogos:[
    {icon:'⏳',title:'Combine um horário de encerramento',text:'Defina antes de começar quanto tempo pretende jogar e use um alarme como lembrete.'},
    {icon:'🎯',title:'Planeje outras atividades',text:'Reserve espaço para sono, estudos, movimento e encontros fora do jogo.'},
    {icon:'🧑‍🤝‍🧑',title:'Converse com alguém',text:'Se jogar estiver afetando sua rotina, compartilhe isso com alguém de confiança ou profissional.'}
  ],
  apostas:[
    {icon:'🛑',title:'Crie barreiras de acesso',text:'Considere autoexclusão nas plataformas, bloqueios de sites e remoção de aplicativos de apostas.'},
    {icon:'💳',title:'Proteja seu dinheiro',text:'Evite tentar recuperar perdas. Considere pedir apoio de alguém de confiança para organizar limites financeiros.'},
    {icon:'🤝',title:'Procure apoio especializado',text:'Apostas podem causar danos financeiros e emocionais. UBS, CAPS e profissionais de saúde podem ajudar.'}
  ],
  pornografia:[
    {icon:'🔎',title:'Observe os contextos',text:'Perceba se o comportamento aparece em momentos de tédio, estresse, isolamento ou antes de dormir.'},
    {icon:'🚶',title:'Mude de ambiente',text:'Experimente sair do quarto, caminhar ou iniciar uma atividade previamente escolhida quando notar o impulso.'},
    {icon:'🫶',title:'Evite a autocobrança',text:'Trate o processo com respeito. Se houver sofrimento ou prejuízo na rotina, considere conversar com profissional.'}
  ],
  cigarro:[
    {icon:'🩺',title:'Converse com um profissional',text:'Uma UBS pode orientar estratégias para parar de fumar e avaliar tratamentos adequados.'},
    {icon:'📝',title:'Mapeie os momentos',text:'Anote quando costuma fumar e o que acontece antes. Isso ajuda a planejar alternativas.'},
    {icon:'☎️',title:'Use apoio disponível',text:'O SUS oferece orientação para tratamento do tabagismo. Não precisa fazer isso sozinho.'}
  ],
  alcool:[
    {icon:'⚠️',title:'Priorize a segurança',text:'Se você bebe muito ou diariamente, não interrompa abruptamente sem orientação: a abstinência pode ser perigosa.'},
    {icon:'🩺',title:'Busque avaliação de saúde',text:'UBS e CAPS AD podem avaliar o consumo e ajudar a construir um plano seguro.'},
    {icon:'🤝',title:'Conte com uma rede de apoio',text:'Se possível, converse com alguém de confiança e evite enfrentar situações difíceis sozinho.'}
  ],
  compras:[
    {icon:'🛒',title:'Use uma pausa antes de comprar',text:'Coloque o item numa lista e espere um período antes de decidir. Pergunte se é necessidade ou impulso.'},
    {icon:'💳',title:'Dificulte compras por impulso',text:'Remova cartões salvos e notificações de ofertas. Revise limites e orçamento com calma.'},
    {icon:'📒',title:'Registre os gatilhos',text:'Observe se compras aparecem após estresse, tristeza ou comparação nas redes sociais.'}
  ],
  outro:[
    {icon:'🧩',title:'Defina o comportamento',text:'Descreva de forma simples o que deseja mudar e em quais situações ele costuma aparecer.'},
    {icon:'📍',title:'Escolha um primeiro passo',text:'Prefira uma meta pequena, observável e possível de repetir.'},
    {icon:'🤝',title:'Procure apoio se precisar',text:'Se o comportamento causar sofrimento ou prejuízo, converse com um profissional de saúde.'}
  ]
};

export const dailyPrompts = [
  'Qual pequena escolha de hoje aproxima você do que deseja?',
  'Em que momento foi mais fácil manter seu objetivo?',
  'O que você pode deixar mais simples para amanhã?',
  'Qual situação despertou vontade hoje? O que ajudou?',
  'Quem poderia ser uma pessoa segura para conversar?'
];

export const achievements = [
  {id:'first',icon:'🌱',title:'Primeiro passo',description:'Registre seu primeiro check-in.',test:s=>s.checkins>=1},
  {id:'three',icon:'🌿',title:'Criando ritmo',description:'Faça 3 check-ins.',test:s=>s.checkins>=3},
  {id:'week',icon:'🌳',title:'Uma semana de cuidado',description:'Alcance 7 check-ins.',test:s=>s.checkins>=7},
  {id:'streak3',icon:'🔥',title:'Constância',description:'Alcance uma sequência de 3 dias.',test:s=>s.streak>=3},
  {id:'streak7',icon:'🏆',title:'Uma semana seguida',description:'Alcance uma sequência de 7 dias.',test:s=>s.streak>=7},
  {id:'pause',icon:'🫶',title:'Pausa consciente',description:'Use a pausa guiada pela primeira vez.',test:s=>s.pauses>=1},
  {id:'diary',icon:'✍️',title:'Colocando em palavras',description:'Faça seu primeiro registro no diário.',test:s=>s.diary>=1},
  {id:'ten',icon:'⭐',title:'Dez passos',description:'Registre 10 check-ins.',test:s=>s.checkins>=10}
];
