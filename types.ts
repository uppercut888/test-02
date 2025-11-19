// Raw CSV Row
export interface CSVRow {
  [key: string]: string | number;
}

// Aggregated Data per BA
export interface BAStats {
  id: string; // BA ID
  totalAmount: number;
  avgAmount: number;
  transactionCount: number;
  stdDev: number;
}

// Cluster Definition returned by Gemini
export interface ClusterDefinition {
  id: number;
  name: string; // e.g., "High Value, Low Frequency"
  description: string; // Thai description
  color: string; // Hex color code for UI
  criteria: string; // Explanation of why logic
}

// Final assigned data
export interface ClusteredBA extends BAStats {
  clusterId: number;
  clusterName: string;
}

export interface AnalysisResult {
  clusters: ClusterDefinition[];
  data: ClusteredBA[];
  summary: string;
}
