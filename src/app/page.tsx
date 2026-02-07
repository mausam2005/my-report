"use client";

import React, { useState } from "react";
import Image from "next/image";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  AlertTriangle,
  FileText,
  Stethoscope,
  Bell,
  LineChart as LineChartIcon,
  Upload,
  Languages,
  ExternalLink,
  ShieldCheck,
} from "lucide-react";

import type { ExplainLabReportOutput } from "@/ai/flows/explain-lab-report";
import type { IdentifyPotentialHealthConcernsOutput } from "@/ai/flows/identify-potential-health-concerns";
import type { RecommendDoctorSpecialtyOutput } from "@/ai/flows/recommend-doctor-specialty";
import type { GenerateFollowUpRemindersOutput } from "@/ai/flows/generate-follow-up-reminders";
import type { ExtractHealthTrendsOutput } from "@/ai/flows/extract-health-trends";

import { analyzeLabReport } from "@/app/actions";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Skeleton } from "@/components/ui/skeleton";
import { Logo } from "@/components/icons";
import { TrendsChart } from "@/components/trends-chart";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { PlaceHolderImages } from "@/lib/placeholder-images";

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ACCEPTED_IMAGE_TYPES = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
];

const formSchema = z.object({
  reportImage: z
    .any()
    .refine((file) => file, "Please upload an image of your lab report.")
    .refine((file) => file?.size <= MAX_FILE_SIZE, `Max file size is 5MB.`)
    .refine(
      (file) => ACCEPTED_IMAGE_TYPES.includes(file?.type),
      ".jpg, .jpeg, .png and .webp files are accepted."
    ),
});

type AnalysisResult = {
  explanation: ExplainLabReportOutput;
  concerns: IdentifyPotentialHealthConcernsOutput;
  recommendation: RecommendDoctorSpecialtyOutput;
  reminders: GenerateFollowUpRemindersOutput;
  trends: ExtractHealthTrendsOutput;
};

type Language = "english" | "hindi" | "bengali";

