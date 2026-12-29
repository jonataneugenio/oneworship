# OneWorship — versão visual alinhada ao protótipo

**Uma plataforma, um ministério, um propósito.**

## O que mudou
- Layout inspirado diretamente no protótipo ADVEC Music enviado pelo usuário: sidebar azul-marinho no desktop, barra superior e navegação inferior no celular, cartões e painel de boas-vindas.
- Marca atualizada para **OneWorship**; o ministério cadastrado permanece **ADVEC Music**.
- Mantidos login, logout, consulta do próprio perfil/ministério e pré-cadastro de integrantes.
- Apenas Início e Integrantes são funcionais. Outras abas aparecem como **em desenvolvimento** e não exibem dados fictícios.

## Publicação
1. **Não execute novamente** `01_integrantes_cadastro.sql` se já obteve sucesso no Supabase.
2. Preserve seu `config.js` **já preenchido** com Project URL e chave `sb_publishable_...`. O arquivo `config.js` do ZIP é apenas modelo, sem suas configurações.
3. Substitua no GitHub os arquivos `index.html`, `style.css`, `app.js` e `README.md`. Não substitua o `config.js` configurado por um modelo vazio.
4. Abra o GitHub Pages, teste login e logout, identificação de ministério e um cadastro fictício.
5. Valide permissões com contas de teste antes de dados reais.

## Limites
- Pré-cadastro não cria usuário no Supabase Auth e não integra funções múltiplas.
- Não há edição/exclusão, recuperação de senha ou telas reais de cultos/hinos.
- Nunca publique chave `sb_secret_`, `service_role` ou senha do banco.
