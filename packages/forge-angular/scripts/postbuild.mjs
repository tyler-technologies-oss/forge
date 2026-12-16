import { cpSync, rmSync } from 'node:fs';

// ng-packagr won't copy assets from outside its root (src/lib), so the schematics manifests are copied here.
cpSync('schematics/package.json', 'dist/schematics/package.json');
cpSync('schematics/migrations/migration.json', 'dist/schematics/migrations/migration.json');

// ng-packagr writes a `**/package.json` .npmignore once secondary entry points exist. It would drop
// dist/schematics/package.json (which marks the migrations as CommonJS) and dist/package.json from the tarball.
rmSync('dist/.npmignore', { force: true });
