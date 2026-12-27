// A long press: the pointer held still on an element. A press that moves (a scroll) or ends before is not one.

import { type MouseEvent, type PointerEvent, useEffect, useRef } from "react";

/** How long a press lasts to be a long one, and how far the pointer may move meanwhile. */
const HOLD_MS = 500;
const MOVE_PX = 10;

/** The handlers of an element that calls `onHold` when held. The click that ends the hold does nothing else. */
export function useHold(onHold: () => void) {
	const press = useRef<{ readonly timer: number; readonly x: number; readonly y: number }>(undefined);
	const held = useRef(false);
	const end = () => {
		window.clearTimeout(press.current?.timer);
		press.current = undefined;
	};
	useEffect(() => () => window.clearTimeout(press.current?.timer), []);
	return {
		onPointerDown: (event: PointerEvent) => {
			end();
			held.current = false;
			if (event.button !== 0 || !event.isPrimary) return;
			const timer = window.setTimeout(() => {
				press.current = undefined;
				held.current = true;
				onHold();
			}, HOLD_MS);
			press.current = { timer, x: event.clientX, y: event.clientY };
		},
		onPointerMove: ({ clientX, clientY }: PointerEvent) => {
			const from = press.current;
			if (from !== undefined && Math.hypot(clientX - from.x, clientY - from.y) > MOVE_PX) end();
		},
		onPointerUp: end,
		onPointerCancel: end,
		onPointerLeave: end,
		// A touch screen's own long press: its menu would end this one.
		onContextMenu: (event: MouseEvent) => {
			if (press.current !== undefined || held.current) event.preventDefault();
		},
		onClick: (event: MouseEvent) => {
			if (held.current) event.preventDefault();
			held.current = false;
		},
	};
}
