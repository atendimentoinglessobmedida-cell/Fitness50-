# Fitness 50


## Executar localmente

```bash
npm install
npm run dev
npm run build
npm run preview
```

O Vite gera o site em `dist/`. A versão exibida no aplicativo vem de `package.json` e o endpoint `/version.json` identifica a publicação. O app consulta novas versões ao abrir, ao retornar à tela e periodicamente enquanto está aberto. A recarga é solicitada pelo usuário. O manifesto em `public/manifest.json` permite instalar o aplicativo no endereço da Vercel.

## Levar os dados da instalação anterior

1. Abra a instalação antiga no aparelho que já contém os dados, salve o treino em andamento e toque em **Exportar meus dados**.
2. Abra o domínio de produção da Vercel e toque em **Importar backup** na tela inicial. Selecione o JSON exportado e confirme.
3. Confira treinos, cargas, histórico e demais registros. Guarde o JSON até verificar a migração e instale o app pelo endereço da Vercel.

A importação troca os dados ativos deste endereço pelo backup escolhido e guarda uma cópia dos dados que estavam ali, disponível em **Exportar dados anteriores à importação**. Exporte a cópia anterior antes de fazer outra importação se quiser mantê-la. Cada endereço tem seu próprio armazenamento local. Os backups ficam no aparelho e podem conter dados de saúde. Evite colocá-los no GitHub ou em links públicos. A sincronização entre aparelhos requer autenticação e um banco de dados e ainda não está implementada.

## Prompt executado

> Migre o Fitness 50 para GitHub e Vercel. Use `main` como fonte da publicação, remova as dependências de build do AppDeploy e mantenha a instalação antiga disponível para exportação. Adicione importação de backups com validação e preservação dos dados existentes no destino. Teste a transferência com registros fictícios da versão antiga, a instalação e a verificação de versão. Publique a alteração na Vercel e indique o que foi confirmado no deploy e no domínio de produção.

## Publicação

O GitHub Actions publica `dist` no GitHub Pages após validar tipos, testes e build na branch `main`. Em Settings → Pages, selecione GitHub Actions como origem. Para trazer dados do endereço anterior, recupere pela nuvem já configurada ou transfira um backup pelo aplicativo e confira o histórico antes de remover o app antigo.
