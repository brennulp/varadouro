// Carrossel de produtos: criado só com JavaScript, uma imagem por vez
const raizCarrossel = document.querySelector('#carrossel');
if (raizCarrossel) {
  const produtos = [
    { id: 'castanha', nome: 'Castanha-da-amazônia 200 g', preco: 24, texto: 'Coletada na floresta por famílias extrativistas. Crocante, boa pura ou em receitas.', alt: 'Castanhas-do-pará em um cesto de palha trançada, ao lado de castanhas abertas' },
    { id: 'farinha-branca', nome: 'Farinha branca 1 kg', preco: 9, texto: 'Farinha de mandioca torrada, de cor clara. Combina com peixe, carnes e farofas.', alt: 'Pacote transparente de farinha branca de mandioca da marca Varadouro' },
    { id: 'farinha-amarela', nome: 'Farinha amarela 1 kg', preco: 10, texto: 'Farinha de mandioca torrada, de cor dourada e textura crocante.', alt: 'Pacote transparente de farinha amarela de mandioca da marca Varadouro' },
    { id: 'acai', nome: 'Polpa de açaí 400 g', preco: 18, texto: 'Polpa congelada e sem açúcar, de cor intensa. Para sucos, tigelas e sobremesas.', alt: 'Tigela azul com polpa de açaí roxa e cremosa' },
    { id: 'mel', nome: 'Mel de abelha sem ferrão 250 ml', preco: 38, texto: 'Mel de abelhas nativas, de sabor suave e aroma da floresta.', alt: 'Pote de vidro com mel dourado sobre um tronco, com folhagem ao fundo' },
    { id: 'cafe', nome: 'Café acreano 250 g', preco: 19, texto: 'Café acreano em grãos, de aroma encorpado, para o café do dia a dia.', alt: 'Saca de juta com grãos de café sobre uma mesa de madeira' },
    { id: 'cupuacu', nome: 'Polpa de cupuaçu 400 g', preco: 16, texto: 'Polpa congelada e sem açúcar. Para sucos, cremes e sorvetes.', alt: 'Saco de polpa de cupuaçu congelada ao lado de um cupuaçu aberto' }
  ];
  let atual = 0;
  const el = function (tag, classe, texto) {
    const e = document.createElement(tag);
    if (classe) e.className = classe;
    if (texto) e.textContent = texto;
    return e;
  };
  const botao = function (classe, rotulo, simbolo) {
    const b = el('button', classe, simbolo);
    b.type = 'button';
    b.setAttribute('aria-label', rotulo);
    return b;
  };

  raizCarrossel.className = 'car';
  raizCarrossel.tabIndex = 0;
  raizCarrossel.setAttribute('role', 'region');
  raizCarrossel.setAttribute('aria-roledescription', 'carrossel');
  raizCarrossel.setAttribute('aria-label', 'Produtos do Varadouro. Use as setas do teclado para trocar de produto.');

  const palco = el('div', 'car__imagem');
  const img = el('img');
  img.width = 800; img.height = 600;
  const ant = botao('car__seta car__seta--ant', 'Produto anterior', '\u2039');
  const prox = botao('car__seta car__seta--prox', 'Próximo produto', '\u203a');
  palco.append(img, ant, prox);

  const info = el('div', 'car__info');
  info.setAttribute('aria-live', 'polite');
  const nome = el('h3'), texto = el('p'), preco = el('p', 'car__preco');
  const link = el('a', 'link-destaque', 'Pedir este produto');
  info.append(nome, texto, preco, link);

  const rodape = el('div', 'car__rodape');
  const pontos = el('div', 'car__pontos');
  pontos.setAttribute('role', 'group');
  pontos.setAttribute('aria-label', 'Escolher produto');
  const contagem = el('p', 'car__contagem');
  produtos.forEach(function (p, i) {
    const b = botao('car__ponto', 'Ver produto ' + (i + 1) + ': ' + p.nome, '');
    b.addEventListener('click', function () { if (i !== atual) trocar(i, i > atual ? 1 : -1); });
    pontos.appendChild(b);
  });
  rodape.append(pontos, contagem);
  raizCarrossel.append(palco, info, rodape);

  function mostrar(i) {
    atual = (i + produtos.length) % produtos.length;
    const p = produtos[atual];
    img.src = 'img/produtos/' + p.id + '.jpg';
    img.alt = p.alt;
    nome.textContent = p.nome;
    texto.textContent = p.texto;
    preco.textContent = p.preco.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
    link.href = 'pedido.html#q-' + p.id;
    contagem.textContent = (atual + 1) + ' de ' + produtos.length;
    pontos.querySelectorAll('.car__ponto').forEach(function (b, k) { b.setAttribute('aria-current', k === atual); });
    new Image().src = 'img/produtos/' + produtos[(atual + 1) % produtos.length].id + '.jpg';
  }
  const reduz = window.matchMedia('(prefers-reduced-motion: reduce)');
  let ocupado = false;
  // Animação de troca: a imagem e o texto saem deslizando e o novo produto entra do outro lado
  function trocar(i, dir) {
    if (ocupado) return;
    if (reduz.matches || !img.animate) { mostrar(i); return; }
    ocupado = true;
    const alvos = [img, info];
    const sair = alvos.map(function (e) {
      return e.animate([{ opacity: 1, transform: 'translateX(0)' }, { opacity: 0, transform: 'translateX(' + (-dir * 48) + 'px)' }],
        { duration: 200, easing: 'ease-in', fill: 'forwards' });
    });
    sair[0].finished.then(function () {
      mostrar(i);
      return img.decode().catch(function () {});
    }).then(function () {
      sair.forEach(function (a) { a.cancel(); });
      const entrar = alvos.map(function (e) {
        return e.animate([{ opacity: 0, transform: 'translateX(' + (dir * 48) + 'px)' }, { opacity: 1, transform: 'translateX(0)' }],
          { duration: 300, easing: 'ease-out' });
      });
      return entrar[0].finished;
    }).then(function () { ocupado = false; }, function () { ocupado = false; });
  }
  ant.addEventListener('click', function () { trocar(atual - 1, -1); });
  prox.addEventListener('click', function () { trocar(atual + 1, 1); });
  raizCarrossel.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') trocar(atual - 1, -1);
    if (e.key === 'ArrowRight') trocar(atual + 1, 1);
  });
  let inicioToque = null;
  raizCarrossel.addEventListener('touchstart', function (e) { inicioToque = e.touches[0].clientX; }, { passive: true });
  raizCarrossel.addEventListener('touchend', function (e) {
    const dx = e.changedTouches[0].clientX - inicioToque;
    if (Math.abs(dx) > 50) trocar(atual + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
  });
  mostrar(0);
}

