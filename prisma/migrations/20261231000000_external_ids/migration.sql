-- The IDs the B2OF website knows each adult and child by.
ALTER TABLE "Parent" ADD COLUMN "externalId" TEXT;
ALTER TABLE "Child" ADD COLUMN "externalId" TEXT;
CREATE UNIQUE INDEX "Parent_externalId_key" ON "Parent"("externalId");
CREATE UNIQUE INDEX "Child_externalId_key" ON "Child"("externalId");
