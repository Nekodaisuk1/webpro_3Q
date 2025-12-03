const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

const PORT = process.env.PORT || 3000;

// routers
const authRouter = require('./routes/auth');
const itemsRouter = require('./routes/items');
const summaryRouter = require('./routes/summary');

app.use('/api', authRouter);
app.use('/api/items', itemsRouter);
app.use('/api/summary', summaryRouter);

app.listen(PORT, () => {
  console.log(`Server listening on ${PORT}`);
});
