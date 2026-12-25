-- f-look-new-things t-478: two more settings kept with the account, less movement and playing from the computer keyboard.
--
-- Hand-written from `prisma migrate diff` (old schema to new), as `migrate dev` would want to reset a database carrying
-- the hand-written FKs it cannot see. Null, as in the columns beside them, is a user who has not chosen: movement as the
-- device asks, and the keyboard on. They go with the account by the row's own hand-written cascade.
ALTER TABLE "user_preference" ADD COLUMN "computerKeys" BOOLEAN,
ADD COLUMN "lessMovement" BOOLEAN;
