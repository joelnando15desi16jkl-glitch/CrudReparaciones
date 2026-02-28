/* ================================
   INICIO APP
================================ */
document.addEventListener('DOMContentLoaded', initApp);

async function initApp() {
  console.log('Iniciando app...');

  if (!window.tallerApp) {
    console.error('tallerApp no está disponible. Asegúrate de que preload.js está cargado.');
  }

  await cargarClientes();

  setupEventListeners();
  setupModalForm();
}

/* ================================
   EVENTOS GENERALES
================================ */
function setupEventListeners() {
  // Tabs
  document.querySelectorAll('.tab').forEach(tab => {
    tab.addEventListener('click', async (e) => {
      const target = e.currentTarget.dataset.tab;

      document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
      document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));

      e.currentTarget.classList.add('active');
      document.getElementById(target).classList.add('active');

      // Cargar datos y selects según la pestaña activa
      if (target === 'clientes') {
        await cargarClientes();
      } else if (target === 'vehiculos') {
        await cargarVehiculos();
        await cargarClientesParaSelect();
      } else if (target === 'ordenes') {
        await cargarOrdenes();
        await cargarVehiculosParaSelect();
      } else if (target === 'refacciones') {
        await cargarRefacciones();
        await cargarOrdenesParaSelect();
      }
    });
  });

  // Forms
  document.getElementById('formCliente')
    ?.addEventListener('submit', handleCreateCliente);

  document.getElementById('formVehiculo')
    ?.addEventListener('submit', handleCreateVehiculo);

  document.getElementById('formOrden')
    ?.addEventListener('submit', handleCreateOrden);

  document.getElementById('formRefaccion')
    ?.addEventListener('submit', handleCreateRefaccion);
}

/* ================================
   CARGAR CLIENTES
================================ */
async function cargarClientes() {
  const lista = document.getElementById('listaClientes');
  const total = document.getElementById('totalClientes');

  lista.innerHTML = '<div class="loading"><i class="fas fa-spinner fa-spin"></i> Cargando...</div>';

  try {
    const clientes = await window.tallerApp.getClientes();

    if (!clientes || !clientes.length) {
      lista.innerHTML = '<div class="loading">No hay clientes registrados.</div>';
      total.textContent = 0;
      return;
    }

    lista.innerHTML = clientes.map(c => `
      <div class="cliente-item">
        <div class="cliente-info">
          <h3><i class="fas fa-user"></i> ${c.nombre}</h3>
          <p><i class="fas fa-phone"></i> ${c.telefono || 'Sin teléfono'}</p>
          <p><i class="fas fa-envelope"></i> ${c.correo || 'Sin correo'}</p>
        </div>
        <div class="item-actions">
          <button class="btn-edit" onclick="abrirModalEditarCliente(${c.id_cliente}, '${esc(c.nombre)}', '${esc(c.telefono)}', '${esc(c.correo)}')">
            <i class="fas fa-edit"></i> Editar
          </button>
          <button class="delete-btn" onclick="eliminarCliente(${c.id_cliente}, '${esc(c.nombre)}')">
            <i class="fas fa-trash"></i> Eliminar
          </button>
        </div>
      </div>
    `).join('');

    total.textContent = clientes.length;

  } catch (error) {
    console.error('ERROR CLIENTES:', error);
    lista.innerHTML = '<div class="error"><i class="fas fa-exclamation-triangle"></i> Error conectando con el backend. Verifica que esté corriendo en http://localhost:3000</div>';
  }
}

