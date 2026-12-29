# Templo de Dois Anos — Gabriel & Eloísa (20.03)

Presente interativo de 2 anos com:
- **Portão do Templo Grego** com senha secreta e animação de abertura
- **Cena 3D Monumental em 4 Atos** (Brasão 20.03, Templo Grego, Coração 3D com palavras e Lanternas) com zoom, rotação com inércia e segredo clicável no brasão
- **Códice / Livro Interativo de 7 Folhas** com virada 3D de página, zoom nas fotos (Lightbox), contador ao vivo de tempo juntos, curiosidades da Grécia, Relógio de Cronos e Pista #1 da Caça ao Tesouro
- **Trilha sonora ambiente** em estilo lira grega (Web Audio API) ou MP3 personalizado

## Estrutura do Projeto

```text
PROJECT_2003EG/
├── index.html          # Página principal (com Open Graph para link bonito no WhatsApp)
├── css/
│   └── styles.css      # Estilos, animações 3D e responsividade mobile
├── js/
│   ├── memories.js     # ★ EDITE AQUI: textos, datas, senhas, fotos, música e pista #1
│   ├── audio.js        # Trilha sonora (lira grega sintetizada ou MP3) e efeitos sonoros
│   ├── scene3d.js      # Motor 3D otimizado em Canvas (HiDPI + mobile)
│   ├── book.js         # Livro 3D interativo, contador ao vivo e Lightbox de fotos
│   └── app.js          # Login, controles do HUD e mensagens secretas
├── assets/
│   └── og-cover.jpg    # Capa do templo para preview de compartilhamento e moldura
├── fotos/              # Coloque aqui foto1.jpg até foto5.jpg
└── audio/              # Opcional: coloque musica.mp3 e configure em js/memories.js
```

## Como personalizar

1. **Textos, datas, senhas e pista #1**: abra `js/memories.js` e edite os campos comentados.
2. **Fotos**: adicione `foto1.jpg` a `foto5.jpg` dentro da pasta `fotos/`.
3. **Música personalizada (opcional)**: coloque um arquivo `.mp3` dentro de `audio/` (ex.: `audio/musica.mp3`) e preencha `customAudioSrc: "audio/musica.mp3"` em `js/memories.js`.
