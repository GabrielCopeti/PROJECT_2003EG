# Templo de Dois Anos — Gabriel & Eloísa (20.03)

Presente interativo de 2 anos com:
- **Portão do Templo Grego** com senha secreta, animação de abertura das colunas e chuva de pétalas/faíscas douradas
- **Cena 3D Monumental em 4 Atos** (Brasão `20.03`, Templo Grego, Coração 3D pulsando no ritmo da música e Lanternas), com zoom, inércia e segredos clicáveis no brasão
- **Modal "Céu de 20.03"** com a lua, o equinócio de 20 de março e a constelação do casal
- **Códice / Livro Interativo de 8 Folhas** com **virada 3D real de página** (frente e verso vivos no desktop + virada 3D adaptada no celular):
  - **Folhas 1 a 5**: Capítulos da história com Polaroids carimbadas e zoom (Lightbox)
  - **Folha 6**: Grécia Antiga, **Ampulheta Dourada de Cronos** com grãos de areia caindo ao vivo + **Oráculo / Pote de Motivos para Te Amar**
  - **Folha 7**: Pista #1 da Caça ao Tesouro física + atalho para o Cartão QR Code
  - **Folha 8 (Bônus)**: **Carta Final Lacrada em Cera Real**, que se rompe com a palavra-chave encontrada na última pista física do quarto
- **Trilha sonora dinâmica** em estilo lira grega (ou MP3 personalizado), que suaviza automaticamente o volume durante a leitura do livro
- **Cartão QR Code para Impressão** (`cartao-qrcode.html`) em azul-noite e ouro

## Estrutura do Projeto

```text
PROJECT_2003EG/
├── index.html          # Página principal (com Open Graph para preview no WhatsApp)
├── cartao-qrcode.html  # Cartão de presente com QR Code dourado pronto para imprimir
├── css/
│   └── styles.css      # Estilos, virada de página 3D, ampulheta, selo de cera e mobile
├── js/
│   ├── memories.js     # ★ EDITE AQUI: textos, datas, senhas, fotos, motivos, céu e carta final
│   ├── audio.js        # Lira grega / MP3 com volume dinâmico (ducking) e analisador de ritmo
│   ├── scene3d.js      # Motor 3D otimizado + pulsação musical + chuva de pétalas
│   ├── book.js         # Livro 3D de 8 folhas, ampulheta ao vivo, pote de motivos e selo de cera
│   └── app.js          # Orquestração do login, HUD, modal Céu 20.03 e Easter Eggs
├── assets/
│   ├── og-cover.jpg    # Arte noturna do templo grego
│   └── temple-qr.svg   # QR Code vetorial dourado apontando para o GitHub Pages
├── fotos/              # Coloque aqui foto1.jpg até foto5.jpg
└── audio/              # Opcional: coloque musica.mp3 e configure em js/memories.js
```

## Como personalizar

1. **Textos, datas, carimbos, motivos e senhas**: abra `js/memories.js` e edite os campos comentados.
2. **Fotos**: adicione `foto1.jpg` a `foto5.jpg` dentro da pasta `fotos/`.
3. **Música personalizada (opcional)**: coloque um `.mp3` em `audio/` (ex.: `audio/musica.mp3`) e preencha `customAudioSrc: "audio/musica.mp3"` em `js/memories.js`.
4. **Palavra do Lacre de Cera (Folha 8)**: confira `sealedLetter.passwords` em `js/memories.js` (padrão: `Kairós`) para escrever a palavra na última pista física do quarto!