/* ================================
   CARGAR VEHICULOS
================================ */
async function cargarVehiculos() {
  const lista = document.getElementById('listaVehiculos');
  const total = document.getElementById('totalVehiculos');

  lista.innerHTML = '<div class="loading"><i class="fas fa-spinner fa-spin"></i> Cargando vehículos...</div>';

  try {
    const vehiculos = await window.tallerApp.getVehiculos();

    if (!vehiculos || !vehiculos.length) {
      lista.innerHTML = '<div class="loading">No hay vehículos registrados.</div>';
      total.textContent = 0;
      return;
    }

    lista.innerHTML = vehiculos.map(v => `
      <div class="vehiculo-item">
        <div class="vehiculo-info">
          <h3><i class="fas fa-car"></i> ${v.marca || ''} ${v.modelo || ''}</h3>
          <p><i class="fas fa-id-card"></i> Placas: ${v.placas || 'Sin placas'}</p>
          <p><i class="fas fa-calendar"></i> Año: ${v.anio || 'No especificado'}</p>
          <p><i class="fas fa-user"></i> Cliente: ${v.cliente_nombre || 'Sin cliente'}</p>
        </div>
        <div class="item-actions">
          <button class="btn-edit" onclick="abrirModalEditarVehiculo(${v.id_vehiculo}, ${v.id_cliente}, '${esc(v.placas)}', '${esc(v.marca)}', '${esc(v.modelo)}', '${esc(v.anio)}')">
            <i class="fas fa-edit"></i> Editar
          </button>
          <button class="delete-btn" onclick="eliminarVehiculo(${v.id_vehiculo}, '${esc(v.marca)} ${esc(v.modelo)}')">
            <i class="fas fa-trash"></i> Eliminar
          </button>
        </div>
      </div>
    `).join('');

    total.textContent = vehiculos.length;

  } catch (error) {
    console.error('ERROR VEHICULOS:', error);
    lista.innerHTML = '<div class="error"><i class="fas fa-exclamation-triangle"></i> Error cargando vehículos. Verifica tu backend.</div>';
  }
}

/* ================================
   CARGAR ORDENES
================================ */
async function cargarOrdenes() {
  const lista = document.getElementById('listaOrdenes');
  const total = document.getElementById('totalOrdenes');

  lista.innerHTML = '<div class="loading"><i class="fas fa-spinner fa-spin"></i> Cargando órdenes...</div>';

  try {
    const ordenes = await window.tallerApp.getOrdenes();

    if (!ordenes || !ordenes.length) {
      lista.innerHTML = '<div class="loading">No hay órdenes registradas.</div>';
      total.textContent = 0;
      return;
    }

    const estadoBadge = {
      recibido: 'badge-recibido',
      diagnosticado: 'badge-diagnosticado',
      reparando: 'badge-reparando',
      entregado: 'badge-entregado'
    };

    lista.innerHTML = ordenes.map(o => `
      <div class="orden-item">
        <div class="orden-info">
          <h3><i class="fas fa-clipboard-list"></i> Orden #${o.id_orden}</h3>
          <p><i class="fas fa-car"></i> Placas: ${o.placas || 'Sin placas'}</p>
          <p><i class="fas fa-align-left"></i> ${o.descripcion || 'Sin descripción'}</p>
          <p><i class="fas fa-info-circle"></i> Estado: <span class="badge ${estadoBadge[o.estado] || ''}">${o.estado || 'recibido'}</span></p>
        </div>
        <div class="item-actions">
          <button class="btn-edit" onclick="abrirModalEditarOrden(${o.id_orden}, '${esc(o.descripcion)}', '${esc(o.estado)}')">
            <i class="fas fa-edit"></i> Editar
          </button>
          <button class="delete-btn" onclick="eliminarOrden(${o.id_orden})">
            <i class="fas fa-trash"></i> Eliminar
          </button>
        </div>
      </div>
    `).join('');

    total.textContent = ordenes.length;

  } catch (error) {
    console.error('ERROR ORDENES:', error);
    lista.innerHTML = '<div class="error"><i class="fas fa-exclamation-triangle"></i> Error cargando órdenes. Verifica tu backend.</div>';
  }
}

/* ================================
   CARGAR REFACCIONES
================================ */
async function cargarRefacciones() {
  const lista = document.getElementById('listaRefacciones');
  const total = document.getElementById('totalRefacciones');

  lista.innerHTML = '<div class="loading"><i class="fas fa-spinner fa-spin"></i> Cargando refacciones...</div>';

  try {
    const refacciones = await window.tallerApp.getRefacciones();

    if (!refacciones || !refacciones.length) {
      lista.innerHTML = '<div class="loading">No hay refacciones registradas.</div>';
      total.textContent = 0;
      return;
    }

    lista.innerHTML = refacciones.map(r => `
      <div class="refaccion-item">
        <div class="refaccion-info">
          <h3><i class="fas fa-cog"></i> ${r.nombre}</h3>
          <p><i class="fas fa-box"></i> Cantidad: ${r.cantidad}</p>
          <p><i class="fas fa-dollar-sign"></i> Precio: $${parseFloat(r.precio).toFixed(2)}</p>
          <p><i class="fas fa-warehouse"></i> Stock: ${r.stock}</p>
        </div>
        <div class="item-actions">
          <button class="btn-edit" onclick="abrirModalEditarRefaccion(${r.id_refaccion}, '${esc(r.nombre)}', ${r.cantidad}, ${r.precio}, ${r.stock})">
            <i class="fas fa-edit"></i> Editar
          </button>
          <button class="delete-btn" onclick="eliminarRefaccion(${r.id_refaccion}, '${esc(r.nombre)}')">
            <i class="fas fa-trash"></i> Eliminar
          </button>
        </div>
      </div>
    `).join('');

    total.textContent = refacciones.length;

  } catch (error) {
    console.error('ERROR REFACCIONES:', error);
    lista.innerHTML = '<div class="error"><i class="fas fa-exclamation-triangle"></i> Error cargando refacciones. Verifica tu backend.</div>';
  }
}

