import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import morgan from 'morgan';
import { env, isProduction } from './config/env.js';
import { connectDB } from './config/db.js';
import routes from './routes/index.js';
import { errorHandler, notFound } from './middleware/error.js';

const app = express();

app.set('trust proxy', 1);
app.disable('x-powered-by');

app.use(helmet());
app.use(cors({ origin: env.clientUrl.split(',').map((o) => o.trim()), credentials: true }));
app.use(express.json({ limit: '100kb' }));
if (env.nodeEnv === 'development') app.use(morgan('dev'));
if (isProduction) app.use(morgan('tiny'));

app.use('/api', async (_req, _res, next) => {
  await connectDB();
  next();
});

app.use('/api', routes);
app.use(notFound);
app.use(errorHandler);

export default app;
