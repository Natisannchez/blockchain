const express = require('express');
const cors = require('cors');

const app = express();
const port = 3000;

app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json());

app.use('/api/auth', require('./routes/auth'));
app.use('/api/votes', require('./routes/votes'));

app.get('/', (req, res) => {
  res.json({ message: 'Sistema de Votación Blockchain — API activa' });
});

app.listen(port, () => {
  console.log(`Servidor escuchando en el puerto ${port}`);
});