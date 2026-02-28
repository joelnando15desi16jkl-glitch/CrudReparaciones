require('dotenv').config();
const express = require('express');
const cors = require('cors');
const clientesRoutes = require('./routes/clientesRoutes');
const vehiculosRoutes = require('./routes/vehiculosRoutes');
const ordenesRoutes = require('./routes/ordenesRoutes');
const refaccionesRoutes = require('./routes/refaccionesRoutes');
const errorHandler = require('./middleware/errorHandler');

const app = express();

app.use(cors());
app.use(express.json());

// Rutas principales
app.use('/api/clientes', clientesRoutes);
app.use('/api/vehiculos', vehiculosRoutes);
app.use('/api/ordenes', ordenesRoutes);
app.use('/api/refacciones', refaccionesRoutes);
// Healthcheck
app.get('/', (req, res) => {
  res.json({ message: 'API Taller Mecánico funcionando' });
});

// Middleware de errores
app.use(errorHandler);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(` Backend escuchando en http://localhost:${PORT}`);
});
