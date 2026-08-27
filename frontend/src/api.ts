const BASE = "/api";

async function jsonFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...init
  });
  if (!res.ok) {
    let detail = res.statusText;
    try {
      const body = await res.json();
      detail = body.detail ?? detail;
    } catch {}
    throw new Error(detail);
  }
  return res.json() as Promise<T>;
}

export const api = {
  health: () => jsonFetch<{ ok: boolean }>(`/health`),
  reset: () => jsonFetch<{ ok: boolean }>(`/demo/reset`, { method: "POST" }),
  officeHome: () => jsonFetch<OfficeHome>(`/office/home`),
  van: (vanId: string) => jsonFetch<VanDetail>(`/vans/${encodeURIComponent(vanId)}`),
  jobs: () => jsonFetch<Job[]>(`/jobs`),
  job: (id: string) => jsonFetch<JobDetail>(`/jobs/${encodeURIComponent(id)}`),
  invoice: (id: string) => jsonFetch<Invoice>(`/jobs/${encodeURIComponent(id)}/invoice`),
  parts: () => jsonFetch<{ partId: string; name: string }[]>(`/parts`),
  whoHas: (partId: string) =>
    jsonFetch<WhoHas>(`/parts/${encodeURIComponent(partId)}/who-has`),
  usePart: (jobId: string, partId: string, qty = 1) =>
    jsonFetch<JobDetail>(`/jobs/${encodeURIComponent(jobId)}/use-part`, {
      method: "POST",
      body: JSON.stringify({ partId, qty })
    }),
  noParts: (jobId: string) =>
    jsonFetch<JobDetail>(`/jobs/${encodeURIComponent(jobId)}/no-parts`, {
      method: "POST"
    }),
  completeJob: (jobId: string) =>
    jsonFetch<JobDetail>(`/jobs/${encodeURIComponent(jobId)}/complete`, {
      method: "POST"
    }),
  waitingOnPart: (jobId: string, partId: string, eta: string) =>
    jsonFetch<JobDetail>(`/jobs/${encodeURIComponent(jobId)}/waiting-on-part`, {
      method: "POST",
      body: JSON.stringify({ partId, eta })
    }),
  patchJob: (jobId: string, body: { afterHours?: boolean }) =>
    jsonFetch<JobDetail>(`/jobs/${encodeURIComponent(jobId)}`, {
      method: "PATCH",
      body: JSON.stringify(body)
    }),
  sendQb: (jobId: string) =>
    jsonFetch<{ ok: boolean; message: string }>(
      `/jobs/${encodeURIComponent(jobId)}/invoice/send-qb`,
      { method: "POST" }
    )
};

export type OfficeHome = {
  shop: string;
  vans: Array<{
    vanId: string;
    technicianId: string | null;
    technicianName: string | null;
    inventoryValue: number;
    lowStockCount: number;
    lowPartNames: string[];
  }>;
};

export type VanDetail = {
  vanId: string;
  technicianName: string | null;
  inventoryValue: number;
  parts: Array<{
    partId: string;
    name: string;
    qty: number;
    minQty: number;
    status: "red" | "green";
    sellPrice: number;
    unitCost: number;
  }>;
};

export type Job = {
  id: string;
  status: "open" | "waiting_on_part" | "complete";
  summary: string;
  siteName: string;
  technicianName: string;
  vanId: string;
  assetLabel: string | null;
};

export type JobDetail = {
  id: string;
  status: "open" | "waiting_on_part" | "complete";
  summary: string;
  siteName: string;
  siteAddress: string;
  technicianId: string;
  technicianName: string;
  vanId: string;
  asset: {
    id: string;
    label: string;
    brand: string;
    model: string;
    serial: string;
    installedYear: number;
  } | null;
  history: Array<{
    jobId: string;
    completedAt: string | null;
    summary: string;
    parts: string[];
  }>;
  partsUsed: Array<{ partId: string; name: string; qty: number; sellPrice: number }>;
  partsDecision: "used" | "no_parts" | null;
  waitingPartId: string | null;
  waitingPartName: string | null;
  waitingEta: string | null;
  laborHours: number;
  laborRate: number;
  afterHours: boolean;
  canComplete: boolean;
};

export type Invoice = {
  jobId: string;
  customer: string;
  status: "draft";
  lines: Array<{ kind: "labor" | "part"; description: string; amount: number }>;
  total: number;
  paperContrast: {
    lines: Array<{ kind: "labor"; description: string; amount: number }>;
    note: string;
  };
};

export type WhoHas = {
  partId: string;
  name: string;
  vans: Array<{ vanId: string; technicianName: string; qty: number }>;
};
