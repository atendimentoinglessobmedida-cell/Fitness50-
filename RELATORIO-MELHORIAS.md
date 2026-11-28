# Melhorias do Fitness 50

- **Técnico.** Dividi as telas em módulos e corrigi os erros de TypeScript com as verificações estritas habilitadas. O CI agora roda `npm ci`, typecheck, testes Node e build. O build Vite gera a PWA e o service worker em `dist`, sem dependências novas.
- **Uso.** Mais aponta para backup e atualização. Adicionei diálogos com foco, avisos, desfazer em exclusões de aulas e exames, teclado de carga, controle de salvar no treino, estilos de foco, toque, tema escuro e movimento reduzido. Cada dia mantém seu rascunho ao navegar ou recarregar.
- **Decisões sobre dados.** Mantive as chaves e o formato ativos. O JSON exportado indica esquema 1 e a importação lê também JSON legado sem versão. Versões desconhecidas são rejeitadas. Arquivo validado e cópia verificada vêm antes da troca do estado ativo. As três cópias com data mais recentes ficam acessíveis, a cópia legada fica separada e as cópias antigas continuam guardadas para cumprir a regra de preservação. Se faltar espaço, a restauração falha sem substituir dados ativos.
- **Validação.** `npm ci`, typecheck, testes e build passaram localmente. Testei backup legado, exportação, restauração, recarga, rascunhos por dia, vídeos, biblioteca, edição de carga, preservação do histórico, versão e corrida do Desafio 10 km com dados fictícios. Capturei antes e depois em 360, 390 e 768 px. O Chromium confirmou os critérios de instalação e abriu a interface offline após o primeiro carregamento.
- **Limites.** A validação de instalação foi no Chromium, sem telefone físico. A revisão visual por amostragem não equivale a uma auditoria WCAG AA de todas as telas. Links externos exigem rede. O armazenamento de cópias depende da cota do navegador.
- **Antes de atualizar.** Salve o treino em andamento e exporte um backup no aparelho que tem o histórico. Revise as verificações do PR e teste o preview no celular antes de incorporar. Mantive plano e registros históricos, a hospedagem GitHub/Vercel e a instalação antiga para exportação. Nenhum serviço de nuvem novo foi conectado.

## Corrida guiada por vídeo

> Adicione ao registro de corrida um link da aula e a leitura local da foto da esteira. Preencha somente métricas reconhecidas, permita a revisão e a entrada manual, preserve histórico e formato e nunca envie a imagem à nuvem.

O Tesseract.js é carregado sob demanda para funcionar em navegadores móveis que não oferecem leitura nativa. Seu leitor e modelo são hospedados com o app. O download inicial exige rede. A duração entra no campo já existente. Link e demais números revisados seguem nas observações e aparecem no histórico. Fotos sem rótulos ou unidades claras podem exigir digitação.

Validação da corrida: typecheck, testes de interpretação e build passaram. No Chromium a 390 px, a foto fictícia preencheu cinco campos e a corrida foi salva com a duração e o link.
