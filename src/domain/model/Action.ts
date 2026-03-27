export type PlayerAction =
  | { type: "SELECT_CHOICE"; choiceId: string }
  | { type: "INPUT_COMMAND"; raw: string }
  | { type: "ADVANCE" };
