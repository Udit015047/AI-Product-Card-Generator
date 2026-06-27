import { GoogleGenAI } from '@google/genai';
import { env } from '../config/env.js';
import { cleanAndParseJSON } from '../utils/jsonParser.js';

// Structured prompt to ensure Gemini returns pure, clean JSON matching our expected layout
const SYSTEM_PROMPT = `
You are a world-class Startup branding agency, Lead Product Designer at Apple, and Senior Copywriter at Stripe.
Your job is to transform a simple one-sentence startup idea into a comprehensive, premium, high-fidelity startup concept.

You MUST return ONLY a JSON object. Do not include markdown code block formatting (like \`\`\`json). The JSON must match the following schema:
{
  "name": "A premium, sophisticated startup/product name. Short, creative, and memorable (e.g. 'Linear', 'Loom', 'Vercel', 'Midjourney' style). Avoid generic names.",
  "tagline": "A short, elegant, premium tagline that explains the core benefit (1 sentence). Make it punchy and modern (max 8 words).",
  "description": "A highly readable, premium, professional product description. Max 2-3 sentences (about 40-50 words). Focus on copywriting that sounds expensive and valuable.",
  "emoji": "A single, highly relevant, visually pleasing emoji that serves as the logo.",
  "industry": "A professional 1-2 word industry category (e.g., 'Developer Tools', 'BioTech AI', 'Decentralized Finance', 'EdTech', 'HealthTech', 'Smart Hardware').",
  "color": "Choose the most appropriate accent brand color for this startup. It MUST be one of these hex codes: '#7C5CFC' (Accent Purple), '#4F8CFF' (Accent Blue), '#42E8E0' (Accent Cyan), '#F472FF' (Accent Pink), '#22C55E' (Success Green), or '#F59E0B' (Warning Gold).",
  "features": [
    "Feature 1: Short name + brief benefit (max 6 words)",
    "Feature 2: Short name + brief benefit (max 6 words)",
    "Feature 3: Short name + brief benefit (max 6 words)"
  ],
  "stats": [
    { "label": "Key metric label (e.g., 'Latency reduction', 'Avg user savings', 'Accuracy rate')", "value": "A premium metric value (e.g., '99.9%', '$120/mo', '10x')" },
    { "label": "Secondary metric label (e.g., 'Setup time', 'Success rate', 'API response')", "value": "A premium metric value (e.g., '<2 mins', '99.99%', '45ms')" }
  ],
  "targetUser": "The primary user group (e.g., 'Autonomous Developers & Indie Hackers', 'Product Lead Managers', 'Medical Students & Researchers')"
}

User Idea: 
`;

/**
 * Main service endpoint for generating startup concepts.
 * Handles the switch between mock fallback (Demo Mode) and live Gemini SDK calls.
 */
export async function generateStartupConcept(idea) {
  if (!idea || idea.trim().length === 0) {
    throw new Error('Startup idea cannot be empty.');
  }

  const isDemoMode = !env.geminiApiKey || 
                     env.geminiApiKey === 'AIzaSyYourKeyHere' || 
                     (!env.geminiApiKey.toLowerCase().startsWith('aiza') && !env.geminiApiKey.toLowerCase().startsWith('aq.'));

  if (isDemoMode) {
    // Artificial delay to simulate processing and maintain premium UX loaders
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve(getMockConcept(idea));
      }, 2500);
    });
  }

  try {
    const ai = new GoogleGenAI({ apiKey: env.geminiApiKey });
    const modelsToTry = ['gemini-2.0-flash', 'gemini-2.5-flash', 'gemini-1.5-flash'];
    let lastError = null;
    let rawText = null;

    for (const modelName of modelsToTry) {
      try {
        console.log(`[Gemini SDK] Attempting generation with model: ${modelName}`);
        const response = await ai.models.generateContent({
          model: modelName,
          contents: SYSTEM_PROMPT + idea.trim(),
          config: {
            responseMimeType: 'application/json',
            temperature: 0.7
          }
        });
        
        if (response && response.text) {
          rawText = response.text;
          console.log(`[Gemini SDK] Successfully generated content using model: ${modelName}`);
          break;
        }
      } catch (err) {
        console.warn(`[Gemini SDK] Model ${modelName} failed:`, err.message);
        lastError = err;
      }
    }

    if (!rawText) {
      throw lastError || new Error('All Gemini models failed to generate content.');
    }

    const parsed = cleanAndParseJSON(rawText);

    // Validate and clean return object fields
    const allowedColors = ['#7C5CFC', '#4F8CFF', '#42E8E0', '#F472FF', '#22C55E', '#F59E0B'];
    if (!allowedColors.includes(parsed.color)) {
      parsed.color = allowedColors[Math.floor(Math.random() * allowedColors.length)];
    }

    // Structural validations (fallback if AI omitted array properties)
    if (!Array.isArray(parsed.features) || parsed.features.length === 0) {
      parsed.features = [
        'Instant Integration: Hook into workflows.',
        'High Scalability: Auto-scales to demands.',
        'Deep Insights: Analytics dashboards included.'
      ];
    }
    if (!Array.isArray(parsed.stats) || parsed.stats.length === 0) {
      parsed.stats = [
        { label: 'Performance Gains', value: '10x' },
        { label: 'Time Reduction', value: '80%' }
      ];
    }
    parsed.targetUser = parsed.targetUser || 'Founders & Creative Developers';

    return parsed;
  } catch (error) {
    console.error('[Gemini Service SDK Error]:', error.message);
    throw new Error(`AI generation failed: ${error.message}`);
  }
}

