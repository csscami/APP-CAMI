import { TarotCardData } from '../types/tarot';

/**
 * 28 Arcanos Menores: Copas (Água) e Ouros (Terra).
 * Todas as cartas trazem interpretações originais e distintas para normal e invertida.
 */
export const MINOR_COPAS_OUROS: TarotCardData[] = [
  // =========================================================
  // COPAS (Elemento Água — emoções, vínculos, criatividade)
  // =========================================================
  {
    id: 'copas-01-as',
    name: 'Ás de Copas',
    arcana: 'Menor',
    suit: 'Copas',
    number: 1,
    rankLabel: 'Ás',
    element: 'Água',
    astrology: 'Água em raiz (Câncer, Escorpião, Peixes)',
    keywordsNormal: ['Afeto', 'Abertura', 'Inspiração', 'Recomeço emocional'],
    keywordsReversed: ['Retenção', 'Fadiga afetiva', 'Insegurança', 'Fechamento'],
    meaningNormal:
      'O Ás de Copas transborda uma disposição nova para sentir, acolher e criar vínculos sinceros. Pode anunciar um gesto afetuoso, uma reconciliação ou simplesmente a volta da ternura consigo mesmo. É tempo de manter o coração receptivo, sem endurecer por antecipação.',
    meaningReversed:
      'Invertido, aponta dificuldade para receber ou expressar carinho, como se a taça estivesse virada para baixo por cansaço ou proteção. Guardar emoções por medo de vulnerabilidade costuma pesar mais com o tempo. Pequenos atos de gentileza consigo já começam a encher o copo.',
    receiptSummaryNormal:
      'Abertura emocional e ternura: um convite para acolher sentimentos e vínculos com leveza.',
    receiptSummaryReversed:
      'Taça cansada: respeite seu limite, mas não feche totalmente a porta ao afeto.',
    advice: 'Expresse um sentimento genuíno sem exigir garantias imediatas de retorno.',
  },
  {
    id: 'copas-02-dois',
    name: 'Dois de Copas',
    arcana: 'Menor',
    suit: 'Copas',
    number: 2,
    rankLabel: '2',
    element: 'Água',
    astrology: 'Vênus em Câncer',
    keywordsNormal: ['Reciprocidade', 'Parceria', 'Encontro', 'Escuta mútua'],
    keywordsReversed: ['Descompasso', 'Mal-entendido', 'Assimetria', 'Ruído'],
    meaningNormal:
      'O Dois de Copas celebra encontros em pé de igualdade — amizades, parcerias criativas ou laços afetivos em que ambos escutam e contribuem. Há espaço para acordos claros e sensação gostosa de não precisar carregar tudo sozinho.',
    meaningReversed:
      'Invertido, sugere que a troca anda desigual ou que expectativas não ditas estão gerando atrito. Antes de se afastar em silêncio, vale verificar se o outro realmente conhece o que você espera da relação ou do combinado.',
    receiptSummaryNormal:
      'Troca recíproca e parceria: há harmonia quando os dois lados escutam com presença.',
    receiptSummaryReversed:
      'Pequeno descompasso: alinhe expectativas com honestidade antes de acumular ruídos.',
    advice: 'Valorize quem caminha ao seu lado com respeito mútuo e conversas abertas.',
  },
  {
    id: 'copas-03-tres',
    name: 'Três de Copas',
    arcana: 'Menor',
    suit: 'Copas',
    number: 3,
    rankLabel: '3',
    element: 'Água',
    astrology: 'Mercúrio em Câncer',
    keywordsNormal: ['Celebração', 'Amizade', 'Comunidade', 'Alegria'],
    keywordsReversed: ['Excesso', 'Fofoca', 'Distância', 'Cansaço social'],
    meaningNormal:
      'O Três de Copas ergue as taças para celebrar conquistas compartilhadas e o abrigo das boas companhias. Estar perto de gente com quem você pode rir sem máscara recarrega as baterias. A vida fica mais leve quando dividida em boas mesas.',
    meaningReversed:
      'Invertido, alerta para excesso de compromissos sociais que esgotam, ruídos em grupo ou aquela sensação de se sentir deslocado mesmo rodeado de pessoas. Talvez seja momento de priorizar poucos vínculos sinceros em vez de agradar a multidões.',
    receiptSummaryNormal:
      'Celebre vitórias com quem torce de verdade por você; boas amizades restauram o ânimo.',
    receiptSummaryReversed:
      'Selecione melhor suas companhias e preserve energia se a vida social estiver pesada.',
    advice: 'Mande uma mensagem espontânea para alguém que costuma deixar seu dia mais leve.',
  },
  {
    id: 'copas-04-quatro',
    name: 'Quatro de Copas',
    arcana: 'Menor',
    suit: 'Copas',
    number: 4,
    rankLabel: '4',
    element: 'Água',
    astrology: 'Lua em Câncer',
    keywordsNormal: ['Tédio', 'Pausa', 'Contemplação', 'Desinteresse'],
    keywordsReversed: ['Despertar', 'Curiosidade', 'Nova chance', 'Retomada'],
    meaningNormal:
      'O Quatro de Copas retrata aquele momento em que o olhar fica preso às mesmas opções enquanto uma oferta discreta surge ao lado. Não é necessariamente ingratidão, mas saturação. Fazer uma pausa honesta ajuda a distinguir cansaço passageiro de falta de sentido real.',
    meaningReversed:
      'Invertido, indica que o período de apatia começa a se abrir. A curiosidade volta devagar, permitindo enxergar convites, projetos ou pequenas alegrias que antes passavam despercebidos. Aproveite esse fio de disposição para mudar o cenário.',
    receiptSummaryNormal:
      'Cansaço ou tédio: levante um pouco o olhar para não ignorar oportunidades discretas.',
    receiptSummaryReversed:
      'A apatia cede espaço a um interesse renovado; aceite testar algo diferente.',
    advice: 'Observe o que você descartou rápido demais nesta semana — talvez mereça um segundo olhar.',
  },
  {
    id: 'copas-05-cinco',
    name: 'Cinco de Copas',
    arcana: 'Menor',
    suit: 'Copas',
    number: 5,
    rankLabel: '5',
    element: 'Água',
    astrology: 'Marte em Escorpião',
    keywordsNormal: ['Decepção', 'Luto', 'Tristeza', 'Revisão'],
    keywordsReversed: ['Aceitação', 'Virada', 'Retorno', 'Perdão'],
    meaningNormal:
      'O Cinco de Copas valida a tristeza pelo que não saiu como esperado. Olhar para as taças derramadas faz parte do processo, e apressar esse sentimento não resolve. Ainda assim, quando o pranto acalmar, duas taças continuam de pé atrás de você.',
    meaningReversed:
      'Invertido, mostra o movimento gradual de erguer a cabeça, aceitar a perda e voltar a se interessar pelo que ainda permanece inteiro. A cicatriz pode até ficar, mas deixa de ditar todo o horizonte.',
    receiptSummaryNormal:
      'Respeite o pesar do que se perdeu, sem esquecer que nem tudo foi derramado.',
    receiptSummaryReversed:
      'Aceitação em curso: é hora de virar o olhar para o que ainda pode ser reconstruído.',
    advice: 'Dê espaço para sentir a frustração sem deixá-la apagar tudo o que ainda funciona.',
  },
  {
    id: 'copas-06-seis',
    name: 'Seis de Copas',
    arcana: 'Menor',
    suit: 'Copas',
    number: 6,
    rankLabel: '6',
    element: 'Água',
    astrology: 'Sol em Escorpião',
    keywordsNormal: ['Memória', 'Nostalgia', 'Simplicidade', 'Ternura'],
    keywordsReversed: ['Passado preso', 'Idealização', 'Maturidade', 'Frente'],
    meaningNormal:
      'O Seis de Copas traz lembranças doces, gestos desinteressados e o perfume de coisas antigas que ainda confortam. Reencontrar um hobby querido, rever raízes ou agir com doçura espontânea pode aquecer o presente.',
    meaningReversed:
      'Invertido, convida a checar se a nostalgia virou uma lente que idealiza o passado e desvaloriza o agora. Honrar de onde você veio é bonito, desde que não impeça você de viver a versão adulta e real do presente.',
    receiptSummaryNormal:
      'Boas memórias e simplicidade: resgate gestos gentis que te fazem sentir em casa.',
    receiptSummaryReversed:
      'Evite idealizar o ontem; agradeça às lembranças e dê atenção ao que vive hoje.',
    advice: 'Resgate uma pequena alegria simples que você costumava amar há alguns anos.',
  },
  {
    id: 'copas-07-sete',
    name: 'Sete de Copas',
    arcana: 'Menor',
    suit: 'Copas',
    number: 7,
    rankLabel: '7',
    element: 'Água',
    astrology: 'Vênus em Escorpião',
    keywordsNormal: ['Opções', 'Imaginação', 'Sonhos', 'Ilusão'],
    keywordsReversed: ['Foco', 'Pé no chão', 'Decisão', 'Realismo'],
    meaningNormal:
      'O Sete de Copas apresenta uma nuvem de possibilidades — algumas inspiradoras, outras apenas miragens brilhantes. Sonhar é saudável, mas escolher exige discernimento. Vale separar o desejo verdadeiro daquilo que só parece bonito à distância.',
    meaningReversed:
      'Invertido, a fumaça abaixa e a mente fica mais prática para cortar excessos. É uma boa hora para descartar fantasias que só consomem atenção e escolher uma única direção viável para testar no mundo real.',
    receiptSummaryNormal:
      'Muitas opções no ar: use discernimento para diferenciar desejo real de miragem.',
    receiptSummaryReversed:
      'Clareza prática: corte distrações e escolha um caminho concreto para começar.',
    advice: 'Escreva até três prioridades reais; o restante pode esperar fora da nuvem.',
  },
  {
    id: 'copas-08-oito',
    name: 'Oito de Copas',
    arcana: 'Menor',
    suit: 'Copas',
    number: 8,
    rankLabel: '8',
    element: 'Água',
    astrology: 'Saturno em Escorpião',
    keywordsNormal: ['Partida', 'Busca', 'Desapego', 'Coragem calma'],
    keywordsReversed: ['Dúvida', 'Retorno', 'Medo de ir', 'Estagnação'],
    meaningNormal:
      'O Oito de Copas fala de deixar para trás algo que já não nutre mais, mesmo que ainda funcione pela metade. Partir aqui nasce de honestidade consigo mesmo, na busca silenciosa por um lugar ou ritmo que faça mais sentido.',
    meaningReversed:
      'Invertido, revela o vai e vem de quem pensa em sair, mas recua pelo receio do desconhecido — ou retorna para dar uma última chance consciente. Vale perceber se você ainda quer estar ali ou apenas teme o silêncio da mudança.',
    receiptSummaryNormal:
      'Há momentos em que seguir adiante pede coragem calma para deixar o que não preenche mais.',
    receiptSummaryReversed:
      'Indecisão entre ficar e partir: ouça o motivo real antes de adiar a resposta.',
    advice: 'Honre o que você construiu, mas não se prenda ao que já não sustenta seu crescimento.',
  },
  {
    id: 'copas-09-nove',
    name: 'Nove de Copas',
    arcana: 'Menor',
    suit: 'Copas',
    number: 9,
    rankLabel: '9',
    element: 'Água',
    astrology: 'Júpiter em Peixes',
    keywordsNormal: ['Satisfação', 'Gratidão', 'Prazer', 'Conforto'],
    keywordsReversed: ['Insatisfação', 'Excesso', 'Vazio', 'Expectativa'],
    meaningNormal:
      'O Nove de Copas celebra a alegria tranquila de reconhecer o que está bom agora. Há prazer merecido, aconchego e um senso sincero de realização emocional. Aprecie o momento inteiro sem já inventar a próxima cobrança.',
    meaningReversed:
      'Invertido, sugere aquela sensação de conquistar algo e ainda sentir falta de peça importante, ou de compensar um desconforto com excessos rápidos. Revisar o que de fato te nutre ajuda a voltar ao contentamento genuíno.',
    receiptSummaryNormal:
      'Contentamento e gratidão: permita-se saborear as boas coisas já conquistadas.',
    receiptSummaryReversed:
      'Olhe além da aparência: descubra o que está faltando por dentro em vez de exagerar fora.',
    advice: 'Liste três coisas boas do seu momento presente antes de cobrar mais de si.',
  },
  {
    id: 'copas-10-dez',
    name: 'Dez de Copas',
    arcana: 'Menor',
    suit: 'Copas',
    number: 10,
    rankLabel: '10',
    element: 'Água',
    astrology: 'Marte em Peixes',
    keywordsNormal: ['Harmonia', 'Pertencimento', 'Alegria plena', 'Lar'],
    keywordsReversed: ['Idealização', 'Tensão familiar', 'Ruído', 'Desalinhamento'],
    meaningNormal:
      'O Dez de Copas pinta o horizonte com senso de pertencimento e paz compartilhada. Mais do que um retrato perfeito de cinema, lembra o valor das relações reais que oferecem abrigo, riso e apoio cotidiano.',
    meaningReversed:
      'Invertido, aponta atrito nas relações próximas ou frustração por comparar sua vida real a um ideal inatingível. Pequenas conversas francas e limites gentis costuram mais harmonia do que fingir que está tudo perfeito.',
    receiptSummaryNormal:
      'Senso de lar e pertencimento: cultive os vínculos que trazem calma e verdade.',
    receiptSummaryReversed:
      'Abandone o ideal perfeito e cuide das conversas reais que pedem delicadeza.',
    advice: 'Demonstre presença verdadeira para quem compartilha o cotidiano com você.',
  },
  {
    id: 'copas-11-pajem',
    name: 'Pajem de Copas',
    arcana: 'Menor',
    suit: 'Copas',
    number: 11,
    rankLabel: 'Pajem',
    element: 'Água',
    keywordsNormal: ['Curiosidade', 'Sensibilidade', 'Mensagem', 'Imaginação'],
    keywordsReversed: ['Imaturidade', 'Melindre', 'Insegurança', 'Fantasia'],
    meaningNormal:
      'O Pajem de Copas chega com olhos brilhantes, ideias delicadas e disposição para aprender sobre o próprio coração. Pode trazer um elogio inesperado, um impulso artístico ou a vontade gostosa de testar algo novo só por encantamento.',
    meaningReversed:
      'Invertido, mostra sensibilidade exagerada, dificuldade de lidar com críticas simples ou tendência a fugir para a fantasia diante de um problema concreto. Ancorar a imaginação na prática mantém sua doçura forte.',
    receiptSummaryNormal:
      'Escute suas ideias sensíveis e permita-se criar com leveza e curiosidade.',
    receiptSummaryReversed:
      'Não leve tudo para o lado pessoal; dê chão firme aos seus sentimentos.',
    advice: 'Anote uma ideia criativa que surgiu hoje antes que o senso crítico a apague.',
  },
  {
    id: 'copas-12-cavaleiro',
    name: 'Cavaleiro de Copas',
    arcana: 'Menor',
    suit: 'Copas',
    number: 12,
    rankLabel: 'Cavaleiro',
    element: 'Água',
    keywordsNormal: ['Romance', 'Convite', 'Idealismo', 'Gesto sincero'],
    keywordsReversed: ['Oscilação', 'Promessa vaga', 'Drama', 'Fuga'],
    meaningNormal:
      'O Cavaleiro de Copas avança guiado pelo afeto, pela poesia e pela vontade de aproximar corações. É um convite para agir com charme sincero, expressar o que te move e cuidar da beleza dos gestos cotidianos.',
    meaningReversed:
      'Invertido, alerta para promessas bonitas sem sustentação prática ou mudanças bruscas de humor. Emoção genuína não precisa de pressa teatral; consistência no tempo mostra melhor a direção real.',
    receiptSummaryNormal:
      'Aja com afeto e sinceridade, trazendo delicadeza aos seus encontros e projetos.',
    receiptSummaryReversed:
      'Valorize atitudes consistentes mais do que palavras bonitas e passageiras.',
    advice: 'Aproxime-se com sinceridade, mantendo um pé no ideal e outro na realidade.',
  },
  {
    id: 'copas-13-rainha',
    name: 'Rainha de Copas',
    arcana: 'Menor',
    suit: 'Copas',
    number: 13,
    rankLabel: 'Rainha',
    element: 'Água',
    keywordsNormal: ['Empatia', 'Intuição', 'Acolhimento', 'Profundidade'],
    keywordsReversed: ['Sobrecarga', 'Esponja emocional', 'Carência', 'Retraimento'],
    meaningNormal:
      'A Rainha de Copas escuta o que não foi dito e acolhe sem julgar. Ela lembra que sensibilidade madura é força — capaz de oferecer calma em águas agitadas enquanto mantém os próprios sentimentos reconhecidos e cuidados.',
    meaningReversed:
      'Invertida, sinaliza que você pode estar absorvendo problemas que não são seus até se esgotar. Cuidar de alguém não significa carregar a dor no lugar da pessoa. Delimite onde começa o outro e onde termina sua paz.',
    receiptSummaryNormal:
      'Empatia lúcida: acolha o que sente com calma e confie na própria escuta.',
    receiptSummaryReversed:
      'Pare de absorver o clima alheio; proteja sua própria reserva emocional.',
    advice: 'Seja com você mesmo tão compreensivo quanto você costuma ser com quem ama.',
  },
  {
    id: 'copas-14-rei',
    name: 'Rei de Copas',
    arcana: 'Menor',
    suit: 'Copas',
    number: 14,
    rankLabel: 'Rei',
    element: 'Água',
    keywordsNormal: ['Maturidade emocional', 'Calma', 'Diplomacia', 'Sabedoria'],
    keywordsReversed: ['Repressão', 'Frieza', 'Ressentimento', 'Instabilidade'],
    meaningNormal:
      'O Rei de Copas atravessa ondas altas sem perder a serenidade do leme. Ele não ignora o que sente; apenas sabe dar espaço às emoções antes de decidir. É um convite para responder a situações delicadas com firmeza gentil.',
    meaningReversed:
      'Invertido, mostra o peso de engolir sentimentos para parecer forte o tempo todo — ou de deixá-los escapar de forma torta. Maturidade afetiva não é silêncio frio, mas honestidade equilibrada.',
    receiptSummaryNormal:
      'Mantenha o leme sereno: sinta com profundidade e responda com equilíbrio.',
    receiptSummaryReversed:
      'Não reprima tudo para parecer firme; dê voz calma ao que te incomoda.',
    advice: 'Antes de reagir em uma conversa tensa, respire fundo e escolha o tom mais lúcido.',
  },

  // =========================================================
  // OUROS (Elemento Terra — corpo, rotina, trabalho, recursos)
  // =========================================================
  {
    id: 'ouros-01-as',
    name: 'Ás de Ouros',
    arcana: 'Menor',
    suit: 'Ouros',
    number: 1,
    rankLabel: 'Ás',
    element: 'Terra',
    astrology: 'Terra em raiz (Touro, Virgem, Capricórnio)',
    keywordsNormal: ['Semente', 'Oportunidade', 'Estabilidade', 'Praticidade'],
    keywordsReversed: ['Oportunidade perdida', 'Descuido', 'Atraso', 'Insegurança'],
    meaningNormal:
      'O Ás de Ouros oferece uma semente concreta que pede cuidado diário. Pode ser um hábito novo, uma ideia de trabalho, um ajuste na organização ou um passo prático que traz segurança aos poucos. Comece pequeno e consistente.',
    meaningReversed:
      'Invertido, lembra que uma boa chance pode passar despercebida por falta de planejamento ou desânimo. Também convida a cuidar melhor do básico — descanso, organização e clareza nos gastos — antes de assumir novas metas.',
    receiptSummaryNormal:
      'Uma semente concreta está na mesa; cultive com consistência e pragmatismo.',
    receiptSummaryReversed:
      'Reforce o básico e organize seus recursos antes de dar o próximo passo.',
    advice: 'Invista tempo hoje em um passo simples que gera resultado real ao longo do mês.',
  },
  {
    id: 'ouros-02-dois',
    name: 'Dois de Ouros',
    arcana: 'Menor',
    suit: 'Ouros',
    number: 2,
    rankLabel: '2',
    element: 'Terra',
    astrology: 'Júpiter em Capricórnio',
    keywordsNormal: ['Malabarismo', 'Adaptação', 'Ritmo', 'Prioridades'],
    keywordsReversed: ['Sobrecarga', 'Desorganização', 'Aperto', 'Queda de bola'],
    meaningNormal:
      'O Dois de Ouros retrata a arte de equilibrar várias frentes com jogo de cintura. Desde que você respeite seu fôlego, adaptar o ritmo entre trabalho, descanso e vida pessoal pode fluir com leveza e bom humor.',
    meaningReversed:
      'Invertido, avisa que há pratinhos demais girando ao mesmo tempo. Insistir em dar conta de tudo sem delegar ou cortar prioridades leva ao desgaste. Simplificar a lista da semana traz respiro imediato.',
    receiptSummaryNormal:
      'Flexibilidade para equilibrar múltiplas tarefas sem perder a leveza do passo.',
    receiptSummaryReversed:
      'Excessos na agenda: escolha o que pode esperar antes que o cansaço decida por você.',
    advice: 'Tire ao menos um compromisso não essencial da semana para recuperar margem.',
  },
  {
    id: 'ouros-03-tres',
    name: 'Três de Ouros',
    arcana: 'Menor',
    suit: 'Ouros',
    number: 3,
    rankLabel: '3',
    element: 'Terra',
    astrology: 'Marte em Capricórnio',
    keywordsNormal: ['Colaboração', 'Ofício', 'Aprendizado', 'Construção'],
    keywordsReversed: ['Desalinhamento', 'Falta de diálogo', 'Pressa', 'Retrabalho'],
    meaningNormal:
      'O Três de Ouros valoriza o trabalho bem-feito e o ganho que surge quando diferentes olhares se unem. Trocar feedback, pedir opinião técnica e alinhar papéis eleva a qualidade do resultado muito além do esforço solitário.',
    meaningReversed:
      'Invertido, indica ruídos de equipe, falta de reconhecimento mútuo ou tentativa de fazer tudo sem combinar critérios antes. Retomar a conversa sobre expectativas poupa retrabalho e irritação.',
    receiptSummaryNormal:
      'Bons resultados crescem na troca sincera e no capricho de cada etapa.',
    receiptSummaryReversed:
      'Alinhe expectativas com quem colabora com você para evitar retrabalho.',
    advice: 'Compartilhe um rascunho em vez de esperar a versão perfeita para ouvir sugestões.',
  },
  {
    id: 'ouros-04-quatro',
    name: 'Quatro de Ouros',
    arcana: 'Menor',
    suit: 'Ouros',
    number: 4,
    rankLabel: '4',
    element: 'Terra',
    astrology: 'Sol em Capricórnio',
    keywordsNormal: ['Conservação', 'Segurança', 'Cautela', 'Limites'],
    keywordsReversed: ['Desapego', 'Rigidez', 'Medo de perder', 'Flexibilização'],
    meaningNormal:
      'O Quatro de Ouros destaca o valor de proteger o que foi construído com esforço, mantendo reservas e limites claros. Apenas cuide para que a prudência saudável não vire uma postura fechada demais que impede trocas boas.',
    meaningReversed:
      'Invertido, convida a soltar um controle excessivo ou revisar onde o medo de perder está travando escolhas necessárias. Abrir um pouco as mãos permite tanto renovar recursos quanto respirar com mais tranquilidade.',
    receiptSummaryNormal:
      'Cautela e limites protegem o que você construiu; evite apenas fechar demais o punho.',
    receiptSummaryReversed:
      'Hora de flexibilizar o apego e permitir que a energia volte a circular.',
    advice: 'Observe se você está guardando algo por prudência real ou apenas por receio antigo.',
  },
  {
    id: 'ouros-05-cinco',
    name: 'Cinco de Ouros',
    arcana: 'Menor',
    suit: 'Ouros',
    number: 5,
    rankLabel: '5',
    element: 'Terra',
    astrology: 'Mercúrio em Touro',
    keywordsNormal: ['Escassez', 'Desamparo', 'Cansaço', 'Apoio próximo'],
    keywordsReversed: ['Recuperação', 'Alívio', 'Reencontro', 'Ajuda aceita'],
    meaningNormal:
      'O Cinco de Ouros retrata fases de aperto — físico, emocional ou material — em que o frio lá fora faz esquecer a luz acesa logo ao lado. Pedir apoio não diminui sua autonomia; muitas vezes é o atalho mais honesto para sair da chuva.',
    meaningReversed:
      'Invertido, anuncia uma melhora gradual de clima. O aperto começa a aliviar e você percebe recursos, pessoas ou ideias que ajudam a recompor o chão. Aceite a ajuda simples sem culpa.',
    receiptSummaryNormal:
      'Mesmo em dias de aperto, existe abrigo próximo; não tenha receio de pedir apoio.',
    receiptSummaryReversed:
      'Sinal de alívio gradual: reconstrua passo a passo e reconheça o apoio disponível.',
    advice: 'Converse com alguém de confiança sobre o que hoje está pesando demais para levar só.',
  },
  {
    id: 'ouros-06-seis',
    name: 'Seis de Ouros',
    arcana: 'Menor',
    suit: 'Ouros',
    number: 6,
    rankLabel: '6',
    element: 'Terra',
    astrology: 'Lua em Touro',
    keywordsNormal: ['Generosidade', 'Equilíbrio', 'Partilha', 'Apoio mútuo'],
    keywordsReversed: ['Desequilíbrio', 'Condições', 'Culpa', 'Excesso de doação'],
    meaningNormal:
      'O Seis de Ouros celebra a circulação justa de tempo, afeto e recursos. Tanto oferecer quanto receber com dignidade fazem parte da mesma balança. Quando a troca é clara, todo mundo sai mais leve.',
    meaningReversed:
      'Invertido, chama atenção para favores cheios de cobranças ocultas ou para o hábito de doar além da própria conta. Generosidade saudável inclui saber dizer não quando a balança inclina demais.',
    receiptSummaryNormal:
      'Troca justa entre dar e receber mantém os vínculos leves e respeitosos.',
    receiptSummaryReversed:
      'Verifique se o favor vem com peso oculto ou se você anda se doando além do limite.',
    advice: 'Aceite um gesto gentil hoje sem se sentir imediatamente em dívida.',
  },
  {
    id: 'ouros-07-sete',
    name: 'Sete de Ouros',
    arcana: 'Menor',
    suit: 'Ouros',
    number: 7,
    rankLabel: '7',
    element: 'Terra',
    astrology: 'Saturno em Touro',
    keywordsNormal: ['Paciência', 'Avaliação', 'Cultivo', 'Tempo certo'],
    keywordsReversed: ['Impaciência', 'Desânimo', 'Ajuste de rota', 'Cansaço'],
    meaningNormal:
      'O Sete de Ouros convida a parar um instante e olhar para o que já brotou. Nem todo esforço mostra resultado imediato; há plantas que amadurecem sob a terra antes de florir. Avalie com calma o que merece mais rega.',
    meaningReversed:
      'Invertido, mostra frustração por não ver retorno rápido ou percepção de que certo esforço não está compensando. Em vez de abandonar tudo no impulso, analise onde vale podar para canalizar energia melhor.',
    receiptSummaryNormal:
      'Respeite o tempo de maturação e avalie com calma onde vale seguir investindo esforço.',
    receiptSummaryReversed:
      'Reveja o método com lucidez; nem toda demora é erro, mas algumas merecem ajuste.',
    advice: 'Reconheça o que já cresceu nos últimos meses antes de julgar seu progresso.',
  },
  {
    id: 'ouros-08-oito',
    name: 'Oito de Ouros',
    arcana: 'Menor',
    suit: 'Ouros',
    number: 8,
    rankLabel: '8',
    element: 'Terra',
    astrology: 'Sol em Virgem',
    keywordsNormal: ['Dedicação', 'Prática', 'Aprimoramento', 'Constância'],
    keywordsReversed: ['Perfeccionismo', 'Monotonia', 'Atalho', 'Desgaste'],
    meaningNormal:
      'O Oito de Ouros honra a beleza da repetição consciente. Aprender um ofício, cuidar da rotina ou lapidar uma habilidade pede constância diária e presença nos detalhes. Cada pequena melhora soma mais do que parece.',
    meaningReversed:
      'Invertido, alerta para dois desvios: perfeccionismo que trava a entrega ou desânimo diante da rotina repetitiva. Retomar o prazer pelo processo ajuda a sair do piloto automático.',
    receiptSummaryNormal:
      'Maestria nasce da prática constante, com atenção serena a um detalhe de cada vez.',
    receiptSummaryReversed:
      'Cuidado com o perfeccionismo cansativo ou com a pressa em pular etapas essenciais.',
    advice: 'Feito com capricho e constância vale mais do que perfeito e adiado.',
  },
  {
    id: 'ouros-09-nove',
    name: 'Nove de Ouros',
    arcana: 'Menor',
    suit: 'Ouros',
    number: 9,
    rankLabel: '9',
    element: 'Terra',
    astrology: 'Vênus em Virgem',
    keywordsNormal: ['Autonomia', 'Refinamento', 'Colheita', 'Conforto próprio'],
    keywordsReversed: ['Excesso de trabalho', 'Isolamento', 'Insegurança', 'Desequilíbrio'],
    meaningNormal:
      'O Nove de Ouros celebra a tranquilidade de colher frutos do próprio esforço e apreciar a própria companhia. É um lembrete de que autonomia e prazer pelas coisas bem-feitas caminham juntas.',
    meaningReversed:
      'Invertido, pode indicar que o trabalho ocupou o espaço do lazer ou que você esqueceu de desfrutar o jardim que construiu. Também pede atenção para não confundir valor pessoal com produtividade.',
    receiptSummaryNormal:
      'Autonomia e prazer na própria companhia: desfrute os frutos que você cultivou.',
    receiptSummaryReversed:
      'Não deixe a rotina engolir o descanso; seu valor vai além da sua produtividade.',
    advice: 'Reserve um pequeno ritual de conforto hoje sem precisar justificar merecimento.',
  },
  {
    id: 'ouros-10-dez',
    name: 'Dez de Ouros',
    arcana: 'Menor',
    suit: 'Ouros',
    number: 10,
    rankLabel: '10',
    element: 'Terra',
    astrology: 'Mercúrio em Virgem',
    keywordsNormal: ['Legado', 'Estabilidade', 'Continuidade', 'Base sólida'],
    keywordsReversed: ['Conflito familiar', 'Instabilidade', 'Cobrança', 'Curto prazo'],
    meaningNormal:
      'O Dez de Ouros fala de raízes profundas e visão de longo prazo — construir algo que traga segurança não só para hoje, mas para os próximos capítulos. Valorize tradições que fortalecem e decisões pensadas com calma.',
    meaningReversed:
      'Invertido, evidencia atritos sobre expectativas de família, mudanças bruscas nos planos ou foco excessivo apenas no ganho imediato. Revisitar o que sustenta sua paz no longo prazo devolve firmeza.',
    receiptSummaryNormal:
      'Visão de longo prazo e raízes firmes: cuide daquilo que sustenta seu futuro com calma.',
    receiptSummaryReversed:
      'Separe expectativas alheias do que realmente dá estabilidade ao seu próprio caminho.',
    advice: 'Pense em uma escolha pequena de hoje que seu eu de daqui a um ano vai agradecer.',
  },
  {
    id: 'ouros-11-pajem',
    name: 'Pajem de Ouros',
    arcana: 'Menor',
    suit: 'Ouros',
    number: 11,
    rankLabel: 'Pajem',
    element: 'Terra',
    keywordsNormal: ['Estudo', 'Curiosidade prática', 'Plano inicial', 'Disciplina'],
    keywordsReversed: ['Procrastinação', 'Distração', 'Desânimo', 'Falta de plano'],
    meaningNormal:
      'O Pajem de Ouros traz vontade genuína de aprender algo útil e transformar curiosidade em prática. É um bom momento para pesquisar, montar um plano simples e dar passos consistentes sem pressa.',
    meaningReversed:
      'Invertido, mostra ideias ficando só no papel ou dificuldade em manter o ritmo depois do entusiasmo inicial. Reduzir o tamanho da meta diária costuma destravar o movimento.',
    receiptSummaryNormal:
      'Boa fase para estudar, testar uma ideia prática e plantar novos hábitos.',
    receiptSummaryReversed:
      'Quebre a meta em passos bem pequenos para vencer a procrastinação.',
    advice: 'Dedique vinte minutos focados a um aprendizado que te dá brilho nos olhos.',
  },
  {
    id: 'ouros-12-cavaleiro',
    name: 'Cavaleiro de Ouros',
    arcana: 'Menor',
    suit: 'Ouros',
    number: 12,
    rankLabel: 'Cavaleiro',
    element: 'Terra',
    keywordsNormal: ['Constância', 'Confiabilidade', 'Método', 'Paciência'],
    keywordsReversed: ['Teimosia', 'Lentidão', 'Tédio', 'Inflexibilidade'],
    meaningNormal:
      'O Cavaleiro de Ouros não corre — ele avança sem falhar. Representa confiabilidade, cumprimento do combinado e paciência para fazer a base durar. Mesmo passos modestos, repetidos com calma, chegam longe.',
    meaningReversed:
      'Invertido, mostra rotina rígida demais, resistência a experimentar um método mais ágil ou sensação de estar estagnado no seguro. Pequenas mudanças controladas devolvem vitalidade ao trajeto.',
    receiptSummaryNormal:
      'Progresso firme e confiável: prefira consistência calma a arrancadas cansativas.',
    receiptSummaryReversed:
      'Flexibilize a rotina onde o hábito seguro já virou comodismo.',
    advice: 'Cumpra hoje o combinado mais simples que você vem adiando há dias.',
  },
  {
    id: 'ouros-13-rainha',
    name: 'Rainha de Ouros',
    arcana: 'Menor',
    suit: 'Ouros',
    number: 13,
    rankLabel: 'Rainha',
    element: 'Terra',
    keywordsNormal: ['Acolhimento prático', 'Cuidado', 'Zelo', 'Presença'],
    keywordsReversed: ['Sobrecarga doméstica', 'Descuido consigo', 'Tensão', 'Excesso'],
    meaningNormal:
      'A Rainha de Ouros une afeto e pé no chão. Ela cuida dos ambientes, da alimentação, do ritmo e das pessoas com naturalidade calorosa. É um convite para cuidar da vida real como quem cultiva um lar acolhedor.',
    meaningReversed:
      'Invertida, lembra que assumir o papel de resolver tudo cansa em silêncio. Quando você vira apenas suporte prático dos outros, o próprio bem-estar fica para depois. Reequilibre as tarefas.',
    receiptSummaryNormal:
      'Zelo prático e aconchego: pequenos cuidados cotidianos estabilizam todo o resto.',
    receiptSummaryReversed:
      'Divida responsabilidades e inclua a si mesmo na lista de cuidados diários.',
    advice: 'Arrume ou melhore um cantinho pequeno da sua casa que te traga sensação de calma.',
  },
  {
    id: 'ouros-14-rei',
    name: 'Rei de Ouros',
    arcana: 'Menor',
    suit: 'Ouros',
    number: 14,
    rankLabel: 'Rei',
    element: 'Terra',
    keywordsNormal: ['Prudência', 'Realização', 'Responsabilidade', 'Solidez'],
    keywordsReversed: ['Materialismo', 'Teimosia', 'Excesso de controle', 'Cansaço'],
    meaningNormal:
      'O Rei de Ouros constrói com serenidade e visão clara do terreno. Representa responsabilidade madura, bom gerenciamento do tempo e prazer em oferecer segurança sem ostentação.',
    meaningReversed:
      'Invertido, aponta teimosia, apego rígido ao controle ou tendência a medir tudo apenas por utilidade prática. Lembre-se de que descanso, leveza e imaginação também sustentam uma vida próspera.',
    receiptSummaryNormal:
      'Gestão madura e pé no chão: organize seus recursos pensando em tranquilidade duradoura.',
    receiptSummaryReversed:
      'Afrouxe o controle excessivo e dê espaço para prazeres que não exigem rendimento.',
    advice: 'Tome uma decisão prática olhando para o que traz paz no longo prazo.',
  },
];
