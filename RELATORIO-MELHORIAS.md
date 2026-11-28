# Migração do Fitness 50 para o GitHub Pages

- Reaproveitei a branch de produto para incluir o leitor de esteira, o planejamento e a sincronização que já estavam em revisão. O GitHub Actions valida e publica apenas `dist` após o merge na main. A versão passa a mostrar a revisão do GitHub.
- Manifesto, ícones, leitor de foto e service worker resolvem caminhos dentro da pasta do app. O cache continua separado do AnaFitness e o aviso de atualização mantém a recarga sob controle do usuário.
- Validação local concluída com instalação limpa, typecheck, 21 testes e build. Uma simulação conferiu o manifesto, os ícones, o cache e a navegação offline no subcaminho. Instalação em produção e recuperação entre endereços ainda dependem da publicação.
- A API do GitHub recusou a ativação do Pages com as permissões da integração. Em Settings → Pages, a origem deve ser GitHub Actions. O repositório permanece privado.
- Preservei chaves, formatos de dados e APIs de sincronização. Se a nuvem existente estiver ativa, use o mesmo acesso no novo endereço. Para treinos locais, exporte do endereço antigo e importe no novo. Confirme o histórico antes de remover a instalação antiga.
