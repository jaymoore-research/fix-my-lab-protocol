export interface ExperimentContext {
  organism: string;
  goal: string;
  scale: string;
  conditions: string;
  fieldOfStudy: string;
}

export interface ProtocolInput {
  protocolText: string;
  experimentContext: ExperimentContext;
}
