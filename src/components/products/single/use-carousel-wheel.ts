import { useEffect, useEffectEvent, type RefObject } from "react";

export function useCarouselWheel(
  frame: RefObject<HTMLElement | null>,
  onStep: (step: number) => void,
) {
  const move = useEffectEvent(onStep);
  useEffect(() => {
    const element = frame.current;
    if (!element) return;
    let distance = 0;
    let last = 0;
    let switched = false;
    function wheel(event: WheelEvent) {
      if (event.ctrlKey) return;
      const delta =
        event.shiftKey && !event.deltaX ? event.deltaY : event.deltaX;
      if (
        !delta ||
        (!event.shiftKey && Math.abs(delta) <= Math.abs(event.deltaY))
      )
        return;
      event.preventDefault();
      if (event.timeStamp - last > 180) {
        distance = 0;
        switched = false;
      }
      last = event.timeStamp;
      distance += delta * (event.deltaMode === 0 ? 1 : 40);
      if (!switched && Math.abs(distance) >= 35) {
        switched = true;
        move(Math.sign(distance));
      }
    }
    element.addEventListener("wheel", wheel, { passive: false });
    return () => element.removeEventListener("wheel", wheel);
  }, [frame]);
}
