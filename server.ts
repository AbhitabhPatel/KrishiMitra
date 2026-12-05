import dotenv from 'dotenv';
dotenv.config({ override: true });

import express from 'express';
import path from 'path';
import { GoogleGenAI } from '@google/genai';

import cors from 'cors';

const app = express();
app.set('trust proxy', 1); // Required behind Render's HTTPS proxy for secure cookies

const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:3000',
  process.env.FRONTEND_URL?.replace(/\/$/, ''),
].filter(Boolean) as string[];

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      const normalized = origin.replace(/\/$/, '');
      const isAllowedStatic = allowedOrigins.includes(normalized);
      const isVercelApp = /^https:\/\/[a-z0-9-]+\.vercel\.app$/i.test(normalized);
      if (isAllowedStatic || isVercelApp) {
        return callback(null, true);
      }
      return callback(new Error(`Not allowed by CORS: ${origin}`));
    },
    credentials: true,
  })
);

import { Prisma, PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

import { fetchCurrentWeather } from "./src/services/weather";

import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import cookieParser from 'cookie-parser';

const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '20mb' }));
app.use(cookieParser());


// Get all active crops
app.get('/api/crops', async (_req, res) => {
  try {
    const crops = await prisma.crop.findMany({
      where: { isActive: true },
      orderBy: { name: 'asc' },
    });

    res.json({
      success: true,
      count: crops.length,
      data: crops,
    });
  } catch (error) {
    console.error('Error fetching crops:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch crops',
    });
  }
});


// Get market prices from PostgreSQL
app.get('/api/market-prices', async (req, res) => {
  try {
    const search = String(req.query.search || '').trim();
    const cropName = String(req.query.cropName || '').trim();
    const state = String(req.query.state || '').trim();
    const district = String(req.query.district || '').trim();
    const marketName = String(req.query.marketName || '').trim();

    const where: Prisma.MarketPriceWhereInput = {};

    if (cropName) {
      where.cropName = { contains: cropName, mode: 'insensitive' };
    }

    if (state) {
      where.state = { contains: state, mode: 'insensitive' };
    }

    if (district) {
      where.district = { contains: district, mode: 'insensitive' };
    }

    if (marketName) {
      where.marketName = { contains: marketName, mode: 'insensitive' };
    }

    if (search) {
      where.OR = [
        { cropName: { contains: search, mode: 'insensitive' } },
        { marketName: { contains: search, mode: 'insensitive' } },
        { district: { contains: search, mode: 'insensitive' } },
        { state: { contains: search, mode: 'insensitive' } },
      ];
    }

    console.log('[Market Prices Debug]', {
      url: req.originalUrl,
      cropName,
      where,
    });

    const prices = await prisma.marketPrice.findMany({
      where,
      orderBy: { observedAt: 'desc' },
      take: 100,
    });

    res.json({
      success: true,
      count: prices.length,
      data: prices.map((item) => ({
        ...item,
        pricePerQuintal: Number(item.pricePerQuintal),
      })),
    });
  } catch (error) {
    console.error('Error fetching market prices:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch market prices',
    });
  }
});


// Get all government schemes
app.get('/api/government-schemes', async (_req, res) => {
  try {
    const schemes = await prisma.governmentScheme.findMany({
      orderBy: {
        createdAt: 'desc',
      },
    });

    res.json({
      success: true,
      count: schemes.length,
      data: schemes,
    });
  } catch (error) {
    console.error('Government schemes API error:', error);

    res.status(500).json({
      success: false,
      message: 'Failed to fetch government schemes',
      error: error instanceof Error ? error.message : String(error),
    });
  }
});

// Lazy Google GenAI initialization
function getGenAIClient(): GoogleGenAI | null {
  console.log(
    'Gemini API key loaded:',
    Boolean(process.env.GEMINI_API_KEY)
  );
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'krishimitra-ai-agent',
      },
    },
  });
}

// ---------------- HEALTH CHECK ----------------
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    app: 'KrishiMitra API',
    version: '2.0.0',
    geminiConfigured: Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY'),
    timestamp: new Date().toISOString(),
  });
});

// ---------------- 1. SCAN CROP (VISION AI) ----------------
app.post('/api/scan-crop', async (req, res) => {
  try {
    const { image, cropHint = 'Paddy / Wheat / Cotton', language = 'English' } = req.body;
    if (!image) {
      return res.status(400).json({ error: 'Image data is required' });
    }

    const ai = getGenAIClient();
    if (!ai) {
      // High quality agronomic default report
      return res.json({
        cropName: cropHint || 'Wheat (Triticum aestivum)',
        healthScore: 78,
        growthStage: 'Tillering to Stem Elongation',
        disease: {
          detected: true,
          name: 'Early Yellow Rust (Puccinia striiformis)',
          severity: 'Moderate',
          confidence: 0.89,
          symptoms: 'Small yellow-orange pustules arranged in linear stripes on upper leaf surface.',
        },
        pests: {
          detected: false,
          name: 'None observed',
          severity: 'Low',
          details: 'No major aphid or stem borer colonies detected at this stage.',
        },
        waterStatus: {
          status: 'Adequate',
          moistureLevel: 68,
          recommendation: 'Soil moisture is optimal for current tillering stage. Next irrigation recommended in 4-5 days.',
        },
        nutrientStatus: {
          nitrogenDeficiency: 'Mild',
          phosphorusDeficiency: 'None',
          potassiumDeficiency: 'Mild',
          summary: 'Mild chlorosis on older leaves indicating initial nitrogen uptake limitation.',
        },
        weedDetection: {
          detected: true,
          level: 'Low',
          species: 'Phalaris minor (Canary grass) spotted along margin',
        },
        leafHealth: {
          chlorophyllLevel: 'Good (74%)',
          leafSpotRatio: '6%',
          canopyVigor: 'Healthy',
        },
        estimatedYield: '21.5 - 23.0 Quintals/Acre (assuming timely intervention)',
        riskLevel: 'Medium',
        aiRecommendation: {
          summary: 'Apply Propiconazole 25% EC spray within 48 hours to arrest fungal spread before heading stage.',
          recommendedFertilizer: 'Urea (Top dress) @ 25 kg/acre + Zinc Sulfate 33% @ 5 kg/acre during next light irrigation.',
          recommendedPesticide: 'Tilt (Propiconazole 25% EC) @ 1 ml per liter of water (200 ml/acre in 200L water).',
          waterRecommendation: 'Schedule light irrigation in 4 days post spray; avoid waterlogging.',
          preventiveMeasures: [
            'Avoid excessive nitrogen overdose during rust prevalence.',
            'Maintain field bund hygiene and eradicate alternate host grasses.',
            'Spray during calm morning hours after morning dew dries.'
          ],
          recommendedRescanDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        },
      });
    }

    const cleanBase64 = image.replace(/^data:image\/\w+;base64,/, '');

    const prompt = `You are KrishiMitra's expert agronomy vision AI.
Analyze this crop leaf/field photograph for an Indian farmer.
Farmer language: ${language}.
Known crop hint: ${cropHint}.

Return a valid JSON object strictly matching this schema:
{
  "cropName": string,
  "healthScore": number (0 to 100),
  "growthStage": string,
  "disease": {
    "detected": boolean,
    "name": string,
    "severity": "None" | "Low" | "Moderate" | "Severe",
    "confidence": number (0.5 to 0.99),
    "symptoms": string
  },
  "pests": {
    "detected": boolean,
    "name": string,
    "severity": "None" | "Low" | "Moderate" | "Severe",
    "details": string
  },
  "waterStatus": {
    "status": "Deficit" | "Adequate" | "Excess",
    "moistureLevel": number (0 to 100),
    "recommendation": string
  },
  "nutrientStatus": {
    "nitrogenDeficiency": "None" | "Mild" | "Moderate" | "Severe",
    "phosphorusDeficiency": "None" | "Mild" | "Moderate" | "Severe",
    "potassiumDeficiency": "None" | "Mild" | "Moderate" | "Severe",
    "summary": string
  },
  "weedDetection": {
    "detected": boolean,
    "level": "None" | "Low" | "Moderate" | "High",
    "species": string
  },
  "leafHealth": {
    "chlorophyllLevel": string,
    "leafSpotRatio": string,
    "canopyVigor": string
  },
  "estimatedYield": string,
  "riskLevel": "Low" | "Medium" | "High" | "Critical",
  "aiRecommendation": {
    "summary": string,
    "recommendedFertilizer": string,
    "recommendedPesticide": string,
    "waterRecommendation": string,
    "preventiveMeasures": string[],
    "recommendedRescanDate": string (YYYY-MM-DD format, 5-7 days from today)
  }
}`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: 'image/jpeg',
              data: cleanBase64,
            },
          },
          { text: prompt },
        ],
      },
      config: {
        responseMimeType: 'application/json',
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    return res.json(parsed);
  } catch (error: any) {
    console.error('Error scanning crop image:', error);
    return res.status(500).json({ error: 'Failed to scan crop', details: error.message });
  }
});

