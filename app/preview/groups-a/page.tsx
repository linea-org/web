import { previewMeta, ReplayPage } from "../groups/replay-page";
import { Tiles } from "./tiles";

export const metadata = previewMeta("Replay, shown in three tiles");

export default function GroupsA() {
  return (
    <ReplayPage copy="Replay takes one step from a finished run and runs it again with what it had then: the same input, memory and tool results.">
      <Tiles />
    </ReplayPage>
  );
}
