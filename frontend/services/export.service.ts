import { authService } from "@/services/auth.service";

export type ExportFormat = "csv" | "json";
export type ExportDataType =
  | "sales"
  | "customers"
  | "products"
  | "insights"
  | "sentiment";

export interface ExportRequest {
  dataType: ExportDataType;
  format: ExportFormat;
}

export const exportService = {
  /**
   * Fetches the export file from the backend and triggers a browser download.
   * Uses fetch() so the Authorization header can be sent (browser <a> tags cannot).
   */
  async downloadExport(req: ExportRequest): Promise<void> {
    const baseUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8001/api/v1";
    const token = authService.getToken();

    const url = `${baseUrl}/export/download?data_type=${req.dataType}&format=${req.format}`;

    const res = await fetch(url, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });

    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      throw new Error(body?.error?.message ?? `Export failed (${res.status})`);
    }

    const blob = await res.blob();
    const objectUrl = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = objectUrl;
    a.download = `pulseiq_${req.dataType}.${req.format}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(objectUrl);
  },
};
