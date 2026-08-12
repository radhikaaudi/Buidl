/**
 * Loads .env files for scripts that run outside Next.js.
 *
 * `next dev` reads .env.local and .env for you. A bare `tsx scripts/*.ts` does
 * not — so the daily run was silently starting with GEMINI_API_KEY undefined,
 * reporting `geminiConfigured: false`, and writing a decision log full of
 * deterministic fallbacks. The run "succeeded" and produced no AI decisions at
 * all, which is precisely the opposite of what that log exists to evidence.
 *
 * Import this for its side effect, as the FIRST import in a script — ESM
 * evaluates dependencies in import order, and agents.ts reads
 * process.env.GEMINI_MODEL at module scope.
 *
 * Precedence matches Next.js: real environment variables beat .env.local, which
 * beats .env. process.loadEnvFile never overwrites an already-set variable, so
 * loading the higher-priority file first is what gives us that ordering. In CI
 * the key arrives as a real environment variable from Actions secrets and
 * neither file exists — hence the per-file try/catch.
 */

for (const file of ['.env.local', '.env']) {
  try {
    process.loadEnvFile(file);
  } catch {
    // Absent or unreadable: expected in CI, and not this module's problem.
  }
}