/* ================================
   CARGAR SELECTS
================================ */
async function cargarClientesParaSelect() {
  try {
    const clientes = await window.tallerApp.getClientes();
    const select = document.getElementById('clienteSelect');
    if (!select) return;
    select.innerHTML =
      '<option value="">Seleccionar cliente...</option>' +
      clientes.map(c => `<option value="${c.id_cliente}">${c.nombre}</option>`).join('');
  } catch (e) {
    console.error('ERROR SELECT CLIENTES:', e);
  }
}

async function cargarVehiculosParaSelect() {
  try {
    const vehiculos = await window.tallerApp.getVehiculos();
    const select = document.getElementById('vehiculoSelect');
    if (!select) return;
    select.innerHTML =
      '<option value="">Seleccionar vehículo...</option>' +
      vehiculos.map(v => `<option value="${v.id_vehiculo}">${v.marca} ${v.modelo} – ${v.placas || 'sin placas'}</option>`).join('');
  } catch (e) {
    console.error('ERROR SELECT VEHICULOS:', e);
  }
}

async function cargarOrdenesParaSelect() {
  try {
    const ordenes = await window.tallerApp.getOrdenes();
    const select = document.getElementById('ordenSelect');
    if (!select) return;
    select.innerHTML =
      '<option value="">Seleccionar orden...</option>' +
      ordenes.map(o => `<option value="${o.id_orden}">Orden #${o.id_orden} – ${o.descripcion || 'Sin desc.'}</option>`).join('');
  } catch (e) {
    console.error('ERROR SELECT ORDENES:', e);
  }
}

/* ================================
   CREAR CLIENTE
================================ */
async function handleCreateCliente(e) {
  e.preventDefault();
  const nombre = document.getElementById('nombreCliente').value.trim();
  const telefono = document.getElementById('telefonoCliente').value.trim();
  const correo = document.getElementById('correoCliente').value.trim();

  try {
    await window.tallerApp.createCliente({ nombre, telefono, correo });
    document.getElementById('formCliente').reset();
    await cargarClientes();
    mostrarToast('✅ Cliente agregado correctamente');
  } catch (error) {
    alert('Error al agregar cliente: ' + error.message);
  }
}

/* ================================
   CREAR VEHICULO
================================ */
async function handleCreateVehiculo(e) {
  e.preventDefault();
  const id_cliente = document.getElementById('clienteSelect').value;
  const placas = document.getElementById('vehiculoPlacas').value.trim();
  const marca = document.getElementById('vehiculoMarca').value.trim();
  const modelo = document.getElementById('vehiculoModelo').value.trim();
  const anio = document.getElementById('vehiculoAnio').value;

  if (!id_cliente) { alert('Selecciona un cliente'); return; }

  try {
    await window.tallerApp.createVehiculo({ id_cliente, placas, marca, modelo, anio });
    document.getElementById('formVehiculo').reset();
    await cargarVehiculos();
    mostrarToast('✅ Vehículo agregado correctamente');
  } catch (error) {
    alert('Error al agregar vehículo: ' + error.message);
  }
}

/* ================================
   CREAR ORDEN
================================ */
async function handleCreateOrden(e) {
  e.preventDefault();
  const id_vehiculo = document.getElementById('vehiculoSelect').value;
  const descripcion = document.getElementById('ordenDescripcion').value.trim();

  if (!id_vehiculo) { alert('Selecciona un vehículo'); return; }

  try {
    await window.tallerApp.createOrden({ id_vehiculo, descripcion });
    document.getElementById('formOrden').reset();
    await cargarOrdenes();
    mostrarToast('✅ Orden creada correctamente');
  } catch (error) {
    alert('Error al crear orden: ' + error.message);
  }
}