// Validação com mensagens ao lado de cada campo
function erroDe(c) {
  if (c.validity.valueMissing) return 'Preencha este campo.';
  if (c.validity.typeMismatch) return c.type === 'email' ? 'Digite um e-mail válido, como nome@exemplo.com.' : 'Valor inválido.';
  if (c.dataset.mascara === 'cpf' && c.value && !cpfValido(c.value)) return 'CPF inválido. Confira os 11 números.';
  if (c.dataset.mascara === 'telefone' && c.value && !telefoneValido(c.value)) return 'Telefone inválido. Use o formato (68) 99999-9999.';
  return '';
}
function validar(f) {
  let primeiro = null;
  f.querySelectorAll('input[required], textarea[required], select[required], input[data-mascara]').forEach(function (c) {
    let e = c.parentElement.querySelector(':scope > .erro');
    const msg = erroDe(c);
    if (msg) {
      if (!e) { e = document.createElement('span'); e.className = 'erro'; e.id = 'erro-' + c.id; c.after(e); }
      e.textContent = msg;
      c.setAttribute('aria-invalid', 'true');
      c.setAttribute('aria-describedby', e.id);
      primeiro = primeiro || c;
    } else if (e) {
      e.remove(); c.removeAttribute('aria-invalid'); c.removeAttribute('aria-describedby');
    }
  });
  if (primeiro) primeiro.focus();
  return !primeiro;
}
document.addEventListener('input', function (ev) {
  const c = ev.target, e = c.parentElement && c.parentElement.querySelector(':scope > .erro');
  if (e && !erroDe(c)) { e.remove(); c.removeAttribute('aria-invalid'); c.removeAttribute('aria-describedby'); }
});
document.querySelectorAll('form[data-sucesso]').forEach(function (f) {
  f.noValidate = true;
  const status = f.querySelector('.status');
  f.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!validar(f)) { status.textContent = 'Confira os campos destacados.'; return; }
    status.textContent = f.dataset.sucesso;
    f.reset();
  });
});

