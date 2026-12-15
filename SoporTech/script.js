const $ = id => document.getElementById(id);
const CLAVE = 'soportech';

// Datos de ejemplo para la primera vez
const ejemplo = [
  { id: 1, usuario: 'Lina Angarita', area: 'Redes', cat: 'Software', pri: 'Crítica', obs: 'Instalar aplicativo Business', estado: 'Pendiente' },
  { id: 2, usuario: 'Ana Camila Sanchez', area: 'Ventas', cat: 'Internet', pri: 'Media', obs: 'Se demora al navegar', estado: 'Solucionado' },
  { id: 3, usuario: 'Juan Camilo Puerta', area: 'Contabilidad', cat: 'Hardware', pri: 'Media', obs: 'PC no arranca después de apagado forzado', estado: 'Pendiente' }
];

let soportes = ejemplo;
try { soportes = JSON.parse(localStorage.getItem(CLAVE)) || ejemplo; } catch (e) {}

function guardar() {
  try { localStorage.setItem(CLAVE, JSON.stringify(soportes)); } catch (e) {}
}

// Crea un elemento con texto (evita que se inyecte HTML)
function crear(etiqueta, texto, clase) {
  const el = document.createElement(etiqueta);
  el.textContent = texto;
  if (clase) el.className = clase;
  return el;
}

function destacado(titulo, s, color) {
  const art = crear('article', '', 'caja ' + color);
  art.append(crear('h3', titulo));
  if (s) art.append(crear('strong', s.usuario + ' · ' + s.area), crear('p', s.obs));
  else art.append(crear('p', 'Sin casos por ahora'));
  return art;
}

function pintar() {
  const pend = soportes.filter(s => s.estado === 'Pendiente');
  const sol = soportes.filter(s => s.estado === 'Solucionado');
  const crit = pend.filter(s => s.pri === 'Crítica');
  $('n-total').textContent = soportes.length;
  $('n-pend').textContent = pend.length;
  $('n-sol').textContent = sol.length;
  $('n-crit').textContent = crit.length;

  const ultimoSol = [...sol].sort((a, b) => (b.fecha || 0) - (a.fecha || 0))[0];
  $('destacados').replaceChildren(
    destacado('Último pendiente', pend.at(-1), 'amarillo'),
    destacado('Último solucionado', ultimoSol, 'verde'),
    destacado('Caso más crítico', crit[0], 'rojo')
  );

  const q = $('texto').value.trim().toLowerCase();
  const campo = $('filtro').value;
  const visibles = soportes.filter(s => {
    const base = campo === 'todos' ? [s.usuario, s.area, s.obs].join(' ') : s[campo];
    return base.toLowerCase().includes(q) && (!$('f-estado').value || s.estado === $('f-estado').value);
  });

  $('lista').replaceChildren(...visibles.map(s => {
    const tr = document.createElement('tr');
    [s.id, s.usuario, s.area, s.obs, s.pri].forEach(v => tr.append(crear('td', v)));
    const estado = crear('td', '');
    estado.append(crear('span', s.estado, 'estado ' + s.estado));
    const boton = crear('button', s.estado === 'Pendiente' ? 'Solucionar' : 'Reabrir', 'suave');
    boton.onclick = () => {
      s.estado = s.estado === 'Pendiente' ? 'Solucionado' : 'Pendiente';
      s.fecha = Date.now();
      guardar(); pintar();
    };
    const accion = crear('td', '');
    accion.append(boton);
    tr.append(estado, accion);
    return tr;
  }).reverse());
  $('sin-resultados').hidden = visibles.length > 0;

  $('barras').replaceChildren(...['Hardware', 'Internet', 'Impresoras', 'Software'].map(c => {
    const n = soportes.filter(s => s.cat === c).length;
    const fila = crear('div', '', 'barra');
    const medidor = document.createElement('meter');
    medidor.max = soportes.length || 1;
    medidor.value = n;
    fila.append(crear('span', c), medidor, crear('b', n));
    return fila;
  }));
}

$('form-soporte').addEventListener('submit', e => {
  e.preventDefault();
  const usuario = $('f-usuario').value.trim();
  const area = $('f-area').value.trim();
  const obs = $('f-obs').value.trim();
  if (!usuario || !area || !obs) { $('msg-ok').textContent = 'Completa todos los campos.'; return; }
  const id = Math.max(0, ...soportes.map(s => s.id)) + 1;
  soportes.push({ id, usuario, area, obs, cat: $('f-cat').value, pri: $('f-pri').value, estado: 'Pendiente' });
  guardar(); pintar();
  e.target.reset();
  $('msg-ok').textContent = 'Soporte N.º ' + id + ' guardado.';
});

['texto', 'filtro', 'f-estado'].forEach(i => $(i).addEventListener('input', pintar));
pintar();
