-- f-try-me t-400: which synths are live in the try-me preview, which of their sounds guests see, and the switch.
--
-- Hand-written from `prisma migrate diff` (old schema to new), as `migrate dev` would want to reset a database carrying
-- the hand-written FKs it cannot see. All three are operator-owned: the seed never writes them.

-- A synth is Live or Coming Soon in try-me mode. Coming Soon by default: a synth is released on purpose.
CREATE TYPE "TryMeState" AS ENUM ('LIVE', 'COMING_SOON');
ALTER TABLE "synth" ADD COLUMN "tryMe" "TryMeState" NOT NULL DEFAULT 'COMING_SOON';

-- The sounds guests see on a live synth. None until an admin ticks them.
ALTER TABLE "synth_sound" ADD COLUMN "tryMe" BOOLEAN NOT NULL DEFAULT false;

-- The switch: one row, id 'site'. No row is off.
CREATE TABLE "try_me_settings" (
    "id" TEXT NOT NULL DEFAULT 'site',
    "enabled" BOOLEAN NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "try_me_settings_pkey" PRIMARY KEY ("id")
);
