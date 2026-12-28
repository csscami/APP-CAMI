import { TarotCardData } from '../types/tarot';

/**
 * 28 Arcanos Menores: Espadas (Ar) e Paus (Fogo).
 * Todas as cartas trazem interpretações originais e distintas para normal e invertida.
 */
export const MINOR_ESPADAS_PAUS: TarotCardData[] = [
  // =========================================================
  // ESPADAS (Elemento Ar — mente, clareza, comunicação, cortes)
  // =========================================================
  {
    id: 'espadas-01-as',
    name: 'Ás de Espadas',
    arcana: 'Menor',
    suit: 'Espadas',
    number: 1,
    rankLabel: 'Ás',
    element: 'Ar',
    astrology: 'Ar em raiz (Gêmeos, Libra, Aquário)',
    keywordsNormal: ['Clareza', 'Verdade', 'Ideia nítida', 'Corte'],
    keywordsReversed: ['Confusão', 'Dúvida', 'Palavras duras', 'Ruído mental'],
    meaningNormal:
      'O Ás de Espadas atravessa a neblina com uma ideia lúcida ou uma conversa franca. É o momento de nomear as coisas pelo que realmente são e cortar rodeios que só confundem. Verdade dita com respeito abre caminho.',
    meaningReversed:
      'Invertido, retrata pensamentos embaralhados, dificuldade de se expressar ou franqueza afiada demais usada no impulso. Esperar a mente esfriar evita ferir sem necessidade ou decidir no meio do ruído.',
    receiptSummaryNormal:
      'Clareza mental para enxergar o ponto central e dizer a verdade com respeito.',
    receiptSummaryReversed:
      'Confusão ou dureza nas palavras: espere a mente decantar antes de responder.',
    advice: 'Escreva o problema em uma única frase simples para tirar o excesso de drama.',
  },
  {
    id: 'espadas-02-dois',
    name: 'Dois de Espadas',
    arcana: 'Menor',
    suit: 'Espadas',
    number: 2,
    rankLabel: '2',
    element: 'Ar',
    astrology: 'Lua em Libra',
    keywordsNormal: ['Impasse', 'Pausa', 'Venda nos olhos', 'Equilíbrio tenso'],
    keywordsReversed: ['Decisão próxima', 'Sobrecarga', 'Verdade à mostra', 'Escolha'],
    meaningNormal:
      'O Dois de Espadas mostra alguém segurando duas lâminas em equilíbrio para evitar olhar para um dilema. A pausa é legítima enquanto os ânimos acalmam, mas ficar de olhos vendados por tempo demais também gera tensão.',
    meaningReversed:
      'Invertido, indica que o impasse chegou ao limite: mais cedo ou mais tarde a venda precisa cair. Mesmo que nenhuma opção seja perfeita, escolher conscientemente já alivia o peso da indefinição.',
    receiptSummaryNormal:
      'Impasse temporário: respire fundo, mas não adie indefinidamente o que pede olhar.',
    receiptSummaryReversed:
      'A venda cai: aceitar a escolha imperfeita costuma aliviar mais que a indecisão.',
    advice: 'Liste que informação concreta falta para você se sentir pronto para decidir.',
  },
  {
    id: 'espadas-03-tres',
    name: 'Três de Espadas',
    arcana: 'Menor',
    suit: 'Espadas',
    number: 3,
    rankLabel: '3',
    element: 'Ar',
    astrology: 'Saturno em Libra',
    keywordsNormal: ['Dor', 'Verdade difícil', 'Desilusão', 'Desabafo'],
    keywordsReversed: ['Cicatrização', 'Alívio', 'Reorganização', 'Perdão'],
    meaningNormal:
      'O Três de Espadas toca em um desconforto real — uma verdade que doeu ouvir, uma decepção ou um limite necessário. Fingir que não dói só prolonga o nó. Reconhecer o sentimento com honestidade é o começo da travessia.',
    meaningReversed:
      'Invertido, sinaliza que a nuvem mais pesada já começou a passar. A dor pode deixar lembrança, mas abre espaço para respirar com mais calma, falar do assunto sem tanta aspereza e retomar o cuidado consigo.',
    receiptSummaryNormal:
      'Acolha a verdade difícil sem endurecer o coração; chorar também limpa o caminho.',
    receiptSummaryReversed:
      'Recuperação gradual: o peso diminui à medida que você aceita deixar a ferida fechar.',
    advice: 'Não se obrigue a fingir leveza; nomear a mágoa com calma já começa a curá-la.',
  },
  {
    id: 'espadas-04-quatro',
    name: 'Quatro de Espadas',
    arcana: 'Menor',
    suit: 'Espadas',
    number: 4,
    rankLabel: '4',
    element: 'Ar',
    astrology: 'Júpiter em Libra',
    keywordsNormal: ['Descanso', 'Trégua', 'Silêncio', 'Recuperação'],
    keywordsReversed: ['Inquietação', 'Esgotamento', 'Volta lenta', 'Insônia mental'],
    meaningNormal:
      'O Quatro de Espadas prescreve uma trégua real para a cabeça. Antes de resolver o próximo capítulo, é preciso baixar as armas, descansar melhor e reduzir o excesso de estímulos. O silêncio aqui recompõe a lucidez.',
    meaningReversed:
      'Invertido, mostra uma mente que continua girando mesmo deitada no sofá — ou o retorno apressado à correria antes de recuperar energia. Faça uma pausa de verdade, sem transformar descanso em culpa.',
    receiptSummaryNormal:
      'Trégua necessária: descanse a mente antes de tentar resolver a próxima etapa.',
    receiptSummaryReversed:
      'Cansaço acumulado: diminua estímulos para interromper o excesso de pensamentos.',
    advice: 'Proteja hoje um bloco real de silêncio e descanso sem resolver nada mentalmente.',
  },
  {
    id: 'espadas-05-cinco',
    name: 'Cinco de Espadas',
    arcana: 'Menor',
    suit: 'Espadas',
    number: 5,
    rankLabel: '5',
    element: 'Ar',
    astrology: 'Vênus em Aquário',
    keywordsNormal: ['Conflito', 'Orgulho', 'Vitória vazia', 'Limite'],
    keywordsReversed: ['Reconciliação', 'Desarmamento', 'Aprendizado', 'Paz'],
    meaningNormal:
      'O Cinco de Espadas pergunta se vencer a discussão realmente compensa o estrago. Quando o orgulho toma a frente, mesmo quem leva a última palavra costuma sair desgastado. Escolha com cuidado quais batalhas merecem sua energia.',
    meaningReversed:
      'Invertido, traz desejo genuíno de baixar a guarda e encerrar desgastes antigos. Talvez não dê para desfazer tudo, mas admitir excessos e recusar novas provocações já restaura sua paz.',
    receiptSummaryNormal:
      'Escolha suas batalhas: nem toda vitória no argumento compensa a perda de paz.',
    receiptSummaryReversed:
      'Hora de desarmar o conflito e priorizar tranquilidade em vez de ter sempre razão.',
    advice: 'Pergunte-se: quero ter razão agora ou quero paz amanhã?',
  },
  {
    id: 'espadas-06-seis',
    name: 'Seis de Espadas',
    arcana: 'Menor',
    suit: 'Espadas',
    number: 6,
    rankLabel: '6',
    element: 'Ar',
    astrology: 'Mercúrio em Aquário',
    keywordsNormal: ['Travessia', 'Acalmar', 'Mudança necessária', 'Transição'],
    keywordsReversed: ['Apego ao drama', 'Atraso', 'Resistência', 'Ressaca'],
    meaningNormal:
      'O Seis de Espadas conduz o barco das águas agitadas para um trecho mais calmo. A transição ainda pede paciência e carrega lembranças da margem anterior, mas a direção aponta para mais respiro e clareza.',
    meaningReversed:
      'Invertido, mostra dificuldade em deixar para trás a confusão passada — voltando mentalmente à discussão ou adiando uma mudança simples que traria alívio. Remar um pouco cada dia já muda a paisagem.',
    receiptSummaryNormal:
      'Travessia rumo a águas mais tranquilas; aceite o ritmo gradual da mudança.',
    receiptSummaryReversed:
      'Evite voltar sempre ao mesmo turbilhão; permita-se seguir para um ambiente mais calmo.',
    advice: 'O que você pode deixar na margem anterior para viajar um pouco mais leve?',
  },
  {
    id: 'espadas-07-sete',
    name: 'Sete de Espadas',
    arcana: 'Menor',
    suit: 'Espadas',
    number: 7,
    rankLabel: '7',
    element: 'Ar',
    astrology: 'Lua em Aquário',
    keywordsNormal: ['Estratégia', 'Discrição', 'Atalho', 'Autopreservação'],
    keywordsReversed: ['Honestidade', 'Culpa', 'Exposição', 'Clareza'],
    meaningNormal:
      'O Sete de Espadas fala de agir com inteligência estratégica e discrição quando o confronto aberto não é o melhor caminho. Ainda assim, convida à sinceridade consigo: certifique-se de que você não está se esquivando de uma conversa importante.',
    meaningReversed:
      'Invertido, favorece colocar as cartas na mesa e abandonar meias-verdades. Segurar um segredo ou empurrar um desconforto para debaixo do tapete consome bem mais energia do que encarar o assunto diretamente.',
    receiptSummaryNormal:
      'Use discrição e estratégia, mas cheque se o atalho não está evitando uma verdade.',
    receiptSummaryReversed:
      'Hora de ser direto e claro: honestidade simplifica o que o desvio complica.',
    advice: 'Verifique se há algo que você está evitando dizer até para si mesmo.',
  },
  {
    id: 'espadas-08-oito',
    name: 'Oito de Espadas',
    arcana: 'Menor',
    suit: 'Espadas',
    number: 8,
    rankLabel: '8',
    element: 'Ar',
    astrology: 'Júpiter em Gêmeos',
    keywordsNormal: ['Autolimitação', 'Bloqueio mental', 'Receio', 'Crenças'],
    keywordsReversed: ['Alívio mental', 'Saída', 'Lucidez', 'Autonomia'],
    meaningNormal:
      'No Oito de Espadas, a sensação de estar encurralado quase sempre nasce mais de crenças rígidas do que de muros intransponíveis. Uma pequena brecha pode já estar disponível, bastando questionar a voz que diz que não há jeito.',
    meaningReversed:
      'Invertido, é um sopro de libertação: você percebe que parte das amarras eram apenas hábitos de pensamento. Mesmo um passo modesto quebra a sensação de paralisia e devolve a sensação de escolha.',
    receiptSummaryNormal:
      'Parte da prisão pode estar apenas na narrativa mental; procure a brecha real.',
    receiptSummaryReversed:
      'A lucidez afrouxa as amarras: dê um passo simples para recuperar autonomia.',
    advice: 'Escreva um medo que te trava hoje e liste uma evidência concreta que o contraria.',
  },
  {
    id: 'espadas-09-nove',
    name: 'Nove de Espadas',
    arcana: 'Menor',
    suit: 'Espadas',
    number: 9,
    rankLabel: '9',
    element: 'Ar',
    astrology: 'Marte em Gêmeos',
    keywordsNormal: ['Preocupação', 'Insônia', 'Ruminação', 'Ansiedade'],
    keywordsReversed: ['Perspectiva', 'Acalanto', 'Pedir ajuda', 'Amanhecer'],
    meaningNormal:
      'O Nove de Espadas retrata aquelas noites em que a mente amplia qualquer problema até ele parecer gigantesco. Quase sempre o cenário imaginado é bem mais duro do que a realidade concreta. Colocar o peso para fora — em papel ou conversa — ajuda a diminuir o volume.',
    meaningReversed:
      'Invertido, indica que a tempestade de pensamentos começa a perder força. Você reconhece que não precisa resolver a vida inteira de madrugada e pode buscar apoio prático para aliviar a carga.',
    receiptSummaryNormal:
      'A mente noturna costuma exagerar perigos; tire a preocupação da cabeça com papel ou conversa.',
    receiptSummaryReversed:
      'Perspectiva de volta: a tensão mental cede quando você compartilha o peso.',
    advice: 'Anote o que tira seu sono e separe o que depende de você do que ainda é suposição.',
  },
  {
    id: 'espadas-10-dez',
    name: 'Dez de Espadas',
    arcana: 'Menor',
    suit: 'Espadas',
    number: 10,
    rankLabel: '10',
    element: 'Ar',
    astrology: 'Sol em Gêmeos',
    keywordsNormal: ['Fim definitivo', 'Esgotamento', 'Aceitação', 'Virada'],
    keywordsReversed: ['Recuperação', 'Resistência', 'Aprendizado', 'Recomeço'],
    meaningNormal:
      'O Dez de Espadas marca o ponto em que não dá mais para prolongar uma situação esgotada. Ainda que a sensação inicial seja pesada, o fundo do ciclo também traz o primeiro risco claro do amanhecer ao fundo: daqui em diante, só há reconstrução.',
    meaningReversed:
      'Invertido, aponta recuperação lenta depois de um período desgastante — ou a tentativa de fingir que um problema acabou sem encarar seu fechamento. Dê tempo ao corpo e à mente para se recomporem com gentileza.',
    receiptSummaryNormal:
      'Um desgaste chega ao limite final; reconhecer o fim prepara o primeiro raio de alívio.',
    receiptSummaryReversed:
      'Recomposição gradual: respeite seu ritmo ao sair de um período puxado.',
    advice: 'Deixe encerrar de vez o que já mostrou não ter mais fôlego para continuar.',
  },
  {
    id: 'espadas-11-pajem',
    name: 'Pajem de Espadas',
    arcana: 'Menor',
    suit: 'Espadas',
    number: 11,
    rankLabel: 'Pajem',
    element: 'Ar',
    keywordsNormal: ['Investigação', 'Agilidade mental', 'Atenção', 'Perguntas'],
    keywordsReversed: ['Fofoca', 'Impulsividade verbal', 'Desatenção', 'Defensiva'],
    meaningNormal:
      'O Pajem de Espadas observa tudo com olhos vivos e faz boas perguntas. Ótimo momento para pesquisar, ler nas entrelinhas e checar fatos antes de firmar opinião. Sua curiosidade mental está afiada.',
    meaningReversed:
      'Invertido, pede cuidado com comentários apressados, respostas na defensiva ou excesso de consumo de notícias e boatos. Transformar inquietude em investigação serena rende muito mais.',
    receiptSummaryNormal:
      'Mente alerta e curiosa: faça boas perguntas e confira fatos antes de concluir.',
    receiptSummaryReversed:
      'Evite respostas precipitadas ou ruído de boatos; filtre melhor o que lê.',
    advice: 'Troque uma suposição rápida por uma pergunta direta e respeitosa.',
  },
  {
    id: 'espadas-12-cavaleiro',
    name: 'Cavaleiro de Espadas',
    arcana: 'Menor',
    suit: 'Espadas',
    number: 12,
    rankLabel: 'Cavaleiro',
    element: 'Ar',
    keywordsNormal: ['Agilidade', 'Decisão', 'Objetividade', 'Iniciativa'],
    keywordsReversed: ['Pressa cega', 'Agressividade', 'Imprudência', 'Desgaste'],
    meaningNormal:
      'O Cavaleiro de Espadas corta o ar em linha reta com foco e coragem intelectual. Quando um assunto pede resposta rápida e objetiva, essa determinação ajuda a destravar atrasos sem rodeios.',
    meaningReversed:
      'Invertido, avisa que velocidade sem direção atropela pessoas e detalhes importantes. Nem toda urgência é real. Conferir o freio por cinco minutos poupa consertos bem maiores depois.',
    receiptSummaryNormal:
      'Foco ágil e decisão objetiva para destravar o que pedia atitude.',
    receiptSummaryReversed:
      'Atenção à pressa e ao tom cortante; respire antes de acelerar.',
    advice: 'Revise sua mensagem ou plano uma vez antes de enviar no calor do momento.',
  },
  {
    id: 'espadas-13-rainha',
    name: 'Rainha de Espadas',
    arcana: 'Menor',
    suit: 'Espadas',
    number: 13,
    rankLabel: 'Rainha',
    element: 'Ar',
    keywordsNormal: ['Lucidez', 'Independência', 'Franqueza', 'Critério'],
    keywordsReversed: ['Frieza', 'Cinismo', 'Rigidez', 'Ressentimento'],
    meaningNormal:
      'A Rainha de Espadas enxerga além da aparência com inteligência afiada e serenidade. Ela lembra que gentileza e firmeza não se anulam: você pode estabelecer limites claros e dizer a verdade sem perder a elegância.',
    meaningReversed:
      'Invertida, alerta para endurecimento defensivo — responder com ironia ou distância fria por receio de se machucar novamente. Clareza mental brilha ainda mais quando não fecha o coração.',
    receiptSummaryNormal:
      'Lucidez elegante: sustente seus limites com franqueza, inteligência e calma.',
    receiptSummaryReversed:
      'Cuidado para que a autoproteção não se transforme em ironia ou frieza excessiva.',
    advice: 'Diga claramente o que pensa, mantendo respeito por quem está ouvindo.',
  },
  {
    id: 'espadas-14-rei',
    name: 'Rei de Espadas',
    arcana: 'Menor',
    suit: 'Espadas',
    number: 14,
    rankLabel: 'Rei',
    element: 'Ar',
    keywordsNormal: ['Raciocínio claro', 'Ética', 'Discernimento', 'Autoridade calma'],
    keywordsReversed: ['Autoritarismo', 'Frieza', 'Manipulação', 'Intolerância'],
    meaningNormal:
      'O Rei de Espadas representa pensamento estruturado, imparcialidade e firmeza ética. É um ótimo momento para analisar um problema complexo com lógica tranquila e tomar decisões sustentáveis.',
    meaningReversed:
      'Invertido, mostra o risco de usar inteligência apenas para impor vontade ou ignorar o impacto humano das escolhas. Razão madura sabe ouvir argumentos diferentes sem se sentir ameaçada.',
    receiptSummaryNormal:
      'Lógica serena, critério ético e firmeza ajudam a resolver questões complexas.',
    receiptSummaryReversed:
      'Não use a razão como armadura rígida; considere também o fator humano.',
    advice: 'Analise fatos e consequências com calma antes de emitir uma opinião final.',
  },

  // =========================================================
  // PAUS (Elemento Fogo — desejo, iniciativa, criatividade, energia)
  // =========================================================
  {
    id: 'paus-01-as',
    name: 'Ás de Paus',
    arcana: 'Menor',
    suit: 'Paus',
    number: 1,
    rankLabel: 'Ás',
    element: 'Fogo',
    astrology: 'Fogo em raiz (Áries, Leão, Sagitário)',
    keywordsNormal: ['Centelha', 'Entusiasmo', 'Iniciativa', 'Criatividade'],
    keywordsReversed: ['Bloqueio', 'Atraso', 'Cansaço', 'Falsa largada'],
    meaningNormal:
      'O Ás de Paus acende uma faísca criativa que dá vontade de começar agora. Seja um projeto pessoal, uma ideia ou um sopro de coragem, aproveite o embalo enquanto o fogo está vivo e dê forma concreta ao primeiro rascunho.',
    meaningReversed:
      'Invertido, mostra falta de faísca temporária ou frustração por uma ideia ainda não decolar. Em vez de forçar produtividade no vazio, dê tempo ao corpo descansar até o desejo voltar a aquecer.',
    receiptSummaryNormal:
      'Uma nova faísca criativa pede ação simples antes que o entusiasmo esfrie.',
    receiptSummaryReversed:
      'Sem pressa de forçar fogo em lenha úmida; descanse e retome quando clarear.',
    advice: 'Comece hoje um esboço de dez minutos daquela ideia que te deixa animado.',
  },
  {
    id: 'paus-02-dois',
    name: 'Dois de Paus',
    arcana: 'Menor',
    suit: 'Paus',
    number: 2,
    rankLabel: '2',
    element: 'Fogo',
    astrology: 'Marte em Áries',
    keywordsNormal: ['Planejamento', 'Horizonte', 'Visão', 'Escolha'],
    keywordsReversed: ['Medo de expandir', 'Indecisão', 'Apego ao seguro', 'Atraso'],
    meaningNormal:
      'O Dois de Paus segura o mapa nas mãos e olha para além do quintal conhecido. Você já deu passos importantes; agora o convite é planejar a expansão com calma e escolher em que direção quer mirar.',
    meaningReversed:
      'Invertido, mostra hesitação em sair da zona conhecida mesmo sentindo que já ficou pequena. O plano pode ficar girando na cabeça por receio de arriscar. Testar em pequena escala reduz o medo.',
    receiptSummaryNormal:
      'Olhe para o horizonte maior e desenhe os primeiros marcos do próximo passo.',
    receiptSummaryReversed:
      'Não deixe o receio reduzir o tamanho do plano; comece com um teste pequeno.',
    advice: 'Reserve um momento para visualizar onde você quer estar em alguns meses.',
  },
  {
    id: 'paus-03-tres',
    name: 'Três de Paus',
    arcana: 'Menor',
    suit: 'Paus',
    number: 3,
    rankLabel: '3',
    element: 'Fogo',
    astrology: 'Sol em Áries',
    keywordsNormal: ['Expansão', 'Espera ativa', 'Progresso', 'Confiança'],
    keywordsReversed: ['Atraso', 'Frustração', 'Falta de preparo', 'Recuo'],
    meaningNormal:
      'Os barcos já zarparam e o Três de Paus observa o horizonte com tranquilidade. Você fez sua parte inicial; agora vale acompanhar os sinais, ajustar detalhes e manter a confiança enquanto o movimento ganha corpo.',
    meaningReversed:
      'Invertido, indica demora para respostas ou sensação de que um plano esbarrou em obstáculos práticos. Use esse tempo para revisar a base em vez de apenas ficar impaciente olhando o mar.',
    receiptSummaryNormal:
      'Seus primeiros passos estão no mar; mantenha visão ampla e prontidão para ajustar.',
    receiptSummaryReversed:
      'Contratempos pedem revisão calma do plano, não abandono precipitado.',
    advice: 'Acompanhe o que já está em andamento antes de abrir mais uma frente nova.',
  },
  {
    id: 'paus-04-quatro',
    name: 'Quatro de Paus',
    arcana: 'Menor',
    suit: 'Paus',
    number: 4,
    rankLabel: '4',
    element: 'Fogo',
    astrology: 'Vênus em Áries',
    keywordsNormal: ['Celebração', 'Marco', 'Estabilidade', 'Alegria'],
    keywordsReversed: ['Tensão em casa', 'Falta de pausa', 'Incerteza', 'Pressa'],
    meaningNormal:
      'O Quatro de Paus ergue uma guirlanda para comemorar um marco importante — uma fase cumprida, um lar mais acolhedor ou uma conquista compartilhada. Parar para celebrar recarrega o entusiasmo para o próximo trecho.',
    meaningReversed:
      'Invertido, aponta pequena instabilidade no ambiente próximo ou o hábito de cruzar a linha de chegada e já correr para a próxima obrigação. Dê um respiro honesto ao que já foi vencido.',
    receiptSummaryNormal:
      'Pare para comemorar o marco alcançado e nutra os ambientes onde você se sente seguro.',
    receiptSummaryReversed:
      'Não pule a celebração nem deixe pequenos atritos tirarem o brilho do momento.',
    advice: 'Comemore uma pequena conquista desta semana do seu jeito favorito.',
  },
  {
    id: 'paus-05-cinco',
    name: 'Cinco de Paus',
    arcana: 'Menor',
    suit: 'Paus',
    number: 5,
    rankLabel: '5',
    element: 'Fogo',
    astrology: 'Saturno em Leão',
    keywordsNormal: ['Atrito', 'Disputa', 'Ruído', 'Estímulo'],
    keywordsReversed: ['Acordo', 'Evasão', 'Alívio', 'Cansaço de briga'],
    meaningNormal:
      'O Cinco de Paus reúne várias vozes e energias em direção cruzada. Pode ser uma disputa boba por espaço ou um debate criativo que precisa de regra clara. Organizar a conversa transforma barulho em resultado.',
    meaningReversed:
      'Invertido, sugere vontade de encerrar competições desnecessárias — ou desconforto por engolir divergências para evitar clima chato. Buscar alinhamento simples traz alívio rápido.',
    receiptSummaryNormal:
      'Muitas vozes disputando atenção: organize as regras do jogo antes de reagir.',
    receiptSummaryReversed:
      'Deixe para trás disputas sem sentido e priorize acordos claros.',
    advice: 'Em vez de falar mais alto, ajude a definir o objetivo comum da conversa.',
  },
  {
    id: 'paus-06-seis',
    name: 'Seis de Paus',
    arcana: 'Menor',
    suit: 'Paus',
    number: 6,
    rankLabel: '6',
    element: 'Fogo',
    astrology: 'Júpiter em Leão',
    keywordsNormal: ['Reconhecimento', 'Avanço', 'Confiança', 'Vitória'],
    keywordsReversed: ['Insegurança', 'Falta de crédito', 'Ego', 'Atraso'],
    meaningNormal:
      'O Seis de Paus celebra o reconhecimento merecido por um esforço que você sustentou. Não diminua o próprio mérito por timidez exagerada; receber elogios com gratidão fortalece sua confiança para seguir criando.',
    meaningReversed:
      'Invertido, revela frustração por não receber o retorno esperado ou dependência excessiva da validação externa. Lembre-se de reconhecer o próprio avanço mesmo quando a plateia anda distraída.',
    receiptSummaryNormal:
      'Reconhecimento e boa autoestima: receba o mérito do seu esforço com tranquilidade.',
    receiptSummaryReversed:
      'Não terceirize todo o seu valor aos aplausos; reconheça seu progresso por dentro.',
    advice: 'Aceite um elogio com um simples obrigado, sem tentar diminuí-lo.',
  },
  {
    id: 'paus-07-sete',
    name: 'Sete de Paus',
    arcana: 'Menor',
    suit: 'Paus',
    number: 7,
    rankLabel: '7',
    element: 'Fogo',
    astrology: 'Marte em Leão',
    keywordsNormal: ['Defesa', 'Posição firme', 'Perseverança', 'Coragem'],
    keywordsReversed: ['Cansaço', 'Sobrecarga', 'Ceder demais', 'Tensão'],
    meaningNormal:
      'O Sete de Paus pede firmeza para sustentar o que você acredita mesmo sob pressão ou opiniões contrárias. Você está em posição de defender suas prioridades com clareza e sem precisar perder a compostura.',
    meaningReversed:
      'Invertido, alerta para esgotamento de estar sempre na defensiva. Nem todo questionamento é um ataque; escolher onde ceder com segurança preserva fôlego para o que realmente importa.',
    receiptSummaryNormal:
      'Sustente seus limites e prioridades com firmeza tranquila, mesmo sob pressão.',
    receiptSummaryReversed:
      'Baixe um pouco a guarda onde não há ameaça real e recupere energia.',
    advice: 'Defenda um limite importante hoje de forma clara e sem se desculpar demais.',
  },
  {
    id: 'paus-08-oito',
    name: 'Oito de Paus',
    arcana: 'Menor',
    suit: 'Paus',
    number: 8,
    rankLabel: '8',
    element: 'Fogo',
    astrology: 'Mercúrio em Sagitário',
    keywordsNormal: ['Rapidez', 'Notícias', 'Fluidez', 'Embalo'],
    keywordsReversed: ['Atraso', 'Descompasso', 'Pressa', 'Ruído de comunicação'],
    meaningNormal:
      'O Oito de Paus acelera o ar com mensagens, decisões e assuntos ganhando ritmo ao mesmo tempo. Quando a fluidez chega, manter o foco claro ajuda a aproveitar o embalo sem espalhar energia demais.',
    meaningReversed:
      'Invertido, mostra mensagens desencontradas, atrasos em respostas ou ansiedade para que tudo aconteça instantaneamente. Conferir os detalhes antes de cobrar agilidade evita confusão.',
    receiptSummaryNormal:
      'Ritmo acelerado e boa fluidez: mantenha o foco para aproveitar as novidades.',
    receiptSummaryReversed:
      'Pequenos atrasos ou ruídos: confirme informações com calma antes de apressar.',
    advice: 'Organize as prioridades rápidas do dia para não confundir pressa com progresso.',
  },
  {
    id: 'paus-09-nove',
    name: 'Nove de Paus',
    arcana: 'Menor',
    suit: 'Paus',
    number: 9,
    rankLabel: '9',
    element: 'Fogo',
    astrology: 'Lua em Sagitário',
    keywordsNormal: ['Resiliência', 'Último esforço', 'Prudência', 'Firmeza'],
    keywordsReversed: ['Exaustão', 'Paranoia defensiva', 'Rendição', 'Peso'],
    meaningNormal:
      'O Nove de Paus reconhece o cansaço de quem já enfrentou várias curvas, mas destaca sua resistência. Falta menos do que parece; um pouco de cautela e ritmo bem dosado te ajudam a atravessar a reta final.',
    meaningReversed:
      'Invertido, avisa que insistir sem pausa pode beirar a exaustão. Baixar a vigilância por um instante, delegar algo ou descansar seriamente não é desistir — é estratégia para chegar inteiro.',
    receiptSummaryNormal:
      'Resiliência na reta final: dose bem a energia e mantenha limites saudáveis.',
    receiptSummaryReversed:
      'Cansaço acumulado: permita-se descansar sem enxergar toda pausa como derrota.',
    advice: 'Simplifique a reta final em vez de tentar aguentar tudo no modo rígido.',
  },
  {
    id: 'paus-10-dez',
    name: 'Dez de Paus',
    arcana: 'Menor',
    suit: 'Paus',
    number: 10,
    rankLabel: '10',
    element: 'Fogo',
    astrology: 'Saturno em Sagitário',
    keywordsNormal: ['Sobrecarga', 'Responsabilidade', 'Fardo', 'Esforço'],
    keywordsReversed: ['Alívio', 'Delegar', 'Soltar excesso', 'Redistribuição'],
    meaningNormal:
      'O Dez de Paus mostra os braços cheios de tarefas que se acumularam ao longo do caminho. Você é capaz, mas carregar tudo sozinho esconde a vista da estrada. Está na hora de selecionar o que realmente cabe nas suas mãos.',
    meaningReversed:
      'Invertido, sinaliza disposição para finalmente soltar pesos desnecessários e repartir obrigações. Pedir ajuda ou adiar o secundário devolve leveza às costas e clareza aos passos.',
    receiptSummaryNormal:
      'Peso excessivo nos braços: revise o que realmente precisa carregar sozinho.',
    receiptSummaryReversed:
      'Alívio ao soltar excessos: delegue ou corte tarefas que só drenam sua força.',
    advice: 'Escolha uma responsabilidade que você pode simplificar, dividir ou adiar hoje.',
  },
  {
    id: 'paus-11-pajem',
    name: 'Pajem de Paus',
    arcana: 'Menor',
    suit: 'Paus',
    number: 11,
    rankLabel: 'Pajem',
    element: 'Fogo',
    keywordsNormal: ['Entusiasmo', 'Exploração', 'Novidade', 'Espírito livre'],
    keywordsReversed: ['Dispersão', 'Impaciência', 'Inconstância', 'Dúvida'],
    meaningNormal:
      'O Pajem de Paus chega cheio de vontade de explorar novos territórios e aprender fazendo. Pode representar uma notícia animadora ou o desejo de testar um projeto diferente com coração aberto.',
    meaningReversed:
      'Invertido, mostra fogo de palha: muitos começos animados e poucos finais. Escolher uma ideia favorita e acompanhá-la por alguns dias já transforma entusiasmo em realização.',
    receiptSummaryNormal:
      'Vontade de experimentar o novo: dê asas à curiosidade sem medo de errar.',
    receiptSummaryReversed:
      'Evite começar mil coisas ao mesmo tempo; cultive constância em uma única ideia.',
    advice: 'Permita-se experimentar algo novo pelo simples prazer de descobrir como é.',
  },
  {
    id: 'paus-12-cavaleiro',
    name: 'Cavaleiro de Paus',
    arcana: 'Menor',
    suit: 'Paus',
    number: 12,
    rankLabel: 'Cavaleiro',
    element: 'Fogo',
    keywordsNormal: ['Aventura', 'Coragem', 'Paixão', 'Ação rápida'],
    keywordsReversed: ['Impulsividade', 'Irritação', 'Instabilidade', 'Pressa'],
    meaningNormal:
      'O Cavaleiro de Paus avança com magnetismo, entusiasmo e apetite por aventura. Ótima energia para sair da inércia, assumir um desafio inspirador e contagiar quem está por perto com energia viva.',
    meaningReversed:
      'Invertido, alerta para agir no calor do impulso, trocar de rumo rápido demais ou reagir com impaciência aos atrasos. Um pouco de planejamento preserva o brilho da coragem.',
    receiptSummaryNormal:
      'Coragem e energia viva para tirar planos da gaveta e dar movimento.',
    receiptSummaryReversed:
      'Segure o impulso passageiro: canalize o fogo com um mínimo de direção.',
    advice: 'Use sua energia extra para resolver algo que pedia coragem há semanas.',
  },
  {
    id: 'paus-13-rainha',
    name: 'Rainha de Paus',
    arcana: 'Menor',
    suit: 'Paus',
    number: 13,
    rankLabel: 'Rainha',
    element: 'Fogo',
    keywordsNormal: ['Presença', 'Magnetismo', 'Autoconfiança', 'Calor'],
    keywordsReversed: ['Cansaço', 'Insegurança', 'Ciúme', 'Excesso de cobrança'],
    meaningNormal:
      'A Rainha de Paus ilumina o ambiente sendo exatamente quem é. Ela combina calor humano, humor e firmeza sem precisar diminuir ninguém. É um convite para ocupar seu espaço com alegria e naturalidade.',
    meaningReversed:
      'Invertida, pode indicar bateria baixa tentando manter a aparência firme, ou comparação desnecessária com o brilho alheio. Voltar a atenção para o que te autentica devolve sua força.',
    receiptSummaryNormal:
      'Autenticidade e presença calorosa: ocupe seu espaço sem pedir desculpas por brilhar.',
    receiptSummaryReversed:
      'Deixe a comparação de lado e recarregue sua energia longe do excesso de cobrança.',
    advice: 'Faça hoje algo que expresse sua personalidade verdadeira sem tentar se encolher.',
  },
  {
    id: 'paus-14-rei',
    name: 'Rei de Paus',
    arcana: 'Menor',
    suit: 'Paus',
    number: 14,
    rankLabel: 'Rei',
    element: 'Fogo',
    keywordsNormal: ['Visão', 'Liderança calorosa', 'Iniciativa', 'Carisma'],
    keywordsReversed: ['Impulsividade', 'Autoritarismo', 'Impaciência', 'Ego'],
    meaningNormal:
      'O Rei de Paus conduz com visão ampla e entusiasmo maduro. Ele inspira em vez de mandar, transformando ideias ousadas em direção clara para si e para quem caminha junto.',
    meaningReversed:
      'Invertido, mostra o risco de querer que tudo aconteça no próprio ritmo ou perder a escuta por impaciência. Liderar bem começa por respeitar o tempo e a voz de quem está ao redor.',
    receiptSummaryNormal:
      'Visão madura e entusiasmo firme: inspire pelo exemplo ao conduzir seus planos.',
    receiptSummaryReversed:
      'Domine a impaciência e abra mais espaço para escutar outras perspectivas.',
    advice: 'Transforme uma visão empolgante em um combinado claro que motive as pessoas envolvidas.',
  },
];
