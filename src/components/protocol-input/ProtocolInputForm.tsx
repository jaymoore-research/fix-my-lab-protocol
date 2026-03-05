"use client";

import { useState } from "react";
import { ProtocolDropzone } from "./ProtocolDropzone";
import { ExperimentContext } from "./ExperimentContext";
import { SubmitButton } from "./SubmitButton";
import { Card } from "@/components/ui/card";
import type {
  ProtocolInput,
  ExperimentContext as ExperimentContextType,
} from "@/types/protocol";

interface ProtocolInputFormProps {
  onSubmit: (input: ProtocolInput) => void;
  loading?: boolean;
}

const defaultContext: ExperimentContextType = {
  organism: "",
  goal: "",
  scale: "",
  conditions: "",
  fieldOfStudy: "",
};

export function ProtocolInputForm({
  onSubmit,
  loading = false,
}: ProtocolInputFormProps) {
  const [protocolText, setProtocolText] = useState("");
  const [experimentContext, setExperimentContext] =
    useState<ExperimentContextType>(defaultContext);

  const canSubmit = protocolText.trim().length > 0 && !loading;

  const handleSubmit = () => {
    if (!canSubmit) return;
    onSubmit({ protocolText, experimentContext });
  };

  return (
    <Card className="space-y-6">
      <ProtocolDropzone value={protocolText} onChange={setProtocolText} />
      <ExperimentContext
        value={experimentContext}
        onChange={setExperimentContext}
      />
      <div className="flex justify-end">
        <SubmitButton
          loading={loading}
          disabled={!canSubmit}
          onClick={handleSubmit}
        />
      </div>
    </Card>
  );
}
