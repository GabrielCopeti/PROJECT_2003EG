// =====================================================================
// CONFIGURAÇÃO PERSONALIZÁVEL — GABRIEL & ELOÍSA (20.03)
// Edite apenas este arquivo para atualizar datas, senhas, fotos,
// textos dos capítulos, música de fundo e a Pista #1.
// =====================================================================
window.Temple2003 = window.Temple2003 || {};

window.Temple2003.CONFIG = {
  // Nome exibido no campo de usuário e no rodapé do templo
  recipientLabel: "Eloísa (meu amor)",
  coupleLabel: "Gabriel & Eloísa",

  // Data oficial de início do namoro (horário de Brasília -03:00)
  // Usada para o contador ao vivo de dias/horas/minutos/segundos juntos
  startDateISO: "2025-03-20T00:00:00-03:00",

  // Data do próximo grande marco (aniversário de 20 de março)
  // Se já passou, o sistema calcula automaticamente o próximo 20/03
  nextAnniversaryMonth: 3, // Março
  nextAnniversaryDay: 20,

  // Opcional: coloque um arquivo MP3 em audio/musica.mp3 e preencha abaixo.
  // Se ficar vazio (""), toca a lira grega sintetizada automaticamente.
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

  // Mensagens secretas ao clicar no brasão dourado ou nas colunas do templo 3D
  easterEggs: [
    "✦ Segredo do Templo: entre bilhões de pessoas, meu lugar favorito é ao seu lado.",
    "✦ Inscrição nas colunas: «Kairós» — cada instante contigo vale por uma eternidade.",
    "✦ Sussurro de 20.03: obrigado por transformar dias comuns na minha melhor história.",
    "✦ Oráculo do Amor: resposta confirmada — eu te escolheria em todas as vidas."
  ],

  // Capítulos do Livro (Folhas 1 a 5)
  // Coloque suas fotos reais em fotos/foto1.jpg até fotos/foto5.jpg
  milestones: [
    {
      kicker: "Capítulo I • 20 de Março",
      title: "Onde Tudo Começou",
      date: "O Primeiro Sim",
      photo: "fotos/foto1.jpg",
      caption: "O início da nossa história",
      text: "Aqui você pode escrever o que sentiu no dia 20 de março quando tudo começou oficialmente. Um momento que transformou dias comuns em memórias que eu guardo com todo carinho."
    },
    {
      kicker: "Capítulo II • Primeiros Passos",
      title: "Risos e Descobertas",
      date: "Nossas Primeiras Saídas",
      photo: "fotos/foto2.jpg",
      caption: "Cada conversa parecia passar rápido demais",
      text: "Espaço para relembrar aquele passeio especial, a piada interna que nasceu ali e a certeza de que estar ao seu lado deixava qualquer lugar mais leve."
    },
    {
      kicker: "Capítulo III • Cumplicidade",
      title: "Nosso Ritmo",
      date: "Construindo Paz",
      photo: "fotos/foto3.jpg",
      caption: "Quando virou casa estar perto de você",
      text: "Escreva sobre os momentos simples — um filme, um café, um abraço depois de um dia cansativo — em que você percebeu que o amor mora nos detalhes."
    },
    {
      kicker: "Capítulo IV • Aventuras",
      title: "Memórias que Ficam",
      date: "Viagens e Datas Especiais",
      photo: "fotos/foto4.jpg",
      caption: "Mais um capítulo inesquecível",
      text: "Conte aquela história marcante de vocês dois, o lugar que adoraram visitar ou um dia que saiu diferente do planejado e virou o melhor de todos."
    },
    {
      kicker: "Capítulo V • Dois Anos",
      title: "E o Melhor Ainda Está por Vir",
      date: "20 de Março • Hoje",
      photo: "fotos/foto5.jpg",
      caption: "730 dias escolhendo você",
      text: "Dois anos ao seu lado são a minha parte favorita dessa jornada. Obrigado por ser minha parceira, meu sorriso preferido e a minha paz."
    }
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
    "Na Antiguidade, clepsidras (relógios de água gregos) mediam o tempo gota a gota. 63 milhões de segundos são um oceano inteiro de momentos."
  ],

  // Folha 7 — Pista #1 da Caça ao Tesouro
  clue1Intro:
    "As páginas digitais terminam aqui, mas a nossa história de dois anos continua fora da tela. Preparei uma carta manuscrita e 4 pistas escondidas pelo meu quarto.",
  clue1Text:
    "“Nem no céu de Apolo, nem nos mares de Poseidon: a próxima pista descansa onde a luz da noite encontra o silêncio dos seus sonhos no quarto. Procure sob o guardião das histórias — onde as páginas fecham o dia.”"
};
