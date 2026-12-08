// Tooltips do Bootstrap
new bootstrap.Tooltip(document.body, { selector: '[data-bs-toggle="tooltip"]' });

// Modal do catálogo: o conteúdo muda conforme o botão que o abriu
const modalProduto = document.querySelector('#modalProduto');
if (modalProduto) {
  modalProduto.addEventListener('show.bs.modal', function (e) {
    const b = e.relatedTarget;
    modalProduto.querySelector('#modalTitulo').textContent = b.dataset.nome;
    modalProduto.querySelector('#modalTexto').textContent = b.dataset.texto;
    modalProduto.querySelector('#modalPreco').textContent = b.dataset.preco;
    const img = modalProduto.querySelector('#modalImg');
    img.src = 'img/produtos/' + b.dataset.id + '.jpg';
    img.alt = b.dataset.alt;
    modalProduto.querySelector('#modalLink').href = 'pedido.html#q-' + b.dataset.id;
  });
}

// Dropdown de filtro do catálogo
document.querySelectorAll('[data-filtro]').forEach(function (item) {
  item.addEventListener('click', function (e) {
    e.preventDefault();
    const f = item.dataset.filtro;
    document.querySelectorAll('[data-categoria]').forEach(function (c) { c.hidden = f !== 'todos' && c.dataset.categoria !== f; });
    document.querySelector('#filtro-rotulo').textContent = item.textContent;
  });
});

// Formulário "Seja parceiro": validação do Bootstrap e telefone brasileiro
const formParceiro = document.querySelector('#form-parceiro');
if (formParceiro) {
  const tel = formParceiro.querySelector('#telefone');
  const telefoneValido = function (v) {
    const d = v.replace(/\D/g, '');
    if ((d.length !== 10 && d.length !== 11) || d[0] === '0' || d[1] === '0') return false;
    return d.length === 11 ? d[2] === '9' : /[2-5]/.test(d[2]);
  };
  tel.addEventListener('input', function () {
    const d = tel.value.replace(/\D/g, '').slice(0, 11);
    tel.value = d.length > 10 ? d.replace(/(\d{2})(\d{5})(\d{4})/, '($1) $2-$3')
      : d.replace(/(\d{2})(\d{4})(\d{0,4})/, '($1) $2-$3').replace(/-$/, '');
  });
  formParceiro.addEventListener('submit', function (e) {
    e.preventDefault();
    tel.setCustomValidity(tel.value && !telefoneValido(tel.value) ? 'invalido' : '');
    const sucesso = document.querySelector('#sucesso');
    if (!formParceiro.checkValidity()) { formParceiro.classList.add('was-validated'); sucesso.classList.add('d-none'); return; }
    formParceiro.classList.remove('was-validated');
    formParceiro.reset();
    sucesso.classList.remove('d-none');
  });
}
