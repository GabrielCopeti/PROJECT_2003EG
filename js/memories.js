// =====================================================================
// CONFIGURAÇÃO PERSONALIZÁVEL — GABRIEL & ELOÍSA (20.03)
// Edite apenas este arquivo para atualizar datas, senhas, fotos,
// carimbos, textos dos capítulos, música, motivos, céu e carta lacrada.
// =====================================================================
window.Temple2003 = window.Temple2003 || {};

window.Temple2003.CONFIG = {
  // Nome exibido no campo de usuário e no rodapé do templo
  recipientLabel: "Eloísa (meu amor)",
  coupleLabel: "Gabriel & Eloísa",

  // URL pública do presente (usada no cartão de QR Code para impressão)
  publicSiteUrl: "https://gabrielcopeti.github.io/PROJECT_2003EG/",

  // Data oficial de início do namoro (horário de Brasília -03:00)
  // Observação: se os 2 anos completam em 20/03/2027, mantenha 2025-03-20.
  // Se completaram em 20/03/2026, basta trocar para "2024-03-20T00:00:00-03:00".
  startDateISO: "2025-03-20T00:00:00-03:00",

  // Data do próximo grande marco (aniversário de 20 de março)
  nextAnniversaryMonth: 3, // Março
  nextAnniversaryDay: 20,

  // Opcional: coloque um arquivo MP3 em audio/musica.mp3 e preencha abaixo.
  // Se ficar vazio (""), toca a lira grega sintetizada automaticamente.
  // (O volume baixa suavemente quando o livro abre para leitura confortável!)
  customAudioSrc: "",

  // Senhas aceitas no portão do templo (sem espaços e em minúsculas)
  validPasswords: [
    "2003", "20/03", "20.03", "20-03",
    "20marco", "20março", "20demarco", "20demarço",
    "2anos", "marco", "março"
  ],

  // Palavras que formam o coração 3D
  heartWords: [
    "AMOR", "ELO", "2ANOS", "20/03", "LINDA", "PERFEITA",
    "PAZ", "TEAMO", "SORRISO", "SORTUDO", "VIDA", "DOCE",
    "BRILHO", "ETERNAMENTE", "<3"
  ],

  // Mensagens secretas ao clicar no brasão dourado 20.03 da cena 3D
  easterEggs: [
    "✦ Segredo do Templo: entre bilhões de pessoas, meu lugar favorito é ao seu lado.",
    "✦ Inscrição nas colunas: «Kairós» — cada instante contigo vale por uma eternidade.",
    "✦ Sussurro de 20.03: obrigado por transformar dias comuns na minha melhor história.",
    "✦ Oráculo do Amor: resposta confirmada — eu te escolheria em todas as vidas."
  ],

  // Modal "Céu de 20.03" — A Lua e as Estrelas da nossa data
  nightSky: {
    badge: "Efemérides Celestes • 20 de Março",
    title: "O Céu da Nossa Noite",
    moonPhaseName: "Equinócio de Outono & Lua Minguante Gibosa",
    moonIllumination: "72% iluminada sob o céu do Hemisfério Sul",
    poeticNote:
      "No dia 20 de março acontece o Equinócio — o instante raro do ano em que o dia e a noite têm exatamente a mesma duração, simbolizando equilíbrio perfeito. Foi sob esse céu em harmonia que a nossa história ganhou o seu próprio universo.",
    constellationTitle: "Constelação de Nós Dois • 20 · 03",
    highlights: [
      { label: "Equilíbrio Astral", value: "Sol cruzando o Equador Celeste (Equinócio)" },
      { label: "Estrela Guia", value: "Spica & Regulus brilhando no céu noturno de março" },
      { label: "Coordenada Eterna", value: "Onde o meu caminho encontrou o seu" }
    ]
  },

  // Capítulos do Livro (Folhas 1 a 5)
  // Coloque suas fotos reais em fotos/foto1.jpg até fotos/foto5.jpg
  milestones: [
    {
      kicker: "Capítulo I • 20 de Março",
      title: "Onde Tudo Começou",
      date: "O Primeiro Sim",
      stamp: "20.03 • Nosso Início",
      photo: "fotos/foto1.jpg",
      caption: "O início da nossa história",
      text: "Aqui você pode escrever o que sentiu no dia 20 de março quando tudo começou oficialmente. Um momento que transformou dias comuns em memórias que eu guardo com todo carinho."
    },
    {
      kicker: "Capítulo II • Primeiros Passos",
      title: "Risos e Descobertas",
      date: "Nossas Primeiras Saídas",
      stamp: "Primeiros Encontros",
      photo: "fotos/foto2.jpg",
      caption: "Cada conversa parecia passar rápido demais",
      text: "Espaço para relembrar aquele passeio especial, a piada interna que nasceu ali e a certeza de que estar ao seu lado deixava qualquer lugar mais leve."
    },
    {
      kicker: "Capítulo III • Cumplicidade",
      title: "Nosso Ritmo",
      date: "Construindo Paz",
      stamp: "Meu Lugar Favorito",
      photo: "fotos/foto3.jpg",
      caption: "Quando virou casa estar perto de você",
      text: "Escreva sobre os momentos simples — um filme, um café, um abraço depois de um dia cansativo — em que você percebeu que o amor mora nos detalhes."
    },
    {
      kicker: "Capítulo IV • Aventuras",
      title: "Memórias que Ficam",
      date: "Viagens e Datas Especiais",
      stamp: "Dias Inesquecíveis",
      photo: "fotos/foto4.jpg",
      caption: "Mais um capítulo inesquecível",
      text: "Conte aquela história marcante de vocês dois, o lugar que adoraram visitar ou um dia que saiu diferente do planejado e virou o melhor de todos."
    },
    {
      kicker: "Capítulo V • Dois Anos",
      title: "E o Melhor Ainda Está por Vir",
      date: "20 de Março • Hoje",
      stamp: "20.03 • 2 Anos Juntos",
      photo: "fotos/foto5.jpg",
      caption: "730 dias escolhendo você",
      text: "Dois anos ao seu lado são a minha parte favorita dessa jornada. Obrigado por ser minha parceira, meu sorriso preferido e a minha paz."
    }
  ],

  // Folha 6 — Ampulheta de Cronos & Mensagem dos Grãos de Areia
  hourglassPoetry:
    "“Se cada grão de areia que cai nesta ampulheta fosse um motivo para te amar, nem todas as praias da Grécia e todos os séculos de Cronos seriam suficientes para medir o quanto eu amo você.”",

  // Folha 6 — Pote Digital: "Motivos para Eu Te Amar" (sorteio interativo)
  loveReasons: [
    "Pelo jeito que o seu sorriso ilumina qualquer dia difícil em menos de um segundo.",
    "Porque estar em silêncio ao seu lado tem a mesma paz de estar em casa.",
    "Pelas nossas piadas internas que ninguém mais no mundo entenderia.",
    "Pelo carinho nos pequenos detalhes e pelo jeito único como você cuida de nós.",
    "Porque qualquer plano simples vira o meu momento favorito da semana com você.",
    "Pelo seu abraço, que desacelera o mundo inteiro lá fora.",
    "Porque em 730 dias você me fez ter ainda mais certeza de que é você.",
    "Pelo brilho nos seus olhos quando fala das coisas que ama.",
    "Porque com você o tempo do relógio (Cronos) vira sempre instante eterno (Kairós).",
    "Porque entre todos os caminhos possíveis, o meu coração sempre escolhe o seu."
  ],

  // Folha 6 — Curiosidades da Grécia Antiga
  greekFacts: [
    {
      label: "Meia Olimpíada",
      text: "Na Grécia Antiga, o tempo era contado em Olimpíadas (ciclos de 4 anos entre os jogos de Olímpia). Dois anos juntos já representam metade de uma Olimpíada inteira!"
    },
    {
      label: "Guerra de Troia",
      text: "Segundo Homero na Ilíada, o cerco de Troia durou 10 anos no mito. Os nossos 2 anos são um quinto dessa lenda — só que em vez de batalhas, construímos paz."
    },
    {
      label: "Atenas Clássica",
      text: "O apogeu clássico de Atenas durou cerca de um século, mas foi decidido em dias e anos de encontros, diálogos e escolhas — como cada dia que construímos juntos."
    },
    {
      label: "Cronos & Kairós",
      text: "Os gregos distinguiam Cronos (o tempo medido pelo relógio) de Kairós (o instante perfeito). Com você, até o Cronos parece ganhar significado de Kairós."
    }
  ],

  // Folha 6 — Citações Clássicas
  greekQuotes: [
    {
      author: "Aristóteles",
      greek: "«μία ψυχὴ δύο σώμασιν ἐνοικοῦσα»",
      pt: "“O amor é composto de uma única alma habitando dois corpos.”"
    },
    {
      author: "Platão",
      greek: "«Πᾶς γοῦν ποιητὴς γίγνεται οὗ ἂν Ἔρως ἅψηται.»",
      pt: "“Ao toque do amor, todo ser humano se torna um poeta.”"
    },
    {
      author: "Safo",
      greek: "«Ἔρος δ᾽ ἐτίναξέ μοι φρένας»",
      pt: "“O amor sacudiu meu coração como o vento que desce sobre os carvalhos da montanha.”"
    }
  ],

  // Folha 6 — Fatos Curiosos do Tempo
  timeCuriosities: [
    "Em 2 anos (~63.072.000 segundos), a Terra percorreu aproximadamente 1,88 bilhão de quilômetros ao redor do Sol — e cada volta foi com você.",
    "Durante 730 dias, acontecem cerca de 24 a 25 luas cheias e 8 mudanças de estação marcando o ritmo do tempo.",
    "Um coração humano em repouso bate mais de 70 milhões de vezes ao longo de dois anos. Metade desses batimentos provavelmente acelerou quando você sorriu.",
    "Na Antiguidade, clepsidras e ampulhetas mediam o tempo grão a grão. 63 milhões de grãos dourados formam um oceano inteiro de momentos com você."
  ],

  // Folha 7 — Pista #1 da Caça ao Tesouro
  clue1Intro:
    "As páginas principais terminam aqui, mas a nossa história de dois anos continua fora da tela. Preparei uma carta manuscrita e 4 pistas escondidas pelo meu quarto — e na última pista física você encontrará a palavra secreta que rompe o lacre de cera da Folha VIII!",
  clue1Text:
    "“Nem no céu de Apolo, nem nos mares de Poseidon: a próxima pista descansa onde a luz da noite encontra o silêncio dos seus sonhos no quarto. Procure sob o guardião das histórias — onde as páginas fecham o dia.”",

  // Folha 8 (Bônus) — Carta Lacrada com Cera (pós-caça ao tesouro)
  // Escreva uma dessas palavras-chave no cartão da ÚLTIMA pista física no quarto!
  sealedLetter: {
    passwords: ["kairos", "kairós", "eternidade", "euamoeloisa", "teamo", "olimpia", "2003"],
    hint: "Dica do Lacre: a palavra grega do instante perfeito (escrita na última pista física) — ex: Kairós.",
    lockTitle: "Folha Secreta • Lacrada em Cera Real",
    lockSubtitle:
      "Complete a caça ao tesouro pelo quarto para encontrar a palavra-chave final e romper o selo de cera dourada.",
    unlockedKicker: "O Lacre Foi Rompido • Para Sempre Nós",
    unlockedTitle: "Carta Final — Dois Anos e Toda uma Vida",
    unlockedParagraphs: [
      "Meu amor, se você chegou até aqui é porque seguiu cada pista — exatamente como temos construído a nossa caminhada juntos, passo a passo, com leveza, carinho e cumplicidade.",
      "Esses dois anos ao seu lado me ensinaram que a felicidade não mora em lugares distantes: ela mora no seu abraço, nas nossas conversas sem ver a hora passar e na paz que eu sinto toda vez que olho para você.",
      "Que cada novo grão de areia da nossa ampulheta traga ainda mais risadas, sonhos realizados e novos capítulos. Feliz 2 anos para nós! Eu te amo infinitamente."
    ],
    signature: "Com todo o meu amor, Gabriel ♥"
  }
};