// ---------------- 2. AI ACTION PLAN GENERATOR ----------------
app.post('/api/action-plan', async (req, res) => {
  try {
    const {
      crop = 'Wheat',
      cropStage = 'Vegetative',
      location = 'Punjab',
      soilType = 'Alluvial',
      lastIrrigationDaysAgo = 6,
      weatherCondition = 'Sunny, 28°C',
      language = 'English',
    } = req.body;

    const ai = getGenAIClient();
    if (!ai) {
      return res.json({
        tasks: [
          {
            id: 'act-1',
            title: 'Schedule Crown Root Irrigation',
            category: 'Irrigation',
            priority: 'High',
            status: 'Recommended',
            icon: 'Droplets',
            shortSummary: 'Soil moisture is dipping; crown root initiation stage requires immediate moisture for tiller development.',
            reason: 'Wheat at the 21-25 DAS (Days After Sowing) stage forms crown roots that determine the number of fertile tillers.',
            scientificExplanation: 'Crown root initiation (CRI) is the most critical moisture-sensitive stage. Water stress at CRI reduces root depth and decreases ear-bearing tillers by up to 35%.',
            recommendedAction: 'Provide a light, uniform irrigation (5-6 cm depth) using border-strip or sprinkler methods.',
            stepByStepGuide: [
              'Inspect field corners to check soil compaction and cracking.',
              'Ensure irrigation channels are free of weeds and silt.',
              'Start irrigation during early morning or late afternoon to minimize evaporation losses.',
              'Avoid stagnant standing water for more than 12 hours.'
            ],
            bestTime: 'Tomorrow morning between 6:00 AM - 10:00 AM',
            expectedBenefits: 'Improves root anchorage and ensures 15-20% higher fertile tiller count.',
            estimatedRiskIfIgnored: 'Permanent reduction in tiller formation leading to 4-5 quintals/acre yield loss.'
          },
          {
            id: 'act-2',
            title: 'Apply First Split Urea with Zinc',
            category: 'Fertilizer',
            priority: 'Medium',
            status: 'Upcoming',
            icon: 'Sprout',
            shortSummary: 'Broadcast Urea 45 kg/acre immediately preceding or 2 days after CRI irrigation.',
            reason: 'Vegetative spikelet formation requires active nitrogen availability for robust stem development.',
            scientificExplanation: 'Nitrogen applied at crown root stage stimulates cytokinin synthesis in roots, preventing tiller mortality and increasing leaf area index.',
            recommendedAction: 'Top dress Neem Coated Urea mixed with 5 kg Zinc Sulfate (33% Monohydrate).',
            stepByStepGuide: [
              'Mix Urea and Zinc Sulfate evenly right before application.',
              'Broadcast uniformly across the field.',
              'Ensure soil has adequate moisture so granules dissolve rapidly without volatilization.'
            ],
            bestTime: 'Day after irrigation once soil is workable (wapsa condition)',
            expectedBenefits: 'Deep green foliage, enhanced photosynthetic efficiency, and uniform canopy growth.',
            estimatedRiskIfIgnored: 'Nitrogen deficiency chlorosis and premature leaf senescence.'
          },
          {
            id: 'act-3',
            title: 'Scout for Yellow Rust & Aphids',
            category: 'Pest Control',
            priority: 'Medium',
            status: 'Monitoring',
            icon: 'Bug',
            shortSummary: 'Moderate morning fog and temperature range (10-22°C) favor stripe rust germination.',
            reason: 'Current atmospheric humidity of 78% creates micro-climatic conditons suitable for Puccinia fungal spores.',
            scientificExplanation: 'Puccinia striiformis urediniospores germinate when free water is present on leaf blades for >4 hours between 10-15°C.',
            recommendedAction: 'Inspect 20 random plants across field diagonals, checking the lower leaf tiers.',
            stepByStepGuide: [
              'Walk through field in a W-pattern.',
              'Inspect both upper and lower leaf surfaces for yellow linear stripes.',
              'If yellow powder rubs off on fingers, mark the patch for targeted fungicide spray.'
            ],
            bestTime: 'Tomorrow late afternoon (3:00 PM - 5:00 PM)',
            expectedBenefits: 'Early localized spot treatment saves chemical cost and prevents field-wide epidemic.',
            estimatedRiskIfIgnored: 'Rapid explosive spread across entire farm within 7 days if weather remains overcast.'
          },
          {
            id: 'act-4',
            title: 'Market Intelligence: Check Mandi Rates',
            category: 'General',
            priority: 'Low',
            status: 'Opportunity',
            icon: 'TrendingUp',
            shortSummary: 'Local mandi arrivals are moderate; current spot price is ₹2,425/Qtl, ₹150 above MSP.',
            reason: 'Early crop demand from flour mills is strong due to lower buffer carryover stocks.',
            scientificExplanation: 'Market supply-demand dynamics indicate favorable spot prices in northern state APMC mandis.',
            recommendedAction: 'Monitor electronic National Agriculture Market (e-NAM) lot bidding and consider advance booking.',
            stepByStepGuide: [
              'Check certified moisture criteria (must be under 12% at harvest).',
              'Compare nearby APMC mandi arrival prices.',
              'Register on e-NAM for direct trader auctions.'
            ],
            bestTime: 'During weekly mandi trading hours (10:00 AM - 2:00 PM)',
            expectedBenefits: 'Gain 5-8% price premium over standard MSP baseline.',
            estimatedRiskIfIgnored: 'Selling in distress to local village middlemen at discount.'
          }
        ]
      });
    }

    const prompt = `You are KrishiMitra's AI Agronomist engine.
Generate exactly 4 high-priority daily farm action plan items for a farmer with:
- Crop: ${crop}
- Stage: ${cropStage}
- Location: ${location}
- Soil: ${soilType}
- Last Irrigation: ${lastIrrigationDaysAgo} days ago
- Current Weather: ${weatherCondition}
- Output Language: ${language}

Return a JSON object with key "tasks" containing an array of 4 items with fields:
- id: string
- title: string
- category: "Fertilizer" | "Irrigation" | "Pest Control" | "Soil Preparation" | "Harvest" | "General"
- priority: "High" | "Medium" | "Low"
- status: string ("Recommended", "Upcoming", "Monitoring", "Opportunity")
- icon: string ("Droplets", "Sprout", "Bug", "TrendingUp", "ShieldAlert")
- shortSummary: string
- reason: string
- scientificExplanation: string
- recommendedAction: string
- stepByStepGuide: array of strings
- bestTime: string
- expectedBenefits: string
- estimatedRiskIfIgnored: string`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: prompt,
      config: { responseMimeType: 'application/json' },
    });

    const parsed = JSON.parse(response.text || '{}');
    return res.json(parsed);
  } catch (error: any) {
    console.error('Error generating action plan:', error);
    return res.status(500).json({ error: 'Failed to generate action plan', details: error.message });
  }
});

