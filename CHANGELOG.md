# CHANGELOG — Fitness 50

## 2026-11-21 — Fase 1 (parcial, branch isolada)

- **src/storage.ts**: novo módulo de leitura/escrita, validação estrutural inicial, resumo de backup, rotação dos dois backups mais recentes, importação programática condicionada à confirmação pela interface e solicitação de armazenamento persistente.
- **Decisão de segurança**: o módulo foi adicionado sem substituir ainda a persistência do aplicativo. Não houve alteração do `src/main.ts`, da chave `fitness50-v1`, nem dos dados dos usuários.
- **Limitações**: validação de estrutura ainda não cobre integralmente todos os campos legados; integração do botão Importar, migrações versionadas, IndexedDB, testes executáveis e demais fases permanecem pendentes.
- **Risco**: a rotação não remove o backup legado `fitness50-backup-20261121`; removê-lo automaticamente poderia descartar a única cópia de segurança existente. A migração deverá ser testada antes de habilitar.
- **Verificação**: alterações enviadas ao GitHub; compilação e testes locais **não executados** neste ambiente. Não mesclar em `main` antes de executar `npm install && npm run build` e validar dados fictícios.

## Plano de validação
1. Executar `npm install && npm run build`.
2. Validar backup com estrutura legada e casos inválidos.
3. Simular `QuotaExceededError` e confirmar que a importação é cancelada.
4. Confirmar preservação byte a byte de `fitness50-v1` antes de qualquer migração.
