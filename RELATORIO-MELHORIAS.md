# Fitness 50 · Shape 3D e calendário de dezembro

## Escopo executado

Aplicar a ficha Shape 3D de pernas, superiores, corrida e recuperação no calendário do Fitness 50. Adaptar as sessões de 20/12 a 04/01 para litoral, casa e academia sem personal e retomar o personal em 05/01. Usar os registros existentes como referência para progressão, com RIR por série, e mostrar alimentação pré e pós-treino, orientações de recuperação e relatório semanal. Validar a publicação pelo GitHub Pages.

## Decisões

- A programação começa em 30/11/2026. As fichas são calculadas no app. Sessões concluídas, registros parciais anteriores, rascunhos anteriores e planos semanais já aprovados mantêm suas fichas.
- Mantive as chaves de armazenamento, o formato dos backups e as integrações. O RIR é um campo opcional no registro por série. Nenhuma carga é preenchida automaticamente.
- A busca de cargas exige nome correspondente. O aumento só é sugerido com unidade explícita, séries equivalentes, duas sessões consecutivas no topo da faixa e RIR de pelo menos 2.
- O relatório usa apenas métricas registradas. Séries sem RIR não entram na contagem de séries efetivas. Registros duplicados na origem podem aparecer no relatório.
- Seus registros permanecem no dispositivo ou na nuvem já configurada. A publicação contém somente código e exemplos de teste.

## Validação e atualização

- Validação automatizada com TypeScript, testes e build. Testes cobrem o calendário, a proteção de sessões salvas e os critérios da dupla progressão.
- A versão 0.0.5 usa o mesmo endereço. No app instalado, salve o treino aberto e use **Verificar atualizações**. O backup JSON permanece disponível na tela inicial.
