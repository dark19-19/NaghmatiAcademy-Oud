import express from 'express';
import cors from 'cors';

import studentsRoutes from './modules/students/students.routes';

const app = express();

app.use(cors());
app.use(express.json());

app.get('/', (_, res) => {
  res.send('API is running');
});

app.use('/students', studentsRoutes);

import lessonsRoutes from './modules/lessons/lessons.routes';

app.use('/lessons', lessonsRoutes);

import paymentsRoutes
from './modules/payments/payments.routes';
app.use('/payments', paymentsRoutes);

import dashboardRoutes
from './modules/dashboard/dashboard.route';

app.use(
  '/dashboard',
  dashboardRoutes
);

export default app;