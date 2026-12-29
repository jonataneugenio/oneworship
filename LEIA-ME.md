# OneWorship 0.6.6 - candidata de homologacao, NAO publicar sem testes

## Entregas
- SQL `00_previa_migracao.sql` (somente leitura) lista integrantes existentes a migrar.
- `01_migracao.sql` cria controle de senha, bloqueio RLS e inclui integrantes anteriores sem privilegios administrativos.
- `primeiro-acesso.ts` exige nova senha e tenta persistir status ate 3 vezes. Se falhar, continua bloqueado; nao ha transacao entre Auth e Postgres.
- `reemitir-senha.ts` permite a um administrador reemitir senha aleatoria para integrante do mesmo ministerio; a senha deve ser entregue pessoalmente. Endpoint ainda nao possui interface administrativa.
- `criar-integrante.ts` registra estado inicial e tenta rollback completo se houver falha.
- `login-telefone.ts` preservado.
- Frontend apresenta tela de troca inicial.

## ATENCAO
1. NAO execute migracao antes de conferir a previa com a lista real de integrantes. Contas anteriores sem senha inicial conhecida poderao precisar de reemissao.
2. A senha de telefone atual e previsivel e NAO e segura para contas reais. O cadastro existente ainda a utiliza; priorize senha inicial aleatoria antes da producao.
3. A expiracao de 7 dias ainda requer reemissao por administrador; `reemitir-senha` e API tecnica sem botao na interface.
4. Se Auth atualizar e banco falhar, a conta permanece bloqueada; reemissao administrativa e a recuperacao. Nao ha atomicidade entre os sistemas.
5. Nao houve testes reais no Supabase, navegador, ou RLS com usuarios autenticados. O SQL pode requerer ajustes apos os testes.
6. Mantenha backup 0.6.5 e `config.js`. Nunca coloque service_role no navegador.

## Ordem de homologacao (apos revisar previa)
1. Backup do banco e Edge Functions.
2. Rodar `00_previa_migracao.sql`, conferir nomes e permissoes.
3. Revisar SQL e testar em copia isolada, incluindo login administrador, membro anterior e membro novo, bloqueio de dados via API e reemissao.
4. Somente apos aprovar: migracao, publicar Edge Functions com Verify JWT, atualizar arquivos web; rollback preparado.

## Logs
Todas as funcoes novas usam prefixo `[OW_DIAG]`, sem registrar senhas, telefones ou tokens.