// ---------------- 3. AI CHATBOT ----------------
app.post('/api/ai-chat', async (req, res) => {
  try {
    const {
      message,
      conversationHistory = [],
      farmerProfile = {},
      language = 'English',
    } = req.body;

    if (typeof message !== 'string' || !message.trim()) {
      return res.status(400).json({
        success: false,
        message: 'A valid message is required',
      });
    }

    const ai = getGenAIClient();

    if (!ai) {
      return res.json({
        success: true,
        response: `Namaste ${farmerProfile.fullName || 'Kisan Bhai'}! Based on your ${farmerProfile.currentCrop || 'crop'} in ${farmerProfile.district || 'your area'}, here is practical guidance:

1. **Current Assessment:** For "${message}", check soil moisture and avoid waterlogging.
2. **Nutrient & Protection:** Check for nutrient deficiencies or pest and disease symptoms before choosing a treatment.
3. **Weather Note:** Consider local weather conditions before irrigation or spraying.

Feel free to ask about fertilizer dosage, crop calendars, market prices, or crop diagnosis!`,
        suggestedActions: [
          'Scan crop leaf photo',
          'Check next irrigation schedule',
          "View today's mandi prices",
          'Explore PM-KISAN schemes',
        ],
      });
    }

    const systemInstruction = `You are KrishiMitra, an empathetic and knowledgeable agricultural assistant for Indian farmers.

Farmer Profile:
- Name: ${farmerProfile.fullName || 'Farmer'}
- State: ${farmerProfile.state || 'India'}
- District: ${farmerProfile.district || 'Local'}
- Village: ${farmerProfile.village || ''}
- Current Crop: ${farmerProfile.currentCrop || 'Wheat'}
- Crop Stage: ${farmerProfile.cropStage || 'Vegetative'}
- Land Area: ${farmerProfile.landArea || '3'} Acres
- Soil Type: ${farmerProfile.soilType || 'Alluvial'}
- Irrigation Source: ${farmerProfile.irrigationSource || 'Tube well'}
- Preferred Language: ${language}

Provide clear, practical, scientifically grounded farming guidance suitable for Indian agricultural conditions. Tailor advice to the farmer's profile where relevant. Explain uncertainty when local conditions or crop symptoms are insufficient to give a definite recommendation. Include appropriate safety precautions and suggest consulting local agricultural experts when needed. Respond in friendly Markdown and end with 2-3 useful follow-up questions.`;

    // Normalize history from either role/content or sender/text format.
    const history = Array.isArray(conversationHistory)
      ? conversationHistory
      : [];

    // Format recent conversation history
    const contents: any[] = history
      .slice(-6)
      .filter(
        (msg: any) =>
          (msg.sender === 'user' || msg.sender === 'assistant') &&
          typeof msg.text === 'string'
      )
      .map((msg: any) => ({
        role: msg.sender === 'user' ? 'user' : 'model',
        parts: [{ text: msg.text }],
      }));

    // Add the latest user message
    contents.push({
      role: 'user',
      parts: [{ text: message }],
    });


    // Retry temporary Gemini API errors
    let replyText = '';
    const maxAttempts = 3;

    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      try {
        const response = await ai.models.generateContent({
          // Keep the model name currently used in your project
          model: 'gemini-3.8-flash',
          contents,
          config: {
            systemInstruction,
          },
        });

        replyText =
          response.text ||
          'I could not generate a response. Please try again.';
        break;
      } catch (error: any) {
        const status = Number(
          error?.status ?? error?.code ?? error?.error?.code
        );

        const errorMessage = String(error?.message ?? error);

        const retryable =
          [429, 500, 503, 504].includes(status) ||
          /overloaded|high demand|temporarily unavailable|service unavailable/i.test(
            errorMessage
          );

        console.error(
          `Gemini attempt ${attempt + 1} failed:`,
          errorMessage
        );

        // Do not retry invalid model names, invalid requests or API-key errors
        if (!retryable) {
          throw error;
        }

        // If all attempts fail, return a clear fallback message
        if (attempt === maxAttempts - 1) {
          replyText =
            'Namaste! Gemini is currently experiencing high demand, ' +
            'so I could not process your question right now. ' +
            'Please try again in a little while. Your chat is still available.';
          break;
        }

        // Wait 1 second, then 2 seconds before retrying
        await new Promise((resolve) =>
          setTimeout(resolve, 1000 * 2 ** attempt)
        );
      }
    }

    // Return the response after the retry loop finishes
    return res.json({
      success: true,
      response: replyText,
      suggestedActions: [
        'Scan crop leaf photo',
        'Check next irrigation schedule',
        "View today's mandi prices",
        'Explore PM-KISAN schemes',
      ],
    });
  } catch (error: any) {
    console.error('AI chat error:', error);

    return res.status(500).json({
      success: false,
      message: 'Unable to process your request right now.',
    });
  }
});



// ---------------- 4. AI CROP PLANNER ----------------
app.post('/api/crop-planner', async (req, res) => {
  try {
    const {
      state = 'Punjab',
      district = 'Ludhiana',
      landArea = 4,
      soilType = 'Alluvial',
      budget = 50000,
      waterAvailability = 'Moderate',
      season = 'Rabi',
      language = 'English',
    } = req.body;

    const ai = getGenAIClient();
    if (!ai) {
      return res.json({
        bestCrop: {
          name: season === 'Kharif' ? 'Paddy (Basmati PB 1121)' : 'High-Yielding Wheat (HD 3086)',
          hindiName: season === 'Kharif' ? 'बासमती धान' : 'गेहूं (HD 3086)',
          suitabilityScore: 94,
          reason: `Ideal match for ${soilType} soil in ${district}, ${state} with ${waterAvailability.toLowerCase()} water access during ${season} season.`,
          expectedInvestment: Math.round(Number(landArea) * 12500),
          estimatedYield: `${(Number(landArea) * 22).toFixed(1)} Quintals (approx. 22 Qtl/Acre)`,
          estimatedRevenue: Math.round(Number(landArea) * 22 * 2350),
          estimatedProfit: Math.round(Number(landArea) * 22 * 2350 - Number(landArea) * 12500),
          roiPercentage: '185%',
          waterRequirement: '4-5 Irrigations throughout season (350-400 mm)',
          harvestDuration: '135 - 145 Days',
          riskLevel: 'Low',
          fertilizerSchedule: [
            { stage: 'Basal (At Sowing)', recommendation: 'DAP 55 kg/acre + MOP 20 kg/acre + Urea 20 kg/acre' },
            { stage: '1st Irrigation (21 DAS)', recommendation: 'Urea 45 kg/acre + Zinc Sulfate 33% @ 5 kg/acre' },
            { stage: '2nd Irrigation (45 DAS)', recommendation: 'Urea 35 kg/acre top dressing' },
          ],
          governmentSchemes: [
            'PM-KISAN (₹6,000/year direct financial support)',
            'Pradhan Mantri Fasal Bima Yojana (PMFBY) subsidized crop insurance @ 1.5% premium',
            'Sub-Mission on Agricultural Mechanization (SMAM) up to 50% subsidy on zero-till drill machines',
          ],
        },
        alternativeCrops: [
          {
            name: 'Mustard (Pusa Bold)',
            hindiName: 'सरसों',
            suitabilityScore: 88,
            expectedInvestment: Math.round(Number(landArea) * 8000),
            estimatedProfit: Math.round(Number(landArea) * 8 * 5650 - Number(landArea) * 8000),
            waterRequirement: 'Low (2 Irrigations only)',
            harvestDuration: '115 - 125 Days',
            keyAdvantage: 'High oil content, lower water consumption, and excellent market prices.',
          },
          {
            name: 'Gram / Chickpea (Desi Chana)',
            hindiName: 'चना',
            suitabilityScore: 82,
            expectedInvestment: Math.round(Number(landArea) * 7500),
            estimatedProfit: Math.round(Number(landArea) * 7 * 5440 - Number(landArea) * 7500),
            waterRequirement: 'Minimal (1-2 Irrigations)',
            harvestDuration: '120 - 130 Days',
            keyAdvantage: 'Fixes atmospheric nitrogen into soil, drastically lowering fertilizer expenses.',
          },
        ],
      });
    }

    const prompt = `You are KrishiMitra's AI Crop Planner.
Evaluate the optimal crop choices for this Indian farmer:
- State: ${state}, District: ${district}
- Land Area: ${landArea} Acres
- Soil Type: ${soilType}
- Total Budget: ₹${budget}
- Water Availability: ${waterAvailability}
- Crop Season: ${season}
- Language: ${language}

Return a valid JSON object matching this structure:
{
  "bestCrop": {
    "name": string,
    "hindiName": string,
    "suitabilityScore": number (80 to 98),
    "reason": string,
    "expectedInvestment": number,
    "estimatedYield": string,
    "estimatedRevenue": number,
    "estimatedProfit": number,
    "roiPercentage": string,
    "waterRequirement": string,
    "harvestDuration": string,
    "riskLevel": "Low" | "Moderate" | "High",
    "fertilizerSchedule": [
      { "stage": string, "recommendation": string }
    ],
    "governmentSchemes": string[]
  },
  "alternativeCrops": [
    {
      "name": string,
      "hindiName": string,
      "suitabilityScore": number,
      "expectedInvestment": number,
      "estimatedProfit": number,
      "waterRequirement": string,
      "harvestDuration": string,
      "keyAdvantage": string
    }
  ]
}`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: prompt,
      config: { responseMimeType: 'application/json' },
    });

    const parsed = JSON.parse(response.text || '{}');
    return res.json(parsed);
  } catch (error: any) {
    console.error('Error generating crop plan:', error);
    return res.status(500).json({ error: 'Failed to generate crop plan', details: error.message });
  }
});

