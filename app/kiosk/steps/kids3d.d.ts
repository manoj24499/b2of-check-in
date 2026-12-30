export type PickedKid = { id: string; name: string; avatar: string | null; colour: number };

export type KidsStage = {
  select: (children: PickedKid[]) => void;
  runOff: (done: () => void) => void;
  dispose: () => void;
};

export function createStage(host: HTMLElement): KidsStage;
