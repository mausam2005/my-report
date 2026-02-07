
"use server";

import {
  explainLabReport,
  type ExplainLabReportOutput,
} from "@/ai/flows/explain-lab-report";
import {
  identifyPotentialHealthConcerns,
  type IdentifyPotentialHealthConcernsOutput,
} from "@/ai/flows/identify-potential-health-concerns";
import {
  recommendDoctorSpecialty,
  type RecommendDoctorSpecialtyOutput,
} from "@/ai/flows/recommend-doctor-specialty";
import {
  generateFollowUpReminders,
  type GenerateFollowUpRemindersOutput,
} from "@/ai/flows/generate-follow-up-reminders";
import {
  extractHealthTrends,
  type ExtractHealthTrendsOutput,
} from "@/ai/flows/extract-health-trends";

type AnalysisResult = {
  explanation: ExplainLabReportOutput;
  concerns: IdentifyPotentialHealthConcernsOutput;
  recommendation: RecommendDoctorSpecialtyOutput;
  reminders: GenerateFollowUpRemindersOutput;
  trends: ExtractHealthTrendsOutput;
};

type ErrorResult = {
  error: string;
};

export async function analyzeLabReport(
  reportImageDataUri: string
): Promise<AnalysisResult | ErrorResult> {
  try {
    const [explanation, concerns, recommendation, reminders, trends] = await Promise.all([
      explainLabReport({ reportImage: reportImageDataUri }),
      identifyPotentialHealthConcerns({ reportImage: reportImageDataUri }),
      recommendDoctorSpecialty({ reportImage: reportImageDataUri }),
      generateFollowUpReminders({ reportImage: reportImageDataUri }),
      extractHealthTrends({ reportImage: reportImageDataUri }),
    ]);

    return {
      explanation,
      concerns,
      recommendation,
      reminders,
      trends,
    };
  } catch (error) {
    console.error("AI analysis failed:", error);
    return {
      error:
        "Failed to analyze the report. The AI service may be temporarily unavailable.",
    };
  }
}
