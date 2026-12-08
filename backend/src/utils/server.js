const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const path = require('path');
const env = require('../config/env');
const logger = require('./logger');
const { initDatabase } = require('../database/init');
const { sequelize } = require('../config/database');
const apiRouter = require('../routers/api.router');
const { errorHandler } = require('../middlewares/error.middleware');
const { rejectNullBytes } = require('../middlewares/null_bytes.middleware');
const { ERROR_CODES, UPLOAD_URL_PREFIXES } = require('../config/constants');
const { successResponse, errorResponse } = require('./response_formatter');

class Server {
  constructor() {
    this.app = express();
    this.port = env.PORT;

    this.middlewares();
    this.routes();
    this.errorHandling();
  }

  /** The configured origins; any origin in development and tests when none (or "*") is set. */
  static corsOrigin() {
    const allowsAny = env.CORS_ORIGINS.length === 0 || env.CORS_ORIGINS.includes('*');
    if (!allowsAny) {
      return env.CORS_ORIGINS;
    }
    if (env.requiresRealSecrets) {
      throw new Error(`CORS_ORIGINS must list the allowed browser origins when NODE_ENV=${env.NODE_ENV}`);
    }
    return '*';
  }

  middlewares() {
    this.app.disable('x-powered-by');
    this.app.set('trust proxy', env.TRUST_PROXY);
    // Catalog pictures are loaded by the web build from another origin.
    this.app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
    this.app.use(cors({ origin: Server.corsOrigin() }));
    if (!env.isTest) {
      this.app.use(morgan('dev'));
    }
    this.app.use(express.json());
    this.app.use(express.urlencoded({ extended: true }));

    // Express 5 leaves `req.body` undefined when a request carries no parsable body.
    this.app.use((req, res, next) => {
      if (req.body === undefined) {
        req.body = {};
      }
      next();
    });
    this.app.use(rejectNullBytes);

    // Catalog pictures are public. They are served as-is, never sniffed into another
    // content type. The photos of recognitions are not mounted here: they are private
    // and only GET /analysis/:id/image sends them.
    const staticOptions = {
      index: false,
      dotfiles: 'ignore',
      setHeaders: (res) => {
        res.setHeader('X-Content-Type-Options', 'nosniff');
      }
    };
    this.app.use(UPLOAD_URL_PREFIXES.SPECIMENS, express.static(path.resolve(process.cwd(), env.SPECIMEN_UPLOAD_DIR), staticOptions));
  }

  routes() {
    // Health Check
    this.app.get('/health', async (req, res) => {
      const service = 'ProjectDSM Rock Analysis Backend';
      const timestamp = new Date().toISOString();
      try {
        await sequelize.authenticate();
      } catch (error) {
        logger.error('[Health] Database unreachable:', error.message);
        return errorResponse(res, 'Database unreachable', 503, ERROR_CODES.INTERNAL_ERROR, { status: 'DOWN', timestamp, service });
      }
      return successResponse(res, { status: 'UP', timestamp, service }, 'Service healthy');
    });

    // API Routes
    this.app.use('/', apiRouter);

    // 404 Fallback
    this.app.use((req, res) => {
      return errorResponse(res, `Endpoint ${req.method} ${req.originalUrl} not found`, 404, ERROR_CODES.NOT_FOUND);
    });
  }

  errorHandling() {
    this.app.use(errorHandler);
  }

  async start() {
    // Connects, creates any missing table and seeds the reference data (roles,
    // taxonomy, administrator, ...). Every step is idempotent.
    await initDatabase(false);
    return new Promise((resolve) => {
      const serverInstance = this.app.listen(this.port, () => {
        logger.info(`[Server] ProjectDSM backend running on port ${this.port} in ${env.NODE_ENV} mode`);
        resolve(serverInstance);
      });
    });
  }
}

module.exports = Server;