const translations = {
  header: {
    english: "HealthWise Report",
    hindi: "हेल्थवाइज़ रिपोर्ट",
    bengali: "হেলথওয়াইজ রিপোর্ট",
  },
  title: {
    english: "Analyze Your Lab Report",
    hindi: "अपनी लैब रिपोर्ट का विश्लेषण करें",
    bengali: "আপনার ল্যাব রিপোর্টের বিশ্লেষণ করুন",
  },
  description: {
    english:
      "Upload an image of your lab report to get a simplified explanation, potential health concerns, and a doctor recommendation.",
    hindi:
      "एक सरल व्याख्या, संभावित स्वास्थ्य चिंताएं, और डॉक्टर की सिफारिश प्राप्त करने के लिए अपनी लैब रिपोर्ट की एक छवि अपलोड करें।",
    bengali:
      "একটি সরলীকৃত ব্যাখ্যা, সম্ভাব্য স্বাস্থ্য উদ্বেগ এবং ডাক্তারের সুপারিশ পেতে আপনার ল্যাব রিপোর্টের একটি ছবি আপলোড করুন।",
  },
  formLabel: {
    english: "Upload Lab Report Image",
    hindi: "लैब रिपोर्ट छवि अपलोड करें",
    bengali: "ল্যাব রিপোর্ট চিত্র আপলোড করুন",
  },
  imagePreview: {
    english: "Image Preview:",
    hindi: "छवि पूर्वावलोकन:",
    bengali: "চিত্রের পূর্বরূপ:",
  },
  analyzingButton: {
    english: "Analyzing...",
    hindi: "विश्लेषण हो रहा है...",
    bengali: "বিশ্লেষণ করা হচ্ছে...",
  },
  analyzeButton: {
    english: "Analyze Report",
    hindi: "रिपोर्ट का विश्लेषण करें",
    bengali: "রিপোর্ট বিশ্লেষণ করুন",
  },
  analysisTitle: {
    english: "Your Health Report Analysis",
    hindi: "आपकी स्वास्थ्य रिपोर्ट का विश्लेषण",
    bengali: "আপনার স্বাস্থ্য রিপোর্ট বিশ্লেষণ",
  },
  explanationTitle: {
    english: "Simplified Explanation",
    hindi: "सरल व्याख्या",
    bengali: "সরলীকৃত ব্যাখ্যা",
  },
  concernsTitle: {
    english: "Potential Health Concerns",
    hindi: "संभावित स्वास्थ्य चिंताएं",
    bengali: "সম্ভাব্য স্বাস্থ্য উদ্বেগ",
  },
  recommendationTitle: {
    english: "Doctor Recommendation",
    hindi: "डॉक्टर की सिफारिश",
    bengali: "ডাক্তারের সুপারিশ",
  },
  trendsTitle: {
    english: "Health Trends",
    hindi: "स्वास्थ्य रुझान",
    bengali: "স্বাস্থ্য প্রবণতা",
  },
  remindersTitle: {
    english: "Follow-up Reminders",
    hindi: "फॉलो-अप अनुस्मारक",
    bengali: "ফলো-আপ অনুস্মারক",
  },
  uploadForReminders: {
    english: "Upload a report to see personalized follow-up reminders.",
    hindi: "व्यक्तिगत फॉलो-अप अनुस्मारक देखने के लिए एक रिपोर्ट अपलोड करें।",
    bengali: "ব্যক্তিগতকৃত ফলো-আপ অনুস্মারক দেখতে একটি রিপোর্ট আপলোড করুন।",
  },
  disclaimerTitle: {
    english: "Disclaimer",
    hindi: "अस्वीकरण",
    bengali: "দাবিত্যাগ",
  },
  disclaimerText: {
    english:
      "This information is for educational purposes only and is not a medical diagnosis. Please consult a qualified doctor for any health concerns.",
    hindi:
      "यह जानकारी केवल शैक्षिक उद्देश्यों के लिए है और यह कोई चिकित्सा निदान नहीं है। कृपया किसी भी स्वास्थ्य चिंता के लिए एक योग्य चिकित्सक से परामर्श करें।",
    bengali:
      "এই তথ্য শুধুমাত্র শিক্ষামূলক উদ্দেশ্যে এবং এটি একটি মেডিকেল ডায়াগনোসিস নয়। কোনো স্বাস্থ্য উদ্বেগের জন্য অনুগ্রহ করে একজন যোগ্য ডাক্তারের সাথে পরামর্শ করুন।",
  },
  language: {
    english: "Language",
    hindi: "भाषा",
    bengali: "ভাষা",
  },
  english: {
    english: "English",
    hindi: "अंग्रेजी",
    bengali: "ইংরেজি",
  },
  hindi: {
    english: "Hindi",
    hindi: "हिन्दी",
    bengali: "হিন্দি",
  },
  bengali: {
    english: "Bengali",
    hindi: "বंगाली",
    bengali: "বাংলা",
  },
  govtSchemesTitle: {
    english: "Government Health Schemes",
    hindi: "सरकारी स्वास्थ्य योजनाएं",
    bengali: "সরকারি স্বাস্থ্য প্রকল্পগুলি",
  },
  govtSchemesDesc: {
    english: "Access Indian government health portals and schemes like Ayushman Bharat.",
    hindi: "आयुष्मान भारत जैसे भारतीय सरकारी स्वास्थ्य पोर्टलों और योजनाओं तक पहुंचें।",
    bengali: "আয়ুষ্মান ভারতের মতো ভারতীয় সরকারি স্বাস্থ্য পোর্টাল এবং প্রকল্পগুলি অ্যাক্সেস করুন।",
  },
  viewSchemesButton: {
    english: "View Schemes",
    hindi: "योजनाएं देखें",
    bengali: "প্রকল্পগুলি দেখুন",
  },
};

