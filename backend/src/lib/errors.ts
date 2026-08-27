import { Response } from "express";

export function badRequest(res: Response, detail: string): Response {
  return res.status(400).json({ detail });
}

export function notFound(res: Response, detail = "Not found"): Response {
  return res.status(404).json({ detail });
}