// ---------------- 5. AI VOICE COMPANION ASSISTANT ----------------
app.post('/api/voice-assistant', async (req, res) => {
  try {
    const { transcript, language = 'Hindi', currentCrop = 'Wheat' } = req.body;
    if (!transcript) {
      return res.status(400).json({ error: 'Voice transcript required' });
    }

    const ai = getGenAIClient();
    if (!ai) {
      // Local fallback speech answer
      const lower = transcript.toLowerCase();
      let answer = `किसान भाई, आपके सवाल "${transcript}" के लिए: फसल में उचित नमी बनाए रखें और किसी भी रोग के लक्षण दिखने पर तुरंत पत्ती की फोटो स्कैन करें। हम आपकी पूरी सहायता करेंगे।`;
      if (lower.includes('water') || lower.includes('pani') || lower.includes('sinchai') || lower.includes('irrigate')) {
        answer = `अगली सिंचाई 4 से 5 दिनों में हल्की करें। क्राउन रूट स्टेज में पानी की कमी न होने दें, पर जलभराव से बचें।`;
      } else if (lower.includes('fertilizer') || lower.includes('khad') || lower.includes('urea')) {
        answer = `यूरिया को सिंचाई के बाद हल्की नमी में दें। 45 किलो यूरिया प्रति एकड़ जिंक सल्फेट के साथ मिलाकर देना सबसे उत्तम रहेगा।`;
      } else if (lower.includes('rain') || lower.includes('barish') || lower.includes('mausam') || lower.includes('weather')) {
        answer = `मौसम पूर्वानुमान के अनुसार अगले 48 घंटे मौसम साफ और धूप वाला रहेगा। छिड़काव या खाद देने के लिए यह बहुत अच्छा समय है।`;
      }

      return res.json({
        spokenText: answer,
        displayText: answer,
        suggestedNext: ['सिंचाई कब करें?', 'कौन सा उर्वरक डालें?', 'मंडी भाव क्या है?'],
      });
    }

    const prompt = `You are KrishiMitra's conversational AI Voice Companion for Indian farmers.
The farmer spoke: "${transcript}".
Target language for output: ${language}.
Current crop context: ${currentCrop}.

Guidelines:
1. Speak in a natural, warm, conversational tone as if talking to a respected farmer (e.g. "Kisan Bhai", "Namaste").
2. Keep response concise (maximum 3-4 sentences) so text-to-speech audio remains fast, clear, and easy to listen to in the field.
3. Be direct with numbers, timings, and recommendations.
4. Return a JSON object with:
   - "spokenText": string (clean text without markdown symbols or asterisks, optimized for Text-To-Speech engine)
   - "displayText": string (formatted text with bold points if helpful)
   - "suggestedNext": array of 2-3 short voice follow-ups`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: prompt,
      config: { responseMimeType: 'application/json' },
    });

    const parsed = JSON.parse(response.text || '{}');
    return res.json(parsed);
  } catch (error: any) {
    console.error('Error in voice assistant:', error);
    return res.status(500).json({ error: 'Voice assistant failed', details: error.message });
  }
});

app.get('/api/db-health', async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;

    res.json({
      status: 'ok',
      database: 'connected',
      message: 'PostgreSQL connection successful'
    });
  } catch (error) {
    console.error('Database connection failed:', error);

    res.status(500).json({
      status: 'error',
      database: 'disconnected'
    });
  }
});


// ---------------- AUTHENTICATION ----------------

const getJwtSecret = (): string => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET is not configured');
  }
  return secret;
};

const isProd = process.env.NODE_ENV === 'production';

const cookieOptions = {
  httpOnly: true,
  secure: isProd,
  sameSite: (isProd ? 'none' : 'lax') as 'none' | 'lax',
  path: '/',
};

const createToken = (userId: string) =>
  jwt.sign({ sub: userId }, getJwtSecret(), { expiresIn: '7d' });

const setAuthCookie = (res: express.Response, userId: string) => {
  res.cookie('km_session', createToken(userId), {
    ...cookieOptions,
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
};

// Registration
app.post('/api/auth/register', async (req, res) => {
  try {
    const {
      fullName,
      mobile,
      email,
      password,
      language,
      state,
      district,
      village,
      landArea,
      soilType,
      irrigationSource,
      currentCrop,
      cropStage,
    } = req.body;

    if (
      !fullName?.trim() ||
      !email?.trim() ||
      typeof password !== 'string' ||
      password.length < 8
    ) {
      return res.status(400).json({
        success: false,
        message: 'Name, valid email and password of at least 8 characters are required.',
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists.',
      });
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const user = await prisma.user.create({
      data: {
        email: normalizedEmail,
        passwordHash,
        role: 'FARMER',
        status: 'ACTIVE',
        profile: {
          create: {
            fullName: fullName.trim(),
            mobile: mobile || null,
            language: language || 'hi',
            state: state || null,
            district: district || null,
            village: village || null,
            landArea: Number.isFinite(Number(landArea))
              ? Number(landArea)
              : null,
            soilType: soilType || null,
            irrigation: irrigationSource || null,
            currentCrop: currentCrop || null,
            cropStage: cropStage || null,
          },
        },
      },
      include: { profile: true },
    });

    setAuthCookie(res, user.id);

    return res.status(201).json({
      success: true,
      message: 'Registration successful',
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        profile: user.profile,
      },
    });
  } catch (error) {
    console.error('Registration error:', error);
    return res.status(500).json({
      success: false,
      message: 'Registration failed',
    });
  }
});

// Login
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (
      typeof email !== 'string' ||
      typeof password !== 'string' ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required.',
      });
    }

    const user = await prisma.user.findUnique({
      where: { email: email.trim().toLowerCase() },
      include: { profile: true },
    });

    if (
      !user ||
      user.status !== 'ACTIVE' ||
      !(await bcrypt.compare(password, user.passwordHash))
    ) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    setAuthCookie(res, user.id);

    return res.json({
      success: true,
      message: 'Login successful',
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        profile: user.profile,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({
      success: false,
      message: 'Login failed',
    });
  }
});

// Verify current session
app.get('/api/auth/me', async (req, res) => {
  try {
    const token = req.cookies?.km_session;

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Not authenticated',
      });
    }

    const payload = jwt.verify(token, getJwtSecret());

    if (typeof payload === 'string' || !payload.sub) {
      return res.status(401).json({
        success: false,
        message: 'Invalid session',
      });
    }

    const user = await prisma.user.findUnique({
      where: { id: payload.sub },
      include: { profile: true },
    });

    if (!user || user.status !== 'ACTIVE') {
      res.clearCookie('km_session', cookieOptions);
      return res.status(401).json({
        success: false,
        message: 'Account is unavailable',
      });
    }

    return res.json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        profile: user.profile,
      },
    });
  } catch {
    res.clearCookie('km_session', cookieOptions);
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired session',
    });
  }
});

// Logout
app.post('/api/auth/logout', (_req, res) => {
  res.clearCookie('km_session', cookieOptions);
  return res.json({
    success: true,
    message: 'Logged out successfully',
  });
});


