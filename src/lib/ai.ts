export interface SurveyInput {
  motivationType: string;
  goalOrientation: string;
  feedbackTiming: string;
  feedbackFormat: string;
  experienceRanking: string[];
  rhythmPreference: string;
}

export interface GeneratedConfig {
  narrativeType: "adventure" | "garden" | "dashboard";
  feedbackStyle: "instant" | "batch";
  feedbackFormat: "visual" | "numeric";
  difficultyCurve: number[];
  showLeaderboard: boolean;
  colorTheme: "warm" | "cool" | "neutral";
}

/**
 * Call OpenRouter API to generate a personalized experience configuration
 * based on the participant's preference survey responses.
 */
export async function generateExperienceConfig(
  survey: SurveyInput
): Promise<GeneratedConfig> {
  const prompt = `You are a work design AI engine for a psychology experiment. Based on a participant's preference profile, generate a personalized work experience configuration.

Participant preference profile:
- Motivation type: ${survey.motivationType} (competitive = likes leaderboards/rankings; self-improvement = likes personal progress tracking)
- Goal orientation: ${survey.goalOrientation} (accuracy = prefers zero mistakes; speed = prefers fast completion)
- Feedback timing: ${survey.feedbackTiming} (instant = after every task; batch = summary every 5 tasks)
- Feedback format: ${survey.feedbackFormat} (visual = charts/animations; numeric = numbers/percentages)
- Experience preference ranking: ${JSON.stringify(survey.experienceRanking)} (ordered from most to least preferred)
- Rhythm preference: ${survey.rhythmPreference} (wave = likes building intensity with peaks; steady = prefers consistent pace)

Generate a JSON configuration with these exact fields:
- narrativeType: Choose from "adventure", "garden", or "dashboard". Pick the top-ranked experience from their preferences.
- feedbackStyle: "instant" or "batch" based on their feedbackTiming preference.
- feedbackFormat: "visual" or "numeric" based on their feedbackFormat preference.
- difficultyCurve: An array of exactly 50 integers (each 1, 2, or 3) representing task difficulty. For "wave" rhythm: start easy (mostly 1s), build up through 2s, peak around position 30-35 with 3s, then cool down. For "steady": distribute 1s, 2s, and 3s evenly throughout. Total should be approximately 17 each of 1, 2, and 3.
- showLeaderboard: true if motivationType is "competitive", false otherwise.
- colorTheme: "cool" for adventure, "warm" for garden, "neutral" for dashboard.

Respond ONLY with valid JSON, no markdown, no explanation.`;

  const apiKey = process.env.OPENROUTER_API_KEY || "";
  const model = process.env.OPENROUTER_MODEL || "anthropic/claude-sonnet-4";

  try {
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "HTTP-Referer": process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
        "X-Title": "Generative Work Design Experiment",
      },
      body: JSON.stringify({
        model,
        max_tokens: 1000,
        messages: [{ role: "user", content: prompt }],
      }),
    });

    if (!response.ok) {
      console.error("OpenRouter API error:", response.status, await response.text());
      return buildFallbackConfig(survey);
    }

    const data = await response.json();
    const text = data.choices?.[0]?.message?.content || "";
    const cleaned = text.replace(/```json\n?|```\n?/g, "").trim();

    const config = JSON.parse(cleaned) as GeneratedConfig;

    // Validate fields
    if (!["adventure", "garden", "dashboard"].includes(config.narrativeType)) {
      config.narrativeType =
        (survey.experienceRanking[0] as GeneratedConfig["narrativeType"]) || "adventure";
    }
    if (config.difficultyCurve?.length !== 50) {
      config.difficultyCurve = generateFallbackCurve(survey.rhythmPreference);
    }
    return config;
  } catch (err) {
    console.error("AI generation failed, using fallback:", err);
    return buildFallbackConfig(survey);
  }
}

function buildFallbackConfig(survey: SurveyInput): GeneratedConfig {
  return {
    narrativeType:
      (survey.experienceRanking[0] as GeneratedConfig["narrativeType"]) || "adventure",
    feedbackStyle: survey.feedbackTiming === "instant" ? "instant" : "batch",
    feedbackFormat: survey.feedbackFormat === "visual" ? "visual" : "numeric",
    difficultyCurve: generateFallbackCurve(survey.rhythmPreference),
    showLeaderboard: survey.motivationType === "competitive",
    colorTheme:
      survey.experienceRanking[0] === "garden"
        ? "warm"
        : survey.experienceRanking[0] === "dashboard"
          ? "neutral"
          : "cool",
  };
}

function generateFallbackCurve(rhythm: string): number[] {
  if (rhythm === "wave") {
    return [
      1,1,1,1,1, 1,1,2,1,1,
      2,1,2,2,1, 2,2,2,2,2,
      2,2,3,2,3, 2,3,3,2,3,
      3,3,3,3,3, 3,3,2,3,2,
      2,2,2,1,2, 1,1,2,1,1,
    ];
  }
  return [
    2,1,2,3,1, 2,1,3,2,1,
    2,3,1,2,2, 1,3,2,1,2,
    3,1,2,2,3, 1,2,1,3,2,
    2,1,3,2,1, 2,3,1,2,2,
    1,3,2,1,2, 3,1,2,2,1,
  ];
}
