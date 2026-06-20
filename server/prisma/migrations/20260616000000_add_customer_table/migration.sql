-- CreateEnum
CREATE TYPE "CustomerStatus" AS ENUM ('PENDING_SETUP', 'ACTIVE', 'INACTIVE');

-- CreateTable
CREATE TABLE "customers" (
    "id"                    TEXT            NOT NULL,
    "customerCode"          TEXT            NOT NULL,
    "name"                  TEXT            NOT NULL,
    "businessNumber"        TEXT            NOT NULL,
    "industry"              TEXT            NOT NULL,
    "province"              TEXT            NOT NULL,
    "website"               TEXT,
    "logoUrl"               TEXT,
    "currency"              TEXT            NOT NULL DEFAULT 'CAD',
    "language"              TEXT            NOT NULL DEFAULT 'EN',
    "timezone"              TEXT            NOT NULL DEFAULT 'America/Toronto',
    "notes"                 TEXT,
    "status"                "CustomerStatus" NOT NULL DEFAULT 'PENDING_SETUP',
    "contactName"           TEXT            NOT NULL,
    "contactEmail"          TEXT            NOT NULL,
    "contactPhone"          TEXT            NOT NULL,
    "contactAlternateEmail" TEXT,
    "fax"                   TEXT,
    "billingLine1"          TEXT            NOT NULL,
    "billingLine2"          TEXT,
    "billingCity"           TEXT            NOT NULL,
    "billingProvince"       TEXT            NOT NULL,
    "billingPostal"         TEXT            NOT NULL,
    "billingCountry"        TEXT            NOT NULL DEFAULT 'CA',
    "createdAt"             TIMESTAMP(3)    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt"             TIMESTAMP(3)    NOT NULL,

    CONSTRAINT "customers_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "customers_customerCode_key" ON "customers"("customerCode");

-- CreateIndex
CREATE UNIQUE INDEX "customers_businessNumber_key" ON "customers"("businessNumber");