// Update or create the authenticated farmer's profile
app.put('/api/farmer-profile', async (req, res) => {
  try {
    const token = req.cookies?.km_session;

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Not authenticated',
      });
    }

    let userId: string;

    try {
      const payload = jwt.verify(token, getJwtSecret());

      if (
        typeof payload === 'string' ||
        typeof payload.sub !== 'string' ||
        !payload.sub
      ) {
        res.clearCookie('km_session', cookieOptions);
        return res.status(401).json({
          success: false,
          message: 'Invalid session',
        });
      }

      userId = payload.sub;
    } catch {
      res.clearCookie('km_session', cookieOptions);
      return res.status(401).json({
        success: false,
        message: 'Invalid or expired session',
      });
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: { profile: true },
    });

    if (!user || user.status !== 'ACTIVE') {
      res.clearCookie('km_session', cookieOptions);
      return res.status(401).json({
        success: false,
        message: 'Account is unavailable',
      });
    }

    if (user.role !== 'FARMER') {
      return res.status(403).json({
        success: false,
        message: 'Only farmer accounts can update farmer profiles',
      });
    }

    const body = req.body ?? {};

    if (typeof body !== 'object' || Array.isArray(body)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid profile data',
      });
    }

    const profileData: {
      fullName?: string;
      mobile?: string | null;
      state?: string | null;
      district?: string | null;
      village?: string | null;
      landArea?: string | null;
      soilType?: string | null;
      irrigation?: string | null;
      currentCrop?: string | null;
      cropStage?: string | null;
      language?: string | null;
    } = {};

    if (Object.prototype.hasOwnProperty.call(body, 'fullName')) {
      if (
        typeof body.fullName !== 'string' ||
        !body.fullName.trim()
      ) {
        return res.status(400).json({
          success: false,
          message: 'Full name cannot be empty',
        });
      }

      profileData.fullName = body.fullName.trim();
    }

    const stringFields = [
      'mobile',
      'state',
      'district',
      'village',
      'soilType',
      'irrigation',
      'currentCrop',
      'cropStage',
      'language',
    ] as const;

    for (const field of stringFields) {
      if (Object.prototype.hasOwnProperty.call(body, field)) {
        const value = body[field];

        if (value !== null && typeof value !== 'string') {
          return res.status(400).json({
            success: false,
            message: `Invalid value for ${field}`,
          });
        }

        profileData[field] =
          typeof value === 'string' ? value.trim() : null;
      }
    }

    if (Object.prototype.hasOwnProperty.call(body, 'landArea')) {
      const value = body.landArea;

      if (value === null || value === '') {
        profileData.landArea = null;
      } else if (
        (typeof value === 'number' || typeof value === 'string') &&
        Number.isFinite(Number(value)) &&
        Number(value) >= 0
      ) {
        profileData.landArea = String(value).trim();
      } else {
        return res.status(400).json({
          success: false,
          message: 'Land area must be a valid non-negative number',
        });
      }
    }

    if (Object.keys(profileData).length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No profile fields provided',
      });
    }

    if (!user.profile && !profileData.fullName) {
      return res.status(400).json({
        success: false,
        message: 'Full name is required to create a farmer profile',
      });
    }

    const profile = await prisma.farmerProfile.upsert({
      where: { userId: user.id },
      update: profileData,
      create: {
        ...profileData,
        userId: user.id,
        fullName: profileData.fullName!,
      },
    });

    return res.json({
      success: true,
      message: 'Farmer profile updated successfully',
      profile,
    });
  } catch (error) {
    console.error('Farmer profile update error:', error);

    return res.status(500).json({
      success: false,
      message: 'Failed to update farmer profile',
    });
  }
});


app.get('/api/family-members', async (req, res) => {
  try {
    const token = req.cookies?.km_session;
    if (!token) {
      return res.status(401).json({ message: 'Not authenticated' });
    }

    const payload = jwt.verify(token, getJwtSecret()) as jwt.JwtPayload;
    const userId = payload.sub;
    if (!userId) {
      return res.status(401).json({ message: 'Invalid session' });
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, role: true, status: true },
    });

    if (!user || user.status !== 'ACTIVE') {
      return res.status(401).json({ message: 'Invalid account' });
    }
    if (user.role !== 'FARMER') {
      return res.status(403).json({ message: 'Farmer access required' });
    }

    const familyMembers = await prisma.familyMember.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: 'asc' },
    });

    return res.json({ success: true, familyMembers });
  } catch (error) {
    console.error(error);
    return res.status(401).json({ message: 'Authentication failed' });
  }
});

app.post('/api/family-members', async (req, res) => {
  try {
    const token = req.cookies?.km_session;
    if (!token) {
      return res.status(401).json({ message: 'Not authenticated' });
    }

    const payload = jwt.verify(token, getJwtSecret()) as jwt.JwtPayload;
    const userId = payload.sub;
    if (!userId) {
      return res.status(401).json({ message: 'Invalid session' });
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, role: true, status: true },
    });

    if (!user || user.status !== 'ACTIVE') {
      return res.status(401).json({ message: 'Invalid account' });
    }
    if (user.role !== 'FARMER') {
      return res.status(403).json({ message: 'Farmer access required' });
    }

    const body = req.body ?? {};
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const relationship =
      typeof body.relationship === 'string'
        ? body.relationship.trim()
        : typeof body.relation === 'string'
          ? body.relation.trim()
          : '';
    const phone = body.mobile ?? body.phone;
    const mobile = typeof phone === 'string' ? phone.trim() : '';

    if (!name || !relationship) {
      return res.status(400).json({
        message: 'Name and relationship are required',
      });
    }

    const familyMember = await prisma.familyMember.create({
      data: {
        userId: user.id,
        name,
        relationship,
        mobile: mobile || null,
        canViewFarm: body.canViewFarm === true,
        canManageFarm: body.canManageFarm === true,
      },
    });

    return res.status(201).json({ success: true, familyMember });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: 'Failed to save family member',
    });
  }
});


app.get('/api/notifications', async (req, res) => {
  try {
    const token = req.cookies?.km_session;
    if (!token) {
      return res.status(401).json({ message: 'Not authenticated' });
    }

    const payload = jwt.verify(token, getJwtSecret()) as jwt.JwtPayload;
    const userId = payload.sub;
    if (!userId) {
      return res.status(401).json({ message: 'Invalid session' });
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, status: true },
    });

    if (!user || user.status !== 'ACTIVE') {
      return res.status(401).json({ message: 'Invalid account' });
    }

    const notifications = await prisma.notification.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: 'desc' },
    });

    return res.json({
      success: true,
      notifications: notifications.map((item) => ({
        ...item,
        read: item.readAt !== null,
      })),
    });
  } catch (error) {
    console.error('Failed to fetch notifications:', error);
    return res.status(401).json({ message: 'Authentication failed' });
  }
});

app.post('/api/notifications', async (req, res) => {
  try {
    const token = req.cookies?.km_session;
    if (!token) {
      return res.status(401).json({ message: 'Not authenticated' });
    }

    const payload = jwt.verify(token, getJwtSecret()) as jwt.JwtPayload;
    const userId = payload.sub;
    if (!userId) {
      return res.status(401).json({ message: 'Invalid session' });
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, status: true },
    });

    if (!user || user.status !== 'ACTIVE') {
      return res.status(401).json({ message: 'Invalid account' });
    }

    const { title, message, type } = req.body ?? {};

    if (
      typeof title !== 'string' || !title.trim() ||
      typeof message !== 'string' || !message.trim()
    ) {
      return res.status(400).json({
        message: 'Title and message are required',
      });
    }

    const notification = await prisma.notification.create({
      data: {
        userId: user.id,
        title: title.trim(),
        message: message.trim(),
        type: typeof type === 'string' && type.trim()
          ? type.trim()
          : 'GENERAL',
      },
    });

    return res.status(201).json({
      success: true,
      notification: {
        ...notification,
        read: false,
      },
    });
  } catch (error) {
    console.error('Failed to create notification:', error);
    return res.status(500).json({
      message: 'Failed to create notification',
    });
  }
});

