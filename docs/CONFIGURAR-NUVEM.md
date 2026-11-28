# Configurar a nuvem de planos e séries

1. Exporte o backup JSON no aparelho que contém o histórico. Use um projeto Supabase de homologação no primeiro teste.
2. Aplique `docs/nuvem-produto-v2.sql` no SQL Editor. O script é aditivo. Mantém `app_state` e as funções antigas do AnaFitness. No projeto, a extensão pgcrypto deve estar no esquema `extensions`.
3. Configure `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` em Settings → Secrets and variables → Actions → Variables do GitHub. A segunda variável aceita a chave publicável ou a chave anon legada. Use autenticação HTTPS. A chave de servidor fica fora do frontend.
4. Abra **Planejar semana → Nuvem de séries e planos** no preview. Gere um código forte ou use o código que você já possui no AnaFitness. Conecte o mesmo código no segundo aparelho. Guarde o código em local seguro. Ele dá acesso à cópia desse aplicativo.
5. Valide em dois aparelhos de teste antes de configurar produção. Registre uma série offline, reconecte e confira a presença no segundo aparelho. Confira também a área de divergências.

A fila deriva dos registros locais ainda sem confirmação. Enquanto a página está visível, o app consulta a nuvem a cada 15 segundos e ao voltar a ficar online. As revisões são armazenadas em uma tabela privada e somente a RPC recebe acesso. Um mesmo código em AnaFitness e Fitness 50 usa áreas separadas. Quando registros com a mesma identificação divergem, a cópia ativa fica em uso e a alternativa aparece na área de divergências. O protocolo atual cobre séries e planos aprovados. Treinos legados, medidas e outros registros continuam no backup que já existe.

Teste isolado em Postgres verificou que reenvio não duplica a ocorrência, códigos e apps distintos não compartilham dados, e o acesso direto como anon é negado. A implantação de produção e a revisão final de acesso e monitoramento no Supabase permanecem sob o proprietário.
## Sincronizar o histórico existente

Aplique também `docs/nuvem-historico.sql` depois da migração de séries e planos. A RPC de histórico usa um fluxo e cursor separados. As funções já existentes permanecem disponíveis.

Na tela de nuvem, conecte o código do aparelho, toque em **Revisar e sincronizar histórico** e confira a contagem antes de confirmar. A autorização vale para os registros existentes e os futuros incluídos no protocolo. A consulta ocorre a cada cinco segundos enquanto o app está visível e ao voltar a conexão. Ao reabrir o app, a fila pode continuar a partir do último cursor salvo.

Use o mesmo código em uma origem que já oferece esse fluxo para mudar de aparelho ou endereço. Uma origem antiga que não consegue sincronizar precisa de uma importação JSON inicial. A opção de backup permanece no app. As exclusões locais não são distribuídas automaticamente. Registros legados sem identificador estável usam o conteúdo como referência, por isso uma edição pode virar uma entrada adicional.
