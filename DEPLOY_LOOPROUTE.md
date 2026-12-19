# Deploying LoopRoute to Serverpod Cloud

What is in the server now (added on 20 Dec, before the first deploy):

- `looproute_server/lib/src/looproute/rules.dart` - the money and quality rules in pure Dart (price range, 1-5 score from the agent's four checks, deal value, fee, CO2). Households declare nothing.
- `looproute_server/lib/src/looproute/looproute_endpoint.dart` - serves those rules as `client.looproute` (`rateCard`, `estimate`, `settle`). Stateless, no database.
- `looproute_server/web/pages/looproute.html` + `web/static/looproute/*` - the colourful click-through prototype, served by the server at `/looproute` (and at `/` while no Flutter web build exists).
- `looproute_server/test/unit/rules_test.dart` + `golden_rules.json` - checks the Dart rules give the same numbers as the browser prototype.
- `looproute_server/lib/server.dart` - two small edits (new `/looproute` route; the fallback page is the prototype). The original is `server.dart.orig`.

The Dart files were written without a Dart compiler, so run step 1 first.

## Steps (PowerShell, in the looproute_server folder)

1. Check the Dart rules:      dart test test/unit/rules_test.dart
2. Format (CI checks this):   dart format .
3. Register the endpoint:     serverpod generate
4. Create the database setup: serverpod create-migration
   (there is no migrations folder yet; sign-in needs its tables. App Studio's "Create and Apply Migrations" does the same.)
5. Log in (opens a browser):  serverpod cloud auth login
6. First deploy:              serverpod cloud launch
   - Say yes to the database. Sign-in needs it.
   - If it offers a pre-deploy `serverpod generate` hook, yes. If it offers the Flutter web build hook, you can say no: the prototype page does not need it.
7. Open the Web URL it prints. The prototype is at <web url>/looproute. Login password for the demo accounts: loop1234.

Later changes: `serverpod cloud deploy`.

## If something fails
- `serverpod cloud deploy --wet-run --show-files` shows what would be uploaded without deploying.
- `serverpod cloud deploy --verbose` shows the full error.
