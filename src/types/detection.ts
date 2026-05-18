export type RiskType = "brand" | "medical" | "general";

export type OperationType =
  | "replace"
  | "delete_sentence"
  | "delete_fragment"
  | "flag"
  | "insert";

export interface DetectionFinding {
  original: string;
  ruleCode: string;
  riskType: RiskType;
  operation: OperationType;
  suggestion: string | null;
  explanation: string;
}

export interface DetectionRequest {
  inputText: string;
  pptOcr?: string;
  ruleCodes: string[];
}

export interface DetectionResponse {
  runId: string;
  findings: DetectionFinding[];
  modelUsed: string;
}
