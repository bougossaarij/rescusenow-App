import { Pool } from "pg";
import { config } from "../config/env";

// Un « pool » garde plusieurs connexions ouvertes et les réutilise,
// ce qui est bien plus rapide que d'en ouvrir une par requête.
export const pool = new Pool(config.db);
