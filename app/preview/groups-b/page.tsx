import { previewMeta, ReplayPage } from "../groups/replay-page";
import { Picture } from "./picture";

export const metadata = previewMeta("Replay, in one picture");

export default function GroupsB() {
  return (
    <ReplayPage copy="Take one step out of a finished run, change its prompt, model or configuration, and run it again. No deploy. Then compare the new answer with the old one.">
      <Picture />
    </ReplayPage>
  );
}
