"use client";
import { useEffect } from "react";
import { getAttribution } from "./utm";
export default function AttributionInit() {
  useEffect(() => { getAttribution(); }, []);
  return null;
}
