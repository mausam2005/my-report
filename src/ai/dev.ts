import { config } from 'dotenv';
config();

import '@/ai/flows/identify-potential-health-concerns.ts';
import '@/ai/flows/explain-lab-report.ts';
import '@/ai/flows/recommend-doctor-specialty.ts';
import '@/ai/flows/generate-follow-up-reminders.ts';
import '@/ai/flows/extract-health-trends.ts';
