# OneWorship 0.6.3 - Candidata consolidada (Etapa D)

Base: 0.6.2, com as correcoes incrementais A, B e C. Esta e uma candidata para homologacao, nao uma versao definitivamente aprovada.

## Conteudo
- index.html: estrutura da interface, referencias de versao e cache.
- app.js: login existente por e-mail, sessao, menus, ministerio ativo, pre-cadastro e notificacoes temporarias.
- style.css: visual responsivo.
- config.js: NAO incluido. Preserve o arquivo atual do servidor.

## Historico
- A: bloqueio do painel ate verificacao de vinculos e limpeza ao sair; testes administrativos relatados como aprovados.
- B: permissao e ministerio ativo na interface; testes com administrador aprovados, outros perfis ainda pendentes.
- C: mensagens pop-up por 4 segundos, limpeza na navegacao, protecao contra clique repetido; usuario confirmou funcionamento no computador e celular.
- D: organizacao do pacote e padronizacao das referencias de versao, sem alteracao de logica funcional.

## Instalacao para teste
1. Guarde backup da versao que funciona.
2. Atualize juntos index.html, app.js e style.css.
3. Nao substitua config.js.
4. Atualize a pagina e teste login, menus, integrantes, notificacoes e logout.
5. Se houver problema, restaure o backup.

## Limites conhecidos
- Sem SQL e sem mudancas de banco nesta entrega.
- Login por telefone, contas de integrantes, senha temporaria e recuperacao pertencem a versoes futuras.
- Permissoes de lider/integrante, troca entre multiplos ministerios, RLS e duplicidade de cadastro nao foram homologadas.
- Testes estaticos nao substituem testes reais no navegador e Supabase.
