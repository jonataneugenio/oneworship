(() => {
  'use strict';
  const APP_VERSION = '0.6.9-candidata';
  const $ = (id) => document.getElementById(id);
  const config = window.ONEWORSHIP_CONFIG || {};
  // Toast fora do layout do painel, independente do cache de style.css.
  const toastElement = $('status');
  document.body.appendChild(toastElement);
  Object.assign(toastElement.style, {position:'fixed', top:'16px', bottom:'auto', left:'50%', right:'auto', transform:'translateX(-50%)', zIndex:'99999', maxWidth:'92vw', width:'max-content', padding:'12px 18px', borderRadius:'12px', boxShadow:'0 8px 28px #0004', color:'#fff', background:'#116c50', textAlign:'center', margin:'0', pointerEvents:'none', display:'none'});
  let toastTimer;
  const status = (message) => {
    const el = $('status');
    clearTimeout(toastTimer);
    el.textContent = message;
    el.classList.toggle('has-message', Boolean(message));
    el.style.display = message ? 'block' : 'none';
    el.classList.toggle('toast-error', /não|falha|erro|permissão|informe|verifique|conexão/i.test(message));
    el.style.background = el.classList.contains('toast-error') ? '#9c3030' : '#116c50';
    if (message && !/\.\.\.$/.test(message)) {
      toastTimer = setTimeout(() => { el.textContent = ''; el.style.display = 'none'; el.classList.remove('has-message', 'toast-error'); }, 4000);
    }
  };
  if (!config.url?.startsWith('https://') || !config.publishableKey?.startsWith('sb_publishable_') || !window.supabase) {
    $('setup').hidden = false;
    $('login-section').hidden = true;
    status('Conexão ainda não configurada.');
    return;
  }
  const client = window.supabase.createClient(config.url, config.publishableKey);
  let activeMinistry = null;
  let currentRole = 'integrante';
  let ministryRows = [];
  let ministryNames = new Map();
  let currentUserId = null;
  const navGroups = [["Principal", [["inicio", "Início"], ["painel", "Painel Administrativo"], ["calendario", "Calendário"]]], ["Pessoas", [["integrantes", "Integrantes"], ["disponibilidade", "Disponibilidade"], ["escalas", "Escalas"]]], ["Atividades", [["cultos", "Cultos"], ["ensaios", "Ensaios"], ["eventos", "Eventos"]]], ["Música", [["sugestoes", "Sugestões"], ["hinos", "Hinos"], ["repertorios", "Repertórios"], ["editor-cifras", "Editor de Cifras"], ["modo-culto", "Modo Culto"]]], ["Comunicação", [["notificacoes", "Notificações"]]], ["Administração", [["configuracoes", "Configurações"]]]];
  const prototypeIds = new Set(["calendario", "disponibilidade", "escalas", "cultos", "ensaios", "eventos", "sugestoes", "hinos", "repertorios", "editor-cifras", "modo-culto", "notificacoes", "configuracoes", "organizacoes", "ministerios"]);
  const menus = {integrante:[["inicio", "Início"], ["calendario", "Calendário"], ["disponibilidade", "Disponibilidade"], ["escalas", "Minhas Escalas"], ["cultos", "Cultos"], ["ensaios", "Ensaios"], ["eventos", "Eventos"], ["sugestoes", "Sugestões"], ["hinos", "Hinos"], ["repertorios", "Repertórios"], ["modo-culto", "Modo Culto"], ["notificacoes", "Notificações"]],manager:navGroups.flatMap(g=>g[1])};
  const iconNames = {inicio:'house-door',painel:'speedometer2',cultos:'calendar-event','meus-cultos':'calendar-check',ensaios:'clock-history',integrantes:'people',hinos:'music-note-beamed',repertorios:'list-check',disponibilidades:'calendar2-check',disponibilidade:'calendar2-check',calendario:'calendar3',sugestoes:'music-note-list','sugestoes-hinos':'music-note-list',notificacoes:'bell',relatorios:'bar-chart',configuracoes:'gear'};
  const svgPaths = {'house-door': '<path d="m3 10 9-7 9 7v10H15v-7H9v7H3z"/>', 'speedometer2': '<circle cx="12" cy="12" r="9"/><path d="m12 12 5-5M5 16h2M17 16h2"/>', 'calendar-event': '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4M17 3v4M3 10h18M8 14h4"/>', 'calendar-check': '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4M17 3v4M3 10h18m5 5 2 2 4-4"/>', 'clock-history': '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l4 2"/>', 'people': '<circle cx="9" cy="8" r="3"/><path d="M3 20v-2a6 6 0 0 1 12 0v2M17 11a3 3 0 1 0-1-6M17 14a5 5 0 0 1 4 5v1"/>', 'music-note-beamed': '<path d="M9 18V5l12-2v13M9 9l12-2"/><ellipse cx="6" cy="18" rx="3" ry="2"/><ellipse cx="18" cy="16" rx="3" ry="2"/>', 'list-check': '<path d="M9 6h12M9 12h12M9 18h12M3 6l1 1 2-3M3 12l1 1 2-3M3 18l1 1 2-3"/>', 'calendar2-check': '<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M8 2v4M16 2v4M3 9h18m-13 6 3 3 5-6"/>', 'calendar2-week': '<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M8 2v4M16 2v4M3 9h18M8 13h2M14 13h2"/>', 'calendar3': '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4M17 3v4M3 10h18M8 14h2M14 14h2"/>', 'music-note-list': '<path d="M9 18V5l12-2v13M9 9l12-2"/><ellipse cx="6" cy="18" rx="3" ry="2"/><ellipse cx="18" cy="16" rx="3" ry="2"/>', 'bell': '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/>', 'bar-chart': '<path d="M4 20V11h4v9M10 20V4h4v16M16 20v-7h4v7M2 21h20"/>', 'gear': '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>', 'grid-3x3-gap': '<circle cx="5" cy="5" r="1"/><circle cx="12" cy="5" r="1"/><circle cx="19" cy="5" r="1"/><circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="19" r="1"/><circle cx="12" cy="19" r="1"/><circle cx="19" cy="19" r="1"/>', 'list': '<path d="M4 6h16M4 12h16M4 18h16"/>', 'tools': '<path d="M14 6l4-4 4 4-4 4M3 21l12-12M3 16l5 5"/>'};
  const svgIcon = key => { const el=document.createElementNS("http://www.w3.org/2000/svg","svg"); el.setAttribute("viewBox","0 0 24 24");el.setAttribute("fill","none");el.setAttribute("stroke","currentColor");el.setAttribute("stroke-width","1.8");el.setAttribute("stroke-linecap","round");el.setAttribute("stroke-linejoin","round");el.setAttribute("class","ow-icon");el.setAttribute("aria-hidden","true");el.innerHTML=svgPaths[key]||svgPaths["grid-3x3-gap"];return el;};
  function isAdmin(){return ministryRows.some(r=>r.ministerio_id===activeMinistry&&r.permissao==='administrador');}
  function renderNavigation(){
    const items=menus[currentRole==='integrante'?'integrante':'manager'];
    const make=([id,label])=>{
      const b=document.createElement('button');b.type='button';b.className='nav-action';b.dataset.view=id;
      b.append(svgIcon(iconNames[id]||'grid-3x3-gap'),document.createTextNode(label));
      if(prototypeIds.has(id)){const tag=document.createElement('small');tag.className='ow-proto-mark';tag.textContent='Protótipo';b.append(tag);}
      b.addEventListener('click',()=>{setView(id);document.body.classList.remove('menu-open');});return b;
    };
    const nav=$('side-navigation');nav.replaceChildren();
    for(const [group,entries] of navGroups){
      const allowed=entries.filter(([id])=>items.some(([key])=>key===id)&&(id!=='configuracoes'||isAdmin()));
      if(!allowed.length)continue;
      const h=document.createElement('div');h.className='ow-nav-group';h.textContent=group;nav.append(h,...allowed.map(make));
    }
    const bottom=['inicio','calendario','escalas'];
    const buttons=bottom.map(id=>items.find(([key])=>key===id)).filter(Boolean).map(make);
    buttons.forEach(b=>b.className='bottom-item');
    const more=document.createElement('button');more.type='button';more.className='bottom-item';more.dataset.view='mais';more.append(svgIcon('grid-3x3-gap'),document.createTextNode('Mais'));more.addEventListener('click',()=>setView('mais'));
    $('bottom-navigation').replaceChildren(...buttons,more);
    const grid=$('mais-grid');if(grid){grid.replaceChildren(...items.filter(([id])=>!bottom.includes(id)&&(id!=='configuracoes'||isAdmin())).map(make));grid.querySelectorAll('button').forEach(b=>b.classList.add('mais-card'));}
    setView('inicio');
  }
  $('mobile-menu-btn').addEventListener('click',()=>document.body.classList.toggle('menu-open'));
  document.querySelectorAll('.bell-button').forEach(b=>b.addEventListener('click',()=>setView('notificacoes')));

  const showLoggedOut = () => { ministryRows = []; ministryNames = new Map(); currentUserId = null; $('ministry-selector').hidden = true; $('ministry-selector').replaceChildren(); $('member-list').replaceChildren(); $('member-count').textContent='0'; $('greeting').textContent='Olá!'; $('ministry').textContent=''; document.body.classList.add('auth-mode'); activeMinistry = null; $('members-area').hidden = true; $('login-section').hidden = false; $('dashboard').hidden = true; $('logout').hidden = true; $('role-label').textContent = 'Acesso protegido'; $('password').value = ''; currentRole='integrante'; document.body.classList.remove('menu-open'); };
  async function owPrimeiroAcesso() {
    const { data: session } = await client.auth.getSession();
    if (!session.session) return false;
    const result = await client.functions.invoke('primeiro-acesso', {body:{acao:'estado'}});
    if(result.error || !result.data || typeof result.data.pendente !== 'boolean') {
      status('Não foi possível verificar o primeiro acesso.'); return true;
    }
    const modal = $('ow-password-gate');
    if(!result.data.pendente) {modal.hidden=true; return false;}
    modal.hidden=false;
    $('ow-password-expired').hidden=!result.data.expirada;
    $('ow-password-form').hidden=!!result.data.expirada;
    return true;
  }
  $('ow-password-form').addEventListener('submit', async ev => {
    ev.preventDefault();
    const nova=$('ow-new-password').value;
    if(nova!==$('ow-confirm-password').value) {status('As senhas não conferem.'); return;}
    const button=$('ow-password-form').querySelector('button'); button.disabled=true;
    try {
      const response=await client.functions.invoke('primeiro-acesso',{body:{acao:'trocar',nova_senha:nova}});
      if(response.error || !response.data?.ok) {status(response.data?.message||'Não foi possível alterar a senha.');return;}
      $('ow-new-password').value=''; $('ow-confirm-password').value='';
      $('ow-password-gate').hidden=true;
      const {data}=await client.auth.getUser();
      if(data.user) await showLoggedIn(data.user);
      status('Senha pessoal definida com sucesso.');
    } finally {button.disabled=false;}
  });
  $('ow-password-logout').addEventListener('click',async()=>{await client.auth.signOut();$('ow-password-gate').hidden=true;showLoggedOut();});
  async function showLoggedIn(user) {
    if(await owPrimeiroAcesso()) { $('dashboard').hidden=true; $('login-section').hidden=true; return; }
    document.body.classList.remove('auth-mode');
    $('login-section').hidden = true;
    $('dashboard').hidden = true; $('logout').hidden = true; $('role-label').textContent = 'Verificando...';
    $('greeting').textContent = 'Olá! 👋';
    $('ministry').textContent = 'Consultando ministérios...';
    const [profile, memberships] = await Promise.all([
      client.from('perfis').select('nome').eq('id', user.id).maybeSingle(),
      client.from('ministerio_integrantes').select('ministerio_id, permissao, ativo').eq('perfil_id', user.id).eq('ativo', true)
    ]);
    if (profile.error || memberships.error) { await client.auth.signOut({scope:'local'}); showLoggedOut(); status('Não foi possível validar seu acesso.'); return; }
    $('greeting').textContent = 'Olá, ' + (profile.data?.nome || user.email || 'integrante') + '! 👋';
    const rows = memberships.data || [];
    if (!rows.length) { await client.auth.signOut({scope:'local'}); showLoggedOut(); status('Conta sem vínculo ativo.'); return; }
    const ids = rows.map((row) => row.ministerio_id);
    const ministries = await client.from('ministerios').select('id,nome').in('id', ids);
    if (ministries.error) { await client.auth.signOut({scope:'local'}); showLoggedOut(); status('Não foi possível validar o ministério.'); return; }
    ministryNames = new Map((ministries.data || []).map(m => [m.id, m.nome]));
    ministryRows = rows.filter(r => ministryNames.has(r.ministerio_id));
    if (!ministryRows.length) { showLoggedOut(); status('Nenhum ministério autorizado disponível.'); return; }
    currentUserId = user.id;
    const selector = $('ministry-selector');
    selector.replaceChildren(...ministryRows.map(row => {
      const option = document.createElement('option');
      option.value = row.ministerio_id;
      option.textContent = `${ministryNames.get(row.ministerio_id)} · ${row.permissao}`;
      return option;
    }));
    selector.hidden = ministryRows.length < 2;
    const preferred = ministryRows.find(r => r.permissao === 'administrador') || ministryRows[0];
    selector.value = preferred.ministerio_id;
    await activateMinistry(preferred.ministerio_id);
    $('dashboard').hidden = false;
    $('logout').hidden = false;
    document.body.classList.remove('auth-mode');
    status('Login realizado.');
  }
  async function activateMinistry(id) {
    const row = ministryRows.find(r => r.ministerio_id === id);
    if (!row || !currentUserId) { status('Ministério não autorizado.'); return; }
    activeMinistry = row.ministerio_id;
    currentRole = ['administrador', 'lider'].includes(row.permissao) ? 'manager' : 'integrante';
    $('role-label').textContent = row.permissao === 'administrador' ? 'Administrador' : row.permissao === 'lider' ? 'Líder' : 'Integrante';
    $('ministry').textContent = ministryNames.get(id) + ' · ' + row.permissao;
    $('member-list').replaceChildren();
    $('member-count').textContent = '0';
    $('members-area').hidden = currentRole !== 'manager';
    $('no-member-access').hidden = currentRole === 'manager';
    addMember.hidden = currentRole !== 'manager';
    renderNavigation();
    if (currentRole === 'manager') await loadMembers();
  }
  $('ministry-selector').addEventListener('change', async event => {
    $('dashboard').hidden = true;
    try { await activateMinistry(event.target.value); }
    finally { if (currentUserId) $('dashboard').hidden = false; }
  });
  // Recuperacao: interface isolada, sem alterar o fluxo de login.
  let recoveryBusy=false;
  let recoverySecret='';
  const recoveryDialog=document.createElement('dialog');
  recoveryDialog.id='ow-recovery-dialog';
  recoveryDialog.innerHTML=`<div class="ow-recovery-body"><h3>Nova senha temporária</h3><p id="ow-recovery-person"></p><p class="muted-note">Entregue a senha pessoalmente. Ela será exibida somente nesta janela.</p><code id="ow-recovery-secret"></code><div class="ow-recovery-actions"><button type="button" class="secondary" id="ow-recovery-copy">Copiar senha</button><button type="button" class="primary" id="ow-recovery-close">Concluir</button></div></div>`;
  document.body.append(recoveryDialog);
  const clearRecovery=()=>{recoverySecret='';$('ow-recovery-secret').textContent='';$('ow-recovery-person').textContent='';};
  $('ow-recovery-close').addEventListener('click',()=>recoveryDialog.close());
  recoveryDialog.addEventListener('close',clearRecovery);
  $('ow-recovery-copy').addEventListener('click', async () => {
    if (!recoverySecret) { status('Nenhuma senha disponível para copiar.'); return; }
    const button = $('ow-recovery-copy');
    button.disabled = true;
    let copied = false;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(recoverySecret);
        copied = true;
      }
    } catch (_) { /* Tentar método alternativo abaixo. */ }
    if (!copied) {
      const input = document.createElement('textarea');
      input.value = recoverySecret;
      input.setAttribute('readonly', '');
      input.setAttribute('aria-hidden', 'true');
      Object.assign(input.style, {position:'fixed',left:'-9999px',top:'0',opacity:'0'});
      recoveryDialog.appendChild(input);
      try {
        input.focus();
        input.select();
        copied = document.execCommand('copy');
      } catch (_) { copied = false; }
      finally { input.remove(); }
    }
    if (copied) {
      button.textContent = 'Copiado!';
      status('Senha copiada. Entregue pessoalmente.');
      setTimeout(() => { if (button.isConnected) button.textContent = 'Copiar senha'; }, 2000);
    } else {
      const selection = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents($('ow-recovery-secret'));
      selection?.removeAllRanges();
      selection?.addRange(range);
      status('Cópia automática indisponível. Senha selecionada para copiar manualmente.');
    }
    button.disabled = false;
  });
  async function recoverMember(member,button){
    const membership=ministryRows.find(r=>r.ministerio_id===activeMinistry);
    if(!['administrador','lider'].includes(membership?.permissao)||recoveryBusy)return;
    if(membership.permissao==='lider' && (member.owPermission!=='integrante'||member.owActive!==true)){status('Líder só pode recuperar senha de integrante comum ativo.');return;}
    if(!member.telefone){status('Integrante sem telefone cadastrado.');return;}
    if(!window.confirm(`Gerar nova senha para ${member.nome}? A senha atual deixará de funcionar.`))return;
    recoveryBusy=true;button.disabled=true;
    try{
      const {data,error}=await client.functions.invoke('reemitir-senha',{body:{telefone:member.telefone}});
      if(error||!data?.ok||typeof data.senha_temporaria!=='string'){
        status(data?.message||'Não foi possível reemitir a senha. Consulte os logs [OW_DIAG].');return;
      }
      recoverySecret=data.senha_temporaria;
      $('ow-recovery-person').textContent=member.nome;
      $('ow-recovery-secret').textContent=recoverySecret;
      recoveryDialog.showModal();
    }catch{status('Erro ao solicitar recuperação. Consulte os logs.');}
    finally{recoveryBusy=false;button.disabled=false;}
  }
    function openMemberEdit(member){
      return new Promise(resolve=>{
        const dialog=document.createElement('dialog');dialog.className='ow-member-dialog ow-edit-dialog';
        const card=document.createElement('div');card.className='ow-edit-card';
        const eyebrow=document.createElement('span');eyebrow.className='ow-kicker';eyebrow.textContent='GESTÃO DO MINISTÉRIO';
        const title=document.createElement('h2');title.textContent='Editar integrante';
        const note=document.createElement('p');note.className='muted-note';note.textContent='Atualize os dados cadastrais. O telefone de acesso não será alterado.';
        const form=document.createElement('form');form.className='ow-edit-form';
        const grid=document.createElement('div');grid.className='form-grid';
        const field=(caption,value,type='text',required=false)=>{const wrap=document.createElement('label');wrap.textContent=caption;const input=document.createElement('input');input.type=type;input.value=value||'';input.required=required;input.maxLength=type==='email'?254:160;wrap.append(input);grid.append(wrap);return input;};
        const name=field('Nome completo',member.nome,'text',true);
        const email=field('E-mail de contato (opcional)',member.email,'email');
        const role=field('Função (opcional)',member.funcao);
        const phone=field('Telefone de acesso',member.telefone);phone.readOnly=true;phone.disabled=true;
        const actions=document.createElement('div');actions.className='ow-edit-actions';
        const cancel=document.createElement('button');cancel.type='button';cancel.className='secondary';cancel.textContent='Cancelar';
        const save=document.createElement('button');save.type='submit';save.className='primary';save.textContent='Salvar alterações';
        actions.append(cancel,save);form.append(grid,actions);card.append(eyebrow,title,note,form);dialog.append(card);document.body.append(dialog);
        let settled=false;const finish=value=>{if(settled)return;settled=true;dialog.close();dialog.remove();resolve(value);};
        cancel.addEventListener('click',()=>finish(null));dialog.addEventListener('cancel',e=>{e.preventDefault();finish(null)});
        form.addEventListener('submit',e=>{e.preventDefault();const nome=name.value.trim();if(nome.length<2){name.setCustomValidity('Informe pelo menos dois caracteres.');name.reportValidity();return;}name.setCustomValidity('');finish({nome,email:email.value.trim(),funcao:role.value.trim()});});
        dialog.showModal();name.focus();
      });
    }
    let manageBusy=false;
    async function manageMember(member,action,button){
      if(manageBusy || !activeMinistry)return;
    const actor=ministryRows.find(r=>r.ministerio_id===activeMinistry);
    const isAdminActor=actor?.permissao==='administrador';
    const leaderAllowed=actor?.permissao==='lider' && member.owPermission==='integrante' && member.owActive!==null && ['editar','desativar','reativar'].includes(action);
    if(!isAdminActor&&!leaderAllowed){status('Operação não autorizada para esta permissão.');return;}
      const body={acao:action,ministerio_id:activeMinistry,telefone:member.telefone};
      if(action==='editar'){
        const edited=await openMemberEdit(member);if(!edited)return;
        body.nome=edited.nome;body.email=edited.email;body.funcao=edited.funcao;
      }else{
        const text={promover_lider:'Promover a líder',remover_lider:'Remover liderança de',desativar:'Desativar',reativar:'Reativar',excluir:'Arquivar e bloquear acesso de'}[action];
        if(!window.confirm(`${text} ${member.nome}?${action==='excluir'?' O registro histórico será preservado; a reativação exigirá revisão administrativa.':''}`))return;
      }
      manageBusy=true;button.disabled=true;
      try{
        const {data,error}=await client.functions.invoke('gerenciar-integrante',{body});
        if(error || !data?.ok){status(data?.message||'Operação não concluída. Consulte os logs.');return;}
        status(data.aviso||'Operação concluída no servidor.');try{await loadMembers();}catch(_){status('Operação concluída; não foi possível atualizar a lista. Recarregue a página.');}
      }catch(_){status('Falha de conexão ao gerenciar integrante.');}
      finally{manageBusy=false;button.disabled=false;}
    }
  // Diretório 0.6.9: lista primeiro, cadastro somente sob demanda.
  const membersArea=$('members-area');
  const memberFormCard=membersArea.querySelector('.card');
  const memberDirectoryCard=membersArea.querySelectorAll('.card')[1];
  memberFormCard.classList.add('ow-form-card');
  memberDirectoryCard.classList.add('ow-directory-card');
  const directoryHeader=document.createElement('div');directoryHeader.className='ow-directory-heading';
  directoryHeader.innerHTML='<div><span class="ow-kicker">GESTÃO DO MINISTÉRIO</span><h1>Integrantes</h1><p>Organize sua equipe, encontre pessoas e gerencie os acessos.</p></div>';
  const addMember=document.createElement('button');addMember.type='button';addMember.className='primary ow-add-member';addMember.textContent='+ Novo integrante';
  directoryHeader.append(addMember);
  membersArea.prepend(directoryHeader);
  const overview=document.createElement('div');overview.className='ow-directory-stats';
  overview.innerHTML='<div class="ow-stat"><span>Cadastros no ministério</span><strong id="ow-total-members">0</strong><small>Registros disponíveis</small></div><div class="ow-stat ow-stat-hint"><span>Gerenciamento</span><strong>Equipe</strong><small>Editar, liderar e gerenciar acessos</small></div>';
  directoryHeader.after(overview);
  const directoryToolbar=document.createElement('div');directoryToolbar.className='ow-directory-toolbar';
  directoryToolbar.innerHTML='<div class="ow-search-wrap"><label for="ow-member-search">Buscar integrantes</label><input id="ow-member-search" type="search" placeholder="Nome, função, telefone ou e-mail" autocomplete="off"></div><div class="ow-permission-wrap"><label for="ow-member-permission">Permissão</label><select id="ow-member-permission"><option value="todos">Todas</option><option value="administrador">Administradores</option><option value="lider">Líderes</option><option value="integrante">Integrantes</option><option value="inativo">Inativos</option></select></div><div class="ow-sort-wrap"><label for="ow-member-sort">Ordenar</label><select id="ow-member-sort"><option value="az">Nome A–Z</option><option value="za">Nome Z–A</option></select></div>';
  memberDirectoryCard.prepend(directoryToolbar);directoryToolbar.append(addMember);directoryHeader.classList.add('ow-directory-heading-table');
  const results=document.createElement('p');results.className='ow-results';results.id='ow-member-results';results.setAttribute('aria-live','polite');directoryToolbar.after(results);
  const dirTitle=memberDirectoryCard.querySelector('h3');if(dirTitle)dirTitle.textContent='Pessoas do ministério';
  const memberDialog=document.createElement('dialog');memberDialog.id='ow-member-dialog';memberDialog.className='ow-member-dialog';
  const dialogHead=document.createElement('div');dialogHead.className='ow-dialog-head';dialogHead.innerHTML='<div><span class="ow-kicker">CADASTRO</span><h2>Novo integrante</h2></div>';
  const closeMember=document.createElement('button');closeMember.type='button';closeMember.className='secondary';closeMember.textContent='Fechar';dialogHead.append(closeMember);
  memberDialog.append(dialogHead,memberFormCard);document.body.append(memberDialog);
  addMember.addEventListener('click',()=>{if(!memberDialog.open){memberDialog.showModal();$('member-name').focus();}});
  closeMember.addEventListener('click',()=>{if(!$('new-credential').hidden){$('new-credential').hidden=true;$('new-password').textContent='';}memberDialog.close();});
  memberDialog.addEventListener('click',ev=>{if(ev.target===memberDialog && $('new-credential').hidden)memberDialog.close();});
  memberDialog.addEventListener('cancel',ev=>{if(!$('new-credential').hidden){ev.preventDefault();status('Conclua a entrega da senha antes de fechar.');}});
  let directoryRows=[];
  const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  function renderMemberDirectory(){
    const query=norm($('ow-member-search').value.trim());
    const permissionFilter=$('ow-member-permission').value;
      const filtered=directoryRows.filter(m=>norm([m.nome,m.funcao,m.email,m.telefone].join(' ')).includes(query) && (permissionFilter==='todos'||(permissionFilter==='inativo'?m.owActive===false:m.owPermission===permissionFilter)));
    filtered.sort((a,b)=>String(a.nome||'').localeCompare(String(b.nome||''),'pt-BR')*($('ow-member-sort').value==='za'?-1:1));
    const list=$('member-list');list.replaceChildren();
    $('ow-member-results').textContent=`${filtered.length} de ${directoryRows.length} integrante(s) exibido(s)`;
    if(!filtered.length){const li=document.createElement('li');li.className='ow-empty';li.textContent=directoryRows.length?'Nenhum integrante corresponde à busca.':'Nenhum integrante cadastrado ainda.';list.append(li);return;}
    const heading=document.createElement('li');heading.className='ow-table-head';heading.innerHTML='<span>Nome</span><span>Permissão</span><span>Função</span><span>Contato</span><span>Situação</span><span>Ações</span>';list.append(heading);const actor=ministryRows.find(r=>r.ministerio_id===activeMinistry);
    for(const member of filtered){
      const li=document.createElement('li');li.className='ow-person';
      const avatar=document.createElement('span');avatar.className='ow-avatar';avatar.setAttribute('aria-hidden','true');avatar.textContent=String(member.nome||'?').split(/\s+/).slice(0,2).map(v=>v[0]||'').join('').toUpperCase();
      const details=document.createElement('div');details.className='ow-person-info';
      const name=document.createElement('strong');name.textContent=member.nome||'Sem nome';
      const role=document.createElement('span');role.className='ow-role-line';role.textContent=member.funcao||'Função não informada';
      const contact=document.createElement('small');contact.textContent=[member.telefone,member.email].filter(Boolean).join(' · ');
      details.append(name);const permissionCell=document.createElement('div');permissionCell.className='ow-permission-cell';const permission=document.createElement('span');permission.className='ow-permission-tag ow-permission-'+(member.owPermission||'unknown');permission.textContent=({administrador:'Administrador',lider:'Líder',integrante:'Integrante'})[member.owPermission]||'Não verificada';permissionCell.append(permission);const situation=document.createElement('div');situation.className='ow-situation-cell';const state=document.createElement('span');state.className='ow-permission-tag '+(member.owActive===true?'ow-active':member.owActive===false?'ow-inactive':'ow-unknown');state.textContent=member.owActive===true?'Ativo':member.owActive===false?'Inativo':'Não verificada';situation.append(state);const roles=document.createElement('div');roles.className='ow-member-role-tags';String(member.funcao||'Não informada').split(/[,;]/).map(x=>x.trim()).filter(Boolean).forEach(text=>{const tag=document.createElement('span');tag.textContent=text;roles.append(tag);});const contactCell=document.createElement('div');contactCell.className='ow-member-contact';if(member.telefone){const phone=document.createElement('span');phone.textContent='☎ '+member.telefone;contactCell.append(phone);}if(member.email){const email=document.createElement('small');email.textContent=member.email;contactCell.append(email);}li.append(details,permissionCell,roles,contactCell,situation);
      if(['administrador','lider'].includes(actor?.permissao)&&member.telefone){
        const actions=document.createElement('details');actions.className='ow-actions-menu';
        const summary=document.createElement('summary');summary.textContent='Ações';summary.setAttribute('aria-label',`Ações para ${member.nome}`);actions.append(summary);
        const panel=document.createElement('div');panel.className='ow-actions-panel';
          const adminActor=actor.permissao==='administrador';
          const commonTarget=member.owPermission==='integrante';
          const allowedTarget=adminActor || commonTarget;
        const make=(label,action,kind='')=>{const b=document.createElement('button');b.type='button';b.textContent=label;if(kind)b.className=kind;b.addEventListener('click',()=>{actions.open=false;action(b);});panel.append(b);};
        if(allowedTarget&&member.owPermission&&member.owActive!==null)make('Editar cadastro',b=>manageMember(member,'editar',b));
        if(member.owActive===true){
            if(allowedTarget)make('Gerar nova senha',b=>recoverMember(member,b));
            if(adminActor&&member.owPermission==='integrante')make('Tornar líder',b=>manageMember(member,'promover_lider',b));
            if(adminActor&&member.owPermission==='lider')make('Remover liderança',b=>manageMember(member,'remover_lider',b));
            if(allowedTarget&&member.owPermission!=='administrador')make('Desativar acesso',b=>manageMember(member,'desativar',b));
          }else if(member.owActive===false){if(allowedTarget)make('Reativar acesso',b=>manageMember(member,'reativar',b));}
          if(adminActor&&member.owPermission&&member.owPermission!=='administrador'&&member.owActive!==null)make('Arquivar vínculo',b=>manageMember(member,'excluir',b),'ow-danger');
        if(panel.children.length){actions.append(panel);li.append(actions);}
      }
      list.append(li);
    }
  }
  $('ow-member-search').addEventListener('input',renderMemberDirectory);
  $('ow-member-sort').addEventListener('change',renderMemberDirectory);$('ow-member-permission').addEventListener('change',renderMemberDirectory);
  document.addEventListener('click',ev=>{document.querySelectorAll('.ow-actions-menu[open]').forEach(d=>{if(!d.contains(ev.target))d.open=false;});});
  async function loadMembers() {
    if(!activeMinistry)return;
    const ministryAtStart=activeMinistry;
    // Consulta controlada: dados cadastrais + permissao + situacao em uma unica RPC.
    const {data,error}=await client.rpc('ow_manager_integrantes',{p_ministerio:ministryAtStart});
    if(ministryAtStart!==activeMinistry)return;
    if(error){
      directoryRows=[];
      $('member-count').textContent='—';$('ow-total-members').textContent='—';
      $('member-list').replaceChildren();
      $('ow-member-results').textContent='Não foi possível consultar a equipe.';
      const warning=document.createElement('li');warning.className='ow-empty';
      warning.textContent='Consulta indisponível. Verifique a instalação SQL e as permissões de acesso.';
      $('member-list').append(warning);
      status('Falha ao consultar integrantes. Verifique a RPC no Supabase.');
      console.error('[OneWorship] Falha na consulta de integrantes',error);
      return;
    }
    directoryRows=(data||[]).map(row=>({
      id:row.id,nome:row.nome,email:row.email,telefone:row.telefone,funcao:row.funcao,
      owPermission:row.permissao||null,owActive:typeof row.ativo==='boolean'?row.ativo:null
    }));
    $('member-count').textContent=String(directoryRows.length);
    $('ow-total-members').textContent=String(directoryRows.length);
    renderMemberDirectory();
  }
  $('hide-credential').addEventListener('click', () => {
    $('new-credential').hidden = true;
    $('new-password').textContent = '';
  });
  $('member-form').addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!activeMinistry || currentRole !== 'manager') { status('Cadastro reservado a administradores e líderes.'); return; }
    const button = $('member-save');
    if (button.disabled) return;
    button.disabled = true;
    $('new-credential').hidden = true;
    $('new-password').textContent = '';
    try {
      const nome = $('member-name').value.trim();
      const telefone = brazilianPhone($('member-phone').value);
      if (nome.length < 2 || !telefone) { status('Informe nome e telefone brasileiro válido com DDD.'); return; }
      const { data, error } = await client.functions.invoke('criar-integrante', {
        body: { ministerio_id: activeMinistry, nome, telefone,
          funcao: $('member-role').value.trim() || null,
          email_contato: $('member-email').value.trim() || null }
      });
      if (error || !data?.ok) { status(data?.message || 'Não foi possível criar a conta. Verifique a função de servidor.'); return; }
      $('member-form').reset();
      $('new-password').textContent = data.senha_inicial;
      $('new-credential').hidden = false;
      status('Conta do integrante criada com sucesso.');
      await loadMembers();
    } catch (_) { status('Falha ao cadastrar integrante. Tente novamente.'); }
    finally { button.disabled = false; }
  });
      // Página Mais: componente independente da autenticação e do pop-up antigo.
    const maisView = document.getElementById('view-mais') || (() => {
      const section=document.createElement('section');section.id='view-mais';section.hidden=true;
      const title=document.createElement('h2');title.textContent='Mais';title.className='mais-title';
      const grid=document.createElement('div');grid.id='mais-grid';grid.className='mais-grid';
      section.append(title,grid);
      title.style.cssText='font-size:30px;color:#142453;margin:8px 0 22px';
      grid.style.cssText='display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px';
      $('view-placeholder').parentElement.insertBefore(section,$('view-placeholder'));
      return section;
    })();
    const protoSpecs={"calendario": ["Calendário", "Cultos, ensaios e eventos em uma agenda unificada", ["Agenda", "Disponibilidade", "Escalas vinculadas"]], "disponibilidade": ["Disponibilidade", "Informe quando poderá servir", ["Minhas respostas", "Atividades abertas", "Conflitos"]], "escalas": ["Escalas", "Organização e consulta das equipes", ["Escalas futuras", "Funções necessárias", "Confirmações"]], "cultos": ["Cultos", "Organização dos cultos e suas equipes", ["Próximos cultos", "Escala do culto", "Repertório vinculado"]], "ensaios": ["Ensaios", "Planejamento de ensaios e preparação musical", ["Próximos ensaios", "Participantes", "Repertório"]], "eventos": ["Eventos", "Programações especiais do ministério", ["Próximos eventos", "Equipe designada", "Detalhes"]], "sugestoes": ["Sugestões", "Avaliação de hinos propostos pelos integrantes", ["Aguardando análise", "Aprovadas", "Rejeitadas"]], "hinos": ["Hinos", "Biblioteca oficial de músicas e cifras", ["Biblioteca", "Tonalidades", "Categorias"]], "repertorios": ["Repertórios", "Coleções de hinos associadas aos cultos", ["Repertórios preparados", "Hinos selecionados", "Cultos vinculados"]], "editor-cifras": ["Editor de Cifras", "Preparação de letras e cifras", ["Área de edição", "Tonalidade", "Pré-visualização"]], "modo-culto": ["Modo Culto", "Leitura focada durante a programação", ["Música atual", "Próxima música", "Exibição"]], "notificacoes": ["Notificações", "Comunicados, lembretes e atualizações", ["Avisos recentes", "Pendências", "Preferências"]], "configuracoes": ["Configurações", "Preferências e administração do OneWorship", ["Meu perfil", "Segurança", "Notificações"]], "organizacoes": ["Organizações", "Administração de organizações", ["Dados gerais", "Ministérios vinculados", "Permissões"]], "ministerios": ["Ministérios", "Administração de ministérios", ["Dados gerais", "Administradores", "Identidade visual"]]};
    const protoRoot=document.createElement('section');protoRoot.id='view-prototipos';protoRoot.hidden=true;
    $('view-placeholder').parentElement.insertBefore(protoRoot,$('view-placeholder'));
    // Protótipos demonstrativos. Estado apenas em memória; nenhum acesso ao Supabase.
    const demo={suggestions:[{name:'Caminho de Luz',by:'Mariana Oliveira',status:'Em análise'},{name:'Graça que Sustenta',by:'Rafael Costa',status:'Em análise'},{name:'Esperança Viva',by:'Elisa Martins',status:'Aprovada'}],availability:{},lyrics:'[Intro]  G   D   Em   C\n\n[Verso]\nG             D\nExemplo de composição original\nEm            C\nPara demonstrar a cifra',shift:0,playing:false,speed:2,seconds:0,scroll:null,song:0};
    const demoSongs=['Caminho de Luz','Graça que Sustenta','Esperança Viva'];
    function node(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e;}
    function button(label,fn,cls='ow-demo-btn'){const b=node('button',cls,label);b.type='button';b.addEventListener('click',fn);return b;}
    function demoCard(title){const c=node('section','ow-demo-card');c.append(node('h2','',title));return c;}
    function demoStatus(text){return node('span','ow-demo-status',text);}
    function demoEditor(container){
      const tabs=node('div','ow-demo-tabs');const grid=node('div','ow-demo-editor');
      const edit=demoCard('Editor de cifra');const preview=demoCard('Pré-visualização e transposição');
      const meta=node('div','ow-demo-controls');const name=node('input','');name.value=demoSongs[demo.song];name.setAttribute('aria-label','Nome do hino demonstrativo');const key=node('select','');['G','D','A','C','E','F'].forEach(k=>{const o=node('option','',k);key.append(o)});key.setAttribute('aria-label','Tom original');meta.append(name,key);edit.append(meta);
      const textarea=node('textarea','ow-demo-lyrics');textarea.value=demo.lyrics;textarea.setAttribute('aria-label','Cifra demonstrativa');edit.append(textarea);
      const toolbar=node('div','ow-demo-controls');const label=node('strong','', 'Transposição: 0 semitons');
      const pre=node('pre','ow-demo-chords');
      const notes=['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];
      const trans=txt=>txt.replace(/(^|[\s|()])([A-G])(#|b)?(m|maj|sus|dim)?(?=\s|$|\/|[|)])/gm,(all,p,n,acc='',qual='')=>{const flat={Db:'C#',Eb:'D#',Gb:'F#',Ab:'G#',Bb:'A#'};const ix=notes.indexOf(flat[n+acc]||n+acc);return ix<0?all:p+notes[(ix+demo.shift+120)%12]+qual});
      const update=()=>{demo.lyrics=textarea.value;pre.textContent=trans(demo.lyrics);label.textContent='Transposição: '+demo.shift+' semitons';};
      toolbar.append(button('− semitom',()=>{demo.shift=Math.max(-11,demo.shift-1);update()}),label,button('+ semitom',()=>{demo.shift=Math.min(11,demo.shift+1);update()}),button('Original',()=>{demo.shift=0;update()}));
      preview.append(toolbar,pre);grid.append(edit,preview);tabs.append(button('Editar',()=>grid.classList.remove('ow-show-preview')),button('Visualizar',()=>grid.classList.add('ow-show-preview')));container.append(tabs,grid);textarea.addEventListener('input',update);update();
    }
    function demoSuggestions(container){
      const form=demoCard('Sugerir novo hino');const row=node('div','ow-demo-controls');const input=node('input','');input.placeholder='Nome do hino';input.setAttribute('aria-label','Nome da sugestão');row.append(input,button('Enviar sugestão',()=>{const v=input.value.trim();if(!v)return;demo.suggestions.unshift({name:v.slice(0,100),by:'Usuário demonstrativo',status:'Em análise'});input.value='';paint();}));form.append(row);container.append(form);
      const list=demoCard('Sugestões recebidas');const toolbar=node('div','ow-demo-controls');const filter=node('select','');['Todas','Em análise','Aprovada','Rejeitada'].forEach(t=>filter.append(node('option','',t)));filter.setAttribute('aria-label','Filtrar sugestões');toolbar.append(filter);list.append(toolbar);const rows=node('div','ow-demo-rows');list.append(rows);container.append(list);
      const paint=()=>{rows.replaceChildren();demo.suggestions.filter(x=>filter.value==='Todas'||x.status===filter.value).forEach(item=>{const r=node('div','ow-demo-row');const text=node('div','ow-demo-info');text.append(node('strong','',item.name),node('small','',item.by));const actions=node('div','ow-demo-actions');actions.append(demoStatus(item.status));if(item.status==='Em análise'){
          const menu=node('details','ow-actions-menu ow-demo-actions-menu');
          const summary=node('summary','', 'Ações');summary.setAttribute('aria-label','Ações para '+item.name);menu.append(summary);
          const panel=node('div','ow-actions-panel');
          panel.append(button('Aprovar',()=>{menu.open=false;item.status='Aprovada';paint()},'ow-demo-action-approve'),button('Rejeitar',()=>{menu.open=false;item.status='Rejeitada';paint()},'ow-danger'));
          menu.append(panel);actions.append(menu);
        }r.append(text,actions);rows.append(r)});if(!rows.children.length)rows.append(node('p','ow-demo-muted','Nenhuma sugestão neste filtro.'));};filter.addEventListener('change',paint);paint();
    }
    function demoAvailability(container){
      const card=demoCard('Minha disponibilidade · Mês demonstrativo');card.append(node('p','ow-demo-muted','Toque em um dia: não informado → disponível → indisponível. As escolhas não são salvas.'));
      const calendar=node('div','ow-demo-calendar');['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'].forEach(d=>calendar.append(node('strong','ow-demo-weekday',d)));
      for(let i=0;i<3;i++)calendar.append(node('span',''));
      for(let day=1;day<=30;day++){const d=day;const b=node('button','ow-demo-day',String(d));b.type='button';b.className='ow-demo-day';const paint=()=>{b.className='ow-demo-day '+(demo.availability[d]||'');b.textContent=d+(demo.availability[d]==='yes'?' ✓':demo.availability[d]==='no'?' ✕':'');};b.addEventListener('click',()=>{demo.availability[d]=demo.availability[d]==='yes'?'no':demo.availability[d]==='no'?'':'yes';paint()});paint();calendar.append(b)}
      card.append(calendar);const legend=node('p','ow-demo-muted','Verde: disponível   ·   Vermelho: indisponível   ·   Cinza: não informado');card.append(legend);container.append(card);
      const activities=demoCard('Atividades relacionadas');[['Culto de Celebração','Domingo · 19h'],['Ensaio geral','Sábado · 16h'],['Encontro de Louvor','Sexta-feira · 20h']].forEach(([n,d])=>{const r=node('div','ow-demo-row');r.append(node('strong','',n),node('small','',d));activities.append(r)});container.append(activities);
    }
    function demoMode(container){
      const stage=node('section','ow-demo-stage');const head=node('div','ow-demo-controls');const counter=node('span','', 'Música 1 de 3');const title=node('h2','',demoSongs[demo.song]);const display=node('pre','ow-demo-stage-lyrics',demo.lyrics);const timer=node('strong','ow-demo-timer','00:00');
      const update=()=>{counter.textContent='Música '+(demo.song+1)+' de '+demoSongs.length;title.textContent=demoSongs[demo.song];display.textContent=demo.lyrics;timer.textContent=String(Math.floor(demo.seconds/60)).padStart(2,'0')+':'+String(demo.seconds%60).padStart(2,'0');};
      const stop=()=>{if(demo.scroll){clearInterval(demo.scroll);demo.scroll=null;}demo.playing=false;play.textContent='▶ Iniciar rolagem';};
      const play=button('▶ Iniciar rolagem',()=>{if(demo.playing){stop();return;}demo.playing=true;play.textContent='⏸ Pausar';demo.scroll=setInterval(()=>{if(!stage.isConnected){stop();return;}demo.seconds++;display.scrollTop+=demo.speed*5;update();if(display.scrollTop+display.clientHeight>=display.scrollHeight-2)stop();},1000)});
      const rate=node('span','', '2×');head.append(button('← Anterior',()=>{stop();demo.song=(demo.song+demoSongs.length-1)%demoSongs.length;update()}),counter,button('Próxima →',()=>{stop();demo.song=(demo.song+1)%demoSongs.length;update()}));
      const controls=node('div','ow-demo-controls');controls.append(play,button('↺ Reiniciar',()=>{stop();demo.seconds=0;display.scrollTop=0;update()}),button('− Velocidade',()=>{demo.speed=Math.max(1,demo.speed-1);rate.textContent=demo.speed+'×'}),rate,button('+ Velocidade',()=>{demo.speed=Math.min(8,demo.speed+1);rate.textContent=demo.speed+'×'}),timer);
      stage.append(head,title,controls,display);container.append(stage);update();
    }
    const demoOther={
      calendario:[['Culto de Celebração','Domingo · 19h','Programado'],['Ensaio geral','Sábado · 16h','Confirmado'],['Encontro de Louvor','Sexta-feira · 20h','Em planejamento']],
      cultos:[['Culto de Celebração','Domingo · 19h','Escala pendente'],['Culto de Ensino','Quarta-feira · 19h30','Repertório definido'],['Culto de Comunhão','Domingo · 9h','Rascunho']],
      ensaios:[['Ensaio geral','Sábado · 16h','Equipe confirmada'],['Ensaio de vozes','Quinta-feira · 19h','Pendente'],['Passagem de som','Domingo · 17h30','Planejado']],
      eventos:[['Encontro de Louvor','Sexta-feira · 20h','Planejamento'],['Conferência Musical','Próximo mês','Convites pendentes'],['Noite de Adoração','Sábado · 18h','Equipe em definição']],
      escalas:[['Culto de Celebração','Voz · Teclado · Bateria','2 confirmações pendentes'],['Culto de Ensino','Violão · Baixo · Voz','Confirmada'],['Ensaio geral','Equipe completa','Rascunho']],
      hinos:[['Caminho de Luz','Tom G · Louvor','Cadastrado'],['Graça que Sustenta','Tom D · Adoração','Cadastrado'],['Esperança Viva','Tom A · Celebração','Cadastrado']],
      repertorios:[['Celebração de Domingo','4 hinos · Culto de Celebração','Em preparação'],['Ensaio da Semana','5 hinos · Ensaio geral','Disponível'],['Comunhão','3 hinos · Culto de Comunhão','Rascunho']],
      notificacoes:[['Escala publicada','Novo convite para culto','Não lida'],['Sugestão aprovada','Uma sugestão foi aprovada','Lida'],['Ensaio atualizado','Horário ajustado','Não lida']],
      configuracoes:[['Meu perfil','Dados e preferências','Protótipo'],['Segurança e acesso','Permissões e autenticação','Protótipo'],['Preferências','Notificações e aparência','Protótipo']],
      organizacoes:[['Organização Exemplo','1 ministério vinculado','Ativa'],['Cadastro organizacional','Dados gerais','Protótipo']],
      ministerios:[['Ministério de Louvor Exemplo','Equipe musical','Ativo'],['Ministério Infantil Exemplo','Equipe de apoio','Protótipo']]
    };
    function demoGeneric(id,container){
      const rows=demoOther[id]||[];
      const summary=node('div','ow-proto-summary');
      protoSpecs[id][2].forEach((label,i)=>{const tile=node('article','ow-proto-tile');tile.append(node('span','ow-demo-overline','INDICADOR FICTÍCIO'),node('h3','',label),node('strong','ow-demo-number',String(rows.length+i+1).padStart(2,'0')));summary.append(tile)});container.append(summary);
      const card=demoCard('Gerenciamento · Prévia demonstrativa');const toolbar=node('div','ow-demo-controls');const search=node('input','');search.type='search';search.placeholder='Buscar nos exemplos';search.setAttribute('aria-label','Buscar dados fictícios');toolbar.append(search);card.append(toolbar);
      const list=node('div','ow-demo-rows');card.append(list);container.append(card);
      const paint=()=>{list.replaceChildren();const query=search.value.trim().toLocaleLowerCase('pt-BR');const found=rows.filter(r=>r.join(' ').toLocaleLowerCase('pt-BR').includes(query));found.forEach(row=>{const item=node('div','ow-demo-row');const info=node('div','ow-demo-info');info.append(node('strong','',row[0]),node('small','',row[1]));item.append(info,demoStatus(row[2]));list.append(item)});if(!found.length)list.append(node('p','ow-demo-muted','Nenhum exemplo encontrado.'));};search.addEventListener('input',paint);paint();
    }
    function showPrototype(id){
      const spec=protoSpecs[id];protoRoot.hidden=!spec;if(!spec)return;protoRoot.replaceChildren();
      const hero=node('header','ow-proto-hero');hero.append(node('span','ow-proto-badge','PROTÓTIPO · DADOS FICTÍCIOS'),node('h1','',spec[0]),node('p','',spec[1]));protoRoot.append(hero);
      const body=node('div','ow-demo-body');protoRoot.append(body);
      if(id==='editor-cifras')demoEditor(body);
      else if(id==='sugestoes')demoSuggestions(body);
      else if(id==='disponibilidade')demoAvailability(body);
      else if(id==='modo-culto')demoMode(body);
      else demoGeneric(id,body);
      body.append(node('p','ow-demo-warning','DEMONSTRAÇÃO: informações e ações apenas locais. Nenhum dado é enviado ou salvo no Supabase.'));
      if(id==='configuracoes'){const links=node('div','ow-proto-links');[['organizacoes','Organizações'],['ministerios','Ministérios']].forEach(([key,label])=>links.append(button(label+' · Protótipo',()=>setView(key))));body.append(links);}
    }
    function setView(view) {
      status('');
      const allowed = menus[currentRole === 'integrante' ? 'integrante' : 'manager'].some(([id]) => id === view);
    if (!allowed && view !== 'mais' && !(['organizacoes','ministerios'].includes(view) && isAdmin())) view = 'inicio';
      if (['configuracoes','organizacoes','ministerios'].includes(view) && !isAdmin()) view = 'inicio';
      maisView.hidden = view !== 'mais';
      showPrototype(view);
    $('view-inicio').hidden = !['inicio','painel'].includes(view);
      $('view-integrantes').hidden = view !== 'integrantes';
      $('view-placeholder').hidden = true;
      if (view === 'painel') { $('member-home').hidden=true; $('admin-home').hidden=false; }
      if (view === 'inicio') { $('member-home').hidden=currentRole!=='integrante'; $('admin-home').hidden=currentRole==='integrante'; }
      const labels=(menus[currentRole==='integrante'?'integrante':'manager']);
      const label=view==='mais'?'Mais':(labels.find(([id])=>id===view)?.[1] || 'Início');
      $('title').textContent=label+(prototypeIds.has(view)?' · Protótipo':'');
      $('subtitle').textContent='ADVEC Music Cataguases · Ministério de Louvor';
      $('placeholder-title').textContent=label+' · Em desenvolvimento';
      document.querySelectorAll('[data-view]').forEach(b=>b.classList.toggle('active',b.dataset.view===view));
    }
    renderNavigation();
    // 0.6.4: telefone e senha, sem criar usuarios ou solicitar SMS.
    let loginMethod = 'phone';
    function setLoginMethod(method) {
      loginMethod = method;
      $('login-email-field').hidden = method !== 'email';
      $('login-phone-field').hidden = method !== 'phone';
      $('email').required = method === 'email';
      $('login-phone').required = method === 'phone';
      for (const kind of ['email', 'phone']) {
        const option = $('login-' + kind + '-option');
        option.classList.toggle('active', kind === method);
        option.setAttribute('aria-pressed', String(kind === method));
      }
      status('');
    }
    $('login-email-option').addEventListener('click', () => setLoginMethod('email'));
    $('login-phone-option').addEventListener('click', () => setLoginMethod('phone'));
    function brazilianPhone(value) {
      let digits = value.replace(/\D/g, '');
      if (digits.startsWith('55') && (digits.length === 12 || digits.length === 13)) digits = digits.slice(2);
      if (!/^[1-9][0-9][2-9][0-9]{7,8}$/.test(digits)) return null;
      return '+55' + digits;
    }
  $('login-form').addEventListener('submit', async (event) => {
    event.preventDefault();
    const button = $('login-form').querySelector('button'); if (button.disabled) return; button.disabled = true;
    status('Entrando...');
    try {
      const credentials = loginMethod === 'email'
          ? { email: $('email').value.trim(), password: $('password').value }
          : { phone: brazilianPhone($('login-phone').value), password: $('password').value };
        if (loginMethod === 'phone' && !credentials.phone) { status('Informe um telefone brasileiro válido com DDD.'); return; }
        let data, error;
        if (loginMethod === 'phone') {
          const response = await client.functions.invoke('login-telefone', {
            body: { telefone: credentials.phone, senha: credentials.password }
          });
          if (response.error || !response.data?.access_token || !response.data?.refresh_token) {
            status('Não foi possível entrar. Confira os dados e se a conta está habilitada.'); return;
          }
          ({ data, error } = await client.auth.setSession({
            access_token: response.data.access_token, refresh_token: response.data.refresh_token
          }));
        } else {
          const response = await client.functions.invoke('login-email', {body:{email:credentials.email, senha:credentials.password}});
            if (response.error || !response.data?.access_token || !response.data?.refresh_token) {
              status('Não foi possível entrar. Confira os dados e se a conta está habilitada.'); return;
            }
            ({ data, error } = await client.auth.setSession({access_token:response.data.access_token,refresh_token:response.data.refresh_token}));
        }
      if (error) { status('Não foi possível entrar. Confira os dados e se a conta está habilitada.'); return; }
      await showLoggedIn(data.user);
    } catch (_) { status('Falha de conexão. Tente novamente.'); }
    finally { button.disabled = false; }
  });
  $('mobile-logout').addEventListener('click', () => $('logout').click());
    $('logout').addEventListener('click', async () => {
    const { error } = await client.auth.signOut();
    if (error) { status('Não foi possível sair. Tente novamente.'); return; }
    showLoggedOut(); status('');
  });
  client.auth.onAuthStateChange((event) => { if (event === 'SIGNED_OUT') { showLoggedOut(); status(''); } });
    client.auth.getUser().then(({ data, error }) => {
    if (!error && data.user) showLoggedIn(data.user);
    else { showLoggedOut(); status(''); }
  }).catch(() => { showLoggedOut(); status('Não foi possível verificar a sessão.'); });
})();


/* UI9 consolidada: recursos visuais demonstrativos */
/* UI9: melhorias isoladas dos prototipos. Nao acessa banco ou APIs. */
(() => {
  'use strict';
  const state={unread:2,title:'Bondade de Deus',minister:'João Silva',key:'G',shift:0,speed:2,elapsed:0,timer:null,song:0,lyrics:'[Intro]  G   D/F#   Em   C\n\n[Verso]\nG             D/F#\nExemplo de composição original\nEm            C\nPara demonstrar a cifra\n\n[Refrão]\nG   D   Em   C\nExemplo de refrão'};
  const songs=['Caminho de Luz','Graça que Sustenta','Esperança Viva'];
  const notes=['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];
  const el=(tag,cls,text)=>{const x=document.createElement(tag);if(cls)x.className=cls;if(text!==undefined)x.textContent=text;return x;};
  const btn=(text,fn,cls)=>{const b=el('button',cls,text);b.type='button';b.addEventListener('click',fn);return b;};
  const fmt=n=>String(n).padStart(2,'0');
  const clock=()=>`${fmt(Math.floor(state.elapsed/60))}:${fmt(state.elapsed%60)}`;
  function transpose(source){return source.replace(/(^|[\s|()])([A-G])([#b]?)(m(?:aj)?|dim|sus|aug)?(?=\s|$|\/|[|)])/gm,(all,sep,n,acc='',qual='')=>{const flats={Db:'C#',Eb:'D#',Gb:'F#',Ab:'G#',Bb:'A#'};const idx=notes.indexOf(flats[n+acc]||n+acc);return idx<0?all:sep+notes[(idx+state.shift+120)%12]+qual;});}
  function stop(){if(state.timer){clearInterval(state.timer);state.timer=null;}}
  function scroller(target,host,dark=false){
    const box=el('div','ow-ui9-scroll');const left=el('div');left.append(el('small','','ROLAGEM AUTOMÁTICA'));const time=el('strong','ow-ui9-clock',clock());left.append(time);
    const controls=el('div','ow-ui9-toolbar');const speed=el('span','ow-ui9-speed',state.speed+'×');
    const play=btn('▶ Iniciar',()=>{if(state.timer){stop();play.textContent='▶ Iniciar';return;}play.textContent='⏸ Pausar';state.timer=setInterval(()=>{if(!target.isConnected){stop();return;}state.elapsed++;target.scrollTop+=state.speed*6;time.textContent=clock();if(target.scrollTop+target.clientHeight>=target.scrollHeight-2){stop();play.textContent='▶ Iniciar';}},1000);});
    controls.append(play,btn('↺',()=>{stop();play.textContent='▶ Iniciar';state.elapsed=0;target.scrollTop=0;time.textContent=clock();}),btn('−',()=>{state.speed=Math.max(1,state.speed-1);speed.textContent=state.speed+'×';}),speed,btn('+',()=>{state.speed=Math.min(8,state.speed+1);speed.textContent=state.speed+'×';}));box.append(left,controls);host.append(box);return {time,play};
  }
  function editor(body){
    const tabs=el('div','ow-ui9-mobile-tabs');const grid=el('div','ow-ui9-grid');tabs.append(btn('✎ Editar',()=>grid.classList.remove('ow-ui9-show-preview')),btn('◉ Visualizar',()=>grid.classList.add('ow-ui9-show-preview')));
    const left=el('section','ow-ui9-card');left.append(el('h2','','Editor de cifra'),el('label','','Música'));const title=el('input');title.value=state.title;left.append(title,el('label','','Ministro(a)'));const minister=el('input');minister.value=state.minister;left.append(minister,el('label','','Tom original'));
    const select=el('select');notes.forEach(n=>{const o=el('option','',n);o.value=n;select.append(o)});select.value=state.key;left.append(select);
    const textarea=el('textarea');textarea.value=state.lyrics;textarea.setAttribute('aria-label','Editor de cifra fictícia');left.append(el('label','','Cifra'),textarea);
    const save=btn('Salvar cifra',()=>{state.title=title.value.trim()||'Hino demonstrativo';state.minister=minister.value.trim();state.key=select.value;state.lyrics=textarea.value;notice.textContent='Cifra salva apenas nesta demonstração, sem banco de dados.';},'ow-ui9-primary');const notice=el('p','ow-ui9-demo-note','Dados demonstrativos, sem gravação no Supabase.');left.append(save,notice);
    const right=el('section','ow-ui9-card');right.append(el('h2','','Visualização e transposição'));
    const toolbar=el('div','ow-ui9-toolbar');const key=el('strong','','Tom: G');const pre=el('pre','ow-ui9-preview');const refresh=()=>{pre.textContent=transpose(textarea.value);const idx=notes.indexOf(select.value);key.textContent='Tom: '+notes[(Math.max(0,idx)+state.shift+120)%12];};
    toolbar.append(key,btn('↺ Original',()=>{state.shift=0;refresh()}),btn('− semitom',()=>{state.shift=Math.max(-11,state.shift-1);refresh()}),btn('+ semitom',()=>{state.shift=Math.min(11,state.shift+1);refresh()}),btn('Modo Culto',()=>{const nav=document.querySelector('[data-view="modo-culto"]');if(nav)nav.click();},'ow-ui9-primary'));
    right.append(toolbar);scroller(pre,right);right.append(pre);grid.append(left,right);body.replaceChildren(tabs,grid);textarea.addEventListener('input',refresh);select.addEventListener('change',refresh);refresh();
  }
  function mode(body){
    const stage=el('section','ow-ui9-stage');const top=el('div','ow-ui9-toolbar');const counter=el('span','','Música 1 de 3');const title=el('h2','',songs[state.song]);const pre=el('pre','',transpose(state.lyrics));
    const currentKey=el('strong','ow-ui9-mode-key');const update=()=>{counter.textContent=`Música ${state.song+1} de ${songs.length}`;title.textContent=songs[state.song];pre.textContent=transpose(state.lyrics);const ix=notes.indexOf(state.key);currentKey.textContent='Tom: '+notes[(Math.max(0,ix)+state.shift+120)%12];};
    top.append(btn('← Anterior',()=>{stop();state.song=(state.song+songs.length-1)%songs.length;update()}),counter,btn('Próxima →',()=>{stop();state.song=(state.song+1)%songs.length;update()}));stage.append(top,title);
    const wrap=el('div','ow-ui9-scroll');const left=el('div');left.append(el('small','','ROLAGEM AUTOMÁTICA'));const time=el('strong','ow-ui9-clock',clock());left.append(time);const controls=el('div','ow-ui9-toolbar');const speed=el('span','ow-ui9-speed',state.speed+'×');
    const play=btn('▶ Iniciar',()=>{if(state.timer){stop();play.textContent='▶ Iniciar';return;}play.textContent='⏸ Pausar';state.timer=setInterval(()=>{if(!pre.isConnected){stop();return;}state.elapsed++;pre.scrollTop+=state.speed*6;time.textContent=clock();if(pre.scrollTop+pre.clientHeight>=pre.scrollHeight-2){stop();play.textContent='▶ Iniciar';}},1000);});
    controls.append(play,btn('↺',()=>{stop();state.elapsed=0;time.textContent=clock();pre.scrollTop=0;play.textContent='▶ Iniciar';}),btn('↺ Tom original',()=>{state.shift=0;update();}),btn('− semitom',()=>{state.shift=Math.max(-11,state.shift-1);update()}),btn('+ semitom',()=>{state.shift=Math.min(11,state.shift+1);update()}),btn('−',()=>{state.speed=Math.max(1,state.speed-1);speed.textContent=state.speed+'×';}),speed,btn('+',()=>{state.speed=Math.min(8,state.speed+1);speed.textContent=state.speed+'×';}));wrap.append(left,currentKey,controls);stage.append(wrap,pre);update();body.replaceChildren(stage,el('p','ow-ui9-demo-note','Modo Culto demonstrativo. Nenhuma informação real é utilizada.'));
  }
  function sidebarBadges(){
    document.querySelectorAll('.nav-action[data-view="notificacoes"], .mais-card[data-view="notificacoes"]').forEach(b=>{
      let badge=b.querySelector('.ow-sidebar-unread');
      if(!badge){badge=document.createElement('span');badge.className='ow-sidebar-unread';badge.setAttribute('aria-live','polite');const mark=b.querySelector('.ow-proto-mark');if(mark)b.insertBefore(badge,mark);else b.append(badge);}
      const count=state.unread>99?'99+':String(state.unread);
      if(badge.textContent!==count)badge.textContent=count;
      if(badge.hidden!==(state.unread===0))badge.hidden=state.unread===0;
    });
  }
  function badges(){sidebarBadges();document.querySelectorAll('.bell-button').forEach(b=>{let badge=b.querySelector('.ow-ui9-badge');if(!badge){badge=el('span','ow-ui9-badge');badge.setAttribute('aria-live','polite');b.append(badge);}const text=state.unread>99?'99+':String(state.unread);if(badge.hidden!==(state.unread===0))badge.hidden=state.unread===0;if(badge.textContent!==text)badge.textContent=text;const label=`Notificações: ${state.unread} não lidas (demonstração)`;if(b.getAttribute('aria-label')!==label)b.setAttribute('aria-label',label);});}
  function apply(){badges();const root=document.getElementById('view-prototipos');if(!root||root.hidden)return;const title=root.querySelector('.ow-proto-hero h1')?.textContent?.trim();const body=root.querySelector('.ow-demo-body');if(!body)return;
    if(title==='Editor de Cifras'&&body.dataset.ui9!=='editor'){stop();editor(body);body.dataset.ui9='editor';}
    else if(title==='Modo Culto'&&body.dataset.ui9!=='modo'){stop();mode(body);body.dataset.ui9='modo';}
    else if(title==='Notificações'&&!body.querySelector('.ow-ui9-readall')){const b=btn('Marcar todas como lidas (demonstração)',()=>{state.unread=0;badges();b.textContent='Todas marcadas como lidas';b.disabled=true;},'ow-ui9-readall');body.prepend(b);}
  }
  let queued=false;const schedule=()=>{if(queued)return;queued=true;queueMicrotask(()=>{queued=false;apply();});};
  new MutationObserver(schedule).observe(document.documentElement,{subtree:true,childList:true});
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',apply,{once:true});else apply();
})();

