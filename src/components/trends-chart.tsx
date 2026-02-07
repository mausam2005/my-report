"use client";

import { AlertTriangle, TrendingUp } from "lucide-react";
import {
  Line,
  LineChart,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";

import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
  type ChartConfig,
} from "@/components/ui/chart";

const chartColors = [
  "hsl(var(--chart-1))",
  "hsl(var(--chart-2))",
  "hsl(var(--chart-3))",
  "hsl(var(--chart-4))",
  "hsl(var(--chart-5))",
];

type TrendsChartProps = {
  data: {
    metrics: string[];
    trends: Array<{ [key: string]: string | number; date: string }>;
  } | null;
};

function camelToTitle(camelCase: string) {
  if (!camelCase) return camelCase;
  const result = camelCase.replace(/([A-Z])/g, " $1");
  return result.charAt(0).toUpperCase() + result.slice(1);
}

export function TrendsChart({ data }: TrendsChartProps) {
  if (!data || !data.trends || data.trends.length === 0) {
    return (
      <div className="flex h-[250px] w-full items-center justify-center rounded-lg border-2 border-dashed">
        <div className="text-center text-muted-foreground">
          <TrendingUp className="mx-auto h-8 w-8" />
          <p className="mt-2 text-sm">Upload a report with historical data</p>
          <p className="text-xs">to see your health trends.</p>
        </div>
      </div>
    );
  }

  const { metrics, trends: chartData } = data;

  const chartConfig = metrics.reduce((config, metric, index) => {
    config[metric] = {
      label: camelToTitle(metric),
      color: chartColors[index % chartColors.length],
    };
    return config;
  }, {} as ChartConfig);

  const processedChartData = chartData.map((item) => {
    const newItem = { ...item };
    for (const metric of metrics) {
      if (typeof newItem[metric] === "string") {
        const value = parseFloat(newItem[metric] as string);
        if (!isNaN(value)) {
          newItem[metric] = value;
        }
      }
    }
    return newItem;
  });

  const numericMetrics = metrics.filter((metric) =>
    processedChartData.every((item) => typeof item[metric] === "number")
  );

  if (numericMetrics.length === 0) {
    return (
      <div className="flex h-[250px] w-full items-center justify-center rounded-lg border-2 border-dashed">
        <div className="text-center text-muted-foreground">
          <AlertTriangle className="mx-auto h-8 w-8" />
          <p className="mt-2 text-sm">No plottable numeric trend data found.</p>
        </div>
      </div>
    );
  }

  return (
    <ChartContainer config={chartConfig} className="h-[250px] w-full">
      <LineChart
        accessibilityLayer
        data={processedChartData}
        margin={{
          top: 10,
          left: -10,
          right: 20,
          bottom: 25,
        }}
      >
        <CartesianGrid vertical={false} />
        <XAxis dataKey="date" tickLine={false} axisLine={false} tickMargin={8} />
        <YAxis domain={["dataMin - 20", "dataMax + 20"]} hide />
        <Tooltip
          cursor={false}
          content={<ChartTooltipContent indicator="dot" />}
        />
        <ChartLegend content={<ChartLegendContent />} />
        {numericMetrics.map((metric) => (
          <Line
            key={metric}
            dataKey={metric}
            type="monotone"
            stroke={`var(--color-${metric})`}
            strokeWidth={2}
            name={metric}
            dot={{
              fill: `var(--color-${metric})`,
            }}
            activeDot={{
              r: 6,
            }}
          />
        ))}
      </LineChart>
    </ChartContainer>
  );
}
