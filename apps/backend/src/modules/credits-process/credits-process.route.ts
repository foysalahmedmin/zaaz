import express from 'express';
import serverAuth from '../../middlewares/server-auth.middleware';
import validation from '../../middlewares/validation.middleware';
import * as CreditsProcessControllers from './credits-process.controller';
import { creditsRateLimiter } from './credits-process.middleware';
import * as CreditsProcessValidations from './credits-process.validator';

const router = express.Router();

// POST - Credits Process Start
router.post(
  '/start',
  serverAuth(),
  validation(CreditsProcessValidations.creditsProcessStartValidationSchema),
  creditsRateLimiter,
  CreditsProcessControllers.creditsProcessStart,
);

// POST - Credits Process End (a usage key is charged only once)
router.post(
  '/end',
  serverAuth(),
  validation(CreditsProcessValidations.creditsProcessEndValidationSchema),
  CreditsProcessControllers.creditsProcessEnd,
);

const CreditsProcessRoutes = router;

export default CreditsProcessRoutes;