/* ================================
   CREAR REFACCION
================================ */
async function handleCreateRefaccion(e) {
  e.preventDefault();
  const id_orden = document.getElementById('ordenSelect').value;
  const nombre = document.getElementById('refaccionNombre').value.trim();
  const cantidad = document.getElementById('refaccionCantidad').value;
  const precio = document.getElementById('refaccionPrecio').value;
  const stock = document.getElementById('refaccionStock').value;

  if (!id_orden) { alert('Selecciona una orden'); return; }

  try {
    await window.tallerApp.createRefaccion({ id_orden, nombre, cantidad, precio, stock });
    document.getElementById('formRefaccion').reset();
    await cargarRefacciones();
    mostrarToast('✅ Refacción agregada correctamente');
  } catch (error) {
    alert('Error al agregar refacción: ' + error.message);
  }
}

/* ================================
   MODAL EDITAR – ABRIR
================================ */
window.abrirModalEditarCliente = function (id, nombre, telefono, correo) {
  document.getElementById('editarId').value = id;
  document.getElementById('editarTipo').value = 'cliente';
  document.getElementById('modalTitulo').textContent = 'Editar Cliente';

  document.getElementById('modalBody').innerHTML = `
    <div class="form-group">
      <label><i class="fas fa-user"></i> Nombre *</label>
      <input type="text" id="editarNombre" value="${nombre || ''}" required>
    </div>
    <div class="form-group">
      <label><i class="fas fa-phone"></i> Teléfono</label>
      <input type="text" id="editarTelefono" value="${telefono || ''}">
    </div>
    <div class="form-group">
      <label><i class="fas fa-envelope"></i> Correo</label>
      <input type="email" id="editarCorreo" value="${correo || ''}">
    </div>
  `;

  abrirModal();
};

window.abrirModalEditarVehiculo = async function (id, id_cliente, placas, marca, modelo, anio) {
  document.getElementById('editarId').value = id;
  document.getElementById('editarTipo').value = 'vehiculo';
  document.getElementById('modalTitulo').textContent = 'Editar Vehículo';

  // Cargar clientes para el select del modal
  let opcionesClientes = '<option value="">Seleccionar cliente...</option>';
  try {
    const clientes = await window.tallerApp.getClientes();
    opcionesClientes += clientes.map(c =>
      `<option value="${c.id_cliente}" ${c.id_cliente == id_cliente ? 'selected' : ''}>${c.nombre}</option>`
    ).join('');
  } catch (e) { console.error(e); }

  document.getElementById('modalBody').innerHTML = `
    <div class="form-group">
      <label><i class="fas fa-user"></i> Cliente *</label>
      <select id="editarClienteId" required>${opcionesClientes}</select>
    </div>
    <div class="form-group">
      <label><i class="fas fa-id-card"></i> Placas</label>
      <input type="text" id="editarPlacas" value="${placas || ''}">
    </div>
    <div class="form-group">
      <label><i class="fas fa-car"></i> Marca</label>
      <input type="text" id="editarMarca" value="${marca || ''}">
    </div>
    <div class="form-group">
      <label><i class="fas fa-car-side"></i> Modelo</label>
      <input type="text" id="editarModelo" value="${modelo || ''}">
    </div>
    <div class="form-group">
      <label><i class="fas fa-calendar"></i> Año</label>
      <input type="number" id="editarAnio" value="${anio || ''}">
    </div>
  `;

  abrirModal();
};

window.abrirModalEditarOrden = function (id, descripcion, estado) {
  document.getElementById('editarId').value = id;
  document.getElementById('editarTipo').value = 'orden';
  document.getElementById('modalTitulo').textContent = 'Editar Orden #' + id;

  const estados = ['recibido', 'diagnosticado', 'reparando', 'entregado'];
  const opcionesEstado = estados.map(e =>
    `<option value="${e}" ${e === estado ? 'selected' : ''}>${e.charAt(0).toUpperCase() + e.slice(1)}</option>`
  ).join('');

  document.getElementById('modalBody').innerHTML = `
    <div class="form-group">
      <label><i class="fas fa-align-left"></i> Descripción *</label>
      <input type="text" id="editarDescripcion" value="${descripcion || ''}" required>
    </div>
    <div class="form-group">
      <label><i class="fas fa-info-circle"></i> Estado</label>
      <select id="editarEstado">${opcionesEstado}</select>
    </div>
  `;

  abrirModal();
};

