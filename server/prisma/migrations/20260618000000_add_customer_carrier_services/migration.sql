-- CreateTable: customer_carrier_services
-- Links a customer-carrier account to the specific services contracted under it.
-- Unique on (customerCarrierId, carrierServiceId) — no duplicate per account.
CREATE TABLE "customer_carrier_services" (
    "id"                TEXT         NOT NULL,
    "customerCarrierId" TEXT         NOT NULL,
    "carrierServiceId"  TEXT         NOT NULL,
    "isActive"          BOOLEAN      NOT NULL DEFAULT true,
    "notes"             TEXT,
    "createdAt"         TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt"         TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "customer_carrier_services_pkey" PRIMARY KEY ("id")
);

-- CreateIndex: unique (customerCarrierId, carrierServiceId)
CREATE UNIQUE INDEX "customer_carrier_services_customerCarrierId_carrierServiceId_key"
ON "customer_carrier_services"("customerCarrierId", "carrierServiceId");

-- AddForeignKey: customer_carrier_services → customer_carriers
ALTER TABLE "customer_carrier_services"
    ADD CONSTRAINT "customer_carrier_services_customerCarrierId_fkey"
    FOREIGN KEY ("customerCarrierId") REFERENCES "customer_carriers"("id")
    ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey: customer_carrier_services → carrier_services
ALTER TABLE "customer_carrier_services"
    ADD CONSTRAINT "customer_carrier_services_carrierServiceId_fkey"
    FOREIGN KEY ("carrierServiceId") REFERENCES "carrier_services"("id")
    ON DELETE RESTRICT ON UPDATE CASCADE;

-- Seed: realistic service assignments per customer-carrier account
-- Format: seed_ccs_NNN — 54 records across 25 customer-carrier links
-- INSERT INTO "customer_carrier_services" ("id", "customerCarrierId", "carrierServiceId", "isActive", "createdAt", "updatedAt") VALUES

