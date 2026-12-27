# ContentVerse production backups

The EC2 cron runs daily at 02:45 IST. It copies the local PostgreSQL database and the uploads served by Nginx into an archive in the private backup bucket under `daily/contentverse-`. S3 expires these archives after 14 days. The production runtime reads its existing environment on the server. Keep the bucket private and keep the application environment and credentials outside the archives.

The job checks that PostgreSQL can read the dump, tests the compressed archive, and compares its SHA-256 checksum with S3's stored checksum. Check `~/logs/contentverse-backup.log` for the last verified upload.

For a recovery drill, download a verified object to a private workspace and extract it there. Use `pg_restore --list contentverse.dump` to inspect the dump and `pg_restore --exit-on-error --no-owner --no-privileges --dbname=<isolated-database> contentverse.dump` to restore into a fresh test database. The archive's `uploads/` directory corresponds to the deployed application's `data/uploads/`. Verify counts and sample files in isolation before changing production.
