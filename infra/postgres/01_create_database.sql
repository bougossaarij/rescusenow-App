-- Crée l'utilisateur applicatif et la base du projet RescueNow.
-- À exécuter UNE SEULE FOIS, en tant que super-utilisateur postgres.
-- Le mot de passe est fourni en paramètre : psql -v app_password='...'

CREATE ROLE rescuenow_app LOGIN PASSWORD :'app_password';

CREATE DATABASE rescuenow OWNER rescuenow_app ENCODING 'UTF8';
