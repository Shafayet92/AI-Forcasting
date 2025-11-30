import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult, ForecastDataPoint, InventoryItem, TrendAnalysisResult, GroundingSource } from '../types';

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const fileToGenerativePart = async (file: File) => {
  const base64EncodedData = await new Promise<string>((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve((reader.result as string).split(',')[1]);
    reader.readAsDataURL(file);
  });
  return {
    inlineData: { data: base64EncodedData, mimeType: file.type },
  };
};

// Helper to robustly extract and parse JSON from model responses that might contain conversational text
const cleanAndParseJSON = (text: string): any => {
    try {
        // 1. Try parsing as-is (fast path)
        return JSON.parse(text);
    } catch (e) {
        // 2. Fallback: Extract JSON substring
        // Find the first occurence of '{' or '['
        const firstOpenBrace = text.indexOf('{');
        const firstOpenBracket = text.indexOf('[');
        
        let startIndex = -1;
        let isObject = true;

        if (firstOpenBrace !== -1 && (firstOpenBracket === -1 || firstOpenBrace < firstOpenBracket)) {
            startIndex = firstOpenBrace;
            isObject = true;
        } else if (firstOpenBracket !== -1) {
            startIndex = firstOpenBracket;
            isObject = false;
        }

        if (startIndex === -1) {
            throw new Error("No JSON structure found in response.");
        }

        // Find the last occurence of the corresponding closing character
        const closeChar = isObject ? '}' : ']';
        const endIndex = text.lastIndexOf(closeChar);

        if (endIndex === -1 || endIndex <= startIndex) {
            throw new Error("Incomplete JSON structure in response.");
        }

        const jsonString = text.substring(startIndex, endIndex + 1);
        try {
            return JSON.parse(jsonString);
        } catch (parseError) {
            console.error("Extraction failed:", jsonString);
            throw new Error("Extracted text is not valid JSON.");
        }
    }
};

export const analyzeInventoryFile = async (
  files: File[],
  userLocation: { latitude: number; longitude: number } | null
): Promise<AnalysisResult> => {
  const model = 'gemini-2.5-flash';
  
  const contentParts: any[] = [];
  
  for (const file of files) {
    if (file.type.startsWith('image/')) {
      const imagePart = await fileToGenerativePart(file);
      contentParts.push(imagePart);
      contentParts.push({ text: `[Attachment: ${file.name}] Analyze this inventory image.` });
    } else {
      const textContent = await file.text();
      contentParts.push({ text: `[Attachment: ${file.name}] Analyze the following inventory data:\n\n${textContent}` });
    }
  }
  
  const locationString = userLocation ? `${userLocation.latitude}, ${userLocation.longitude}` : "the user's current location";

  const prompt = `
    Act as an expert inventory management, financial, and logistics analyst. Analyze the provided inventory data from all attached files combined.

    1. **Data Handling:** Combine data from all files. If the input contains historical records, extract ONLY the *most recent* entry for each unique item.
    2. **Item Extraction & Smart Market Pulse (CRITICAL):** 
       For each unique item, extract and generate the following:
       - **ItemName**: Name of the item.
       - **Quantity**: Current quantity on hand (number).
       - **Provider**: Supplier name.
       - **MarketPrice**: Use Google Search to find the current average **Retail Price** for this item (or similar). Format as currency (e.g., "$120.00").
       - **TotalValue**: Calculate (Quantity * MarketPrice numeric value). Format as currency (e.g., "$1,200.00").
       - **StockStatus**: Analyze the quantity. Classify as "Critical Low", "Low", "Optimal", or "Overstock" based on typical business logic for the item type.
       - **AiInsight**: Search for news, competitor moves, or trends about this product (e.g., "New model releasing next month", "Price dropping due to oversupply", "High seasonal demand"). Provide a concise strategic insight.
    3. **Logistics & Weather Integration:** 
       - Use Google Search to find the **current weather forecast** for ${locationString} and major regional logistics hubs.
       - **EstimatedArrival**: Calculate arrival date adding standard shipping times PLUS specific delays for storms, snow, or extreme heat.
       - **PotentialDelay**: Explicitly state if weather is a factor (e.g., "Delay likely: Heavy snow in distribution hub").
    4. **Financial Summary:** Calculate the sum of all 'TotalValue' figures to get a 'totalInventoryValue'.
    5. **Summary:** Provide a concise executive summary covering financial health, inventory risks, and weather impacts.
    6. **Output Format:** Return ONLY a raw JSON object. Do not include any conversational text, preamble, or markdown formatting.
       Structure: { 
         "summary": string, 
         "totalInventoryValue": string,
         "items": [{ 
           "itemName": string, 
           "quantity": number, 
           "provider": string, 
           "estimatedArrival": string, 
           "potentialDelay": string,
           "marketPrice": string, 
           "totalValue": string, 
           "stockStatus": string, 
           "aiInsight": string 
         }] 
       }.
  `;
  contentParts.push({ text: prompt });

  const response = await ai.models.generateContent({
    model,
    contents: { parts: contentParts },
    config: {
        tools: [{ googleSearch: {} }, { googleMaps: {} }],
        toolConfig: userLocation ? {
            retrievalConfig: {
                latLng: userLocation
            }
        } : undefined
    }
  });

  const groundingMetadata = response.candidates?.[0]?.groundingMetadata;
  const sources: GroundingSource[] = [];
  if (groundingMetadata?.groundingChunks) {
    for (const chunk of groundingMetadata.groundingChunks) {
      if (chunk.web) {
        sources.push({ uri: chunk.web.uri, title: chunk.web.title, type: 'web' });
      } else if (chunk.maps) {
        sources.push({ uri: chunk.maps.uri, title: chunk.maps.title, type: 'maps' });
      }
    }
  }

  try {
    const parsedJson = cleanAndParseJSON(response.text);
    return { ...parsedJson, sources };
  } catch (error) {
    console.error("Failed to parse JSON from model response:", response.text, error);
    throw new Error("The AI returned an invalid data structure. Please try again.");
  }
};

