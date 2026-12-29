# OneWorship | Correção visual v2.2

## Resultado esperado
- **Deslogado:** somente cartão centralizado de login sobre fundo claro. Nenhum menu, cabeçalho ou painel.
- **Logado:** painel com menu lateral azul-marinho no computador, barra superior e navegação inferior no celular, cartões e aba Integrantes.
- Dados reais apenas de perfil, ministério e pré-cadastros; cultos e hinos seguem como recursos futuros.

## Publicação
1. **Mantenha o seu `config.js` atual, já configurado** no GitHub. O ZIP não inclui suas credenciais nem deve substituir esse arquivo.
2. No GitHub, substitua apenas `index.html`, `style.css`, `app.js` e `README.md`.
3. Aguarde a publicação do GitHub Pages e teste em janela anônima para conferir a tela deslogada.
4. Entre com sua conta, confira ADVEC Music/administrador e teste um cadastro fictício.
5. Se o visual antigo continuar, recarregue ignorando cache.

## Limitações
- Ainda é uma implementação inicial, não a reprodução de todas as telas do mockup.
- Pré-cadastro não cria usuário no Supabase Auth; funções múltiplas e edição não estão implementadas.
- Não execute novamente a migração SQL já aplicada. Não compartilhe chave secreta ou senha.
