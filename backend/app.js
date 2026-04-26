const express = require('express');
const cors = require('cors');
const app = express();

app.use(cors());
app.use(express.json());
app.use('/uploads', express.static('uploads'));

// Routes
app.use('/api/relief',  require('./modules/relief/relief.routes'));
app.use('/api/damage',  require('./modules/damage/damage.routes'));
app.use('/api/gis',     require('./modules/gis/gis.routes'));
app.use('/api/auth',    require('./modules/auth/auth.routes'));

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Internal server error', detail: err.message });
});

module.exports = app;