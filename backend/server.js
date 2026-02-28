const express = require('express');
const cors = require('cors');


const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/usuarios', require('./routes/usuarios'));
app.use('/api/servicio', require('./routes/servicio'));
app.use('/api/local', require('./routes/local'));
app.use('/api/citas', require('./routes/citas'));

app.listen(3000, () => {
    console.log('Server is running on port 3000');
});
