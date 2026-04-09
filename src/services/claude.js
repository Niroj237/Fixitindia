// Claude AI Service — CivicAI image analysis
// Calls Claude API to detect civic issues from photos
// SDG 11 — Sustainable Cities: AI-powered issue detection

const CLAUDE_API_KEY = import.meta.env.VITE_CLAUDE_API_KEY;

const SYSTEM_PROMPT = `You are CivicAI, an expert civic issue detector for Indian cities. 
Analyze the image and respond ONLY in raw JSON with no markdown:
{
  "category": "one of [Pothole, Garbage Dump, Broken Streetlight, Open Drain, Damaged Road, Waterlogging, Other]",
  "severity": "one of [Low, Medium, High, Critical]",
  "description": "2-sentence description of the issue",
  "emoji": "single relevant emoji",
  "urgency": "one sentence explaining why this needs immediate attention",
  "sdg": "most relevant SDG number from [3, 6, 9, 11, 16]",
  "confidence": "percentage 0-100"
}
If no clear civic issue visible, use category Other with Low severity.`;

export async function analyzeImage(base64Image) {
    // Strip the data URL prefix if present
    const imageData = base64Image.includes("base64,")
        ? base64Image.split("base64,")[1]
        : base64Image;

    try {
        const response = await fetch("https://api.anthropic.com/v1/messages", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "x-api-key": CLAUDE_API_KEY,
                "anthropic-version": "2023-06-01",
                "anthropic-dangerous-direct-browser-access": "true",
            },
            body: JSON.stringify({
                model: "claude-sonnet-4-20250514",
                max_tokens: 1024,
                messages: [
                    {
                        role: "user",
                        content: [
                            {
                                type: "image",
                                source: {
                                    type: "base64",
                                    media_type: "image/jpeg",
                                    data: imageData,
                                },
                            },
                            {
                                type: "text",
                                text: SYSTEM_PROMPT,
                            },
                        ],
                    },
                ],
            }),
        });

        if (!response.ok) {
            throw new Error(`Claude API error: ${response.status}`);
        }

        const data = await response.json();
        const text = data.content[0].text;

        // Parse the JSON response (handle possible markdown wrapping)
        let cleaned = text.trim();
        if (cleaned.startsWith("```")) {
            cleaned = cleaned.replace(/```json?\n?/g, "").replace(/```/g, "").trim();
        }

        const result = JSON.parse(cleaned);

        return {
            category: result.category || "Other",
            severity: result.severity || "Medium",
            description: result.description || "Civic issue detected.",
            emoji: result.emoji || "📋",
            urgency: result.urgency || "This issue needs attention.",
            sdg: String(result.sdg || "11"),
            confidence: Number(result.confidence) || 50,
        };
    } catch (error) {
        console.error("CivicAI Analysis Error:", error);
        // Return fallback analysis
        return {
            category: "Other",
            severity: "Medium",
            description: "Unable to analyze automatically. Please describe the issue manually.",
            emoji: "📋",
            urgency: "Please review and categorize this issue.",
            sdg: "11",
            confidence: 0,
        };
    }
}
