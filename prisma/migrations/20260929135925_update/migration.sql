/*
  Warnings:

  - You are about to drop the column `applicationUrl` on the `government_schemes` table. All the data in the column will be lost.
  - You are about to drop the column `description` on the `government_schemes` table. All the data in the column will be lost.
  - You are about to drop the column `isActive` on the `government_schemes` table. All the data in the column will be lost.
  - You are about to drop the column `state` on the `government_schemes` table. All the data in the column will be lost.
  - You are about to drop the column `title` on the `government_schemes` table. All the data in the column will be lost.
  - The `eligibility` column on the `government_schemes` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - Added the required column `category` to the `government_schemes` table without a default value. This is not possible if the table is not empty.
  - Added the required column `name` to the `government_schemes` table without a default value. This is not possible if the table is not empty.
  - Made the column `benefits` on table `government_schemes` required. This step will fail if there are existing NULL values in that column.

*/
-- DropIndex
DROP INDEX "government_schemes_title_key";

-- AlterTable
ALTER TABLE "government_schemes" DROP COLUMN "applicationUrl",
DROP COLUMN "description",
DROP COLUMN "isActive",
DROP COLUMN "state",
DROP COLUMN "title",
ADD COLUMN     "category" TEXT NOT NULL,
ADD COLUMN     "documentsRequired" TEXT[],
ADD COLUMN     "hindiName" TEXT,
ADD COLUMN     "name" TEXT NOT NULL,
ADD COLUMN     "officialLink" TEXT,
ADD COLUMN     "officialUrl" TEXT,
ADD COLUMN     "requiredDocuments" TEXT[],
ADD COLUMN     "shortName" TEXT,
DROP COLUMN "eligibility",
ADD COLUMN     "eligibility" TEXT[],
ALTER COLUMN "benefits" SET NOT NULL;