export default function Home() {
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [language, setLanguage] = useState<Language>("english");
  const { toast } = useToast();
  const heroImage = PlaceHolderImages.find((p) => p.id === "medical-hero");

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      reportImage: undefined,
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    setAnalysis(null);
    const file = values.reportImage;
    if (!file) return;

    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onloadend = async () => {
      const base64data = reader.result as string;
      try {
        const result = await analyzeLabReport(base64data);
        if ("error" in result) {
          throw new Error(result.error);
        }
        setAnalysis(result);
      } catch (error) {
        toast({
          variant: "destructive",
          title: "Analysis Failed",
          description:
            error instanceof Error
              ? error.message
              : "An unknown error occurred.",
        });
      } finally {
        setIsLoading(false);
      }
    };
    reader.onerror = (error) => {
      console.error("Error reading file:", error);
      toast({
        variant: "destructive",
        title: "File Read Error",
        description: "Could not read the uploaded file.",
      });
      setIsLoading(false);
    };
  }

  return (
    <div className="min-h-screen w-full bg-slate-50 dark:bg-background">
      <header className="sticky top-0 z-10 border-b bg-background/80 backdrop-blur-sm">
        <div className="container mx-auto flex h-16 max-w-7xl items-center justify-between p-4 sm:p-6 lg:p-8">
          <div className="flex items-center gap-3">
            <Logo className="h-8 w-8 text-primary" />
            <h1 className="font-headline text-xl font-bold text-foreground">
              {translations.header[language]}
            </h1>
          </div>
          <div className="flex items-center gap-4">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline">
                  <Languages className="mr-2 h-4 w-4" />
                  {translations.language[language]}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => setLanguage("english")}>
                  {translations.english[language]}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setLanguage("hindi")}>
                  {translations.hindi[language]}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setLanguage("bengali")}>
                  {translations.bengali[language]}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>

      <main className="container mx-auto max-w-7xl p-4 sm:p-6 lg:p-8">
        <div className="relative mb-8 h-56 w-full overflow-hidden rounded-xl md:h-72">
          {heroImage && (
            <Image
              src={heroImage.imageUrl}
              alt={heroImage.description}
              fill
              className="object-cover"
              data-ai-hint={heroImage.imageHint}
              priority
            />
          )}
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/50 p-4 text-center">
            <h2 className="text-3xl font-bold text-white md:text-5xl">
              {translations.title[language]}
            </h2>
            <p className="mt-2 max-w-2xl text-lg text-slate-200">
              {translations.description[language]}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <Card className="shadow-lg">
              <CardContent className="p-6">
                <Form {...form}>
                  <form
                    onSubmit={form.handleSubmit(onSubmit)}
                    className="space-y-6"
                  >
                    <FormField
                      control={form.control}
                      name="reportImage"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-base font-semibold">
                            {translations.formLabel[language]}
                          </FormLabel>
                          <FormControl>
                            <div className="relative flex items-center gap-4 rounded-lg border-2 border-dashed border-input p-4">
                              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                                <Upload className="h-6 w-6 text-primary" />
                              </div>
                              <div className="flex-1">
                                <Input
                                  type="file"
                                  accept="image/*"
                                  className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                                  onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    if (file) {
                                      field.onChange(file);
                                      const reader = new FileReader();
                                      reader.onloadend = () => {
                                        setImagePreview(
                                          reader.result as string
                                        );
                                      };
                                      reader.readAsDataURL(file);
                                    }
                                  }}
                                />
                                <p className="text-sm text-foreground">
                                  Click to upload or drag and drop
                                </p>
                                <p className="text-xs text-muted-foreground">
                                  PNG, JPG, WEBP up to 5MB
                                </p>
                              </div>
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    {imagePreview && (
                      <div className="mt-4">
                        <p className="mb-2 text-sm font-medium text-foreground">
                          {translations.imagePreview[language]}
                        </p>
                        <img
                          src={imagePreview}
                          alt="Lab report preview"
                          className="max-h-60 rounded-md border"
                        />
                      </div>
                    )}
                    <Button
                      type="submit"
                      disabled={isLoading}
                      size="lg"
                      className="w-full sm:w-auto"
                    >
                      {isLoading
                        ? translations.analyzingButton[language]
                        : translations.analyzeButton[language]}
                    </Button>
                  </form>
                </Form>
              </CardContent>
            </Card>

            {isLoading && (
              <Card className="mt-8 shadow-lg">
                <CardHeader>
                  <Skeleton className="h-8 w-3/4" />
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-2">
                    <Skeleton className="h-6 w-1/4" />
                    <Skeleton className="h-20 w-full" />
                  </div>
                  <div className="space-y-2">
                    <Skeleton className="h-6 w-1/4" />
                    <Skeleton className="h-16 w-full" />
                  </div>
                  <div className="space-y-2">
                    <Skeleton className="h-6 w-1/4" />
                    <Skeleton className="h-12 w-full" />
                  </div>
                </CardContent>
              </Card>
            )}

            {analysis && (
              <Card className="mt-8 animate-in fade-in duration-500 shadow-lg">
                <CardHeader>
                  <CardTitle className="text-2xl">
                    {translations.analysisTitle[language]}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <Accordion
                    type="single"
                    collapsible
                    className="w-full"
                    defaultValue="explanation"
                  >
                    <AccordionItem value="explanation">
                      <AccordionTrigger className="text-lg font-semibold">
                        <div className="flex items-center gap-3">
                          <FileText className="h-5 w-5 text-primary" />
                          {translations.explanationTitle[language]}
                        </div>
                      </AccordionTrigger>
                      <AccordionContent className="prose prose-sm max-w-none space-y-4 pt-2 text-muted-foreground">
                        {analysis.explanation.explanation[language]
                          .split("\n")
                          .map((line, i) => (
                            <p key={i}>{line}</p>
                          ))}
                      </AccordionContent>
                    </AccordionItem>
                    <AccordionItem value="concerns">
                      <AccordionTrigger className="text-lg font-semibold">
                        <div className="flex items-center gap-3">
                          <AlertTriangle className="h-5 w-5 text-destructive" />
                          {translations.concernsTitle[language]}
                        </div>
                      </AccordionTrigger>
                      <AccordionContent className="prose prose-sm max-w-none pt-2 text-muted-foreground">
                        {analysis.concerns.potentialHealthConcerns[language]
                          .split("\n")
                          .map((line, i) => (
                            <p key={i}>{line}</p>
                          ))}
                      </AccordionContent>
                    </AccordionItem>
                    <AccordionItem value="recommendation">
                      <AccordionTrigger className="text-lg font-semibold">
                        <div className="flex items-center gap-3">
                          <Stethoscope className="h-5 w-5 text-primary" />
                          {translations.recommendationTitle[language]}
                        </div>
                      </AccordionTrigger>
                      <AccordionContent className="pt-2">
                        <h4 className="font-semibold text-foreground">
                          {analysis.recommendation.specialty[language]}
                        </h4>
                        <p className="mt-1 text-muted-foreground">
                          {analysis.recommendation.reason[language]}
                        </p>
                      </AccordionContent>
                    </AccordionItem>
                  </Accordion>
                </CardContent>
              </Card>
            )}
          </div>

          <aside className="space-y-8">
            <Card className="shadow-lg border-primary/20 bg-primary/5">
              <CardHeader className="flex-row items-center gap-3 space-y-0">
                <ShieldCheck className="h-6 w-6 text-primary" />
                <CardTitle className="text-lg">
                  {translations.govtSchemesTitle[language]}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  {translations.govtSchemesDesc[language]}
                </p>
                <Button 
                  variant="default" 
                  className="w-full gap-2"
                  asChild
                >
                  <a href="https://pmjay.gov.in/" target="_blank" rel="noopener noreferrer">
                    {translations.viewSchemesButton[language]}
                    <ExternalLink className="h-4 w-4" />
                  </a>
                </Button>
              </CardContent>
            </Card>

            <Card className="shadow-lg">
              <CardHeader className="flex-row items-center gap-3 space-y-0">
                <LineChartIcon className="h-6 w-6 text-primary" />
                <CardTitle>{translations.trendsTitle[language]}</CardTitle>
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <div className="h-[250px] w-full">
                    <Skeleton className="h-full w-full" />
                  </div>
                ) : (
                  <TrendsChart data={analysis?.trends ?? null} />
                )}
              </CardContent>
            </Card>
            <Card className="shadow-lg">
              <CardHeader className="flex-row items-center gap-3 space-y-0">
                <Bell className="h-6 w-6 text-primary" />
                <CardTitle>{translations.remindersTitle[language]}</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground">
                {isLoading && (
                  <div className="space-y-4">
                    <Skeleton className="h-4 w-5/6" />
                    <Skeleton className="h-4 w-4/6" />
                  </div>
                )}
                {analysis && (
                  <div className="space-y-4">
                    {analysis.reminders.reminders.map((reminder, index) => (
                      <p
                        key={index}
                        dangerouslySetInnerHTML={{
                          __html: reminder[language],
                        }}
                      />
                    ))}
                  </div>
                )}
                {!isLoading && !analysis && (
                  <p>{translations.uploadForReminders[language]}</p>
                )}
              </CardContent>
            </Card>
          </aside>
        </div>
      </main>

      <footer className="mt-auto py-8">
        <div className="container mx-auto max-w-7xl">
          <Alert variant="default" className="bg-card">
            <AlertTriangle className="h-4 w-4 text-primary" />
            <AlertTitle className="font-semibold">
              {translations.disclaimerTitle[language]}
            </AlertTitle>
            <AlertDescription>
              {translations.disclaimerText[language]}
            </AlertDescription>
          </Alert>
        </div>
      </footer>
    </div>
  );
}
