# Revisao de seguranca 0.6.6 - NAO PUBLICAR AINDA

Resultado: as duas funcoes SQL existentes fornecidas pelo usuario tem `search_path` vazio e referencias qualificadas. `is_ministry_admin` confere permissao administrador; `ow_login_attempt_allowed` limita 5 chamadas por identificador em 15 minutos, executada por service_role.

## Correcao feita nesta revisao
- `criar-integrante.ts`: se falhar a gravacao do estado de primeiro acesso, tenta remover vinculo, perfil e usuario Auth, registrando falhas de rollback nos logs.
- SQL e UI mantidos como candidatos; nenhum arquivo publicado.

## Bloqueadores antes da instalacao
1. Usuarios existentes: a migracao nao cria estado para usuarios previamente cadastrados. A funcao `ow_senha_pendente()` retorna falso quando nao ha registro. Assim, um integrante anterior a migracao pode continuar acessando sem trocar senha. Exige estrategia de migracao e identificacao segura de integrantes existentes.
2. Senha expirada: o fluxo atual bloqueia a troca apos 7 dias, mas a recuperacao administrativa ainda nao existe (prevista para 0.6.8). Isso pode deixar integrante sem forma de concluir o primeiro acesso.
3. Atualizacao de senha no Auth e atualizacao do banco sao duas operacoes independentes. Se a segunda falhar, a conta pode ficar pendente apesar da senha ja ter sido alterada. Exige fluxo de reconciliacao.
4. Nao foram realizados testes no Supabase real nem testes de bypass com JWT autenticado.
5. O front-end alterado precisa de testes reais de alternancia telefone/email e primeiro acesso antes de substituir 0.6.5.

## Proximo passo recomendado
Definir e implementar migracao dos integrantes existentes, recuperacao para credencial vencida e reconciliacao de falhas; testar em ambiente isolado antes de publicar. Nao executar `01_migracao.sql` nem publicar estas Edge Functions enquanto os bloqueadores persistirem.
