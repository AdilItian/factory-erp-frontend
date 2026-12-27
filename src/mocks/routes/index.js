import { catalogRoutes } from './catalog.js';
import { insightRoutes } from './insights.js';
import { inventoryRoutes } from './inventory.js';
import { organisationRoutes } from './organisation.js';
import { posRoutes } from './pos.js';
import { productionRoutes } from './production.js';
import { setupRoutes } from './setup.js';
import { teamworkRoutes } from './teamwork.js';
import { tradeRoutes } from './trade.js';

/** Earlier routes win, so list fixed paths before paths with an :id. */
export const routes = [
  ...organisationRoutes,
  ...catalogRoutes,
  ...setupRoutes,
  ...inventoryRoutes,
  ...productionRoutes,
  ...teamworkRoutes,
  ...tradeRoutes,
  ...posRoutes,
  ...insightRoutes
];
