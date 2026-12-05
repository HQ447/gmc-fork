export type ModelEngineApplication = {
  generation: string;
  start: number | null;
  end: number | null;
  current?: boolean;
  litres: number[];
  psMin: number | null;
  psMax: number | null;
  fuels: string[];
  badges: string;
};

export type ModelEngineFamily = {
  id?: string;
  code: string;
  hubHref: string | null;
  hubStatus: "existing-record" | "pending";
  applications: ModelEngineApplication[];
};

export type ModelEngineCompatibilityData = {
  heading: string;
  intro: string;
  notes: string;
  engineCodeLabel?: string;
  engineFamilyStatLabel?: string;
  generations: { id: string; label: string; years: string }[];
  rows: ModelEngineFamily[];
};
