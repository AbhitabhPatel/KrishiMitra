
import { PrismaClient } from '@prisma/client';
import { CROPS_ENCYCLOPEDIA } from '../src/constants/cropsData';
import { GOVERNMENT_SCHEMES } from '../src/constants/cropsData';

const prisma = new PrismaClient();

async function main() {
  console.log('Starting crop data import...');

  for (const crop of CROPS_ENCYCLOPEDIA) {
    const data = {
      localName: crop.hindiName ?? null,
      scientificName: crop.botanicalName ?? null,
      category: crop.category ?? null,
      season: crop.season ?? null,
      durationDays: crop.durationDays == null? null: String(crop.durationDays),
      description: crop.description ?? null,
      suitableSoil: Array.isArray(crop.suitableSoil)
        ? crop.suitableSoil.join(', ')
        : crop.suitableSoil,
      climate: crop.climate ?? null,
      waterRequirement: crop.waterRequirement ?? null,
      nutrientRequirement: crop.nutrientRequirement ?? null,
      commonDiseases: crop.commonDiseases ?? [],
      expectedYield: crop.expectedYield ?? crop.averageYieldPerAcre ?? null,
      agronomyTips: crop.agronomyTips ?? [],
      imageUrl: crop.imageUrl ?? null,
      isActive: true,
    };

    await prisma.crop.upsert({
      where: { name: crop.name },
      create: {
        name: crop.name,
        ...data,
      },
      update: data,
    });

    console.log(`Imported: ${crop.name}`);
  }

  console.log(
    `Successfully imported ${CROPS_ENCYCLOPEDIA.length} crops.`
  );

  console.log('Starting government schemes import...');

for (const scheme of GOVERNMENT_SCHEMES) {
 const eligibilityList = Array.isArray(scheme.eligibility)
  ? scheme.eligibility
  : scheme.eligibility
    ? [scheme.eligibility]
    : [];

  await prisma.governmentScheme.upsert({
    where: { id: scheme.id },
    update: {
      name: scheme.name,
      shortName: scheme.shortName,
      hindiName: scheme.hindiName,
      category: scheme.category,
      eligibility: eligibilityList,
      benefits: scheme.benefits,
      requiredDocuments: scheme.requiredDocuments ?? [],
      documentsRequired: scheme.documentsRequired ?? [],
      officialLink: scheme.officialLink,
      officialUrl: scheme.officialUrl,
    },
    create: {
      id: scheme.id,
      name: scheme.name,
      shortName: scheme.shortName,
      hindiName: scheme.hindiName,
      category: scheme.category,
      eligibility: eligibilityList,
      benefits: scheme.benefits,
      requiredDocuments: scheme.requiredDocuments,
      documentsRequired: scheme.documentsRequired,
      officialLink: scheme.officialLink,
      officialUrl: scheme.officialUrl,
    },
  });

  console.log(`Imported: ${scheme.name}`);
  }

 console.log(`Successfully imported ${GOVERNMENT_SCHEMES.length} schemes.`);
}

main()
  .catch((error) => {
    console.error('Crop import failed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });