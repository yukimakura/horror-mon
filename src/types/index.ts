export interface KeypointConnection {
  from_keypoint: string;
  to_keypoint: string;
}

// NOTE: "keypoeint" is the canonical key name in the metadata JSON format (intentional)
export interface HorrorMonMetadata {
  keypoeint_connections: KeypointConnection[];
}

export interface CsvSettings {
  xMagnification: number;
  yMagnification: number;
  zMagnification: number;
  skipHeadFrames: number;
  skipTailFrames: number;
  keypointRadius: number;
}

export const DEFAULT_CSV_SETTINGS: CsvSettings = {
  xMagnification: 100,
  yMagnification: -100,
  zMagnification: 100,
  skipHeadFrames: 0,
  skipTailFrames: 0,
  keypointRadius: 1,
};
