"use client";

import ModelEngineCompatibility from "@/components/model/ModelEngineCompatibility";
import type { ModelEngineCompatibilityData } from "@/lib/modelEngineCompatibility";

const genericFittedArtwork = {
  background: "/images/models/bmw-1-series-header-background-reference.webp",
  car: "/images/models/bmw-1-series-header-car.webp",
};

export default function ModelEngineFitted({ data, brand, model, subject }: {
  data: ModelEngineCompatibilityData;
  brand: string;
  model: string;
  subject: string;
}) {
  return (
    <ModelEngineCompatibility
      data={data}
      brand={brand}
      model={model}
      subject={subject}
      artwork={genericFittedArtwork}
    />
  );
}