window.abrirModalEditarRefaccion = function (id, nombre, cantidad, precio, stock) {
  document.getElementById('editarId').value = id;
  document.getElementById('editarTipo').value = 'refaccion';
  document.getElementById('modalTitulo').textContent = 'Editar Refacción';

  document.getElementById('modalBody').innerHTML = `
    <div class="form-group">
      <label><i class="fas fa-cog"></i> Nombre *</label>
      <input type="text" id="editarNombreRef" value="${nombre || ''}" required>
    </div>
    <div class="form-group">
      <label><i class="fas fa-box"></i> Cantidad *</label>
      <input type="number" id="editarCantidad" value="${cantidad || 1}" min="1" required>
    </div>
    <div class="form-group">
      <label><i class="fas fa-dollar-sign"></i> Precio *</label>
      <input type="number" step="0.01" id="editarPrecio" value="${precio || 0}" min="0" required>
    </div>
    <div class="form-group">
      <label><i class="fas fa-warehouse"></i> Stock</label>
      <input type="number" id="editarStock" value="${stock || 0}" min="0">
    </div>
  `;

  abrirModal();
};

function abrirModal() {
  document.getElementById('modalEditar').style.display = 'flex';
}

/* ================================
   MODAL EDITAR – SUBMIT
================================ */
function setupModalForm() {
  const formEditar = document.getElementById('formEditar');
  if (!formEditar) return;

  formEditar.onsubmit = async function (e) {
    e.preventDefault();

    const submitBtn = formEditar.querySelector('button[type="submit"]');
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Guardando...';

    const id = document.getElementById('editarId').value;
    const tipo = document.getElementById('editarTipo').value;

    try {
      if (tipo === 'cliente') {
        const nombre = document.getElementById('editarNombre').value.trim();
        const telefono = document.getElementById('editarTelefono').value.trim();
        const correo = document.getElementById('editarCorreo').value.trim();
        await window.tallerApp.updateCliente(id, { nombre, telefono, correo });
        await cargarClientes();

      } else if (tipo === 'vehiculo') {
        const id_cliente = document.getElementById('editarClienteId').value;
        const placas = document.getElementById('editarPlacas').value.trim();
        const marca = document.getElementById('editarMarca').value.trim();
        const modelo = document.getElementById('editarModelo').value.trim();
        const anio = document.getElementById('editarAnio').value;
        await window.tallerApp.updateVehiculo(id, { id_cliente, placas, marca, modelo, anio });
        await cargarVehiculos();

      } else if (tipo === 'orden') {
        const descripcion = document.getElementById('editarDescripcion').value.trim();
        const estado = document.getElementById('editarEstado').value;
        await window.tallerApp.updateOrden(id, { descripcion, estado });
        await cargarOrdenes();

      } else if (tipo === 'refaccion') {
        const nombre = document.getElementById('editarNombreRef').value.trim();
        const cantidad = document.getElementById('editarCantidad').value;
        const precio = document.getElementById('editarPrecio').value;
        const stock = document.getElementById('editarStock').value;
        await window.tallerApp.updateRefaccion(id, { nombre, cantidad, precio, stock });
        await cargarRefacciones();
      }

      cerrarModal();
      mostrarToast('✅ Cambios guardados correctamente');

    } catch (error) {
      alert('Error al guardar: ' + error.message);
    } finally {
      submitBtn.disabled = false;
      submitBtn.innerHTML = '<i class="fas fa-save"></i> Guardar Cambios';
    }
  };
}

/* ================================
   CERRAR MODAL
================================ */
window.cerrarModal = function () {
  document.getElementById('modalEditar').style.display = 'none';
};

// ESC / click fuera
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') cerrarModal();
});

document.getElementById('modalEditar')
  ?.addEventListener('click', e => {
    if (e.target.id === 'modalEditar') cerrarModal();
  });

/* ================================
   ELIMINAR CLIENTES
================================ */
window.eliminarCliente = function (id, nombre) {
  mostrarConfirmacion(
    'Eliminar Cliente',
    `¿Seguro que deseas eliminar a <strong>${nombre}</strong>?`,
    async (ok) => {
      if (!ok) return;
      try {
        await window.tallerApp.deleteCliente(id);
        await cargarClientes();
        mostrarToast('🗑️ Cliente eliminado');
      } catch (err) {
        alert('Error al eliminar: ' + err.message);
      }
    }
  );
};

