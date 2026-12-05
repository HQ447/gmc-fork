"use client";

import ModelEngineCompatibility from "@/components/model/ModelEngineCompatibility";
import type { Bmw1SeriesCompatibility } from "@/lib/bmw1SeriesModelUpdate";

const bmw1SeriesArtwork = {
  background: "/images/models/bmw-1-series-header-background-reference.webp",
  car: "/images/models/bmw-1-series-header-car.webp",
};

export default function Bmw1SeriesEngineCompatibility({ data }: { data: Bmw1SeriesCompatibility }) {
  return (
    <ModelEngineCompatibility
      data={data}
      brand="BMW"
      model="1 Series"
      subject="BMW 1 Series"
      artwork={bmw1SeriesArtwork}
    />
  );
}