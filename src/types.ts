/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface AgroMindCardData {
  rawTextCard: string;
  title: string;
  status: string;
  analysis: string[];
  solution: string[];
  organicOption: string;
  quickAction: string;
  tip: string;
  askFarmer: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "model";
  text?: string;
  card?: AgroMindCardData;
  timestamp: Date;
  mode?: "crop-doctor" | "crop-advisor" | "weather-farm" | "fertilizer";
}
