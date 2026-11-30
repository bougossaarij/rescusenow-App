-- Crée un schéma par microservice dans la base rescuenow.
-- À exécuter en tant que rescuenow_app, propriétaire de la base.
-- Le script peut être relancé sans danger (IF NOT EXISTS).

CREATE SCHEMA IF NOT EXISTS emergency;
CREATE SCHEMA IF NOT EXISTS ambulance;
CREATE SCHEMA IF NOT EXISTS dispatch;
