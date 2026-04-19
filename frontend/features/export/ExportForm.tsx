"use client";

import { useState } from "react";
import { Card, CardHeader } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { exportService } from "@/services/export.service";
import type { ExportDataType, ExportFormat } from "@/services/export.service";
import { formatDate } from "@/lib/utils";

const DATA_TYPES: { value: ExportDataType; label: string; description: string }[] = [
  { value: "sales", label: "Sales Data", description: "Transactional sales records with product and revenue breakdown" },
  { value: "customers", label: "Customer Data", description: "Customer profiles, segments, and lifecycle metadata" },
  { value: "products", label: "Product Catalog", description: "Product listings, categories, and attributes" },
  { value: "insights", label: "AI Insights", description: "All AI-generated recommendations and their supporting data" },
  { value: "sentiment", label: "Sentiment Results", description: "Classified feedback with scores and product associations" },
];

const FORMATS: { value: ExportFormat; label: string; icon: string }[] = [
  { value: "csv", label: "CSV", icon: "📄" },
  { value: "json", label: "JSON", icon: "{ }" },
];

export function ExportForm() {
  const [dataType, setDataType] = useState<ExportDataType>("sales");
  const [format, setFormat] = useState<ExportFormat>("csv");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleExport() {
    setIsLoading(true);
    setError(null);
    setSuccess(false);
    try {
      await exportService.downloadExport({ dataType, format });
      setSuccess(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Export failed. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Configuration panel */}
      <div className="lg:col-span-2 space-y-6">
        {/* Data type selection */}
        <Card>
          <CardHeader title="Select Data" />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {DATA_TYPES.map((dt) => (
              <button
                key={dt.value}
                onClick={() => setDataType(dt.value)}
                className={`text-left p-4 rounded-lg border-2 transition-colors ${
                  dataType === dt.value
                    ? "border-[#0A66C2] bg-[#0A66C2]/5"
                    : "border-[#D9D8D3] hover:border-[#0A66C2]/40 bg-white"
                }`}
              >
                <p className={`text-[14px] font-semibold mb-1 ${dataType === dt.value ? "text-[#0A66C2]" : "text-[#1A1A1A]"}`}>
                  {dt.label}
                </p>
                <p className="text-[12px] text-[#8A8A8A] leading-relaxed">{dt.description}</p>
              </button>
            ))}
          </div>
        </Card>

        {/* Format + date range */}
        <Card>
          <CardHeader title="Export Options" />
          <div className="space-y-5">
            {/* Format */}
            <div>
              <label className="block text-[13px] font-semibold text-[#1A1A1A] mb-2">
                File Format
              </label>
              <div className="flex gap-3">
                {FORMATS.map((f) => (
                  <button
                    key={f.value}
                    onClick={() => setFormat(f.value)}
                    className={`flex items-center gap-2 px-4 py-2.5 rounded-[6px] border-2 text-[13px] font-medium transition-colors ${
                      format === f.value
                        ? "border-[#0A66C2] bg-[#0A66C2]/5 text-[#0A66C2]"
                        : "border-[#D9D8D3] text-[#4A4A4A] hover:border-[#0A66C2]/40"
                    }`}
                  >
                    <span>{f.icon}</span>
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Date range (informational — backend exports all data) */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="date-from" className="block text-[13px] font-semibold text-[#1A1A1A] mb-1.5">
                  From date <span className="text-[#8A8A8A] font-normal">(optional)</span>
                </label>
                <input
                  id="date-from"
                  type="date"
                  value={dateFrom}
                  onChange={(e) => setDateFrom(e.target.value)}
                  className="w-full h-10 px-3 rounded-[6px] border border-[#D9D8D3] text-[14px] text-[#1A1A1A] bg-white focus:outline-none focus:border-[#0A66C2] focus:ring-2 focus:ring-[#0A66C2]/20 transition-colors"
                />
              </div>
              <div>
                <label htmlFor="date-to" className="block text-[13px] font-semibold text-[#1A1A1A] mb-1.5">
                  To date <span className="text-[#8A8A8A] font-normal">(optional)</span>
                </label>
                <input
                  id="date-to"
                  type="date"
                  value={dateTo}
                  onChange={(e) => setDateTo(e.target.value)}
                  className="w-full h-10 px-3 rounded-[6px] border border-[#D9D8D3] text-[14px] text-[#1A1A1A] bg-white focus:outline-none focus:border-[#0A66C2] focus:ring-2 focus:ring-[#0A66C2]/20 transition-colors"
                />
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* Summary + action panel */}
      <div className="space-y-4">
        <Card>
          <CardHeader title="Export Summary" />
          <div className="space-y-3 text-[13px]">
            <div className="flex justify-between">
              <span className="text-[#8A8A8A]">Dataset</span>
              <span className="font-medium text-[#1A1A1A]">
                {DATA_TYPES.find((d) => d.value === dataType)?.label}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#8A8A8A]">Format</span>
              <span className="font-medium text-[#1A1A1A]">
                {FORMATS.find((f) => f.value === format)?.label}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#8A8A8A]">Date range</span>
              <span className="font-medium text-[#1A1A1A]">
                {dateFrom && dateTo
                  ? `${formatDate(dateFrom)} – ${formatDate(dateTo)}`
                  : dateFrom
                  ? `From ${formatDate(dateFrom)}`
                  : dateTo
                  ? `Until ${formatDate(dateTo)}`
                  : "All time"}
              </span>
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-[#D9D8D3]">
            <Button
              variant="primary"
              size="md"
              isLoading={isLoading}
              onClick={handleExport}
              className="w-full"
            >
              {isLoading ? "Preparing download…" : "Download Export"}
            </Button>
            <p className="text-[11px] text-[#8A8A8A] text-center mt-2">
              File downloads directly to your browser.
            </p>
          </div>
        </Card>

        {error && (
          <div className="rounded-[6px] bg-[#CC3333]/10 border border-[#CC3333]/30 px-4 py-3 text-[13px] text-[#CC3333]">
            {error}
          </div>
        )}

        {success && (
          <div className="rounded-[6px] bg-[#2D9E6B]/10 border border-[#2D9E6B]/30 px-4 py-3 text-[13px] text-[#2D9E6B] font-medium">
            ✓ Download started — check your browser downloads.
          </div>
        )}
      </div>
    </div>
  );
}
