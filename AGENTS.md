# Orientações para colaboradores e agentes

## Práticas de desenvolvimento ISM

- Defina o resultado verificável e use os padrões do projeto. Prefira a menor mudança que resolva o problema demonstrado.
- Preserve rotas, contratos, permissões, conteúdo, acessibilidade e dados existentes. Valide dados legados quando houver alteração de persistência.
- Trabalhe em branch separada. Registre o commit publicado e um ponto de restauração antes de alterar produção. Descreva no PR o resultado, os arquivos alterados, os testes e os limites da validação.
- Execute as verificações definidas pelo projeto, incluindo testes, lint, TypeScript e build quando disponíveis. Para mudanças de interface, confira teclado, celular e desktop. Para autenticação, persistência e PWA, teste os fluxos alterados com dados fictícios.
- Mantenha credenciais no backend e fora do Git. Preserve as permissões existentes. Use dados fictícios em testes e mantenha código privado fora de serviços externos sem autorização específica.
- Publique apenas uma revisão aprovada pelos testes, no ambiente existente. Confirme o commit e os fluxos essenciais no domínio público. Registre as verificações que faltaram.
- Se houver regressão, reative a implantação estável anterior pelo serviço de hospedagem ou reverta o commit com um novo PR. Valide os fluxos após o rollback e preserve backups e histórico.

## Contexto local no Codex

Para tarefas amplas, rode `python3 .codex/contexto.py TERMOS` na raiz do Git. Use palavras do código, sem dados pessoais. A busca lexical lê arquivos rastreados na cópia atual e mostra até quatro trechos. Confira as linhas originais antes de editar. Se faltar contexto, use git grep. A filtragem é parcial. Não envie a saída a terceiros.
Quando a delegação for solicitada e disponível, use mapear para localizar dependências ou revisar para avaliar o diff. Evite delegar tarefas simples. O agente principal implementa e valida.
Treinos, cargas e histórico. Confira package.json e version.json para mudanças de versão.