export const generateForecast = async (
    items: InventoryItem[], 
    files: File[], 
    userLocation: { latitude: number; longitude: number } | null
): Promise<ForecastDataPoint[]> => {
    const model = 'gemini-2.5-flash';
    
    const simpleItems = items.map(i => ({ name: i.itemName, qty: i.quantity, cat: 'General' }));
    const locationString = userLocation ? `Lat: ${userLocation.latitude}, Long: ${userLocation.longitude}` : "Unknown Location";
    
    const prompt = `
      Act as a data scientist specializing in supply chain forecasting.
      
      **Context:**
      1. **Inventory Snapshot:** ${JSON.stringify(simpleItems)}
      2. **Raw Source Files:** Provided below (Attachments).
      3. **Date:** ${new Date().toLocaleDateString()}
      4. **Location:** ${locationString}

      **Task:** Generate a monthly demand forecast for the next 6 months based on ALL provided files.

      **Analysis Logic:**
      1. **History & Velocity:** Analyze the Raw Source Files for dates. If stock decreases over time (comparing older logs to newer logs), calculate sales velocity.
      2. **Weather & Seasonality (CRITICAL):** 
         - Use your knowledge of weather patterns for ${locationString} over the next 6 months.
         - **Adjust Demand:** If the items are weather-sensitive (e.g., umbrellas, cold meds, seasonal clothes), increase/decrease demand based on the likely weather (e.g., "Demand spikes in Month 3 due to rainy season").
      3. **Simulation:** If no history exists, simulate a realistic curve based on item type and weather seasonality.
      
      **Output:**
      Return ONLY a JSON array. No conversational text.
      Structure: [{ "month": "Month Year", "forecastedDemand": number, "trend": "string description including weather reasoning" }]
    `;

    const contents: any[] = [];
    
    for (const file of files) {
        if (file.type.startsWith('image/')) {
            contents.push(await fileToGenerativePart(file));
            contents.push({ text: `Raw source image (${file.name}) for historical analysis.` });
        } else {
            const textContent = await file.text();
            contents.push({ text: `*** RAW SOURCE FILE CONTENT (${file.name}) ***\n\n${textContent}\n\n*** END RAW CONTENT ***` });
        }
    }
    
    contents.push({ text: prompt });

    const response = await ai.models.generateContent({
        model,
        contents: { parts: contents },
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.ARRAY,
                items: {
                    type: Type.OBJECT,
                    properties: {
                        month: { type: Type.STRING },
                        forecastedDemand: { type: Type.NUMBER },
                        trend: { type: Type.STRING },
                    },
                    required: ["month", "forecastedDemand", "trend"]
                }
            }
        }
    });

    try {
        return cleanAndParseJSON(response.text);
    } catch (error) {
        console.error("Failed to parse JSON from forecast response:", response.text, error);
        throw new Error("The AI returned an invalid data structure for the forecast. Please try again.");
    }
};

