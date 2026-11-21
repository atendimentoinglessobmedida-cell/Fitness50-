# Fitness 50 — auditoria independente

Cópia do código-fonte do aplicativo Fitness 50 original para revisão por outra IA. Este repositório é **privado** e não é o ambiente de produção.

## Aplicativo publicado
https://fitness-50-9t78oa.v2.appdeploy.ai/

## Executar localmente
```bash
npm install
npm run dev
npm run build
npm run preview
```

## Estrutura
- `src/main.ts`: interface, lógica, treinos, histórico, armazenamento e navegação.
- `src/styles.css`: estilos responsivos.
- `index.html`: documento inicial.
- `public/manifest.json`: metadados do aplicativo.
- `tests/tests.json`: cenários de teste existentes, **não** testes automatizados executáveis.
- `vite.config.ts`, `tsconfig.json`, `tailwind.config.js`, `postcss.config.js`: configuração.

## Dados e privacidade
A persistência usa `localStorage`, incluindo a chave `fitness50-v1`. Este repositório não contém exportações de dados do navegador, histórico pessoal salvo no dispositivo, tokens nem credenciais. Não comite arquivos de backup, exportações pessoais ou segredos.

## Limitações
O binário `public/resources/favicon.png` não foi incluído porque a interface de leitura do código não exporta conteúdo binário. Se precisar executar com o ícone original, adicione-o separadamente. O projeto foi copiado sem alterações ao aplicativo publicado. A revisão deve validar links externos e fluxos de navegação em um navegador real.

## Auditoria solicitada
1. Revisar acessibilidade, experiência mobile, estrutura do código e performance.
2. Validar navegação, botão Voltar e preservação de rascunhos.
3. Conferir integridade e datas do histórico unificado de treinos, corridas e atividades extras.
4. Testar persistência das cargas, séries, repetições, conclusão, saúde e medidas após recarregar.
5. Revisar exportação/importação de backups, privacidade e segurança de armazenamento local.
6. Avaliar gráficos, filtros, biblioteca, vídeos e calendário.
7. Entregar relatório priorizado com evidências em arquivos/linhas e propostas de correção, **sem publicar mudanças**.

## Prompt para outra IA
> Audite o código completo do Fitness 50 neste repositório privado. Analise arquitetura, bugs, testes, UX mobile, acessibilidade, segurança, persistência e integridade histórica. Identifique falhas reproduzíveis e riscos de perda de dados, cite arquivos e linhas e proponha um plano de melhorias priorizado. Não altere a produção nem use dados pessoais reais. 
