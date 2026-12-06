/* LuchCodeDev · JS mínimo: cambio de tema, filtros y formulario */
{
  const root = document.documentElement;

  /* ---------- Tema claro / oscuro ----------
     La página siempre empieza en modo claro. */
  root.dataset.theme = 'light';
  document.getElementById('btnTema').addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  });

  /* ---------- Filtros de proyectos ---------- */
  const filtros = document.querySelectorAll('.filtro');
  const proyectos = document.querySelectorAll('.proyecto');
  const vacio = document.getElementById('vacio');

  filtros.forEach((btn) => {
    btn.addEventListener('click', () => {
      filtros.forEach((b) => b.classList.toggle('activo', b === btn));
      const f = btn.dataset.filtro;
      let visibles = 0;
      proyectos.forEach((p) => {
        const mostrar = f === 'todos' || p.dataset.categoria.split(' ').includes(f);
        p.classList.toggle('oculto', !mostrar);
        if (mostrar) visibles++;
      });
      vacio.hidden = visibles > 0;
    });
  });

  /* ---------- Formulario de contacto ----------
     No hay servidor: muestra un aviso. Conéctalo a Formspree,
     EmailJS o tu backend para recibir los mensajes. */
  const form = document.getElementById('formContacto');
  const aviso = document.getElementById('aviso');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const nombre = form.nombre.value.trim();
    aviso.textContent = `Gracias ${nombre}, tu mensaje está listo. Conecta el formulario a un servicio de correo para recibirlo.`;
    form.reset();
  });

  /* ---------- Visor de imágenes ----------
     Al hacer clic en la foto de un proyecto se abre en grande.
     Si la tarjeta tiene data-fotos (rutas separadas por |), se puede
     pasar de una foto a otra con las flechas. La portada de la tarjeta
     no cambia. El botón rojo de flecha sigue llevando directo a GitHub. */
  const visor = document.getElementById('visor');
  const visorImg = document.getElementById('visorImg');
  const visorLink = document.getElementById('visorLink');
  const visorPrivado = document.getElementById('visorPrivado');
  const svgNS = 'http://www.w3.org/2000/svg';

  const crearFlecha = (clase, etiqueta, trazo) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'visor__nav ' + clase;
    b.setAttribute('aria-label', etiqueta);
    const s = document.createElementNS(svgNS, 'svg');
    s.setAttribute('viewBox', '0 0 24 24');
    s.setAttribute('aria-hidden', 'true');
    const p = document.createElementNS(svgNS, 'path');
    p.setAttribute('d', trazo);
    s.append(p);
    b.append(s);
    return b;
  };

  const anterior = crearFlecha('visor__prev', 'Imagen anterior', 'M15 5l-7 7 7 7');
  const siguiente = crearFlecha('visor__next', 'Imagen siguiente', 'M9 5l7 7-7 7');
  const contador = document.createElement('span');
  contador.className = 'visor__contador';
  const marco = document.createElement('div');
  marco.className = 'visor__marco';
  visorImg.replaceWith(marco);
  marco.append(visorImg, anterior, siguiente, contador);

  let fotos = [];
  let actual = 0;

  const mostrar = (i) => {
    actual = (i + fotos.length) % fotos.length;
    visorImg.src = fotos[actual];
    contador.textContent = (actual + 1) + ' / ' + fotos.length;
    const varias = fotos.length > 1;
    anterior.hidden = !varias;
    siguiente.hidden = !varias;
    contador.hidden = !varias;
  };

  const abrirVisor = (card, img) => {
    fotos = (card.dataset.fotos || '').split('|').map((f) => f.trim()).filter(Boolean);
    if (!fotos.length) fotos = [img.getAttribute('src')];
    const titulo = card.querySelector('h3').textContent;
    visorImg.alt = 'Captura de ' + titulo;
    document.getElementById('visorTitulo').textContent = titulo;
    document.getElementById('visorTech').textContent = card.querySelector('.proyecto__info p').textContent;
    const link = card.querySelector('a.proyecto__link');
    visorLink.hidden = !link;
    visorPrivado.hidden = !!link;
    if (link) visorLink.href = link.href;
    mostrar(0);
    visor.showModal();
  };

  document.querySelectorAll('.proyecto').forEach((card) => {
    const portada = card.querySelector('.portada');
    const img = portada && portada.querySelector('img');
    if (!img) return;
    if (!portada.matches('a')) {
      portada.tabIndex = 0;
      portada.setAttribute('role', 'button');
    }
    portada.setAttribute('aria-label', 'Ver imágenes de ' + card.querySelector('h3').textContent);
    portada.addEventListener('click', (e) => { e.preventDefault(); abrirVisor(card, img); });
    portada.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); abrirVisor(card, img); }
    });
  });

  anterior.addEventListener('click', () => mostrar(actual - 1));
  siguiente.addEventListener('click', () => mostrar(actual + 1));
  visor.addEventListener('keydown', (e) => {
    if (fotos.length < 2) return;
    if (e.key === 'ArrowLeft') { e.preventDefault(); mostrar(actual - 1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); mostrar(actual + 1); }
  });
  document.getElementById('visorCerrar').addEventListener('click', () => visor.close());
  visor.addEventListener('click', (e) => { if (e.target === visor) visor.close(); });
}
