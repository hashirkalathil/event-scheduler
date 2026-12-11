# Event Scheduler

See [PLAN.md](PLAN.md). Needs Node, pnpm and Java (`brew install openjdk`).

```bash
cp .env.example .env.local
pnpm install
pnpm emulators        # terminal 1 (put openjdk's bin folder on PATH)
node scripts/seed.mjs # once the emulators are up
pnpm dev              # terminal 2, http://localhost:3000
pnpm test:rules       # security rule tests (stop the emulators first)
```

Locally, verification emails are not sent: the emulator prints the links in terminal 1.
# event-scheduler
