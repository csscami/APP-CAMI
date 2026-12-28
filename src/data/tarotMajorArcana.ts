import { TarotCardData } from '../types/tarot';

/**
 * Os 22 Arcanos Maiores do Tarot.
 * Cada carta possui textos originais distintos para posição normal e invertida,
 * além do campo opcional `imageUrl` caso deseje trocar a ilustração vetorial
 * por uma imagem própria no futuro.
 */
export const MAJOR_ARCANA: TarotCardData[] = [
  {
    id: 'maior-00-o-louco',
    name: 'O Louco',
    arcana: 'Maior',
    number: 0,
    rankLabel: '0',
    element: 'Ar',
    astrology: 'Urano',
    keywordsNormal: ['Começo', 'Liberdade', 'Espontaneidade', 'Confiança'],
    keywordsReversed: ['Impulsividade', 'Hesitação', 'Descuido', 'Incerteza'],
    meaningNormal:
      'O Louco convida a olhar para o novo com a mente desarmada de quem carrega apenas o essencial. Há um espaço de curiosidade e frescor à frente, onde experimentar sem exigir garantias imediatas pode abrir caminhos inesperados. O passo leve não pede irresponsabilidade, mas abertura sincera para aprender enquanto se caminha.',
    meaningReversed:
      'Invertido, O Louco pede atenção aos dois extremos: agir no impulso sem observar o terreno ou travar por medo de errar. Antes de saltar, vale checar se a pressa está escondendo algum desconforto ou se o excesso de cautela está impedindo uma escolha simples que já amadureceu.',
    receiptSummaryNormal:
      'Abertura para um ciclo novo com leveza, curiosidade e confiança no primeiro passo.',
    receiptSummaryReversed:
      'Equilibre o impulso e o medo: olhe onde pisa antes de decidir seu próximo movimento.',
    advice: 'Permita-se ser iniciante em algo importante, mas mantenha os olhos atentos ao caminho.',
  },
  {
    id: 'maior-01-o-mago',
    name: 'O Mago',
    arcana: 'Maior',
    number: 1,
    rankLabel: 'I',
    element: 'Ar',
    astrology: 'Mercúrio',
    keywordsNormal: ['Iniciativa', 'Foco', 'Recursos', 'Expressão'],
    keywordsReversed: ['Dispersão', 'Hesitação', 'Excesso', 'Ruído'],
    meaningNormal:
      'Tudo o que você precisa para começar já está sobre a mesa, ainda que em formas simples. O Mago lembra que intenção clara e ação concreta têm mais força do que esperar o cenário perfeito. É um bom momento para organizar ideias, comunicar o que deseja e transformar um rascunho em gesto real.',
    meaningReversed:
      'Na posição invertida, a energia se espalha em várias frentes ao mesmo tempo ou fica presa apenas no discurso. Pode haver talento de sobra faltando direção, ou dúvida sobre a própria capacidade. Reduzir o barulho e escolher uma única prioridade devolve a clareza.',
    receiptSummaryNormal:
      'Os recursos já estão à mão; alinhe intenção, palavra e ação em um único foco.',
    receiptSummaryReversed:
      'Energia dispersa: simplifique suas frentes e recupere o controle do que é essencial.',
    advice: 'Escolha uma tarefa concreta e dê o primeiro passo real hoje, sem esperar aprovação externa.',
  },
  {
    id: 'maior-02-a-sacerdotisa',
    name: 'A Sacerdotisa',
    arcana: 'Maior',
    number: 2,
    rankLabel: 'II',
    element: 'Água',
    astrology: 'Lua',
    keywordsNormal: ['Intuição', 'Silêncio', 'Mistério', 'Escuta'],
    keywordsReversed: ['Ruído interno', 'Ocultação', 'Dúvida', 'Afastamento'],
    meaningNormal:
      'A Sacerdotisa aponta para aquilo que ainda amadurece fora da vista. Em vez de forçar respostas rápidas, vale observar detalhes sutis, escutar o próprio desconforto e dar tempo ao que não quer se revelar à pressa. O silêncio aqui não é passividade, mas inteligência atenta.',
    meaningReversed:
      'Invertida, indica dificuldade de ouvir a própria percepção por excesso de opiniões alheias ou pela tentativa de ignorar um sinal evidente. Também pode lembrar que guardar tudo para si às vezes cria uma distância desnecessária. Nomear o que você sente já traz alívio.',
    receiptSummaryNormal:
      'Escute antes de agir; as respostas mais honestas costumam aparecer no silêncio.',
    receiptSummaryReversed:
      'Afaste o excesso de ruído externo e dê nome claro àquilo que você anda evitando sentir.',
    advice: 'Reserve alguns minutos longe de telas e notificações para perceber o que sua mente repete.',
  },
  {
    id: 'maior-03-a-imperatriz',
    name: 'A Imperatriz',
    arcana: 'Maior',
    number: 3,
    rankLabel: 'III',
    element: 'Terra',
    astrology: 'Vênus',
    keywordsNormal: ['Criatividade', 'Cuidado', 'Fertilidade', 'Conforto'],
    keywordsReversed: ['Exaustão', 'Bloqueio', 'Apego', 'Autonegligência'],
    meaningNormal:
      'A Imperatriz fala de cultivo paciente, prazer pelas coisas simples e capacidade de nutrir ideias, relações e ambientes. Aquilo que recebe atenção constante tende a florescer no próprio ritmo. É uma carta que convida a acolher o corpo, o descanso e o impulso criativo com generosidade.',
    meaningReversed:
      'Invertida, pode sinalizar desgaste por cuidar de tudo e de todos menos de si, ou uma sensação de secura criativa. Quando a cobrança aperta, a leveza desaparece. Talvez seja hora de reduzir excessos, pedir ajuda e deixar que algumas coisas cresçam sem controle rígido.',
    receiptSummaryNormal:
      'Nutra o que importa com paciência, afeto e atenção ao próprio bem-estar.',
    receiptSummaryReversed:
      'Sinal de esgotamento: redirecione um pouco do cuidado que você oferece também para si.',
    advice: 'Faça um pequeno gesto de carinho pela sua rotina e respeite o tempo de cada projeto.',
  },
  {
    id: 'maior-04-o-imperador',
    name: 'O Imperador',
    arcana: 'Maior',
    number: 4,
    rankLabel: 'IV',
    element: 'Fogo',
    astrology: 'Áries',
    keywordsNormal: ['Estrutura', 'Limites', 'Disciplina', 'Segurança'],
    keywordsReversed: ['Rigidez', 'Controle', 'Teimosia', 'Desordem'],
    meaningNormal:
      'O Imperador traz o convite para construir bases sólidas: rotina, acordos claros e limites saudáveis. Assumir o papel de organizar o próprio território não precisa soar frio; ao contrário, oferece calma mental para que a vida flua com menos improvisos cansativos.',
    meaningReversed:
      'Na posição invertida, a busca por estabilidade pode virar teimosia ou necessidade exagerada de controlar cada detalhe — ou ainda uma sensação de falta de firmeza nas próprias decisões. Rever regras antigas e flexibilizar a postura abre espaço para acordos mais justos.',
    receiptSummaryNormal:
      'Organização, clareza e limites firmes criam o terreno mais seguro para avançar.',
    receiptSummaryReversed:
      'Observe onde o controle virou rigidez ou onde falta uma estrutura básica para te apoiar.',
    advice: 'Defina um limite simples e sustentável — e cumpra esse combinado primeiro com você.',
  },
  {
    id: 'maior-05-o-hierofante',
    name: 'O Hierofante',
    arcana: 'Maior',
    number: 5,
    rankLabel: 'V',
    element: 'Terra',
    astrology: 'Touro',
    keywordsNormal: ['Sabedoria', 'Tradição', 'Aprendizado', 'Valores'],
    keywordsReversed: ['Questionamento', 'Autonomia', 'Ruptura', 'Inquietação'],
    meaningNormal:
      'O Hierofante lembra a força do conhecimento compartilhado, dos mentores e das práticas que atravessam o tempo. Buscar um método testado, trocar experiência com alguém mais vivido ou revisitar os valores que realmente sustentam suas escolhas pode trazer orientação concreta.',
    meaningReversed:
      'Invertido, desperta o olhar crítico diante de regras que você segue apenas por hábito. Nem toda tradição ainda serve ao momento atual. É um convite para separar o que é convicção verdadeira do que é apenas expectativa herdada de outras pessoas.',
    receiptSummaryNormal:
      'Apoie-se em bons aprendizados, trocas sinceras e valores que realmente fazem sentido.',
    receiptSummaryReversed:
      'Questione hábitos automáticos e escolha caminhos alinhados à sua própria consciência.',
    advice: 'Pergunte-se quais regras você cumpre por escolha e quais apenas por costume.',
  },
  {
    id: 'maior-06-os-enamorados',
    name: 'Os Enamorados',
    arcana: 'Maior',
    number: 6,
    rankLabel: 'VI',
    element: 'Ar',
    astrology: 'Gêmeos',
    keywordsNormal: ['Escolha', 'Encontro', 'Coerência', 'Aliança'],
    keywordsReversed: ['Indecisão', 'Conflito', 'Desalinhamento', 'Divisão'],
    meaningNormal:
      'Mais do que falar de romance, Os Enamorados colocam uma escolha de valores sob a luz. Trata-se de alinhar o que você pensa, o que sente e a forma como age — seja em um vínculo afetivo, em uma parceria ou numa decisão pessoal que pede honestidade inteira.',
    meaningReversed:
      'Invertida, a carta revela hesitação entre duas direções ou um ruído entre o que é dito e o que é feito. Em vez de tentar agradar a todos e ficar pela metade, vale investigar o que realmente pesa na balança e aceitar que toda escolha envolve uma pequena renúncia.',
    receiptSummaryNormal:
      'Um encontro ou decisão pede coerência entre o que você sente e o caminho que escolhe.',
    receiptSummaryReversed:
      'Indecisão e desalinhamento: reconheça o que precisa ser conversado ou priorizado.',
    advice: 'Diante de uma dúvida, observe qual opção te deixa mais fiel a quem você quer ser.',
  },
  {
    id: 'maior-07-o-carro',
    name: 'O Carro',
    arcana: 'Maior',
    number: 7,
    rankLabel: 'VII',
    element: 'Água',
    astrology: 'Câncer',
    keywordsNormal: ['Direção', 'Determinação', 'Avanço', 'Vontade'],
    keywordsReversed: ['Pressa', 'Desvio', 'Travamento', 'Desgaste'],
    meaningNormal:
      'O Carro fala de movimento firme nascido da integração entre lados opostos. Quando razão e emoção puxam na mesma direção, o progresso acontece com consistência. É uma carta que encoraja foco, postura ativa e confiança na capacidade de conduzir o próprio percurso.',
    meaningReversed:
      'Invertido, mostra forças puxando para lados contrários, sensação de estar patinando ou pressa em chegar sem checar o rumo. Desacelerar por um instante, ajustar as rédeas e retomar o propósito real costuma render muito mais do que empurrar no cansaço.',
    receiptSummaryNormal:
      'Foco e firmeza alinham vontades opostas e permitem avançar com clareza.',
    receiptSummaryReversed:
      'Reduza a pressa e realinhe o rumo antes de gastar mais energia.',
    advice: 'Confira se o destino para onde você está correndo ainda faz sentido para você.',
  },
  {
    id: 'maior-08-a-forca',
    name: 'A Força',
    arcana: 'Maior',
    number: 8,
    rankLabel: 'VIII',
    element: 'Fogo',
    astrology: 'Leão',
    keywordsNormal: ['Coragem', 'Gentileza', 'Autodomínio', 'Paciência'],
    keywordsReversed: ['Impaciência', 'Insegurança', 'Tensão', 'Cansaço'],
    meaningNormal:
      'A verdadeira firmeza aqui não nasce do grito nem do confronto bruto, mas da presença calma. A Força convida a acolher impulsos difíceis — raiva, medo ou ansiedade — com paciência e clareza, conduzindo a situação com tato, afeto e coragem serena.',
    meaningReversed:
      'Invertida, sugere desgaste emocional, reação à flor da pele ou dureza excessiva consigo mesmo. Quando a autocrítica pesa demais, a coragem encolhe. Recuperar o fôlego e tratar suas próprias vulnerabilidades com menos rigidez devolve o equilíbrio.',
    receiptSummaryNormal:
      'Coragem mansa: a serenidade costuma transformar mais do que o confronto rígido.',
    receiptSummaryReversed:
      'Alivie a tensão e a autocrítica; descanso também faz parte da sua força.',
    advice: 'Responda com calma à situação que hoje mais parece pedir uma reação impulsiva.',
  },
  {
    id: 'maior-09-o-ermitao',
    name: 'O Eremita',
    arcana: 'Maior',
    number: 9,
    rankLabel: 'IX',
    element: 'Terra',
    astrology: 'Virgem',
    keywordsNormal: ['Introspecção', 'Pausa', 'Discernimento', 'Maturidade'],
    keywordsReversed: ['Isolamento', 'Evitação', 'Ceticismo', 'Distância'],
    meaningNormal:
      'O Eremita ilumina um pequeno trecho de cada vez. Em vez de tentar enxergar o ano inteiro agora, a carta convida ao recolhimento lúcido para organizar pensamentos e separar o que é seu do que vem do barulho ao redor. Uma boa pausa poupa muitos passos em vão.',
    meaningReversed:
      'Na posição invertida, o recolhimento saudável pode deslizar para isolamento ou fechamento excessivo. Guardar tudo sozinho acaba amplificando dúvidas pequenas. Buscar uma conversa confiável ou voltar a circular um pouco pode trazer o ar fresco que faltava.',
    receiptSummaryNormal:
      'Recolha-se por um instante: a clareza costuma acender quando você ilumina um passo por vez.',
    receiptSummaryReversed:
      'Cuidado para que a pausa não vire fechamento; aceite companhia onde faz sentido.',
    advice: 'Tire um tempo só seu para pensar sem pressa, mas não transforme silêncio em muralha.',
  },
  {
    id: 'maior-10-a-roda-da-fortuna',
    name: 'A Roda da Fortuna',
    arcana: 'Maior',
    number: 10,
    rankLabel: 'X',
    element: 'Fogo',
    astrology: 'Júpiter',
    keywordsNormal: ['Ciclo', 'Movimento', 'Mudança', 'Adaptação'],
    keywordsReversed: ['Resistência', 'Atraso', 'Repetição', 'Imprevisto'],
    meaningNormal:
      'A Roda lembra que nenhuma fase permanece fixa para sempre. Há giros que chegam sem aviso, convidando à flexibilidade e ao senso de oportunidade. Estar aberto para ajustar planos e aproveitar o impulso do momento traz mais serenidade do que insistir no controle absoluto.',
    meaningReversed:
      'Invertida, aponta resistência a uma mudança já em curso ou a sensação de repetir um velho padrão. Nem todo contratempo significa derrota; às vezes é apenas o sinal de que a mesma estratégia antiga deixou de caber neste ciclo.',
    receiptSummaryNormal:
      'Os ciclos se movem; adapte-se ao giro do momento com leveza e atenção.',
    receiptSummaryReversed:
      'Observe onde um padrão se repete e permita-se mudar a resposta diante do inesperado.',
    advice: 'Aceite o que escapa ao seu controle e concentre energia em como você escolhe responder.',
  },
  {
    id: 'maior-11-a-justica',
    name: 'A Justiça',
    arcana: 'Maior',
    number: 11,
    rankLabel: 'XI',
    element: 'Ar',
    astrology: 'Libra',
    keywordsNormal: ['Equilíbrio', 'Verdade', 'Responsabilidade', 'Clareza'],
    keywordsReversed: ['Parcialidade', 'Desequilíbrio', 'Culpa', 'Adiamento'],
    meaningNormal:
      'A Justiça pede olhar límpido sobre causa e efeito. É um bom momento para revisar fatos com honestidade, equilibrar dar e receber e assumir a própria parte nos acordos feitos. Quando há transparência e proporção, as decisões ficam mais leves.',
    meaningReversed:
      'Invertida, alerta para julgamentos apressados — seja contra você ou contra outra pessoa — e para situações em que a balança anda visivelmente desigual. Evitar uma conversa necessária ou se culpar pelo que não dependia de você só atrasa o ajuste.',
    receiptSummaryNormal:
      'Clareza nos fatos, equilíbrio nas trocas e honestidade nas próprias escolhas.',
    receiptSummaryReversed:
      'Reveja julgamentos severos e perceba onde a balança pede um ajuste justo.',
    advice: 'Separe fatos concretos de suposições antes de tomar partido ou se cobrar demais.',
  },
  {
    id: 'maior-12-o-enforcado',
    name: 'O Enforcado',
    arcana: 'Maior',
    number: 12,
    rankLabel: 'XII',
    element: 'Água',
    astrology: 'Netuno',
    keywordsNormal: ['Perspectiva', 'Pausa', 'Entrega', 'Novo olhar'],
    keywordsReversed: ['Impaciência', 'Estagnação', 'Atraso', 'Renúncia vazia'],
    meaningNormal:
      'O Enforcado sugere suspender temporariamente a pressa para enxergar o cenário de outro ângulo. Aquilo que parecia um impasse talvez seja um intervalo necessário para amadurecer uma ideia ou abrir mão de um esforço que já não rendia frutos.',
    meaningReversed:
      'Invertido, mostra inquietação por ficar parado ou insistência em esperar que algo mude sem alterar a própria postura. Se a pausa perdeu o propósito e virou apenas adiamento, pode ser hora de descer da espera e fazer um pequeno ajuste concreto.',
    receiptSummaryNormal:
      'Virar o olhar de ponta-cabeça pode revelar uma solução que a pressa escondia.',
    receiptSummaryReversed:
      'Não confunda espera consciente com adiamento; identifique o que precisa ser solto.',
    advice: 'Tente descrever seu dilema atual pelo ponto de vista oposto ao que você defende.',
  },
  {
    id: 'maior-13-a-morte',
    name: 'A Morte',
    arcana: 'Maior',
    number: 13,
    rankLabel: 'XIII',
    element: 'Água',
    astrology: 'Escorpião',
    keywordsNormal: ['Encerramento', 'Renovação', 'Transição', 'Desapego'],
    keywordsReversed: ['Apego', 'Resistência', 'Estagnação', 'Medo de mudar'],
    meaningNormal:
      'Apesar do nome impactante, esta carta simboliza transições e encerramentos naturais. Assim como folhas secas abrem espaço para brotos novos, deixar ir um hábito, papel ou fase concluída prepara o terreno para algo mais verdadeiro e compatível com quem você é hoje.',
    meaningReversed:
      'Invertida, evidencia dificuldade em soltar algo que já cumpriu seu tempo. Segurar o passado por familiaridade costuma gerar cansaço silencioso. Não é preciso encerrar tudo bruscamente, mas admitir o que realmente chegou ao fim já traz leveza.',
    receiptSummaryNormal:
      'Fechar uma etapa com serenidade abre espaço fértil para uma renovação real.',
    receiptSummaryReversed:
      'Observe a que você se apega apenas por hábito e dê um primeiro passo de desapego.',
    advice: 'Deixe ir um compromisso ou hábito que já não conversa com o momento que você vive.',
  },
  {
    id: 'maior-14-a-temperanca',
    name: 'A Temperança',
    arcana: 'Maior',
    number: 14,
    rankLabel: 'XIV',
    element: 'Fogo',
    astrology: 'Sagitário',
    keywordsNormal: ['Moderação', 'Harmonia', 'Mistura', 'Paciência'],
    keywordsReversed: ['Exagero', 'Pressa', 'Descompasso', 'Extremos'],
    meaningNormal:
      'A Temperança celebra o caminho do meio e o ajuste gradual. Em vez de soluções radicais, propõe misturar calma e atitude, descanso e produtividade, razão e afeto até encontrar a medida certa. Pequenas correções constantes constroem equilíbrio duradouro.',
    meaningReversed:
      'Invertida, chama atenção para excessos ou oscilações bruscas entre o tudo e o nada. Quando o ritmo foge da medida, o corpo e o humor costumam avisar primeiro. Retomar uma cadência mais gentil ajuda a restaurar o eixo.',
    receiptSummaryNormal:
      'A medida certa nasce de pequenos ajustes constantes entre extremos opostos.',
    receiptSummaryReversed:
      'Atenção ao tudo ou nada: reduza excessos e busque um ritmo mais sustentável.',
    advice: 'Em vez de radicalizar, escolha um ajuste pequeno que você consiga manter por semanas.',
  },
  {
    id: 'maior-15-o-diabo',
    name: 'O Diabo',
    arcana: 'Maior',
    number: 15,
    rankLabel: 'XV',
    element: 'Terra',
    astrology: 'Capricórnio',
    keywordsNormal: ['Apego', 'Desejo', 'Padrões', 'Consciência'],
    keywordsReversed: ['Libertação', 'Despertar', 'Quebra de ciclo', 'Alívio'],
    meaningNormal:
      'O Diabo coloca luz sobre aquilo que nos prende por hábito, excesso ou desejo imediato — cobranças, distrações, vícios cotidianos ou relações desgastantes. Olhar para essas amarras sem vergonha é o primeiro passo: muitas vezes o nó está bem mais frouxo do que parece.',
    meaningReversed:
      'Invertida, é uma carta encorajadora de consciência e desligamento. Algo que antes parecia inevitável começa a perder força. Você percebe o gatilho antes de repetir o padrão automático e recupera margem para escolher diferente.',
    receiptSummaryNormal:
      'Reconheça os hábitos e apegos que consomem energia; nomeá-los já enfraquece a corrente.',
    receiptSummaryReversed:
      'Um padrão antigo perde força; aproveite a lucidez para consolidar escolhas mais livres.',
    advice: 'Note qual automatismo hoje promete alívio rápido, mas deixa cansaço logo depois.',
  },
  {
    id: 'maior-16-a-torre',
    name: 'A Torre',
    arcana: 'Maior',
    number: 16,
    rankLabel: 'XVI',
    element: 'Fogo',
    astrology: 'Marte',
    keywordsNormal: ['Ruptura', 'Verdade súbita', 'Desconstrução', 'Abertura'],
    keywordsReversed: ['Tensão adiada', 'Choque interno', 'Resistência', 'Reforma'],
    meaningNormal:
      'A Torre representa aquele momento em que uma estrutura frágil não sustenta mais o peso e cai para revelar o que é real. Embora desconfortável no primeiro instante, uma mudança brusca ou descoberta honesta libera espaço para reconstruir sobre bases mais sólidas.',
    meaningReversed:
      'Invertida, fala de um incômodo ou mudança que você tenta conter a todo custo, ou de uma virada interna silenciosa. Em vez de esperar o abalo ficar inevitável, pode ser mais gentil fazer reparos conscientes enquanto ainda há tempo de reorganizar o chão.',
    receiptSummaryNormal:
      'O que rui costuma estar apoiado em algo frágil; há chance de reconstruir com mais verdade.',
    receiptSummaryReversed:
      'Não adie pequenos ajustes necessários; encarar o desconforto cedo evita desgaste maior.',
    advice: 'Pergunte-se o que ainda permanece firme e verdadeiro mesmo quando o plano muda.',
  },
  {
    id: 'maior-17-a-estrela',
    name: 'A Estrela',
    arcana: 'Maior',
    number: 17,
    rankLabel: 'XVII',
    element: 'Ar',
    astrology: 'Aquário',
    keywordsNormal: ['Esperança', 'Inspiração', 'Serenidade', 'Autenticidade'],
    keywordsReversed: ['Desânimo', 'Cansaço', 'Descrença', 'Desconexão'],
    meaningNormal:
      'Depois da tempestade, A Estrela traz ar limpo e céu aberto. Ela convida a cultivar esperança realista, expressar-se com autenticidade e confiar novamente no próprio horizonte. É uma carta luminosa de restauração calma e conexão com o que faz sentido.',
    meaningReversed:
      'Invertida, mostra a sensação temporária de ter perdido o brilho ou a motivação. Quando a mente está cansada, até sonhos sinceros parecem distantes. Reacender pequenas fontes de prazer e inspiração no cotidiano ajuda a recuperar a perspectiva.',
    receiptSummaryNormal:
      'Um respiro de clareza, esperança tranquila e confiança no próprio caminho.',
    receiptSummaryReversed:
      'Cuide do desânimo com gentileza; comece por pequenas faíscas que te devolvem presença.',
    advice: 'Reconecte-se com algo simples que renova sua alegria de estar vivo hoje.',
  },
  {
    id: 'maior-18-a-lua',
    name: 'A Lua',
    arcana: 'Maior',
    number: 18,
    rankLabel: 'XVIII',
    element: 'Água',
    astrology: 'Peixes',
    keywordsNormal: ['Subjetividade', 'Sonhos', 'Sensibilidade', 'Incerteza'],
    keywordsReversed: ['Clareza gradual', 'Alívio', 'Lucidez', 'Desmistificação'],
    meaningNormal:
      'Sob a luz da Lua, as formas ganham sombras e nem tudo é exatamente o que parece à primeira vista. É um convite para acolher a imaginação e a sensibilidade, mas sem tomar medos noturnos como verdades definitivas. Espere o amanhecer antes de julgar o todo.',
    meaningReversed:
      'Invertida, a neblina começa a se dissipar. Dúvidas ou mal-entendidos que rondavam a cabeça perdem exagero quando olhados à luz do dia. Conversar claramente ou checar fatos concretos devolve tranquilidade.',
    receiptSummaryNormal:
      'Nem toda sombra é ameaça; respeite sua sensibilidade sem tirar conclusões no escuro.',
    receiptSummaryReversed:
      'A neblina diminui: olhar os fatos com calma ajuda a dissolver receios antigos.',
    advice: 'Evite decisões grandes em momentos de cansaço emocional; durma sobre a ideia.',
  },
  {
    id: 'maior-19-o-sol',
    name: 'O Sol',
    arcana: 'Maior',
    number: 19,
    rankLabel: 'XIX',
    element: 'Fogo',
    astrology: 'Sol',
    keywordsNormal: ['Vitalidade', 'Clareza', 'Alegria', 'Simplicidade'],
    keywordsReversed: ['Nuvem passageira', 'Exagero', 'Cansaço', 'Expectativa alta'],
    meaningNormal:
      'O Sol ilumina tudo com franqueza e calor. É uma carta que celebra presença, entusiasmo genuíno e transparência — tanto nas relações quanto nos projetos. Compartilhar o que te anima e celebrar pequenas vitórias amplia ainda mais essa energia boa.',
    meaningReversed:
      'Invertido, não apaga a luz, mas mostra nuvens passageiras, cansaço ou cobrança para estar sempre radiante. Às vezes a alegria fica tímida por um excesso de expectativa. Valorizar um progresso modesto já reacende o entusiasmo.',
    receiptSummaryNormal:
      'Luz clara sobre o caminho: celebre o que flui bem e aja com transparência.',
    receiptSummaryReversed:
      'Mesmo com nuvens passageiras, o brilho segue ali; diminua a cobrança por perfeição.',
    advice: 'Compartilhe uma boa notícia, um elogio sincero ou um momento leve com quem você gosta.',
  },
  {
    id: 'maior-20-o-julgamento',
    name: 'O Julgamento',
    arcana: 'Maior',
    number: 20,
    rankLabel: 'XX',
    element: 'Fogo',
    astrology: 'Plutão',
    keywordsNormal: ['Chamado', 'Revisão', 'Renascimento', 'Lucidez'],
    keywordsReversed: ['Autocrítica', 'Adiamento', 'Dúvida', 'Apego ao erro'],
    meaningNormal:
      'O Julgamento convida a olhar para a própria trajetória com honestidade madura — não para se condenar, mas para colher o aprendizado do que passou e responder a um novo chamado. Há sensação de despertar e chance de alinhar o próximo capítulo com mais verdade.',
    meaningReversed:
      'Invertido, aponta dificuldade de se perdoar por erros antigos ou receio de atender a uma mudança que você já sabe que faz sentido. Ficar remoendo o ontem tira energia daquilo que pede atenção agora.',
    receiptSummaryNormal:
      'Um convite de despertar: honre o que aprendeu e responda ao próximo capítulo com verdade.',
    receiptSummaryReversed:
      'Troque a culpa repetitiva pelo aprendizado e permita-se recomeçar mais leve.',
    advice: 'O que você aprenderia a soltar hoje se acreditasse que já pagou o preço da lição?',
  },
  {
    id: 'maior-21-o-mundo',
    name: 'O Mundo',
    arcana: 'Maior',
    number: 21,
    rankLabel: 'XXI',
    element: 'Terra',
    astrology: 'Saturno',
    keywordsNormal: ['Conclusão', 'Integração', 'Plenitude', 'Conquista'],
    keywordsReversed: ['Incompletude', 'Atalho', 'Falta de fechamento', 'Atraso'],
    meaningNormal:
      'O Mundo marca a sensação gostosa de fechar um ciclo com maturidade e reconhecer o quanto você cresceu no trajeto. Tudo o que foi experimentado se integra antes da próxima volta da espiral. Vale comemorar o feito inteiro antes de correr para o próximo desafio.',
    meaningReversed:
      'Invertido, sugere que alguma ponta solta impede o encerramento completo de uma fase — uma conversa pendente, um detalhe deixado para depois ou pressa em pular a celebração. Concluir bem o que já está quase pronto libera fôlego novo.',
    receiptSummaryNormal:
      'Fechamento e integração: reconheça sua travessia e celebre o ciclo concluído.',
    receiptSummaryReversed:
      'Finalize as pontas soltas antes de abrir um novo capítulo; evite atalhos agora.',
    advice: 'Dê a si mesmo um momento real de reconhecimento por tudo o que você já atravessou.',
  },
];
