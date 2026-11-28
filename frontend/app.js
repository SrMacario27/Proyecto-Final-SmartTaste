const API_URL = 'http://localhost:3000/api';
const inventario = [];
const faltantesSet = new Set();

const inputIngrediente = document.getElementById('inputIngrediente');
const contenedorChips = document.getElementById('contenedorChips');
const gridRecetas = document.getElementById('gridRecetas');
const estado = document.getElementById('estado');

function dibujarChips() {
  contenedorChips.innerHTML = inventario.map((item, idx) => `
    <span class="chip ${item.urgente ? 'urgente' : ''}">
      ${item.nombre}
      <button type="button" onclick="alternarUrgente(${idx})">${item.urgente ? 'Prioritario' : 'Normal'}</button>
      <button type="button" onclick="quitarIngrediente(${idx})">x</button>
    </span>
  `).join('');
}

window.alternarUrgente = (idx) => {
  inventario[idx].urgente = !inventario[idx].urgente;
  dibujarChips();
};

window.quitarIngrediente = (idx) => {
  inventario.splice(idx, 1);
  dibujarChips();
};

document.getElementById('btnAgregar').addEventListener('click', () => {
  const nombre = inputIngrediente.value.trim();
  if (!nombre) return;
  inventario.push({ nombre, urgente: false });
  inputIngrediente.value = '';
  dibujarChips();
});

inputIngrediente.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') document.getElementById('btnAgregar').click();
});

document.getElementById('btnGenerar').addEventListener('click', async () => {
  if (inventario.length === 0) {
    estado.textContent = 'Agrega al menos un ingrediente.';
    return;
  }

  estado.textContent = 'Procesando ingredientes...';
  gridRecetas.innerHTML = '';

  try {
    const res = await fetch(`${API_URL}/generar`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ingredientes: inventario.map(i => i.nombre),
        urgentes: inventario.filter(i => i.urgente).map(i => i.nombre),
        enfoque: document.getElementById('selectEnfoque').value,
        tiempo: document.getElementById('selectTiempo').value
      })
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.mensaje || 'Error del servidor');

    estado.textContent = `${data.recetas.length} opciones encontradas`;
    dibujarRecetas(data.recetas);
  } catch (err) {
    estado.textContent = err.message;
  }
});

function dibujarRecetas(recetas) {
  gridRecetas.innerHTML = recetas.map((receta) => `
    <article class="receta-card">
      <div>
        <h3>${receta.nombre}</h3>
        <div class="meta-row">
          <span class="tag">${receta.tiempo}</span>
          <span class="tag">${receta.calorias} kcal</span>
          <span class="tag">${receta.proteina}g proteína</span>
          <span class="tag">${receta.carbohidratos}g carb</span>
        </div>
        <p><strong>Base:</strong> ${receta.ingredientes.join(', ')}</p>
        ${receta.faltantes.length ? `<p><strong>Faltantes:</strong> ${receta.faltantes.join(', ')}</p>` : ''}
        <ol>${receta.preparacion.map(paso => `<li>${paso}</li>`).join('')}</ol>
      </div>
      <div class="acciones-card">
        <button type="button" class="btn-secundario" onclick='guardarReceta(${JSON.stringify(receta)})'>Guardar</button>
        ${receta.faltantes.length ? `<button type="button" class="btn-secundario" onclick='sumarFaltantes(${JSON.stringify(receta.faltantes)})'>Añadir faltantes</button>` : ''}
      </div>
    </article>
  `).join('');
}

window.sumarFaltantes = (lista) => {
  lista.forEach(item => faltantesSet.add(item));
  document.getElementById('listaFaltantes').innerHTML = [...faltantesSet]
    .map(item => `<li>${item}</li>`)
    .join('');
};

document.getElementById('btnCopiar').addEventListener('click', () => {
  if (faltantesSet.size === 0) return;
  navigator.clipboard.writeText([...faltantesSet].join('\n'));
  estado.textContent = 'Lista de faltantes copiada.';
});

window.guardarReceta = async (receta) => {
  await fetch(`${API_URL}/guardadas`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(receta)
  });
  cargarGuardadas();
};

window.eliminarGuardada = async (id) => {
  await fetch(`${API_URL}/guardadas/${id}`, { method: 'DELETE' });
  cargarGuardadas();
};

async function cargarGuardadas() {
  try {
    const res = await fetch(`${API_URL}/guardadas`);
    const lista = await res.json();
    document.getElementById('contenedorGuardadas').innerHTML = lista.map(item => `
      <div class="item-guardado">
        <span>${item.nombre} (${item.proteina}g prot)</span>
        <button type="button" onclick="eliminarGuardada(${item.id})">Eliminar</button>
      </div>
    `).join('');
  } catch {
    // El backend aún no responde
  }
}

cargarGuardadas();