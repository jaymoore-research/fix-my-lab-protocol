"use client";

import { Input } from "@/components/ui/Input";
import { TextArea } from "@/components/ui/TextArea";
import { Select } from "@/components/ui/Select";
import type { ExperimentContext as ExperimentContextType } from "@/types/protocol";

interface ExperimentContextProps {
  value: ExperimentContextType;
  onChange: (ctx: ExperimentContextType) => void;
}

const scaleOptions = [
  { value: "bench", label: "Bench scale" },
  { value: "pilot", label: "Pilot scale" },
  { value: "production", label: "Production scale" },
];

const fieldOptions = [
  { value: "molecular biology", label: "Molecular Biology" },
  { value: "biochemistry", label: "Biochemistry" },
  { value: "cell biology", label: "Cell Biology" },
  { value: "microbiology", label: "Microbiology" },
  { value: "genetics", label: "Genetics" },
  { value: "immunology", label: "Immunology" },
  { value: "other", label: "Other" },
];

export function ExperimentContext({ value, onChange }: ExperimentContextProps) {
  const update = (field: keyof ExperimentContextType, val: string) => {
    onChange({ ...value, [field]: val });
  };

  return (
    <div className="space-y-4">
      <h3 className="text-sm font-semibold text-gray-900">
        Experiment Context
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input
          label="Organism"
          placeholder="e.g. E. coli, HeLa cells"
          value={value.organism}
          onChange={(e) => update("organism", e.target.value)}
        />
        <Input
          label="Conditions"
          placeholder="e.g. 37C, anaerobic"
          value={value.conditions}
          onChange={(e) => update("conditions", e.target.value)}
        />
        <Select
          label="Scale"
          options={scaleOptions}
          placeholder="Select scale"
          value={value.scale}
          onChange={(e) => update("scale", e.target.value)}
        />
        <Select
          label="Field of Study"
          options={fieldOptions}
          placeholder="Select field"
          value={value.fieldOfStudy}
          onChange={(e) => update("fieldOfStudy", e.target.value)}
        />
      </div>
      <TextArea
        label="Goal"
        placeholder="What are you trying to achieve with this protocol?"
        rows={3}
        value={value.goal}
        onChange={(e) => update("goal", e.target.value)}
      />
    </div>
  );
}
