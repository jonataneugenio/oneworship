# OneWorship 0.6.4 - Candidata A+B+C

Base: arquivos 0.6.3 aprovados enviados pelo usuario. Nao inclui config.js. Nao altera banco ou Supabase.

## Implementado
A. Interface: alternancia E-mail / Telefone, campo telefone com DDD e visual existente preservado.
B. Integracao: `supabase.auth.signInWithPassword` com `email` ou `phone` (+55 e DDD), sempre com senha. Nenhum SMS, OTP ou cadastro automatico e acionado.
C. Verificacao local: sintaxe JS, estrutura do ZIP, elementos do formulario, caminho das duas modalidades e referencias de versao. Testes reais de login por telefone nao executados.

## Como testar
1. Guarde backup da versao 0.6.3 aprovada.
2. Em ambiente de teste, substitua index.html, app.js e style.css juntos. Preserve config.js.
3. Atualize a pagina. Teste o login por e-mail do administrador, menus, logout e pop-ups.
4. Confira a alternancia para telefone e a mensagem de numero invalido.
5. Para testar login real por telefone e senha, precisa existir uma conta do Supabase Auth com telefone associado e senha, e configuracao de autenticacao compativel. O pre-cadastro `integrantes_cadastro` nao cria essa conta.
6. Se houver regressao, restaure o backup.

## Limites e seguranca
- Sem SQL, sem deploy, sem alteracao no Supabase.
- Nao cria usuario, nao vincula telefone cadastral a conta Auth e nao faz recuperacao de senha.
- O teste de telefone com credenciais reais depende de conta existente e configuracao do projeto; reservado para homologacao.
- Validacao do numero e de menus no navegador nao substitui autorizacao no servidor e RLS.
- Os testes de lider/integrante, varios ministerios e duplicidade de cadastro permanecem pendentes.
