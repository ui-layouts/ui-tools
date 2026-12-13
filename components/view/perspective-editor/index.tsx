"use client";

import { Box, Move, Rotate3D, Scaling } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import styles from "./scene.module.css";
import TaskScene from "./task-scene";

const annotationPhases = [
	{ name: "margin", duration: 1100 },
	{ name: "padding", duration: 1700 },
	{ name: "subtasks", duration: 2400 },
	{ name: "widths", duration: 1900 },
	{ name: "alignment", duration: 1400 },
] as const;

const flatView = { x: 0, y: 0, z: 0, scale: 100 };
const perspectivePreset = { x: 27, y: 18, z: -8, scale: 119 };
const initialValues = { ...flatView, horizontal: 0, vertical: 0 };

const controlGroups = [
	{
		title: "Rotation",
		icon: Rotate3D,
		controls: [
			{ key: "x", label: "X rotation", min: -100, max: 100, unit: "°" },
			{ key: "y", label: "Y rotation", min: -100, max: 100, unit: "°" },
			{ key: "z", label: "Z rotation", min: -100, max: 100, unit: "°" },
		],
	},
	{
		title: "Position",
		icon: Move,
		controls: [
			{
				key: "horizontal",
				label: "Horizontal position",
				min: -100,
				max: 100,
				unit: " px",
			},
			{
				key: "vertical",
				label: "Vertical position",
				min: -100,
				max: 100,
				unit: " px",
			},
		],
	},
	{
		title: "Scale",
		icon: Scaling,
		controls: [{ key: "scale", label: "Scale", min: 70, max: 130, unit: "%" }],
	},
] as const;