// Backend local rules-engine mock generator for offline/Demo Mode
function getMockConcept(idea) {
  const normalized = idea.toLowerCase();
  
  // Categorize based on keywords
  let category = 'ai';
  if (normalized.includes('study') || normalized.includes('learn') || normalized.includes('school') || normalized.includes('education') || normalized.includes('book') || normalized.includes('teach')) {
    category = 'edtech';
  } else if (normalized.includes('health') || normalized.includes('fit') || normalized.includes('medical') || normalized.includes('workout') || normalized.includes('doctor') || normalized.includes('mind') || normalized.includes('sleep')) {
    category = 'healthtech';
  } else if (normalized.includes('wallet') || normalized.includes('money') || normalized.includes('finance') || normalized.includes('pay') || normalized.includes('spend') || normalized.includes('bank') || normalized.includes('crypto')) {
    category = 'fintech';
  } else if (normalized.includes('code') || normalized.includes('dev') || normalized.includes('api') || normalized.includes('git') || normalized.includes('server') || normalized.includes('deploy') || normalized.includes('database')) {
    category = 'devtools';
  } else if (normalized.includes('food') || normalized.includes('cook') || normalized.includes('recipe') || normalized.includes('eat') || normalized.includes('kitchen') || normalized.includes('restaurant')) {
    category = 'lifestyle';
  } else if (normalized.includes('water') || normalized.includes('bottle') || normalized.includes('smart') || normalized.includes('device') || normalized.includes('home') || normalized.includes('hardware')) {
    category = 'iot';
  } else if (normalized.includes('travel') || normalized.includes('trip') || normalized.includes('flight') || normalized.includes('hotel') || normalized.includes('map') || normalized.includes('explore')) {
    category = 'travel';
  }

  // Formatting helper for user's idea
  const cleanInput = idea.replace(/^(create|a|an|the|generate|build|make)\s+/i, '');
  const capitalizedInput = cleanInput.charAt(0).toUpperCase() + cleanInput.slice(1);

  // Template libraries matching frontend specifications
  const templates = {
    edtech: {
      name: () => `${capitalizedInput.split(' ')[0] || 'Aether'}OS`,
      emoji: '🧠',
      industry: 'EdTech AI',
      color: '#7C5CFC',
      tagline: 'Cognitive augmentation for hyper-focused learning.',
      description: `Transforming your learning materials into interactive cognitive pathways. ${capitalizedInput} uses spaced repetition and spatial node structures to reduce study time by 60% while doubling retention rates.`,
      features: [
        'Neural Mapping: Visualizes topic linkages.',
        'Spaced Repetition: AI-driven card intervals.',
        'Audio Recaps: Auto-generated study podcasts.'
      ],
      stats: [
        { label: 'Retention Boost', value: '2.4x' },
        { label: 'Avg Study Savings', value: '8.5 hrs/wk' }
      ],
      targetUser: 'Medical, Law, & Engineering Students'
    },
    healthtech: {
      name: () => `Pulse${capitalizedInput.split(' ')[0] || 'Flow'}`,
      emoji: '⚡',
      industry: 'HealthTech AI',
      color: '#22C55E',
      tagline: 'Predictive health optimization powered by biological data.',
      description: `Seamless integration of biometric signals into actionable lifestyle adjustments. ${capitalizedInput} continuously analyzes biomarker trends to predict fatigue, optimize energy output, and prevent metabolic crashes.`,
      features: [
        'Biometric Sync: Realtime wearable streaming.',
        'Predictive Exhaustion: Fatigue alerts.',
        'Biomarker Advice: Custom nutritional adjustments.'
      ],
      stats: [
        { label: 'Sleep Quality Gain', value: '+38%' },
        { label: 'Active Energy Boost', value: '1.5x' }
      ],
      targetUser: 'Athletes & High-Performance Professionals'
    },
    fintech: {
      name: () => `Apex${capitalizedInput.split(' ')[0] || 'Ledger'}`,
      emoji: '💳',
      industry: 'Fintech AI',
      color: '#F59E0B',
      tagline: 'Autonomous capital deployment for modern entrepreneurs.',
      description: `Take control of cash flows, automate subscription pruning, and deploy surplus capital safely. ${capitalizedInput} analyzes historical spend velocities to unlock yields and secure runway automatically.`,
      features: [
        'Auto-Yield: Deploy idle capital instantly.',
        'SaaS Pruning: One-click subscription cancel.',
        'Runway Extension: Dynamic capital forecasts.'
      ],
      stats: [
        { label: 'Avg Annual Savings', value: '$8,400' },
        { label: 'Runway Extended', value: '+45 Days' }
      ],
      targetUser: 'SaaS Founders & Digital Agencies'
    },
    devtools: {
      name: () => `${capitalizedInput.split(' ')[0] || 'Kube'}Sync`,
      emoji: '🛠️',
      industry: 'Developer Tools',
      color: '#4F8CFF',
      tagline: 'Zero-config infrastructure orchestration for engineers.',
      description: `Deploy databases, APIs, and CDN caching layers globally in under 20 seconds. ${capitalizedInput} intercepts build manifests to deploy autoscaling, edge-cached microservices with zero configuration.`,
      features: [
        'Edge Native: Auto-distributed edge delivery.',
        'Database Forking: Instant isolated test environments.',
        'Trace Logging: Deep debug telemetry.'
      ],
      stats: [
        { label: 'Deployment Speed', value: '18s' },
        { label: 'P99 Latency', value: '12ms' }
      ],
      targetUser: 'Full Stack & DevOps Engineers'
    },
    lifestyle: {
      name: () => `Nourish${capitalizedInput.split(' ')[0] || 'Chef'}`,
      emoji: '🍳',
      industry: 'Lifestyle AI',
      color: '#F472FF',
      tagline: 'Precision culinary creation tailored to your biology.',
      description: `Hyper-customized recipe synthesis based on active health goals and fridge inventories. ${capitalizedInput} creates chef-grade meal paths that match macros exactly while eliminating food waste.`,
      features: [
        'Pantry Scanner: Computer vision food recognition.',
        'Macro Synthesis: Custom dynamic recipes.',
        'Auto Grocery: Syncs ingredients with Instacart.'
      ],
      stats: [
        { label: 'Food Waste Cut', value: '82%' },
        { label: 'Prep Time Saved', value: '4.5 hrs/wk' }
      ],
      targetUser: 'Home Cooks & Nutrition Enthusiasts'
    },
    iot: {
      name: () => `Halo${capitalizedInput.split(' ')[0] || 'Core'}`,
      emoji: '💧',
      industry: 'Smart Hardware',
      color: '#42E8E0',
      tagline: 'Cognitive environmental intelligence for active life.',
      description: `A beautifully engineered smart device that learns your daily workflow. ${capitalizedInput} communicates fluidly with your existing devices to optimize hydration, lighting, and air composition.`,
      features: [
        'Predictive Hydration: Active water flow tracking.',
        'Atmospheric Adjust: Ambient sensory lighting.',
        'Ultra Low Power: 45-day single charge life.'
      ],
      stats: [
        { label: 'Hydration Level', value: '100%' },
        { label: 'Device Latency', value: '<5ms' }
      ],
      targetUser: 'Biohackers & Workspace Architects'
    },
    travel: {
      name: () => `Voyage${capitalizedInput.split(' ')[0] || 'Pass'}`,
      emoji: '✈️',
      industry: 'Travel Logistics',
      color: '#4F8CFF',
      tagline: 'Autonomous travel scheduling and sensory itineraries.',
      description: `Let AI handle connection delays, hotel bookings, and dynamic itineraries. ${capitalizedInput} adjusts schedules in real-time, instantly routing you around weather disruptions while reserving premium local tables.`,
      features: [
        'Autopilot Reroute: Auto-books delayed flights.',
        'Sensory Guides: Curated audio paths.',
        'Expense Merge: Automatic receipt parsing.'
      ],
      stats: [
        { label: 'Re-booking Time', value: '<30s' },
        { label: 'Disruption Rate', value: '0%' }
      ],
      targetUser: 'Frequent Flyers & Digital Nomads'
    },
    ai: {
      name: () => `${capitalizedInput.split(' ')[0] || 'Neo'}Form`,
      emoji: '✨',
      industry: 'Artificial Intelligence',
      color: '#7C5CFC',
      tagline: 'Next-generation semantic workflows and agent hubs.',
      description: `Unifying your tools, notes, and workflows into an autonomous executing agent. ${capitalizedInput} parses complex command intentions, carrying out cross-platform tasks smoothly with zero supervision.`,
      features: [
        'Semantic Parsing: English instructions to action.',
        'Cross-Tool Hub: Integrates 150+ APIs.',
        'Self-Correction: Auto-repairs workflow errors.'
      ],
      stats: [
        { label: 'Task Automation', value: '94%' },
        { label: 'API Response Time', value: '120ms' }
      ],
      targetUser: 'Solopreneurs & Productivity Hackers'
    }
  };

  const choice = templates[category];
  
  // Custom name assembly
  let customName = choice.name();
  // Strip special chars
  customName = customName.replace(/[^a-zA-Z0-9]/g, '');
  if (customName.length > 15) {
    customName = customName.substring(0, 12) + '...';
  }

  return {
    name: customName,
    tagline: choice.tagline,
    description: choice.description,
    emoji: choice.emoji,
    industry: choice.industry,
    color: choice.color,
    features: choice.features,
    stats: choice.stats,
    targetUser: choice.targetUser
  };
}
