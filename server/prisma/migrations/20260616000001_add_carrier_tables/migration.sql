-- CreateEnum
CREATE TYPE "CarrierStatus" AS ENUM ('ACTIVE', 'INACTIVE');

-- CreateEnum
CREATE TYPE "ServiceType" AS ENUM ('LTL', 'FTL', 'PARCEL', 'COURIER', 'INTERMODAL');

-- CreateTable: carriers
CREATE TABLE "carriers" (
    "id"           TEXT            NOT NULL,
    "carrierCode"  TEXT            NOT NULL,
    "name"         TEXT            NOT NULL,
    "scac"         TEXT,
    "country"      TEXT            NOT NULL DEFAULT 'CA',
    "province"     TEXT,
    "website"      TEXT,
    "logoUrl"      TEXT,
    "contactName"  TEXT,
    "contactEmail" TEXT,
    "contactPhone" TEXT,
    "notes"        TEXT,
    "status"       "CarrierStatus" NOT NULL DEFAULT 'ACTIVE',
    "createdAt"    TIMESTAMP(3)    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt"    TIMESTAMP(3)    NOT NULL,

    CONSTRAINT "carriers_pkey" PRIMARY KEY ("id")
);

-- CreateTable: carrier_services
CREATE TABLE "carrier_services" (
    "id"          TEXT          NOT NULL,
    "carrierId"   TEXT          NOT NULL,
    "serviceCode" TEXT          NOT NULL,
    "serviceName" TEXT          NOT NULL,
    "serviceType" "ServiceType" NOT NULL,
    "transitDays" INTEGER,
    "isActive"    BOOLEAN       NOT NULL DEFAULT true,
    "notes"       TEXT,
    "createdAt"   TIMESTAMP(3)  NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt"   TIMESTAMP(3)  NOT NULL,

    CONSTRAINT "carrier_services_pkey" PRIMARY KEY ("id")
);

-- CreateTable: customer_carriers
CREATE TABLE "customer_carriers" (
    "id"            TEXT         NOT NULL,
    "customerId"    TEXT         NOT NULL,
    "carrierId"     TEXT         NOT NULL,
    "accountNumber" TEXT,
    "isPreferred"   BOOLEAN      NOT NULL DEFAULT false,
    "notes"         TEXT,
    "createdAt"     TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt"     TIMESTAMP(3) NOT NULL,

    CONSTRAINT "customer_carriers_pkey" PRIMARY KEY ("id")
);

-- CreateIndex: unique carrierCode
CREATE UNIQUE INDEX "carriers_carrierCode_key" ON "carriers"("carrierCode");

-- CreateIndex: unique scac (partial — only when scac IS NOT NULL)
CREATE UNIQUE INDEX "carriers_scac_key" ON "carriers"("scac") WHERE "scac" IS NOT NULL;

-- CreateIndex: unique (carrierId, serviceCode) — one service code per carrier
CREATE UNIQUE INDEX "carrier_services_carrierId_serviceCode_key" ON "carrier_services"("carrierId", "serviceCode");

-- CreateIndex: unique (customerId, carrierId) — one record per customer-carrier pair
CREATE UNIQUE INDEX "customer_carriers_customerId_carrierId_key" ON "customer_carriers"("customerId", "carrierId");

-- AddForeignKey: carrier_services → carriers
ALTER TABLE "carrier_services"
    ADD CONSTRAINT "carrier_services_carrierId_fkey"
    FOREIGN KEY ("carrierId") REFERENCES "carriers"("id")
    ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey: customer_carriers → customers
ALTER TABLE "customer_carriers"
    ADD CONSTRAINT "customer_carriers_customerId_fkey"
    FOREIGN KEY ("customerId") REFERENCES "customers"("id")
    ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey: customer_carriers → carriers
ALTER TABLE "customer_carriers"
    ADD CONSTRAINT "customer_carriers_carrierId_fkey"
    FOREIGN KEY ("carrierId") REFERENCES "carriers"("id")
    ON DELETE RESTRICT ON UPDATE CASCADE;