app.patch('/api/notifications/:id/read', async (req, res) => {
  try {
    const token = req.cookies?.km_session;
    if (!token) {
      return res.status(401).json({ message: 'Not authenticated' });
    }

    const payload = jwt.verify(token, getJwtSecret()) as jwt.JwtPayload;
    const userId = payload.sub;
    if (!userId) {
      return res.status(401).json({ message: 'Invalid session' });
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, status: true },
    });

    if (!user || user.status !== 'ACTIVE') {
      return res.status(401).json({ message: 'Invalid account' });
    }

    const result = await prisma.notification.updateMany({
      where: {
        id: req.params.id,
        userId: user.id,
      },
      data: { readAt: new Date() },
    });

    if (result.count === 0) {
      return res.status(404).json({
        message: 'Notification not found',
      });
    }

    const notification = await prisma.notification.findFirst({
      where: {
        id: req.params.id,
        userId: user.id,
      },
    });

    return res.json({
      success: true,
      notification: {
        ...notification,
        read: true,
      },
    });
  } catch (error) {
    console.error('Failed to mark notification as read:', error);
    return res.status(500).json({
      message: 'Failed to update notification',
    });
  }
});

app.patch('/api/notifications/read-all', async (req, res) => {
  try {
    const token = req.cookies?.km_session;
    if (!token) {
      return res.status(401).json({ message: 'Not authenticated' });
    }

    const payload = jwt.verify(token, getJwtSecret()) as jwt.JwtPayload;
    const userId = payload.sub;
    if (!userId) {
      return res.status(401).json({ message: 'Invalid session' });
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, status: true },
    });

    if (!user || user.status !== 'ACTIVE') {
      return res.status(401).json({ message: 'Invalid account' });
    }

    await prisma.notification.updateMany({
      where: {
        userId: user.id,
        readAt: null,
      },
      data: { readAt: new Date() },
    });

    return res.json({
      success: true,
      message: 'All notifications marked as read',
    });
  } catch (error) {
    console.error('Failed to mark all notifications as read:', error);
    return res.status(500).json({
      message: 'Failed to update notifications',
    });
  }
});



// ---------------- CROP SCAN API ----------------

// Get scan history for the authenticated farmer
app.get('/api/crop-scans', async (req, res) => {
  try {
    const token = req.cookies?.km_session;

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Not authenticated',
      });
    }

    let payload: string | jwt.JwtPayload;

    try {
      payload = jwt.verify(token, getJwtSecret());
    } catch {
      res.clearCookie('km_session', cookieOptions);
      return res.status(401).json({
        success: false,
        message: 'Invalid or expired session',
      });
    }

    if (
      typeof payload === 'string' ||
      typeof payload.sub !== 'string' ||
      !payload.sub
    ) {
      return res.status(401).json({
        success: false,
        message: 'Invalid session',
      });
    }

    const user = await prisma.user.findUnique({
      where: { id: payload.sub },
    });

    if (!user || user.status !== 'ACTIVE') {
      res.clearCookie('km_session', cookieOptions);
      return res.status(401).json({
        success: false,
        message: 'Account is unavailable',
      });
    }

    if (user.role !== 'FARMER') {
      return res.status(403).json({
        success: false,
        message: 'Farmer account required',
      });
    }

    const scans = await prisma.cropScan.findMany({
      where: { userId: user.id },
      orderBy: { scannedAt: 'desc' },
    });

    const reports = scans.map((scan) => {
      const details =
        scan.result &&
          typeof scan.result === 'object' &&
          !Array.isArray(scan.result)
          ? (scan.result as Record<string, unknown>)
          : {};

      return {
        ...details,
        id: scan.id,
        cropName:
          scan.detectedCrop ??
          (typeof details.cropName === 'string'
            ? details.cropName
            : 'Unknown crop'),
        diseaseName:
          scan.detectedDisease ??
          (typeof details.diseaseName === 'string'
            ? details.diseaseName
            : undefined),
        confidence:
          scan.confidence !== null
            ? Number(scan.confidence)
            : typeof details.confidence === 'number'
              ? details.confidence
              : undefined,
        imageUrl: scan.imageUrl ?? undefined,
        timestamp: scan.scannedAt.toISOString(),
        createdAt: scan.scannedAt.toISOString(),
      };
    });

    return res.json({
      success: true,
      scans: reports,
    });
  } catch (error) {
    console.error('Fetch crop scans error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch crop scans',
    });
  }
});

// Save a crop scan for the authenticated farmer
app.post('/api/crop-scans', async (req, res) => {
  try {
    const token = req.cookies?.km_session;

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Not authenticated',
      });
    }

    let payload: string | jwt.JwtPayload;

    try {
      payload = jwt.verify(token, getJwtSecret());
    } catch {
      res.clearCookie('km_session', cookieOptions);
      return res.status(401).json({
        success: false,
        message: 'Invalid or expired session',
      });
    }

    if (
      typeof payload === 'string' ||
      typeof payload.sub !== 'string' ||
      !payload.sub
    ) {
      return res.status(401).json({
        success: false,
        message: 'Invalid session',
      });
    }

    const user = await prisma.user.findUnique({
      where: { id: payload.sub },
    });

    if (!user || user.status !== 'ACTIVE') {
      res.clearCookie('km_session', cookieOptions);
      return res.status(401).json({
        success: false,
        message: 'Account is unavailable',
      });
    }

    if (user.role !== 'FARMER') {
      return res.status(403).json({
        success: false,
        message: 'Farmer account required',
      });
    }

    const report = req.body;

    if (
      !report ||
      typeof report !== 'object' ||
      Array.isArray(report) ||
      typeof report.cropName !== 'string' ||
      !report.cropName.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: 'A valid crop scan report is required',
      });
    }

    const confidence =
      typeof report.confidence === 'number'
        ? report.confidence
        : typeof report.disease?.confidence === 'number'
          ? report.disease.confidence
          : null;

    if (
      confidence !== null &&
      (!Number.isFinite(confidence) ||
        confidence < 0 ||
        confidence > 100)
    ) {
      return res.status(400).json({
        success: false,
        message: 'Confidence must be between 0 and 100',
      });
    }

    // Keep the full diagnosis and nested AI result as JSON.
    const result = JSON.parse(JSON.stringify(report));

    const scan = await prisma.cropScan.create({
      data: {
        userId: user.id,
        detectedCrop: report.cropName.trim(),
        detectedDisease:
          (typeof report.disease?.name === 'string'
            ? report.disease.name
            : undefined) ??
          (typeof report.diseaseName === 'string'
            ? report.diseaseName
            : null),
        confidence:
          confidence === null
            ? null
            : Number(confidence.toFixed(2)),
        imageUrl:
          typeof report.imageUrl === 'string'
            ? report.imageUrl
            : null,
        recommendations:
          typeof report.aiRecommendation?.summary === 'string'
            ? report.aiRecommendation.summary
            : null,
        result,
      },
    });

    return res.status(201).json({
      success: true,
      message: 'Crop scan saved successfully',
      scan: {
        ...result,
        id: scan.id,
        timestamp: scan.scannedAt.toISOString(),
        createdAt: scan.scannedAt.toISOString(),
      },
    });
  } catch (error) {
    console.error('Save crop scan error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to save crop scan',
    });
  }
});

// Get crop scans for the authenticated farmer
app.get('/api/crop-scans', async (req, res) => {
  try {
    const token = req.cookies?.km_session;

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Not authenticated',
      });
    }

    let userId: string;

    try {
      const payload = jwt.verify(token, getJwtSecret());

      if (typeof payload === 'string' || typeof payload.sub !== 'string') {
        return res.status(401).json({
          success: false,
          message: 'Invalid session',
        });
      }

      userId = payload.sub;
    } catch {
      res.clearCookie('km_session', cookieOptions);
      return res.status(401).json({
        success: false,
        message: 'Invalid or expired session',
      });
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, status: true, role: true },
    });

    if (!user || user.status !== 'ACTIVE' || user.role !== 'FARMER') {
      return res.status(401).json({
        success: false,
        message: 'Account is unavailable',
      });
    }

    const scans = await prisma.cropScan.findMany({
      where: { userId: user.id },
      orderBy: { scannedAt: 'desc' },
    });

    const reports = scans.map((scan) => {
      const details =
        scan.result &&
          typeof scan.result === 'object' &&
          !Array.isArray(scan.result)
          ? (scan.result as Record<string, unknown>)
          : {};

      return {
        ...details,
        id: scan.id,
        timestamp: scan.scannedAt.toISOString(),
        cropName:
          (details.cropName as string | undefined) ??
          scan.detectedCrop ??
          'Unknown crop',
        diseaseName:
          (details.diseaseName as string | undefined) ??
          scan.detectedDisease ??
          undefined,
        confidence:
          scan.confidence === null
            ? details.confidence
            : Number(scan.confidence),
        imageUrl:
          scan.imageUrl ??
          (details.imageUrl as string | undefined),
      };
    });

    return res.json({
      success: true,
      scans: reports,
    });
  } catch (error) {
    console.error('Fetch crop scans error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch crop scans',
    });
  }
});