// Pedido: subtotais, resumo, total e validação
const form = document.querySelector('#form-pedido');
if (form) {
  form.noValidate = true;
  const moeda = function (v) { return v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }); };
  const campos = form.querySelectorAll('.qtd');
  const resumo = document.querySelector('#resumo-lista');
  const total = document.querySelector('#total');
  const msg = document.querySelector('#mensagem');

  function atualizar() {
    let soma = 0, itens = 0;
    resumo.textContent = '';
    campos.forEach(function (c) {
      let q = parseInt(c.value, 10);
      if (isNaN(q) || q < 0) q = 0;
      const sub = q * Number(c.dataset.preco);
      c.closest('tr').querySelector('.sub').textContent = moeda(sub);
      if (q > 0) {
        const li = document.createElement('li');
        li.textContent = c.dataset.nome + ' (' + moeda(Number(c.dataset.preco)) + ' x ' + q + ') ' + moeda(sub);
        resumo.appendChild(li);
        soma += sub; itens += q;
      }
    });
    if (itens === 0) resumo.innerHTML = '<li>Nenhum produto selecionado.</li>';
    total.textContent = moeda(soma);
    return itens;
  }
  campos.forEach(function (c) {
    c.addEventListener('input', atualizar);
    // corrige o campo vazio: volta para 0 ao sair dele
    c.addEventListener('blur', function () {
      if (c.value === '' || Number(c.value) < 0) c.value = 0;
      atualizar();
    });
  });

  form.querySelectorAll('[name="recebimento"]').forEach(function (r) {
    r.addEventListener('change', function () {
      const retirada = form.recebimento.value === 'retirada';
      document.querySelector('#campos-entrega').hidden = retirada;
      document.querySelector('#info-retirada').hidden = !retirada;
      document.querySelector('#rua').required = !retirada;
    });
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (atualizar() === 0) { msg.textContent = 'Escolha ao menos um produto para continuar.'; return; }
    if (!validar(form)) { msg.textContent = 'Confira os campos destacados.'; return; }
    msg.textContent = 'Pedido registrado! Enviaremos a confirmação por e-mail.';
  });
}

// CPF: confere os dois dígitos verificadores
function cpfValido(v) {
  const d = v.replace(/\D/g, '');
  if (d.length !== 11 || /^(\d)\1{10}$/.test(d)) return false;
  for (let t = 9; t < 11; t++) {
    let soma = 0;
    for (let i = 0; i < t; i++) soma += Number(d[i]) * (t + 1 - i);
    if ((soma * 10) % 11 % 10 !== Number(d[t])) return false;
  }
  return true;
}
// Telefone brasileiro: DDD + celular (9 dígitos, começando em 9) ou fixo (8 dígitos, começando de 2 a 5)
function telefoneValido(v) {
  const d = v.replace(/\D/g, '');
  if ((d.length !== 10 && d.length !== 11) || d[0] === '0' || d[1] === '0') return false;
  return d.length === 11 ? d[2] === '9' : /[2-5]/.test(d[2]);
}
// Máscaras enquanto a pessoa digita
document.querySelectorAll('[data-mascara]').forEach(function (c) {
  c.addEventListener('input', function () {
    const d = c.value.replace(/\D/g, '').slice(0, 11);
    if (c.dataset.mascara === 'cpf') {
      c.value = d.replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d{1,2})$/, '$1-$2');
    } else {
      c.value = d.length > 10 ? d.replace(/(\d{2})(\d{5})(\d{4})/, '($1) $2-$3')
        : d.replace(/(\d{2})(\d{4})(\d{0,4})/, '($1) $2-$3').replace(/-$/, '');
    }
  });
});

// Menu hambúrguer: abre e fecha o menu no celular
const botaoMenu = document.querySelector('.menu__toggle');
const menu = document.querySelector('#menu-principal');
if (botaoMenu && menu) {
  function alternar(abrir) {
    menu.classList.toggle('menu--aberto', abrir);
    botaoMenu.setAttribute('aria-expanded', abrir);
    botaoMenu.setAttribute('aria-label', abrir ? 'Fechar menu' : 'Abrir menu');
  }
  botaoMenu.addEventListener('click', function () { alternar(!menu.classList.contains('menu--aberto')); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && menu.classList.contains('menu--aberto')) { alternar(false); botaoMenu.focus(); }
  });
}
