-- AlterTable
ALTER TABLE "farming_history" ADD COLUMN     "activityDate" TIMESTAMP(3),
ADD COLUMN     "activityType" TEXT,
ADD COLUMN     "cost" DECIMAL(12,2),
ADD COLUMN     "description" TEXT,
ADD COLUMN     "title" TEXT,
ALTER COLUMN "cropName" DROP NOT NULL;