// Save a crop scan for the authenticated farmer
app.post('/api/crop-scans', async (req, res) => {
  try {
    const token = req.cookies?.km_session;

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Not authenticated',
      });
    }

    let userId: string;

    try {
      const payload = jwt.verify(token, getJwtSecret());

      if (typeof payload === 'string' || typeof payload.sub !== 'string') {
        return res.status(401).json({
          success: false,
          message: 'Invalid session',
        });
      }

      userId = payload.sub;
    } catch {
      res.clearCookie('km_session', cookieOptions);
      return res.status(401).json({
        success: false,
        message: 'Invalid or expired session',
      });
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, status: true, role: true },
    });

    if (!user || user.status !== 'ACTIVE' || user.role !== 'FARMER') {
      return res.status(401).json({
        success: false,
        message: 'Account is unavailable',
      });
    }

    const report = req.body as Record<string, unknown>;

    if (
      !report ||
      typeof report !== 'object' ||
      Array.isArray(report) ||
      typeof report.cropName !== 'string' ||
      !report.cropName.trim() ||
      typeof report.healthScore !== 'number' ||
      !Number.isFinite(report.healthScore)
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid crop scan report',
      });
    }

    if (
      report.confidence !== undefined &&
      (typeof report.confidence !== 'number' ||
        !Number.isFinite(report.confidence) ||
        report.confidence < 0 ||
        report.confidence > 100)
    ) {
      return res.status(400).json({
        success: false,
        message: 'Confidence must be between 0 and 100',
      });
    }

    const rawDate = report.timestamp ?? report.createdAt;
    const scannedAt = rawDate ? new Date(String(rawDate)) : new Date();

    if (Number.isNaN(scannedAt.getTime())) {
      return res.status(400).json({
        success: false,
        message: 'Invalid scan date',
      });
    }

    const disease =
      typeof report.diseaseName === 'string'
        ? report.diseaseName
        : report.disease &&
          typeof report.disease === 'object' &&
          !Array.isArray(report.disease) &&
          typeof (report.disease as Record<string, unknown>).name === 'string'
          ? (report.disease as Record<string, string>).name
          : null;

    const imageUrl =
      typeof report.imageUrl === 'string' ? report.imageUrl : null;

    const aiRecommendation =
      report.aiRecommendation &&
        typeof report.aiRecommendation === 'object' &&
        !Array.isArray(report.aiRecommendation)
        ? (report.aiRecommendation as Record<string, unknown>)
        : null;

    const recommendations =
      typeof aiRecommendation?.summary === 'string'
        ? aiRecommendation.summary
        : null;

    const result = JSON.parse(JSON.stringify(report)) as Prisma.InputJsonValue;

    const scan = await prisma.cropScan.create({
      data: {
        userId: user.id,
        detectedCrop: report.cropName.trim(),
        detectedDisease: disease,
        confidence:
          typeof report.confidence === 'number'
            ? report.confidence
            : null,
        imageUrl,
        recommendations,
        scannedAt,
        result,
      },
    });

    return res.status(201).json({
      success: true,
      message: 'Crop scan saved successfully',
      scan: {
        ...report,
        id: scan.id,
        timestamp: scan.scannedAt.toISOString(),
      },
    });
  } catch (error) {
    console.error('Save crop scan error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to save crop scan',
    });
  }
});


// Get expenses for the authenticated farmer
app.get('/api/expenses', async (req, res) => {
  try {
    const token = req.cookies?.km_session;

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Not authenticated',
      });
    }

    let userId: string;

    try {
      const payload = jwt.verify(token, getJwtSecret());

      if (typeof payload === 'string' || typeof payload.sub !== 'string') {
        return res.status(401).json({
          success: false,
          message: 'Invalid session',
        });
      }

      userId = payload.sub;
    } catch {
      res.clearCookie('km_session', cookieOptions);
      return res.status(401).json({
        success: false,
        message: 'Invalid or expired session',
      });
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, status: true, role: true },
    });

    if (!user || user.status !== 'ACTIVE' || user.role !== 'FARMER') {
      return res.status(401).json({
        success: false,
        message: 'Account is unavailable',
      });
    }

    const expenses = await prisma.expense.findMany({
      where: { userId: user.id },
      orderBy: { spentAt: 'desc' },
    });

    return res.json({
      success: true,
      expenses: expenses.map((expense) => ({
        id: expense.id,
        category: expense.category,
        amount: Number(expense.amount),
        date: expense.spentAt.toISOString(),
        notes: expense.description ?? '',
        cropName: expense.cropName ?? undefined,
      })),
    });
  } catch (error) {
    console.error('Fetch expenses error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch expenses',
    });
  }
});

// Add an expense for the authenticated farmer
app.post('/api/expenses', async (req, res) => {
  try {
    const token = req.cookies?.km_session;

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Not authenticated',
      });
    }

    let userId: string;

    try {
      const payload = jwt.verify(token, getJwtSecret());

      if (typeof payload === 'string' || typeof payload.sub !== 'string') {
        return res.status(401).json({
          success: false,
          message: 'Invalid session',
        });
      }

      userId = payload.sub;
    } catch {
      res.clearCookie('km_session', cookieOptions);
      return res.status(401).json({
        success: false,
        message: 'Invalid or expired session',
      });
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, status: true, role: true },
    });

    if (!user || user.status !== 'ACTIVE' || user.role !== 'FARMER') {
      return res.status(401).json({
        success: false,
        message: 'Account is unavailable',
      });
    }

    const body = req.body;

    if (
      !body ||
      typeof body !== 'object' ||
      typeof body.category !== 'string' ||
      !body.category.trim() ||
      typeof body.amount !== 'number' ||
      !Number.isFinite(body.amount) ||
      body.amount <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: 'A category and a positive amount are required',
      });
    }

    if (
      body.notes !== undefined &&
      typeof body.notes !== 'string'
    ) {
      return res.status(400).json({
        success: false,
        message: 'Notes must be text',
      });
    }

    if (
      body.cropName !== undefined &&
      body.cropName !== null &&
      typeof body.cropName !== 'string'
    ) {
      return res.status(400).json({
        success: false,
        message: 'Crop name must be text',
      });
    }

    const spentAt = body.date ? new Date(body.date) : new Date();

    if (Number.isNaN(spentAt.getTime())) {
      return res.status(400).json({
        success: false,
        message: 'Invalid expense date',
      });
    }

    const expense = await prisma.expense.create({
      data: {
        userId: user.id,
        category: body.category.trim(),
        amount: String(body.amount),
        description: body.notes?.trim() || null,
        cropName: body.cropName?.trim() || null,
        spentAt,
      },
    });

    return res.status(201).json({
      success: true,
      message: 'Expense saved successfully',
      expense: {
        id: expense.id,
        category: expense.category,
        amount: Number(expense.amount),
        date: expense.spentAt.toISOString(),
        notes: expense.description ?? '',
        cropName: expense.cropName ?? undefined,
      },
    });
  } catch (error) {
    console.error('Save expense error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to save expense',
    });
  }
});

const serializeFarmingHistory = (
  item: Prisma.FarmingHistoryGetPayload<{}>
) => ({
  id: item.id,
  date: (item.activityDate ?? item.startDate ?? item.createdAt)
    .toISOString()
    .split('T')[0],
  activityType: item.activityType ?? 'Crop History',
  title: item.title ?? item.cropName ?? 'Farming Record',
  description: item.description ?? '',
  cost: item.cost == null ? undefined : Number(item.cost),
  notes: item.notes ?? '',
  cropName: item.cropName ?? undefined,
  season: item.season ?? undefined,
  year: item.year ?? undefined,
  area: item.area == null ? undefined : Number(item.area),
  yieldQuantity:
    item.yieldQuantity == null ? undefined : Number(item.yieldQuantity),
  yieldUnit: item.yieldUnit ?? undefined,
  startDate: item.startDate?.toISOString(),
  endDate: item.endDate?.toISOString(),
});
app.get('/api/farming-history', async (req, res) => {
  try {
    const token = req.cookies?.km_session;

    if (!token) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    let userId: string;

    try {
      const payload = jwt.verify(token, getJwtSecret()) as {
        sub?: string;
      };

      if (!payload.sub) {
        return res.status(401).json({ error: 'Invalid session' });
      }

      userId = payload.sub;
    } catch {
      return res.status(401).json({ error: 'Invalid session' });
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, role: true, status: true },
    });

    if (!user || user.status !== 'ACTIVE' || user.role !== 'FARMER') {
      return res.status(403).json({ error: 'Access denied' });
    }

    const records = await prisma.farmingHistory.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });

    return res.json({
      success: true,
      historyItems: records.map((item) => serializeFarmingHistory(item)),
    });
  } catch (error) {
    console.error('Fetch farming history error:', error);
    return res.status(500).json({
      error: 'Failed to fetch farming history',
    });
  }
});