export default function PerspectiveEditor({
	className,
}: { className: string }) {
	const [values, setValues] = useState(initialValues);
	const [transitioning, setTransitioning] = useState(false);
	const [annotation, setAnnotation] =
		useState<(typeof annotationPhases)[number]["name"]>();
	const preview = useRef<HTMLFieldSetElement>(null);

	useEffect(() => {
		const element = preview.current;
		if (!element) return;

		const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");
		let timer: number;
		let inView = false;
		let next = 0;

		function showAnnotation() {
			const phase = annotationPhases[next];
			next = (next + 1) % annotationPhases.length;
			setAnnotation(phase.name);
			timer = window.setTimeout(() => {
				setAnnotation(undefined);
				timer = window.setTimeout(showAnnotation, 1050 + Math.random() * 750);
			}, phase.duration);
		}

		function updatePlayback() {
			window.clearTimeout(timer);
			if (motion.matches && inView && !document.hidden) {
				timer = window.setTimeout(showAnnotation, 450);
			} else {
				setAnnotation(undefined);
			}
		}

		const observer = new IntersectionObserver(
			([entry]) => {
				inView = entry.isIntersecting;
				updatePlayback();
			},
			{ threshold: 0.25 },
		);

		observer.observe(element);
		document.addEventListener("visibilitychange", updatePlayback);
		motion.addEventListener("change", updatePlayback);
		return () => {
			window.clearTimeout(timer);
			observer.disconnect();
			document.removeEventListener("visibilitychange", updatePlayback);
			motion.removeEventListener("change", updatePlayback);
		};
	}, []);

	function applyView(view: typeof flatView) {
		setTransitioning(true);
		setValues((current) => ({ ...current, ...view }));
	}

	const { x, y, z, scale, horizontal, vertical } = values;
	const tilted = x !== 0 || y !== 0 || z !== 0;
	const transform = `translate(${horizontal}px, ${vertical}px) perspective(1250px) rotateX(${x}deg) rotateY(${y}deg) rotateZ(${z}deg) scale(${scale / 100})`;

	return (
		<section
			className="mx-auto max-w-7xl px-4 pt-6 pb-12 sm:px-8 sm:pt-9"
			aria-labelledby="perspective-title"
		>
			<div className="mb-7">
				<h1
					id="perspective-title"
					className="font-semibold text-3xl tracking-tight sm:text-4xl"
				>
					Perspective Editor
				</h1>
				<p className="mt-2 text-muted-foreground text-sm sm:text-base">
					Rotate, move, and scale a UI illustration in 3D.
				</p>
			</div>

			<div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_17rem]">
				<div className="min-w-0 overflow-hidden rounded-2xl border bg-card-bg">
					<div className="flex items-center gap-2 border-b px-4 py-3 font-medium text-sm">
						<Box size={16} aria-hidden="true" /> Preview
					</div>
					<fieldset
						ref={preview}
						className={`${styles.taskOverview} ${className}`}
						data-annotation={annotation}
						aria-label="Task orchestration illustration"
						onPointerDownCapture={(event) => {
							if (
								event.target instanceof Element &&
								event.target.closest(".illustration-pin-subtask-back")
							) {
								setAnnotation(undefined);
							}
						}}
					>
						<div
							className={styles.perspectiveScene}
							data-transitioning={transitioning || undefined}
							style={{ transform }}
							onTransitionEnd={(event) => {
								if (
									event.target === event.currentTarget &&
									event.propertyName === "transform"
								) {
									setTransitioning(false);
								}
							}}
						>
							<div className={styles.taskArtwork}>
								<div className={`${styles.canvas} ${styles.taskCanvas}`}>
									<div aria-hidden="true">
										<div
											className={`${styles.cardRulers} ${styles.taskRulers}`}
										/>
										<div
											className={`${styles.cardRulers} ${styles.notesRulers}`}
										/>
										<div
											className={`${styles.cardRulers} ${styles.briefRulers}`}
										/>
										<div
											className={`${styles.cardRulers} ${styles.subtaskRulers}`}
										/>
										<div
											className={`${styles.cardRulers} ${styles.roleRulers}`}
										/>
									</div>
									<TaskScene />
								</div>
							</div>
							<div
								className={`${styles.canvas} ${styles.sceneAnnotations}`}
								aria-hidden="true"
							>
								<div className={`${styles.cardGap} ${styles.briefGap}`}>
									<span>32 px</span>
								</div>
								<div className={`${styles.cardGap} ${styles.notesGap}`}>
									<span>32 px</span>
								</div>
								<div
									className={`${styles.cardGap} ${styles.cardWidth} ${styles.taskWidth}`}
								>
									<span>150 px</span>
								</div>
								<div
									className={`${styles.cardGap} ${styles.cardWidth} ${styles.roleWidth}`}
								>
									<span>150 px</span>
								</div>
								<div className={`${styles.cardGap} ${styles.subtaskAlignment}`}>
									<span>26 px</span>
								</div>
								<div className={`${styles.cardGap} ${styles.roleAlignment}`}>
									<span>26 px</span>
								</div>
							</div>
						</div>
					</fieldset>
				</div>

				<div className="min-w-0 rounded-2xl border bg-card-bg p-4">
					<div className="flex items-center justify-between gap-2">
						<h2 className="font-semibold text-sm">Perspective</h2>
						<fieldset
							className="flex gap-0.5 rounded-full border bg-background p-0.5 text-xs"
							aria-label="Perspective preset"
						>
							<button
								type="button"
								className="cursor-pointer rounded-full px-3 py-1 aria-pressed:bg-blue-600 aria-pressed:text-white"
								aria-pressed={!tilted}
								onClick={() => applyView(flatView)}
							>
								Off
							</button>
							<button
								type="button"
								className="cursor-pointer rounded-full px-3 py-1 aria-pressed:bg-blue-600 aria-pressed:text-white"
								aria-pressed={tilted}
								onClick={() => applyView(perspectivePreset)}
							>
								On
							</button>
						</fieldset>
					</div>

					{controlGroups.map(({ title, icon: Icon, controls }) => (
						<fieldset key={title} className="mt-4 min-w-0">
							<legend className="mb-2 flex w-full items-center gap-2 border-t pt-3 font-medium text-muted-foreground text-sm">
								<Icon size={15} aria-hidden="true" /> {title}
							</legend>
							<div className="grid gap-3">
								{controls.map(({ key, label, min, max, unit }) => {
									const value = values[key];
									const displayValue =
										(value > 0 && key !== "scale" ? "+" : "") + value + unit;
									return (
										<label key={key} className="grid gap-1.5 text-sm">
											<span className="flex items-center justify-between gap-2">
												{label}
												<span
													className="font-medium tabular-nums"
													aria-hidden="true"
												>
													{displayValue}
												</span>
											</span>
											<input
												type="range"
												className="h-4 w-full cursor-pointer accent-blue-600"
												min={min}
												max={max}
												value={value}
												aria-label={label}
												aria-valuetext={displayValue}
												onChange={(event) => {
													const next = event.currentTarget.valueAsNumber;
													setTransitioning(false);
													setValues((current) => ({ ...current, [key]: next }));
												}}
											/>
										</label>
									);
								})}
							</div>
						</fieldset>
					))}
				</div>
			</div>
		</section>
	);
}