-- -- Home Depot ↔ FedEx (seed_cc_001): LTL Economy + Priority
-- ('seed_ccs_001', 'seed_cc_001', 'seed_cs_001', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
-- ('seed_ccs_002', 'seed_cc_001', 'seed_cs_002', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),

-- -- Home Depot ↔ Day & Ross (seed_cc_002): LTL Direct + Economy
-- ('seed_ccs_003', 'seed_cc_002', 'seed_cs_003', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
-- ('seed_ccs_004', 'seed_cc_002', 'seed_cs_004', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),

-- -- Home Depot ↔ Purolator (seed_cc_003): Ground + Express
-- ('seed_ccs_005', 'seed_cc_003', 'seed_cs_006', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
-- ('seed_ccs_006', 'seed_cc_003', 'seed_cs_007', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),

-- -- Home Depot ↔ UPS (seed_cc_004): Standard Parcel + Freight LTL
-- ('seed_ccs_007', 'seed_cc_004', 'seed_cs_009', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
-- ('seed_ccs_008', 'seed_cc_004', 'seed_cs_012', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),

-- -- Walmart ↔ FedEx (seed_cc_005): LTL Economy + Priority
-- -- ('seed_ccs_009', 'seed_cc_005', 'seed_cs_001', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
-- -- ('seed_ccs_010', 'seed_cc_005', 'seed_cs_002', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),

-- -- Walmart ↔ Purolator (seed_cc_006): Ground + Express + Express 9AM
-- ('seed_ccs_011', 'seed_cc_006', 'seed_cs_006', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
-- ('seed_ccs_012', 'seed_cc_006', 'seed_cs_007', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
-- ('seed_ccs_013', 'seed_cc_006', 'seed_cs_008', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),

-- -- Walmart ↔ Day & Ross (seed_cc_007): Direct + Economy + Overnight
-- ('seed_ccs_014', 'seed_cc_007', 'seed_cs_003', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
-- ('seed_ccs_015', 'seed_cc_007', 'seed_cs_004', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
-- ('seed_ccs_016', 'seed_cc_007', 'seed_cs_005', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),

-- -- Canadian Tire ↔ Day & Ross (seed_cc_008): Direct + Economy
-- ('seed_ccs_017', 'seed_cc_008', 'seed_cs_003', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
-- ('seed_ccs_018', 'seed_cc_008', 'seed_cs_004', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),

-- -- Canadian Tire ↔ XTL (seed_cc_009): Standard LTL + Premium LTL
-- ('seed_ccs_019', 'seed_cc_009', 'seed_cs_015', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
-- ('seed_ccs_020', 'seed_cc_009', 'seed_cs_016', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),

-- -- Canadian Tire ↔ Canpar (seed_cc_010): Ground only
-- ('seed_ccs_021', 'seed_cc_010', 'seed_cs_013', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),

-- -- Loblaw ↔ Purolator (seed_cc_011): Ground + Express
-- ('seed_ccs_022', 'seed_cc_011', 'seed_cs_006', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
-- ('seed_ccs_023', 'seed_cc_011', 'seed_cs_007', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),

-- -- Loblaw ↔ Day & Ross (seed_cc_012): Direct + Economy
-- ('seed_ccs_024', 'seed_cc_012', 'seed_cs_003', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
-- ('seed_ccs_025', 'seed_cc_012', 'seed_cs_004', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),

-- -- Loblaw ↔ FedEx (seed_cc_013): Economy LTL only
-- ('seed_ccs_026', 'seed_cc_013', 'seed_cs_001', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),

-- -- Metro ↔ Day & Ross (seed_cc_014): Direct + Economy
-- ('seed_ccs_027', 'seed_cc_014', 'seed_cs_003', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
-- ('seed_ccs_028', 'seed_cc_014', 'seed_cs_004', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),

-- -- Metro ↔ GLS (seed_cc_015): Ground + Express
-- ('seed_ccs_029', 'seed_cc_015', 'seed_cs_018', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
-- ('seed_ccs_030', 'seed_cc_015', 'seed_cs_019', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),

-- -- Metro ↔ Purolator (seed_cc_016): Ground + Express 9AM
-- ('seed_ccs_031', 'seed_cc_016', 'seed_cs_006', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
-- ('seed_ccs_032', 'seed_cc_016', 'seed_cs_008', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),

-- -- Empire ↔ Day & Ross (seed_cc_017): Direct + Overnight
-- ('seed_ccs_033', 'seed_cc_017', 'seed_cs_003', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
-- ('seed_ccs_034', 'seed_cc_017', 'seed_cs_005', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),

-- -- Empire ↔ Purolator (seed_cc_018): Ground + Express
-- ('seed_ccs_035', 'seed_cc_018', 'seed_cs_006', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
-- ('seed_ccs_036', 'seed_cc_018', 'seed_cs_007', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),

-- -- Costco ↔ FedEx (seed_cc_019): Economy + Priority LTL
-- ('seed_ccs_037', 'seed_cc_019', 'seed_cs_001', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
-- ('seed_ccs_038', 'seed_cc_019', 'seed_cs_002', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),

-- -- Costco ↔ UPS (seed_cc_020): Freight LTL + Standard Parcel
-- ('seed_ccs_039', 'seed_cc_020', 'seed_cs_012', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
-- ('seed_ccs_040', 'seed_cc_020', 'seed_cs_009', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),

-- -- Costco ↔ Canpar (seed_cc_021): Ground only
-- ('seed_ccs_041', 'seed_cc_021', 'seed_cs_013', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),

-- -- IKEA ↔ FedEx (seed_cc_022): Economy + Priority LTL
-- ('seed_ccs_042', 'seed_cc_022', 'seed_cs_001', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
-- ('seed_ccs_043', 'seed_cc_022', 'seed_cs_002', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),

-- -- Amazon ↔ UPS (seed_cc_023): Standard + Express + Express Saver + Freight LTL
-- ('seed_ccs_044', 'seed_cc_023', 'seed_cs_009', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
-- ('seed_ccs_045', 'seed_cc_023', 'seed_cs_010', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
-- ('seed_ccs_046', 'seed_cc_023', 'seed_cs_011', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
-- ('seed_ccs_047', 'seed_cc_023', 'seed_cs_012', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),

-- -- Amazon ↔ Canpar (seed_cc_024): Ground + Express
-- ('seed_ccs_048', 'seed_cc_024', 'seed_cs_013', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
-- ('seed_ccs_049', 'seed_cc_024', 'seed_cs_014', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),

-- -- Hudson's Bay ↔ Purolator (seed_cc_025): Ground + Express + Express 9AM
-- ('seed_ccs_050', 'seed_cc_025', 'seed_cs_006', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
-- ('seed_ccs_051', 'seed_cc_025', 'seed_cs_007', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
-- ('seed_ccs_052', 'seed_cc_025', 'seed_cs_008', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);
