(() => {
  'use strict';
  const APP_VERSION = '0.6.5';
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
  const menus = {
    integrante: [['inicio','Início'],['meus-cultos','Meus Cultos'],['disponibilidade','Disponibilidade'],['sugestoes-hinos','Sugestões de Hinos'],['hinos','Hinos'],['notificacoes','Notificações']],
    gestor: [['inicio','Início'],['painel','Painel Administrativo'],['cultos','Cultos'],['ensaios','Ensaios'],['integrantes','Integrantes'],['hinos','Hinos'],['repertorios','Repertórios'],['disponibilidades','Disponibilidades'],['calendario','Calendário'],['sugestoes','Sugestões'],['notificacoes','Notificações'],['relatorios','Relatórios'],['configuracoes','Configurações']]
  };
  const iconNames = {inicio:'house-door',painel:'speedometer2',cultos:'calendar-event','meus-cultos':'calendar-check',ensaios:'clock-history',integrantes:'people',hinos:'music-note-beamed',repertorios:'list-check',disponibilidades:'calendar2-check',disponibilidade:'calendar2-check',calendario:'calendar3',sugestoes:'music-note-list','sugestoes-hinos':'music-note-list',notificacoes:'bell',relatorios:'bar-chart',configuracoes:'gear'};
  const svgPaths = {'house-door': '<path d="m3 10 9-7 9 7v10H15v-7H9v7H3z"/>', 'speedometer2': '<circle cx="12" cy="12" r="9"/><path d="m12 12 5-5M5 16h2M17 16h2"/>', 'calendar-event': '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4M17 3v4M3 10h18M8 14h4"/>', 'calendar-check': '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4M17 3v4M3 10h18m5 5 2 2 4-4"/>', 'clock-history': '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l4 2"/>', 'people': '<circle cx="9" cy="8" r="3"/><path d="M3 20v-2a6 6 0 0 1 12 0v2M17 11a3 3 0 1 0-1-6M17 14a5 5 0 0 1 4 5v1"/>', 'music-note-beamed': '<path d="M9 18V5l12-2v13M9 9l12-2"/><ellipse cx="6" cy="18" rx="3" ry="2"/><ellipse cx="18" cy="16" rx="3" ry="2"/>', 'list-check': '<path d="M9 6h12M9 12h12M9 18h12M3 6l1 1 2-3M3 12l1 1 2-3M3 18l1 1 2-3"/>', 'calendar2-check': '<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M8 2v4M16 2v4M3 9h18m-13 6 3 3 5-6"/>', 'calendar2-week': '<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M8 2v4M16 2v4M3 9h18M8 13h2M14 13h2"/>', 'calendar3': '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4M17 3v4M3 10h18M8 14h2M14 14h2"/>', 'music-note-list': '<path d="M9 18V5l12-2v13M9 9l12-2"/><ellipse cx="6" cy="18" rx="3" ry="2"/><ellipse cx="18" cy="16" rx="3" ry="2"/>', 'bell': '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/>', 'bar-chart': '<path d="M4 20V11h4v9M10 20V4h4v16M16 20v-7h4v7M2 21h20"/>', 'gear': '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>', 'grid-3x3-gap': '<circle cx="5" cy="5" r="1"/><circle cx="12" cy="5" r="1"/><circle cx="19" cy="5" r="1"/><circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="19" r="1"/><circle cx="12" cy="19" r="1"/><circle cx="19" cy="19" r="1"/>', 'list': '<path d="M4 6h16M4 12h16M4 18h16"/>', 'tools': '<path d="M14 6l4-4 4 4-4 4M3 21l12-12M3 16l5 5"/>'};
  const svgIcon = key => { const el=document.createElementNS("http://www.w3.org/2000/svg","svg"); el.setAttribute("viewBox","0 0 24 24");el.setAttribute("fill","none");el.setAttribute("stroke","currentColor");el.setAttribute("stroke-width","1.8");el.setAttribute("stroke-linecap","round");el.setAttribute("stroke-linejoin","round");el.setAttribute("class","ow-icon");el.setAttribute("aria-hidden","true");el.innerHTML=svgPaths[key]||svgPaths["grid-3x3-gap"];return el;};
  function renderNavigation() {
    const items = menus[currentRole === 'integrante' ? 'integrante' : 'gestor'];
    const makeButton = ([id,label]) => { const b=document.createElement('button'); b.type='button'; b.className='nav-action'; b.dataset.view=id; const i=svgIcon(iconNames[id]); b.append(i,document.createTextNode(label)); b.addEventListener('click',()=>{setView(id);document.body.classList.remove('menu-open');$('mobile-more').hidden=true;}); return b; };
    $('side-navigation').replaceChildren(...items.map(makeButton));
    const bottomIds=['inicio',currentRole==='integrante'?'meus-cultos':'cultos','hinos'];
    const buttons=items.filter(([id])=>bottomIds.includes(id)).sort((a,b)=>bottomIds.indexOf(a[0])-bottomIds.indexOf(b[0])).map(([id,label])=>{const b=makeButton([id,label]);b.className='bottom-item';return b;});
    const more=document.createElement('button');more.type='button';more.className='bottom-item';more.append(svgIcon('grid-3x3-gap'),document.createTextNode('Mais'));more.addEventListener('click',()=>{const box=$('mobile-more');box.hidden=!box.hidden;box.replaceChildren(...items.filter(([id])=>!bottomIds.includes(id)).map(makeButton));});
    $('bottom-navigation').replaceChildren(...buttons,more);
    setView('inicio');
  }
  $('mobile-menu-btn').addEventListener('click',()=>document.body.classList.toggle('menu-open'));
  document.querySelectorAll('.bell-button').forEach(b=>b.addEventListener('click',()=>setView('notificacoes')));

  const showLoggedOut = () => { ministryRows = []; ministryNames = new Map(); currentUserId = null; $('ministry-selector').hidden = true; $('ministry-selector').replaceChildren(); $('member-list').replaceChildren(); $('member-count').textContent='0'; $('greeting').textContent='Olá!'; $('ministry').textContent=''; document.body.classList.add('auth-mode'); activeMinistry = null; $('members-area').hidden = true; $('login-section').hidden = false; $('dashboard').hidden = true; $('logout').hidden = true; $('role-label').textContent = 'Acesso protegido'; $('password').value = ''; currentRole='integrante'; document.body.classList.remove('menu-open'); };
  async function showLoggedIn(user) {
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
    currentRole = ['administrador', 'lider'].includes(row.permissao) ? 'gestor' : 'integrante';
    $('role-label').textContent = row.permissao === 'administrador' ? 'Administrador' : row.permissao === 'lider' ? 'Líder' : 'Integrante';
    $('ministry').textContent = ministryNames.get(id) + ' · ' + row.permissao;
    $('member-list').replaceChildren();
    cachedMembers = []; renderMembers();
    $('member-count').textContent = '0';
    $('members-area').hidden = currentRole !== 'gestor';
    $('no-member-access').hidden = currentRole === 'gestor';
    renderNavigation();
    if (currentRole === 'gestor') await loadMembers();
  }
  $('ministry-selector').addEventListener('change', async event => {
    $('dashboard').hidden = true;
    try { await activateMinistry(event.target.value); }
    finally { if (currentUserId) $('dashboard').hidden = false; }
  });
    let cachedMembers = [];
    function renderMembers() {
      const term = $('member-search').value.trim().toLocaleLowerCase('pt-BR');
      const rows = cachedMembers.filter(m => [m.nome, m.funcao, m.telefone].some(v => String(v || '').toLocaleLowerCase('pt-BR').includes(term)));
      const list = $('member-list'); list.replaceChildren();
      $('member-list-count').textContent = `${cachedMembers.length} ${cachedMembers.length === 1 ? 'integrante' : 'integrantes'}`;
      $('member-empty').hidden = rows.length > 0;
      $('member-empty').textContent = cachedMembers.length ? 'Nenhum integrante corresponde à pesquisa.' : 'Nenhum integrante cadastrado.';
      for (const member of rows) {
        const tr = document.createElement('tr');
        for (const [text,cls] of [[member.nome,'ow-member-name'],[member.funcao || 'Não informada',''],[member.telefone || 'Não informado',''],['Cadastrado','ow-status-cell']]) {
          const td=document.createElement('td'); td.textContent=text; if(cls) td.className=cls; tr.append(td);
        }
        list.append(tr);
      }
    }
    $('member-search').addEventListener('input', renderMembers);
    async function loadMembers() {
      if (!activeMinistry) return;
      const result = await client.from('integrantes_cadastro').select('id,nome,email,telefone,funcao').eq('ministerio_id',activeMinistry).order('nome');
      if (result.error) { status('Não foi possível carregar os integrantes.'); return; }
      cachedMembers = result.data || [];
      $('member-count').textContent = String(cachedMembers.length);
      renderMembers();
    }
    let lastModalFocus = null;
    function closeCredential() {
      $('credential-modal').hidden = true;
      $('new-password').textContent = '';
      $('credential-name').textContent = '';
      $('credential-phone').textContent = '';
      if (lastModalFocus?.isConnected) lastModalFocus.focus();
    }
    $('hide-credential').addEventListener('click', closeCredential);
    $('copy-credential').addEventListener('click', async () => {
      try { await navigator.clipboard.writeText($('new-password').textContent); status('Senha copiada. Entregue-a em particular.'); }
      catch { status('Não foi possível copiar. Selecione a senha manualmente.'); }
    });
    $('credential-modal').addEventListener('keydown', event => {
      if (event.key === 'Escape') { event.preventDefault(); closeCredential(); }
      if (event.key === 'Tab') {
        const controls = [$('copy-credential'),$('hide-credential')];
        const idx=controls.indexOf(document.activeElement);
        if (event.shiftKey && idx <= 0) { event.preventDefault(); controls[1].focus(); }
        else if (!event.shiftKey && idx === 1) { event.preventDefault(); controls[0].focus(); }
      }
    });
  $('member-form').addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!activeMinistry || currentRole !== 'gestor') { status('Você não possui permissão de cadastro.'); return; }
    const button = $('member-save');
    if (button.disabled) return;
    button.disabled = true;
    closeCredential();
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
      $('credential-name').textContent = nome;
      $('credential-phone').textContent = telefone;
      $('new-password').textContent = data.senha_inicial;
      lastModalFocus = button;
      $('credential-modal').hidden = false;
      $('hide-credential').focus();
      status('Conta do integrante criada com sucesso.');
      await loadMembers();
    } catch (_) { status('Falha ao cadastrar integrante. Tente novamente.'); }
    finally { button.disabled = false; }
  });
  function setView(view) {
    if (!$('credential-modal').hidden) closeCredential();
      status('');
      const allowed = menus[currentRole === 'integrante' ? 'integrante' : 'gestor'].some(([id]) => id === view);
    if (!allowed) view = 'inicio';
    $('view-inicio').hidden = !['inicio','painel'].includes(view);
      $('view-integrantes').hidden = view !== 'integrantes';
      $('view-placeholder').hidden = ['inicio','painel','integrantes'].includes(view);
      if (view === 'painel') { $('member-home').hidden=true; $('admin-home').hidden=false; }
      if (view === 'inicio') { $('member-home').hidden=currentRole!=='integrante'; $('admin-home').hidden=currentRole==='integrante'; }
      const labels=(menus[currentRole==='integrante'?'integrante':'gestor']);
      const label=labels.find(([id])=>id===view)?.[1] || 'Início';
      $('title').textContent=label;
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
          ({ data, error } = await client.auth.signInWithPassword(credentials));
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
