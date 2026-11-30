import type { RoadProvision } from '../model/types';

export type DemandPrediction = 'at-most-fixed' | 'between-comparisons' | 'at-least-original';
export type DemandTransferAnswer = 'route-switching' | 'more-network-trips' | 'both';

export type DemandResponseCase = 'fixed' | 'responsive';

type ComparedDemandResponse = Readonly<{ kind: 'compared'; selected: DemandResponseCase }>;

type DemandResponse = Readonly<{ kind: 'unseen' }> | ComparedDemandResponse;

export type DemandResponseProjection = Readonly<{ kind: 'unseen'; selected: 'fixed' }> | ComparedDemandResponse;

export type DemandAttempt = Readonly<{
  provision: RoadProvision;
  prediction: DemandPrediction | null;
  response: DemandResponse;
  transferAnswer: DemandTransferAnswer | null;
}>;

export type DemandEvent =
  | Readonly<{ kind: 'improve-road' }>
  | Readonly<{ kind: 'submit-prediction'; prediction: DemandPrediction }>
  | Readonly<{ kind: 'let-demand-respond' }>
  | Readonly<{ kind: 'hold-trips-fixed' }>
  | Readonly<{ kind: 'submit-transfer'; answer: DemandTransferAnswer }>;

export type DemandSceneId = 'demand-improvement' | 'demand-response' | 'demand-transfer';
