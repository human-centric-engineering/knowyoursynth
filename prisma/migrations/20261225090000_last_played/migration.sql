-- f-look-new-things t-477: when a signed-in user last made a sound on a synth, for My synths.
--
-- Hand-written from `prisma migrate diff` (old schema to new), as `migrate dev` would want to reset a database carrying
-- the hand-written FKs it cannot see. Null on every row there is: nobody's playing was recorded before this, so nothing
-- is filled in from when the panel was saved. It goes with the account by the row's own hand-written cascade.
ALTER TABLE "synth_preference" ADD COLUMN "lastPlayedAt" TIMESTAMP(3);
