-- f-patch-effects t-482: the outboard effects a library sound comes with, in place of its default pattern's.
--
-- Hand-written from `prisma migrate diff` (old schema to new), as `migrate dev` would want to reset a database carrying
-- the hand-written FKs it cannot see. `{}` is a sound with none of its own.
ALTER TABLE "synth_sound" ADD COLUMN "fx" JSONB NOT NULL DEFAULT '{}';
