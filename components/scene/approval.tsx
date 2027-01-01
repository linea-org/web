"use client";

import { Console } from "@/components/scene/console";
import { Approval, IPhone } from "@/components/scene/iphone";
import { Player } from "@/components/scene/player";
import { RUNS } from "@/components/scene/runs";
import { APPROVAL_MS, APPROVAL_PARTS, approvalAt } from "@/components/scene/stories";
import { useScene } from "@/components/scene/use-scene";
import { AppWindow } from "@/components/scene/window";

/**
 * The run that waits, and in front of it the iPhone that decides. The iPhone covers only the console's own menu, never
 * the run. On a small page the run comes up once it goes on.
 */
export default function ApprovalScene() {
  const { scene, layers, root, paused, player } = useScene({ placement: "home_approvals", length: APPROVAL_MS, parts: APPROVAL_PARTS, at: approvalAt });
  return (
    <div ref={root}>
      <div inert aria-hidden className="scene-demo fit approval-fit">
        <div className="fit-in">
          <i className="approval-shade" />
          <div className="approval-window" data-in={scene.phone.state === "approved"}>
            <AppWindow run={RUNS.approval} className="size-full">
              {layers.map(({ key, scene: { view }, leaving }) => (
                <div key={key} className="scene-layer" data-leaving={leaving}>
                  <Console view={view} paused={paused} />
                </div>
              ))}
            </AppWindow>
          </div>
          <div className="approval-phone">
            <i className="approval-shade" />
            <IPhone>
              {layers.map(({ key, scene: { phone }, leaving }) => (
                <div key={key} className="scene-layer" data-leaving={leaving}>
                  <Approval {...phone} />
                </div>
              ))}
            </IPhone>
          </div>
        </div>
      </div>
      <Player name="approval" {...player} />
    </div>
  );
}
