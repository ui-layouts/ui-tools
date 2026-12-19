"use client";

import { FileText, StickyNote } from "lucide-react";
import { type CSSProperties, type PointerEvent, useRef, useState } from "react";

const connectionPoints = [
	[294, 74],
	[294, 94],
	[187, 129],
	[219, 129],
	[369, 129],
	[401, 129],
	[294, 165],
	[167, 211],
	[167, 307],
	[149, 323],
	[418, 237],
	[418, 309],
	[436, 323],
];

function AppDots({
	apps = ["slack", "gmail", "figma", "framer", "clickup"],
}: {
	apps?: string[];
}) {
	return (
		<span className="illustration-pin-app-dots">
			<small>Tech-Stack</small>
			{apps.map((app) => (
				<span key={app} data-app={app}>
					<img
						src={`/perspective-editor/automation-logo-${app}.svg`}
						alt={app}
						width={12}
						height={12}
					/>
				</span>
			))}
		</span>
	);
}
function TaskAvatars({ count = 2 }: { count?: number }) {
	return (
		<span
			className="illustration-pin-task-avatars"
			aria-label={`${count} assignees`}
		>
			{["👨🏻", "👩🏽", "👨🏽"].slice(0, count).map((face, i) => (
				<span key={i}>{face}</span>
			))}
		</span>
	);
}
export default function TaskScene() {
	const [done, setDone] = useState(false);
	const [subtaskLift, setSubtaskLift] = useState<{
		tilt: number;
		source: "pointer" | "keyboard";
	}>();
	const subtaskDrag = useRef<{ pointerId: number; startX: number } | null>(
		null,
	);

	function grabSubtasks(event: PointerEvent<HTMLButtonElement>) {
		if (event.button !== 0 || !event.isPrimary || subtaskDrag.current) return;

		event.currentTarget.setPointerCapture(event.pointerId);
		subtaskDrag.current = { pointerId: event.pointerId, startX: event.clientX };
		setSubtaskLift({ tilt: 6, source: "pointer" });
	}

	function moveSubtasks(event: PointerEvent<HTMLButtonElement>) {
		const drag = subtaskDrag.current;
		if (drag?.pointerId !== event.pointerId) return;

		const tilt = Math.min(
			9,
			Math.max(2, 6 + (event.clientX - drag.startX) / 20),
		);
		setSubtaskLift({ tilt, source: "pointer" });
	}

	function releaseSubtasks(event: PointerEvent<HTMLButtonElement>) {
		if (subtaskDrag.current?.pointerId !== event.pointerId) return;

		subtaskDrag.current = null;
		setSubtaskLift(undefined);
	}

	const subtaskHeading = (
		<>
			<strong>Subtasks: List Below</strong>
			<small>
				Assigned to <TaskAvatars count={3} />
			</small>
		</>
	);
	const wireframe = (
		<>
			<strong>Subtask 1: Create Wireframe</strong>
			<small>
				Assigned to <TaskAvatars count={1} />
			</small>
			<AppDots apps={["slack", "gmail", "figma", "framer"]} />
		</>
	);

	return (
		<div
			className="illustration-pin-task-map"
			data-subtask-lifted={subtaskLift ? "" : undefined}
			style={
				subtaskLift
					? ({ "--subtask-tilt": `${subtaskLift.tilt}deg` } as CSSProperties)
					: undefined
			}
		>
			<span className="illustration-pin-task-map-dots" />
			<svg viewBox="0 0 600 420" aria-hidden="true">
				<g
					fill="none"
					stroke="#96b3cc"
					strokeWidth="1.2"
					strokeLinecap="round"
					strokeLinejoin="round"
				>
					<path d="M 294 74 V 94 M 187 129 H 219 M 369 129 H 401 M 294 165 V 181 Q 294 191 304 191 H 408 Q 418 191 418 201 V 237 M 418 309 Q 418 316 425 316 H 429 Q 436 316 436 323" />
					<path d="M 167 307 Q 167 315 159 315 H 157 Q 149 315 149 323" />
					<path
						className="illustration-pin-subtask-connector"
						d="M 294 181 Q 294 191 284 191 H 177 Q 167 191 167 201 V 205"
					/>
					<path d="M 164 202 L 167 205 L 170 202" />
				</g>
				{connectionPoints.map(([cx, cy]) => (
					<circle
						key={`${cx}-${cy}`}
						cx={cx}
						cy={cy}
						r="2.3"
						fill="#fff"
						stroke="#8cbfdb"
						strokeWidth="1.3"
					/>
				))}
			</svg>
			<div className="illustration-pin-client-chip">
				<b>
					<span aria-hidden="true">ϟ</span> UI Layouts
				</b>
				<small>Onboarded: 25 Jan</small>
			</div>
			<div className="illustration-pin-task-notes illustration-pin-task-brief">
				<span aria-hidden="true">
					<FileText size={11} />
				</span>{" "}
				Project Brief
			</div>
			<button
				type="button"
				className="illustration-pin-task-main"
				aria-label="Complete web design task"
				aria-pressed={done}
				onClick={() => setDone((current) => !current)}
			>
				<strong>{done ? "Task: Web Design ✓" : "Task: Web Design"}</strong>
				<small>
					Assigned to <TaskAvatars />
				</small>
				<AppDots />
			</button>
			<div className="illustration-pin-task-notes">
				<span aria-hidden="true">
					<StickyNote size={11} />
				</span>{" "}
				Client Notes <small>Today</small>
			</div>
			<button
				type="button"
				className="illustration-pin-subtask illustration-pin-subtask-back"
				data-card-inset="8"
				aria-label="Lift Subtasks card to preview Create Wireframe"
				aria-pressed={Boolean(subtaskLift)}
				data-subtask-dragging={
					subtaskLift?.source === "pointer" ? "" : undefined
				}
				onPointerDown={grabSubtasks}
				onPointerMove={moveSubtasks}
				onPointerUp={releaseSubtasks}
				onPointerCancel={releaseSubtasks}
				onLostPointerCapture={releaseSubtasks}
				onDragStart={(event) => event.preventDefault()}
				onClick={(event) => {
					if (event.detail === 0 && !subtaskDrag.current) {
						setSubtaskLift((lift) =>
							lift?.source === "keyboard"
								? undefined
								: { tilt: 6, source: "keyboard" },
						);
					}
				}}
				onKeyDown={(event) => {
					if (event.key !== "Escape") return;

					const drag = subtaskDrag.current;
					if (drag && event.currentTarget.hasPointerCapture(drag.pointerId)) {
						event.currentTarget.releasePointerCapture(drag.pointerId);
					}
					subtaskDrag.current = null;
					setSubtaskLift(undefined);
				}}
				onBlur={() => {
					if (!subtaskDrag.current) setSubtaskLift(undefined);
				}}
			>
				{subtaskHeading}
				<span className="illustration-pin-subtask illustration-pin-subtask-front">
					{wireframe}
				</span>
			</button>
			<div className="illustration-pin-subtask illustration-pin-subtask-next">
				<strong>Subtask 2: Build Mockups</strong>
				<small>
					Assigned to <TaskAvatars count={1} />
				</small>
				<AppDots apps={["figma", "slack", "framer"]} />
			</div>
			<div
				className="illustration-pin-role illustration-pin-role-one"
				data-card-inset="8"
			>
				<span className="illustration-pin-role-avatar">👨🏻</span>
				<strong>Project Manager</strong>
				<small>Managing Project Progress</small>
				<AppDots apps={["slack", "gmail", "asana"]} />
			</div>
			<div className="illustration-pin-role illustration-pin-role-two">
				<span className="illustration-pin-role-avatar">👩🏽</span>
				<strong>UX Designer</strong>
				<small>Designing UX Elements</small>
				<AppDots apps={["slack", "figma", "framer"]} />
			</div>
		</div>
	);
}
