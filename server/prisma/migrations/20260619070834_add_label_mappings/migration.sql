/*
  Warnings:

  - A unique constraint covering the columns `[scac]` on the table `carriers` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateTable
CREATE TABLE "label_mappings" (
    "id" TEXT NOT NULL,
    "labelName" TEXT NOT NULL,
    "aliases" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "label_mappings_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "carriers_scac_key" ON "carriers"("scac");
