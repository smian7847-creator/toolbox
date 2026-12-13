-- Create separate databases for each backend service on the shared PostgreSQL instance
SELECT 'CREATE DATABASE ulovepdf_docs'
WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'ulovepdf_docs')\gexec

SELECT 'CREATE DATABASE umd'
WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'umd')\gexec