export const generateTrendForecast = async (
  productName: string,
  startYear: number,
  endYear: number,
  location?: string,
  context?: string
): Promise<TrendAnalysisResult> => {
    // Use gemini-3-pro-preview for complex reasoning tasks like trend analysis and strategy
    const model = 'gemini-3-pro-preview'; 
    const locationContext = location ? ` in the region of "${location}"` : '';
    const additionalContext = context ? `\nAdditional Context/Scenario to Consider: "${context}"` : '';
    
    const prompt = `
      Act as a Senior Strategy Consultant and Data Scientist. You are tasked with creating a comprehensive market trend analysis and future forecast for the product: "${productName}"${locationContext}.${additionalContext}

      **Constraint:** You must return PURE JSON. No markdown formatting (like \`\`\`json), no preamble, no conversational filler.

      **Step 1: Historical Reconstruction (Web Search Required)**
      - Determine the product's market inception or relevance start date.
      - Analyze the actual market interest/demand from ${startYear} (or inception) to ${new Date().getFullYear()}.
      - Normalize this data into a "demandIndex" (0-100 scale), where 100 represents peak popularity in the analyzed period.
      - **IMPORTANT:** "year" must be an integer (e.g., 2024), not a decimal.

      **Step 2: Predictive Forecasting**
      - Forecast demand from ${new Date().getFullYear()} to ${endYear}.
      - Apply principles of seasonality, market saturation, and technological displacement.
      - Ensure the transition from historical data to forecast data is smooth (continuous curve).
      - **IMPORTANT:** "year" must be an integer (e.g., 2025), not a decimal.

      **Step 3: Strategic Analysis**
      - **Key Drivers:** Identify 3-5 specific factors (regulations, tech, culture) driving these trends. Cite specific events/stats if possible.
      - **Competitive Landscape:** Identify top competitors and their strategic positioning.
      - **SWOT:** Provide a data-backed SWOT analysis. Avoid generic statements; use insights derived from the search results.

      **Output Structure (Strict JSON):**
      {
        "summary": "Executive summary of the trend trajectory and major findings (max 3 sentences).",
        "historicalData": [{ "year": number, "demandIndex": number }], 
        "forecastData": [{ "year": number, "demandIndex": number }],
        "detailedAnalysis": {
          "swot": {
            "strengths": ["string", "string"],
            "weaknesses": ["string", "string"],
            "opportunities": ["string", "string"],
            "threats": ["string", "string"]
          },
          "keyDrivers": ["string", "string", "string"],
          "competitiveLandscape": "string (paragraph)"
        }
      }
    `;

    const response = await ai.models.generateContent({
        model,
        contents: prompt,
        config: {
            tools: [{ googleSearch: {} }],
        }
    });

    const groundingMetadata = response.candidates?.[0]?.groundingMetadata;
    const sources: GroundingSource[] = [];
    if (groundingMetadata?.groundingChunks) {
        for (const chunk of groundingMetadata.groundingChunks) {
            if (chunk.web) {
                sources.push({ uri: chunk.web.uri, title: chunk.web.title, type: 'web' });
            }
        }
    }

    try {
        const parsedJson = cleanAndParseJSON(response.text);
        return { ...parsedJson, sources };
    } catch (error) {
        console.error("Failed to parse JSON from model response:", response.text, error);
        throw new Error("The AI returned an invalid data structure. Please try again.");
    }
};