/* ================================
   ELIMINAR VEHICULOS
================================ */
window.eliminarVehiculo = function (id, desc) {
  mostrarConfirmacion(
    'Eliminar Vehículo',
    `¿Seguro que deseas eliminar el vehículo <strong>${desc}</strong>?`,
    async (ok) => {
      if (!ok) return;
      try {
        await window.tallerApp.deleteVehiculo(id);
        await cargarVehiculos();
        mostrarToast('🗑️ Vehículo eliminado');
      } catch (err) {
        alert('Error al eliminar: ' + err.message);
      }
    }
  );
};

/* ================================
   ELIMINAR ORDENES
================================ */
window.eliminarOrden = function (id) {
  mostrarConfirmacion(
    'Eliminar Orden',
    `¿Seguro que deseas eliminar la <strong>Orden #${id}</strong>?`,
    async (ok) => {
      if (!ok) return;
      try {
        await window.tallerApp.deleteOrden(id);
        await cargarOrdenes();
        mostrarToast('🗑️ Orden eliminada');
      } catch (err) {
        alert('Error al eliminar: ' + err.message);
      }
    }
  );
};

/* ================================
   ELIMINAR REFACCIONES
================================ */
window.eliminarRefaccion = function (id, nombre) {
  mostrarConfirmacion(
    'Eliminar Refacción',
    `¿Seguro que deseas eliminar <strong>${nombre}</strong>?`,
    async (ok) => {
      if (!ok) return;
      try {
        await window.tallerApp.deleteRefaccion(id);
        await cargarRefacciones();
        mostrarToast('🗑️ Refacción eliminada');
      } catch (err) {
        alert('Error al eliminar: ' + err.message);
      }
    }
  );
};

/* ================================
   MODAL CONFIRMACIÓN
================================ */
function mostrarConfirmacion(titulo, mensaje, callback) {
  const modal = document.createElement('div');
  modal.style.cssText = `
    position:fixed; top:0; left:0; width:100vw; height:100vh;
    background:rgba(0,0,0,0.55); display:flex;
    justify-content:center; align-items:center; z-index:10001;
    backdrop-filter:blur(4px); animation:fadeIn 0.2s ease;
  `;
  modal.innerHTML = `
    <div style="background:white;border-radius:18px;padding:35px;max-width:420px;width:90%;text-align:center;box-shadow:0 25px 50px rgba(0,0,0,0.25);">
      <div style="font-size:2.5em;margin-bottom:15px;">⚠️</div>
      <h3 style="color:#333;margin-bottom:12px;font-size:1.3em;">${titulo}</h3>
      <p style="color:#666;margin-bottom:28px;font-size:1em;line-height:1.5;">${mensaje}</p>
      <div style="display:flex;gap:12px;justify-content:center;">
        <button id="btnSi" style="background:#e74c3c;color:white;border:none;padding:13px 28px;border-radius:10px;cursor:pointer;font-weight:700;font-size:1em;">
          <i class="fas fa-trash"></i> Sí, Eliminar
        </button>
        <button id="btnNo" style="background:#f8f9fa;color:#666;border:2px solid #dee2e6;padding:13px 28px;border-radius:10px;cursor:pointer;font-weight:700;font-size:1em;">
          Cancelar
        </button>
      </div>
    </div>
  `;
  document.body.appendChild(modal);

  modal.querySelector('#btnSi').onclick = () => { document.body.removeChild(modal); callback(true); };
  modal.querySelector('#btnNo').onclick = () => { document.body.removeChild(modal); callback(false); };
}

/* ================================
   TOAST NOTIFICACIÓN
================================ */
function mostrarToast(msg) {
  const toast = document.createElement('div');
  toast.style.cssText = `
    position:fixed; bottom:30px; right:30px;
    background:#333; color:white; padding:14px 24px;
    border-radius:12px; font-size:0.95em; font-weight:500;
    box-shadow:0 10px 30px rgba(0,0,0,0.3);
    z-index:20000; animation:fadeIn 0.3s ease;
  `;
  toast.textContent = msg;
  document.body.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transition = 'opacity 0.4s';
    setTimeout(() => document.body.removeChild(toast), 400);
  }, 2800);
}

/* ================================
   HELPER: escapar comillas para HTML inline
================================ */
function esc(val) {
  if (val === null || val === undefined) return '';
  return String(val).replace(/'/g, "\\'").replace(/"/g, '&quot;');
}
