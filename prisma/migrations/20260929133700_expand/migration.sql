/*
  Warnings:

  - You are about to drop the `Crop` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "crop_scans" DROP CONSTRAINT "crop_scans_cropId_fkey";

-- DropForeignKey
ALTER TABLE "market_prices" DROP CONSTRAINT "market_prices_cropId_fkey";

-- DropTable
DROP TABLE "Crop";

-- CreateTable
CREATE TABLE "crops" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "localName" TEXT,
    "scientificName" TEXT,
    "category" TEXT,
    "season" TEXT,
    "durationDays" TEXT,
    "description" TEXT,
    "suitableSoil" TEXT,
    "climate" TEXT,
    "waterRequirement" TEXT,
    "nutrientRequirement" TEXT,
    "commonDiseases" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "expectedYield" TEXT,
    "agronomyTips" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "imageUrl" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "crops_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "crops_name_key" ON "crops"("name");

-- AddForeignKey
ALTER TABLE "crop_scans" ADD CONSTRAINT "crop_scans_cropId_fkey" FOREIGN KEY ("cropId") REFERENCES "crops"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "market_prices" ADD CONSTRAINT "market_prices_cropId_fkey" FOREIGN KEY ("cropId") REFERENCES "crops"("id") ON DELETE SET NULL ON UPDATE CASCADE;
