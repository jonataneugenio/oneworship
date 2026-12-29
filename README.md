# OneWorship 0.6.5 - Opção B (candidata de integração)

**NÃO PUBLICAR OU EXECUTAR NO SUPABASE ATÉ HOMOLOGAR EM AMBIENTE DE TESTES.**

## Arquitetura
- O integrante informa telefone e senha; não precisa fornecer e-mail pessoal.
- O servidor deriva um e-mail interno opaco via HMAC-SHA256 e segredo `OW_PHONE_ID_SECRET` (mínimo 32 caracteres aleatórios).
- A senha é verificada exclusivamente pelo Supabase Auth, sem armazenamento de hash ou senha em tabelas próprias.
- `criar-integrante` cria usuário Auth com e-mail interno confirmado, perfil, vínculo `integrante` e listagem legada.
- `login-telefone` aplica limite de tentativas via RPC SQL e faz login com e-mail interno e senha; retorna tokens de sessão para `setSession`.
- Administradores continuam com login por e-mail pessoal. Telefone permanece padrão visual.
- O Phone provider nativo pode permanecer desligado porque esta opção utiliza Auth por e-mail interno.

## Arquivos
- index.html, app.js, style.css, README.md, ROTEIRO.md.
- supabase/functions/criar-integrante/index.ts.
- supabase/functions/login-telefone/index.ts.
- database/OneWorship_0.6.5_MIGRACAO_CANDIDATA.sql (SQL único desta versão, não SQL completo de instalação).

## Requisitos antes de testes reais
1. Revisar SQL, políticas RLS, triggers e constraints do banco existente. Testar a migração somente em ambiente isolado.
2. Configurar o segredo `OW_PHONE_ID_SECRET` igual nas duas funções, nunca no frontend ou GitHub. Não trocar esse segredo sem plano de migração.
3. Implantar `criar-integrante` com JWT obrigatório e `login-telefone` com chamada pública e controles de abuso adicionais (IP, CAPTCHA, observabilidade). A função de login não deve usar `verify_jwt=true` sem um JWT de usuário.
4. Configurar a chave de serviço apenas nas funções. Nunca expor ao navegador.
5. `OW_ALLOW_PHONE_CONFIRMATION=true` é a chave de habilitação do cadastro; a confirmação de identidade presencial continua necessária antes de entregar credenciais.
6. A senha inicial ainda não expira nem exige troca. Essa proteção pertence à 0.6.6; não usar contas reais antes dela.
7. O rollback entre Auth e tabelas não é transacional. Corrigir falhas parciais antes de uso real.
8. Proteção de duplicidade concorrente e vínculo de pré-cadastros anteriores exigem revisão adicional.
9. A validação de login por telefone e sessão real não foi realizada. Não há garantia de funcionamento sem testes de integração.

## Testes de aceitação
- Administrador por e-mail, painel, menus, logout e pop-ups.
- Telefone padrão, número inválido, senha errada, limite de 5 tentativas em 15 minutos.
- Conta criada com e-mail interno sem endereço pessoal; integrante consegue login.
- Conta sem vínculo ativo não recebe tokens.
- Líder autorizado cria integrante; não autorizado não cria; dois ministérios isolados.
- Erro de banco não deixa contas órfãs; tentativa simultânea não duplica.

**Nenhum arquivo foi publicado e nenhum SQL foi executado.** Preserve 0.6.4 em produção.

O domínio `example.com` é reservado para exemplos; o identificador interno não é endereço de contato e deve permanecer confirmado administrativamente. Verificar aceitação pelo Auth em staging.