app.post('/api/farming-history', async (req, res) => {
  try {
    const token = req.cookies?.km_session;

    if (!token) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    let userId: string;

    try {
      const payload = jwt.verify(token, getJwtSecret()) as {
        sub?: string;
      };

      if (!payload.sub) {
        return res.status(401).json({ error: 'Invalid session' });
      }

      userId = payload.sub;
    } catch {
      return res.status(401).json({ error: 'Invalid session' });
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, role: true, status: true },
    });

    if (!user || user.status !== 'ACTIVE' || user.role !== 'FARMER') {
      return res.status(403).json({ error: 'Access denied' });
    }

    const body = req.body;

    const activityType =
      typeof body.activityType === 'string'
        ? body.activityType.trim()
        : typeof body.category === 'string'
          ? body.category.trim()
          : '';

    const activityDate = new Date(body.date);

    if (
      typeof body.date !== 'string' ||
      Number.isNaN(activityDate.getTime()) ||
      !activityType ||
      typeof body.title !== 'string' ||
      !body.title.trim()
    ) {
      return res.status(400).json({
        error: 'A valid date, activityType, and title are required',
      });
    }

    const record = await prisma.farmingHistory.create({
      data: {
        userId,
        cropName: body.cropName?.trim() || null,
        activityDate,
        activityType,
        title: body.title.trim(),
        description: body.description?.trim() || null,
        cost: body.cost === undefined ? null : String(body.cost),
        notes: body.notes?.trim() || null,
      },
    });
    return res.status(201).json({
      success: true,
      message: 'Farming history saved successfully',
      historyItem: serializeFarmingHistory(record),
    });
  } catch (error) {
    console.error('Save farming history error:', error);
    return res.status(500).json({
      error: 'Failed to save farming history',
    });
  }
});


const serializeCalendarTask = (task: {
  id: string;
  crop: string;
  title: string;
  stage: string;
  dueAt: Date;
  status: string;
  reminderEnabled: boolean;
  category: string;
  description: string | null;
}) => ({
  id: task.id,
  crop: task.crop,
  taskName: task.title,
  stage: task.stage,
  dueDate: task.dueAt.toISOString().split('T')[0],
  completed: task.status === 'COMPLETED',
  reminderEnabled: task.reminderEnabled,
  category: task.category,
  notes: task.description ?? '',
});

// GET: Fetch the logged-in farmer's calendar tasks
app.get('/api/calendar-tasks', async (req, res) => {
  try {
    const token = req.cookies?.km_session;
    if (!token) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    let userId: string;
    try {
      const payload = jwt.verify(token, getJwtSecret()) as { sub?: string };
      if (!payload.sub) {
        return res.status(401).json({ error: 'Invalid session' });
      }
      userId = payload.sub;
    } catch {
      return res.status(401).json({ error: 'Invalid session' });
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, role: true, status: true },
    });

    if (!user || user.status !== 'ACTIVE' || user.role !== 'FARMER') {
      return res.status(403).json({ error: 'Access denied' });
    }

    const tasks = await prisma.calendarTask.findMany({
      where: { userId },
      orderBy: { dueAt: 'asc' },
    });

    return res.json(tasks.map(serializeCalendarTask));
  } catch (error) {
    console.error('Fetch calendar tasks error:', error);
    return res.status(500).json({ error: 'Failed to fetch calendar tasks' });
  }
});

// POST: Create a calendar task
app.post('/api/calendar-tasks', async (req, res) => {
  try {
    const token = req.cookies?.km_session;
    if (!token) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    let userId: string;
    try {
      const payload = jwt.verify(token, getJwtSecret()) as { sub?: string };
      if (!payload.sub) {
        return res.status(401).json({ error: 'Invalid session' });
      }
      userId = payload.sub;
    } catch {
      return res.status(401).json({ error: 'Invalid session' });
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, role: true, status: true },
    });

    if (!user || user.status !== 'ACTIVE' || user.role !== 'FARMER') {
      return res.status(403).json({ error: 'Access denied' });
    }

    const {
      crop,
      taskName,
      stage,
      dueDate,
      completed = false,
      reminderEnabled = false,
      category = 'General',
      notes = '',
    } = req.body ?? {};

    if (
      typeof taskName !== 'string' ||
      !taskName.trim() ||
      typeof dueDate !== 'string' ||
      Number.isNaN(new Date(dueDate).getTime())
    ) {
      return res.status(400).json({
        error: 'A valid taskName and dueDate are required',
      });
    }

    const isCompleted = completed === true;

    const task = await prisma.calendarTask.create({
      data: {
        userId,
        title: taskName.trim(),
        description: typeof notes === 'string' ? notes : '',
        crop: typeof crop === 'string' ? crop : '',
        stage: typeof stage === 'string' ? stage : '',
        category: typeof category === 'string' ? category : 'General',
        reminderEnabled: reminderEnabled === true,
        dueAt: new Date(dueDate),
        status: isCompleted ? 'COMPLETED' : 'PENDING',
        completedAt: isCompleted ? new Date() : null,
      },
    });

    return res.status(201).json(serializeCalendarTask(task));
  } catch (error) {
    console.error('Create calendar task error:', error);
    return res.status(500).json({ error: 'Failed to create calendar task' });
  }
});

// PATCH: Update completion or reminder status
app.patch('/api/calendar-tasks/:id', async (req, res) => {
  try {
    const token = req.cookies?.km_session;
    if (!token) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    let userId: string;
    try {
      const payload = jwt.verify(token, getJwtSecret()) as { sub?: string };
      if (!payload.sub) {
        return res.status(401).json({ error: 'Invalid session' });
      }
      userId = payload.sub;
    } catch {
      return res.status(401).json({ error: 'Invalid session' });
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, role: true, status: true },
    });

    if (!user || user.status !== 'ACTIVE' || user.role !== 'FARMER') {
      return res.status(403).json({ error: 'Access denied' });
    }

    const { completed, reminderEnabled } = req.body ?? {};

    if (
      typeof completed !== 'boolean' &&
      typeof reminderEnabled !== 'boolean'
    ) {
      return res.status(400).json({
        error: 'Provide completed or reminderEnabled as a boolean',
      });
    }

    const existingTask = await prisma.calendarTask.findFirst({
      where: { id: req.params.id, userId },
    });

    if (!existingTask) {
      return res.status(404).json({ error: 'Calendar task not found' });
    }

    const task = await prisma.calendarTask.update({
      where: { id: existingTask.id },
      data: {
        ...(typeof completed === 'boolean'
          ? {
            status: completed ? 'COMPLETED' : 'PENDING',
            completedAt: completed ? new Date() : null,
          }
          : {}),
        ...(typeof reminderEnabled === 'boolean'
          ? { reminderEnabled }
          : {}),
      },
    });

    return res.json(serializeCalendarTask(task));
  } catch (error) {
    console.error('Update calendar task error:', error);
    return res.status(500).json({ error: 'Failed to update calendar task' });
  }
});

app.get("/api/weather", async (req, res) => {
  try {
    const city =
      typeof req.query.city === "string"
        ? req.query.city
        : "Prayagraj";

    const weather = await fetchCurrentWeather(city);

    res.json({
      success: true,
      data: weather,
    });
  } catch (error) {
    console.error("Weather API error:", error);

    res.status(500).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to fetch weather",
    });
  }
});

// ---------------- VITE / SERVER INITIALIZATION ----------------
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`KrishiMitra server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();

