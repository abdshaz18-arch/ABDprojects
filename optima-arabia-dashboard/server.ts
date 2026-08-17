import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

let aiClient: GoogleGenAI | null = null;

function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return null;
  }
  if (!aiClient) {
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// Fallback intelligent domain responder for instant customer answers when API key is missing
function generateKnowledgeBaseAnswer(question: string, context: any): string {
  const q = question.toLowerCase();
  const meta = context?.metadata || {};
  const supplierName = meta.supplier?.name || "Guangxi Progreen Paper Packaging Co., Ltd.";
  const clientName = meta.client?.company || "Optima Arabia Co.";
  const destination = meta.client?.destination || "Riyadh Hub / Dry Port, Saudi Arabia";
  const freightRate = meta.shipping?.seaFreightRatePerCbmUsd || 30.88;
  const leadTime = meta.production?.leadTimeWorkingDays || 25;
  const depositPct = meta.production?.depositRequirementPercent || 50;
  const balancePct = meta.production?.balanceRequirementPercent || 50;
  const currencyCode = context?.currency?.code || "SAR";
  const currencyRate = context?.currency?.rate || 3.75;

  // Question routing
  if (q.includes("moq") || q.includes("minimum order") || q.includes("min order")) {
    return `### Minimum Order Quantity (MOQ)
- **Standard Factory Production**: 10,000 to 50,000 units per size for custom printed or unprinted paper cups.
- **Full Container Load (FCL)**: Recommended for optimal sea freight unit economics. A 40ft High Cube (40HQ) container fits approximately 350,000 to 700,000+ cups depending on the size mix.
- **Trial / Partial Orders**: Flexible order configurations can be grouped across multiple sizes in the Multi-Size Order Builder.`;
  }

  if (q.includes("shipping") || q.includes("freight") || q.includes("transit") || q.includes("port") || q.includes("delivery") || q.includes("time") || q.includes("how long")) {
    return `### Shipping & Transit Information
- **Origin**: Factory in Guangxi / Qinzhou Port, China.
- **Destination**: ${destination}.
- **Sea Freight Tariff**: Fixed at **$${freightRate.toFixed(2)} USD per CBM** (${(freightRate * currencyRate).toFixed(2)} ${currencyCode}/CBM).
- **Estimated Sea Transit**: **30 to 35 calendar days** from ocean vessel departure to customs clearance and arrival at the Riyadh terminal.
- **Production Lead Time**: **${leadTime} working days** from formal deposit receipt and digital artwork sign-off.
- **Total Turnaround**: Approximately **55 to 65 days** from order placement to door delivery.`;
  }

  if (q.includes("payment") || q.includes("deposit") || q.includes("terms") || q.includes("bank") || q.includes("swift")) {
    return `### Payment Terms & Conditions
- **Deposit**: **${depositPct}% T/T Wire Transfer** required upon order confirmation to initiate production and raw material allocation.
- **Balance**: **${balancePct}% T/T Wire Transfer** payable prior to container dispatch and release of original Bill of Lading (B/L).
- **Accepted Currencies**: USD (US Dollars) or ${currencyCode} (converted at ${currencyRate} ${currencyCode}/USD).
- **Payment Method**: Bank telegraphic transfer (T/T) directly to official verified beneficiary account of **${supplierName}**.`;
  }

  if (q.includes("size") || q.includes("oz") || q.includes("spec") || q.includes("dimension") || q.includes("cup") || q.includes("carton") || q.includes("gsm")) {
    return `### Available Paper Cup Specifications
We manufacture 7 audited single-wall hot & cold food-grade paper cup sizes:
1. **3 oz (80ml)**: Top 54mm, Bottom 38mm, Height 53mm | 200g+15PE | 2,500 pcs/ctn (Espresso / Arabic Gahwa / Sampling)
2. **4 oz (110ml)**: Top 62mm, Bottom 45mm, Height 60mm | 210g+15PE | 1,000 pcs/ctn (Double Espresso / Cortado)
3. **7 oz (200ml)**: Top 73mm, Bottom 51mm, Height 79mm | 210g+15PE | 1,000 pcs/ctn (Office Water & Tea)
4. **8 oz (240ml)**: Top 80mm, Bottom 56mm, Height 92mm | 230g+18PE | 1,000 pcs/ctn (Standard Coffee / Flat White / Cappuccino)
5. **9 oz (270ml)**: Top 77mm, Bottom 53mm, Height 95mm | 230g+18PE | 1,000 pcs/ctn (Regular Coffee & Karak Tea)
6. **12 oz (360ml)**: Top 90mm, Bottom 60mm, Height 110mm | 260g+18PE | 1,000 pcs/ctn (Latte / Americano / Large Tea)
7. **16 oz (480ml)**: Top 90mm, Bottom 60mm, Height 135mm | 280g+18PE | 1,000 pcs/ctn (Iced Beverages / Jumbo Coffee)
8. **22 oz (650ml)**: Top 90mm, Bottom 60mm, Height 168mm | 300g+18PE | 500 pcs/ctn (Smoothies / Shakes)

All cups feature 100% virgin food-grade paper pulp with single PE waterproof barrier and heat-sealed seams.`;
  }

  if (q.includes("container") || q.includes("cbm") || q.includes("40hq") || q.includes("20ft") || q.includes("40ft")) {
    return `### Container Volume & Packing Efficiency
- **20ft General Purpose (20GP)**: Usable capacity ~28.0 CBM (approx. 280-320 cartons).
- **40ft High Cube (40HQ)**: Usable capacity ~68.0 CBM (approx. 720-850 cartons).
- **Optimal Order**: The 350,000-unit mixed specification order (50,000 pcs of each 7 primary sizes) totals **41.35 CBM** (approx. 60.8% of a 40HQ container), leaving room for additional palletized goods or bulk replenishment.`;
  }

  if (q.includes("quality") || q.includes("food grade") || q.includes("certif") || q.includes("fda") || q.includes("leak") || q.includes("paper")) {
    return `### Quality Assurance & Food-Grade Certifications
- **Raw Materials**: 100% virgin wood pulp paperboard with food-grade PE (Polyethylene) internal coating.
- **Certifications**: FDA compliant, LFGB food-contact safe, ISO9001 certified manufacturing, and FSC certified sustainable forestry sourcing.
- **Temperature Tolerance**: Safe for boiling hot coffee, tea, and chilled iced drinks (0°C to 100°C) with zero leakage or seam warping.
- **Printing**: High-precision flexographic food-grade odorless ink with high color vibrancy.`;
  }

  if (q.includes("quote") || q.includes("current") || q.includes("order") || q.includes("price") || q.includes("cost") || q.includes("total")) {
    if (context?.currentOrder) {
      const ord = context.currentOrder;
      return `### Live Order Summary
- **Total Cups**: ${ord.totalQuantity?.toLocaleString()} pcs across ${ord.totalCartons?.toLocaleString()} cartons
- **Total Volume**: ${ord.totalCbm?.toFixed(2)} CBM (${ord.container40hqPercent?.toFixed(1)}% of a 40HQ container)
- **Gross Weight**: ${ord.totalWeightKg?.toFixed(1)} kg
- **Factory Subtotal (Ex-Works)**: ${ord.totalSubtotalLocal?.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${currencyCode} ($${ord.totalSubtotalUsd?.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USD)
- **Sea Freight to ${destination}**: ${ord.totalShippingLocal?.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${currencyCode} ($${ord.totalShippingUsd?.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USD)
- **Total Landed Cost**: **${ord.totalLandedLocal?.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${currencyCode}** ($${ord.totalLandedUsd?.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USD)
- **Landed Unit Cost**: **${ord.overallUnitCostLocal?.toFixed(4)} ${currencyCode} / cup** ($${ord.overallUnitCostUsd?.toFixed(4)} USD)

*To confirm this quotation or adjust quantities, you can export a pro-forma invoice PDF/summary or adjust your order items on the main dashboard.*`;
    }
  }

  // General helpful fallback
  return `### Hello! How can I assist with your paper cup procurement today?
I am **PUCH AI**, your dedicated procurement and logistics intelligence assistant for **${supplierName}** and **${clientName}**. I can help you with:
- **Specifications & Sizes**: Technical dimensions, GSM paper weight, and carton counts for 3oz to 22oz cups.
- **Live Quotations**: Unit pricing, Ex-Works subtotal, and landed cost in SAR or USD.
- **Sea Freight & Logistics**: CBM calculations, container fit (20GP / 40HQ), transit times, and door delivery to Riyadh.
- **Commercial Terms**: Payment milestones (50% deposit / 50% balance), lead times (25 working days), and custom printing.

Feel free to ask any question or click one of the suggested prompts below!`;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "10mb" }));

  // Health check endpoint
  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok", aiEnabled: Boolean(process.env.GEMINI_API_KEY) });
  });

  // Chat API endpoint
  app.post("/api/chat", async (req, res) => {
    try {
      const { messages, currentOrder, metadata, currency } = req.body;

      if (!Array.isArray(messages) || messages.length === 0) {
        return res.status(400).json({ error: "Messages array is required" });
      }

      const lastUserMessage = messages[messages.length - 1]?.content || "";
      const ai = getAiClient();

      if (!ai) {
        // Safe fallback without API key: return high-quality domain knowledge response
        const fallbackText = generateKnowledgeBaseAnswer(lastUserMessage, { currentOrder, metadata, currency });
        return res.json({
          reply: fallbackText,
          provider: "knowledge_base",
        });
      }

      // Build rich system instruction with factory domain knowledge and live order context
      const systemInstruction = `You are PUCH AI, the Expert Procurement & Logistics Assistant for Optima Arabia Co. and Guangxi Progreen Paper Packaging Co., Ltd.
You specialize in single-wall paper cups manufacturing, technical specifications, sea freight tariffs, CBM container loading, dual-currency landed cost calculations (SAR / USD), and pro-forma invoice inquiries. Always identify yourself as PUCH AI when introducing yourself.

Key Knowledge Base:
- Supplier: ${metadata?.supplier?.name || "Guangxi Progreen Paper Packaging Co., Ltd."}
- Client: ${metadata?.client?.company || "Optima Arabia Co."}
- Destination: ${metadata?.client?.destination || "Riyadh Hub / Dry Port, Saudi Arabia"}
- Sea Freight Tariff: $${metadata?.shipping?.seaFreightRatePerCbmUsd || 30.88} USD / CBM
- Production Lead Time: ${metadata?.production?.leadTimeWorkingDays || 25} working days
- Sea Transit Time: ${metadata?.shipping?.transitTimeDaysMin || 30}-${metadata?.shipping?.transitTimeDaysMax || 35} calendar days
- Payment Terms: ${metadata?.production?.depositRequirementPercent || 50}% T/T deposit to start production, ${metadata?.production?.balanceRequirementPercent || 50}% T/T balance before ocean dispatch
- Active Currency: ${currency?.name || "Saudi Riyal"} (${currency?.code || "SAR"}), Exchange rate: 1 USD = ${currency?.rate || 3.75} ${currency?.code || "SAR"}

Current Active Order State on Screen:
${
  currentOrder
    ? `- Total Quantity: ${currentOrder.totalQuantity?.toLocaleString()} cups
- Total Cartons: ${currentOrder.totalCartons}
- Total CBM: ${currentOrder.totalCbm?.toFixed(3)} m³
- Total Weight: ${currentOrder.totalWeightKg?.toFixed(1)} kg
- Container 40HQ Utilization: ${currentOrder.container40hqPercent?.toFixed(1)}%
- Factory Subtotal: ${currentOrder.totalSubtotalLocal?.toFixed(2)} ${currency?.code} ($${currentOrder.totalSubtotalUsd?.toFixed(2)} USD)
- Freight Cost: ${currentOrder.totalShippingLocal?.toFixed(2)} ${currency?.code} ($${currentOrder.totalShippingUsd?.toFixed(2)} USD)
- Total Landed Cost: ${currentOrder.totalLandedLocal?.toFixed(2)} ${currency?.code} ($${currentOrder.totalLandedUsd?.toFixed(2)} USD)
- Unit Landed Cost: ${currentOrder.overallUnitCostLocal?.toFixed(4)} ${currency?.code} / cup ($${currentOrder.overallUnitCostUsd?.toFixed(4)} USD)`
    : "No active order loaded."
}

Available Sizes Catalog:
- 3oz (80ml): 54x38x53mm, 200g+15PE, 2,500 pcs/ctn (Arabic Gahwa / Espresso)
- 4oz (110ml): 62x45x60mm, 210g+15PE, 1,000 pcs/ctn (Double Espresso / Cortado)
- 7oz (200ml): 73x51x79mm, 210g+15PE, 1,000 pcs/ctn (Water / Tea)
- 8oz (240ml): 80x56x92mm, 230g+18PE, 1,000 pcs/ctn (Standard Coffee / Flat White)
- 9oz (270ml): 77x53x95mm, 230g+18PE, 1,000 pcs/ctn (Regular Coffee / Tea)
- 12oz (360ml): 90x60x110mm, 260g+18PE, 1,000 pcs/ctn (Latte / Large Coffee)
- 16oz (480ml): 90x60x135mm, 280g+18PE, 1,000 pcs/ctn (Iced Drinks / Jumbo)
- 22oz (650ml): 90x60x168mm, 300g+18PE, 500 pcs/ctn (Smoothies / Shakes)

Guidelines:
1. Provide accurate, professional, concise, and helpful answers formatted in clean Markdown.
2. If the user asks about cost or quantities, reference the live active order and show both SAR and USD.
3. Keep tone courteous, professional, and procurement-focused.
4. When relevant, suggest actionable next steps (e.g. adjusting quantities in the builder, exporting a pro-forma quote, or checking container fit).`;

      // Format conversation history for Gemini
      const contents = messages.map((m: any) => ({
        role: m.role === "assistant" ? "model" : "user",
        parts: [{ text: m.content }],
      }));

      const response = await ai.models.generateContent({
        model: "gemini-3.7-flash",
        contents: contents,
        config: {
          systemInstruction,
          temperature: 0.7,
        },
      });

      const replyText = response.text || generateKnowledgeBaseAnswer(lastUserMessage, { currentOrder, metadata, currency });

      return res.json({
        reply: replyText,
        provider: "gemini",
      });
    } catch (err: any) {
      console.error("Gemini API error:", err);
      // If error occurs, fall back to knowledge base answer gracefully
      const fallbackText = generateKnowledgeBaseAnswer(req.body?.messages?.slice(-1)?.[0]?.content || "", req.body);
      return res.json({
        reply: fallbackText,
        provider: "knowledge_base_fallback",
        errorNote: err.message,
      });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
