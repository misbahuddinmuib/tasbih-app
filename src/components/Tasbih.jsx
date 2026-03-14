import { useState, useEffect, useCallback, useRef } from "react";

const DHIKR = [
	{
		id: 0,
		latin: "Subhanallah",
		arabic: "سُبْحَانَ اللَّهِ",
		meaning: "Glory be to Allah",
		target: 33,
	},
	{
		id: 1,
		latin: "Alhamdulillah",
		arabic: "الْحَمْدُ لِلَّهِ",
		meaning: "All praise is due to Allah",
		target: 33,
	},
	{
		id: 2,
		latin: "Allahu Akbar",
		arabic: "اللَّهُ أَكْبَرُ",
		meaning: "Allah is the Greatest",
		target: 34,
	},
	{
		id: 3,
		latin: "La ilaha illallah",
		arabic: "لَا إِلَٰهَ إِلَّا اللَّهُ",
		meaning: "There is no god but Allah",
		target: 100,
	},
	{
		id: 4,
		latin: "Astaghfirullah",
		arabic: "أَسْتَغْفِرُ اللَّهَ",
		meaning: "I seek forgiveness from Allah",
		target: 100,
	},
];

const STARS = Array.from({ length: 40 }, (_, i) => ({
	id: i,
	top: `${Math.random() * 98}%`,
	left: `${Math.random() * 98}%`,
	size: Math.random() * 2.2 + 0.6,
	delay: `${(Math.random() * 5).toFixed(2)}s`,
	dur: `${(Math.random() * 3 + 2).toFixed(2)}s`,
}));

function Ring({ count, target }) {
	const r = 52;
	const circ = 2 * Math.PI * r;
	const pct = Math.min(count / target, 1);
	const dash = circ - pct * circ;
	const done = count >= target;
	return (
		<svg
			width="124"
			height="124"
			viewBox="0 0 124 124"
			style={{ transform: "rotate(-90deg)" }}
		>
			<defs>
				<linearGradient id="ringGrad" x1="0%" y1="0%" x2="100%" y2="0%">
					<stop offset="0%" stopColor="#38bdf8" />
					<stop offset="100%" stopColor="#818cf8" />
				</linearGradient>
				<filter id="glow">
					<feGaussianBlur stdDeviation="2.5" result="blur" />
					<feMerge>
						<feMergeNode in="blur" />
						<feMergeNode in="SourceGraphic" />
					</feMerge>
				</filter>
			</defs>
			<circle
				cx="62"
				cy="62"
				r={r}
				fill="none"
				stroke="rgba(255,255,255,0.06)"
				strokeWidth="7"
			/>
			<circle
				cx="62"
				cy="62"
				r={r}
				fill="none"
				stroke={done ? "#f6c547" : "url(#ringGrad)"}
				strokeWidth="7"
				strokeLinecap="round"
				strokeDasharray={circ}
				strokeDashoffset={dash}
				filter={done ? "url(#glow)" : undefined}
				style={{
					transition:
						"stroke-dashoffset 0.35s cubic-bezier(.4,0,.2,1), stroke 0.4s",
				}}
			/>
		</svg>
	);
}

export default function Tasbih() {
	const [sel, setSel] = useState(0);
	const [counts, setCounts] = useState(Array(5).fill(0));
	const [total, setTotal] = useState(0);
	const [pressing, setPressing] = useState(false);
	const [ripples, setRipples] = useState([]);
	const [bounce, setBounce] = useState(false);
	const bounceTimer = useRef(null);
	const wasDone = useRef(false);

	const dhikr = DHIKR[sel];
	const count = counts[sel];
	const done = count >= dhikr.target;

	const tap = useCallback(
		(clientX, clientY) => {
			if (done) return;
			setCounts((c) => {
				const n = [...c];
				n[sel]++;
				return n;
			});
			setTotal((t) => t + 1);
			const id = Date.now() + Math.random();
			setRipples((r) => [...r, { id, x: clientX, y: clientY }]);
			setTimeout(() => setRipples((r) => r.filter((x) => x.id !== id)), 700);
		},
		[done, sel],
	);

	useEffect(() => {
		if (done && !wasDone.current) {
			setBounce(true);
			clearTimeout(bounceTimer.current);
			bounceTimer.current = setTimeout(() => setBounce(false), 3200);
		}
		wasDone.current = done;
	}, [done]);

	useEffect(() => {
		const onKey = (e) => {
			if (e.code === "Space" || e.code === "Enter") {
				e.preventDefault();
				tap(null, null);
			}
		};
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, [tap]);

	const reset = () => {
		setCounts((c) => {
			const n = [...c];
			n[sel] = 0;
			return n;
		});
		wasDone.current = false;
		setBounce(false);
	};

	const selectDhikr = (id) => {
		setSel(id);
		wasDone.current = counts[id] >= DHIKR[id].target;
	};

	return (
		<div
			style={{
				minHeight: "100vh",
				background:
					"linear-gradient(155deg, #0f1b2d 0%, #1a2d4a 48%, #0d2235 100%)",
				display: "flex",
				flexDirection: "column",
				alignItems: "center",
				padding: "0 16px 48px",
				fontFamily: "Georgia, 'Times New Roman', serif",
				position: "relative",
				overflow: "hidden",
				userSelect: "none",
			}}
		>
			{/* CSS Animations */}
			<style>{`
        @import url('https://fonts.googleapis.com/css2?family=Amiri:ital@0;1&display=swap');
        @keyframes twinkle {
          0%,100% { opacity:0.12; transform:scale(1); }
          50% { opacity:1; transform:scale(1.6); }
        }
        @keyframes rippleAnim {
          to { transform:translate(-50%,-50%) scale(2.2); opacity:0; }
        }
        @keyframes bouncePop {
          0%,100% { transform:translateX(-50%) translateY(0) scale(1); }
          30% { transform:translateX(-50%) translateY(-8px) scale(1.04); }
          60% { transform:translateX(-50%) translateY(-3px) scale(1.01); }
        }
        @keyframes fadeSlideIn {
          from { opacity:0; transform:translateY(18px); }
          to { opacity:1; transform:translateY(0); }
        }
        @keyframes moonPulse {
          0%,100% { box-shadow: 0 0 22px 6px rgba(246,197,71,0.25), 0 0 55px 18px rgba(246,197,71,0.10); }
          50% { box-shadow: 0 0 32px 10px rgba(246,197,71,0.38), 0 0 80px 28px rgba(246,197,71,0.16); }
        }
        @keyframes countPop {
          0% { transform:scale(1); }
          40% { transform:scale(1.22); }
          100% { transform:scale(1); }
        }
        .count-pop { animation: countPop 0.22s cubic-bezier(.4,0,.2,1); }
      `}</style>

			{/* Stars */}
			{STARS.map((s) => (
				<div
					key={s.id}
					style={{
						position: "absolute",
						top: s.top,
						left: s.left,
						width: `${s.size}px`,
						height: `${s.size}px`,
						borderRadius: "50%",
						background: "#fff",
						animation: `twinkle ${s.dur} ${s.delay} ease-in-out infinite`,
						pointerEvents: "none",
					}}
				/>
			))}

			{/* Moon */}
			<div
				style={{
					position: "absolute",
					top: 22,
					right: 28,
					width: 58,
					height: 58,
					borderRadius: "50%",
					background:
						"radial-gradient(circle at 36% 36%, #fff8c5, #f6c547 55%, #d97706)",
					animation: "moonPulse 4s ease-in-out infinite",
					zIndex: 2,
				}}
			>
				{/* Crescent shadow */}
				<div
					style={{
						position: "absolute",
						top: -3,
						left: 8,
						width: 52,
						height: 52,
						borderRadius: "50%",
						background: "radial-gradient(circle, #0f1b2d 40%, transparent 72%)",
					}}
				/>
			</div>

			{/* Header */}
			<div
				style={{
					textAlign: "center",
					marginTop: 36,
					marginBottom: 22,
					zIndex: 10,
					animation: "fadeSlideIn 0.7s ease both",
				}}
			>
				<div
					style={{
						fontSize: 11,
						letterSpacing: "0.28em",
						color: "#f6c547",
						textTransform: "uppercase",
						fontWeight: 700,
						marginBottom: 6,
						textShadow: "0 0 14px rgba(246,197,71,0.55)",
					}}
				>
					Ramadan Kareem ✦
				</div>
				<div
					style={{
						fontSize: 26,
						fontWeight: 700,
						color: "#e2e8f0",
						letterSpacing: "0.05em",
						textShadow: "0 2px 14px rgba(0,0,0,0.5)",
					}}
				>
					Digital Tasbih
				</div>
			</div>

			{/* Pill selector */}
			<div
				style={{
					display: "flex",
					flexWrap: "wrap",
					gap: 8,
					justifyContent: "center",
					maxWidth: 460,
					marginBottom: 22,
					zIndex: 10,
					animation: "fadeSlideIn 0.8s 0.1s ease both",
				}}
			>
				{DHIKR.map((d) => {
					const active = sel === d.id;
					const isDone = counts[d.id] >= d.target;
					return (
						<button
							key={d.id}
							onClick={() => selectDhikr(d.id)}
							style={{
								padding: "7px 15px",
								borderRadius: 999,
								cursor: "pointer",
								border: active
									? "1.5px solid rgba(246,197,71,0.7)"
									: "1.5px solid rgba(255,255,255,0.11)",
								background: active
									? "linear-gradient(90deg,rgba(246,197,71,0.16),rgba(129,140,248,0.16))"
									: "rgba(255,255,255,0.04)",
								color: active ? "#f6c547" : isDone ? "#86efac" : "#94a3b8",
								fontSize: 11.5,
								fontFamily: "Georgia, serif",
								fontWeight: active ? 700 : 400,
								letterSpacing: "0.04em",
								backdropFilter: "blur(8px)",
								transition: "all 0.2s",
								textShadow: active ? "0 0 10px rgba(246,197,71,0.45)" : "none",
							}}
						>
							{isDone ? "✓ " : ""}
							{d.latin}
						</button>
					);
				})}
			</div>

			{/* Dhikr card */}
			<div
				style={{
					background: "rgba(255,255,255,0.05)",
					backdropFilter: "blur(12px)",
					WebkitBackdropFilter: "blur(12px)",
					border: done
						? "1px solid rgba(246,197,71,0.25)"
						: "1px solid rgba(255,255,255,0.09)",
					borderRadius: 22,
					padding: "30px 30px 24px",
					maxWidth: 370,
					width: "100%",
					textAlign: "center",
					zIndex: 10,
					position: "relative",
					boxShadow: done
						? "0 0 40px rgba(246,197,71,0.12), 0 8px 40px rgba(0,0,0,0.35), inset 0 1px 0 rgba(255,255,255,0.08)"
						: "0 8px 40px rgba(0,0,0,0.35), inset 0 1px 0 rgba(255,255,255,0.07)",
					transition: "border 0.4s, box-shadow 0.4s",
					animation: "fadeSlideIn 0.8s 0.18s ease both",
					marginBottom: 20,
				}}
			>
				{/* Bounce banner */}
				{bounce && (
					<div
						style={{
							position: "absolute",
							top: -20,
							left: "50%",
							transform: "translateX(-50%)",
							background: "linear-gradient(90deg, #f6c547, #fb923c)",
							color: "#1c0a00",
							fontWeight: 700,
							fontSize: 12.5,
							borderRadius: 999,
							padding: "5px 20px",
							whiteSpace: "nowrap",
							boxShadow: "0 4px 22px rgba(246,197,71,0.55)",
							animation: "bouncePop 0.65s ease infinite alternate",
							zIndex: 30,
						}}
					>
						Mashallah! Completed! 🎉
					</div>
				)}

				{/* Arabic */}
				<div
					style={{
						fontSize: 38,
						fontFamily: "'Amiri', 'Traditional Arabic', Georgia, serif",
						color: done ? "#f6c547" : "#f1f5f9",
						lineHeight: 1.55,
						marginBottom: 10,
						direction: "rtl",
						letterSpacing: "0.02em",
						textShadow: done
							? "0 0 18px rgba(246,197,71,0.7), 0 0 50px rgba(246,197,71,0.3)"
							: "0 2px 10px rgba(0,0,0,0.4)",
						transition: "color 0.4s, text-shadow 0.4s",
					}}
				>
					{dhikr.arabic}
				</div>

				<div
					style={{
						fontSize: 17,
						color: "#7dd3fc",
						fontWeight: 600,
						letterSpacing: "0.05em",
						marginBottom: 5,
					}}
				>
					{dhikr.latin}
				</div>
				<div
					style={{
						fontSize: 12.5,
						color: "#475569",
						fontStyle: "italic",
						marginBottom: 18,
					}}
				>
					{dhikr.meaning}
				</div>

				{/* Ring + count */}
				<div
					style={{
						position: "relative",
						display: "inline-flex",
						alignItems: "center",
						justifyContent: "center",
					}}
				>
					<Ring count={count} target={dhikr.target} />
					<div
						style={{
							position: "absolute",
							textAlign: "center",
							pointerEvents: "none",
						}}
					>
						<div
							style={{
								fontSize: 30,
								fontWeight: 800,
								lineHeight: 1,
								color: done ? "#f6c547" : "#f1f5f9",
								textShadow: done ? "0 0 20px rgba(246,197,71,0.8)" : "none",
								transition: "color 0.3s, text-shadow 0.3s",
							}}
						>
							{count}
						</div>
						<div
							style={{
								fontSize: 11,
								color: "#475569",
								marginTop: 3,
								letterSpacing: "0.06em",
							}}
						>
							/ {dhikr.target}
						</div>
					</div>
				</div>
			</div>

			{/* Tap button */}
			<div style={{ position: "relative", marginBottom: 22, zIndex: 10 }}>
				<button
					disabled={done}
					onMouseDown={() => setPressing(true)}
					onMouseUp={(e) => {
						setPressing(false);
						tap(e.clientX, e.clientY);
					}}
					onMouseLeave={() => setPressing(false)}
					onTouchStart={() => setPressing(true)}
					onTouchEnd={(e) => {
						setPressing(false);
						const t = e.changedTouches[0];
						tap(t?.clientX ?? null, t?.clientY ?? null);
					}}
					style={{
						width: 148,
						height: 148,
						borderRadius: "50%",
						border: done
							? "2.5px solid rgba(246,197,71,0.45)"
							: "2.5px solid rgba(56,189,248,0.32)",
						background: done
							? "radial-gradient(circle at 38% 34%, rgba(246,197,71,0.18), rgba(217,119,6,0.1) 70%, rgba(30,58,138,0.2))"
							: pressing
								? "radial-gradient(circle at 38% 34%, rgba(56,189,248,0.30), rgba(59,130,246,0.18) 65%, rgba(17,24,39,0.5))"
								: "radial-gradient(circle at 38% 34%, rgba(56,189,248,0.22), rgba(59,130,246,0.12) 65%, rgba(17,24,39,0.45))",
						cursor: done ? "not-allowed" : "pointer",
						transform: pressing && !done ? "scale(0.91)" : "scale(1)",
						transition:
							"transform 0.11s cubic-bezier(.4,0,.2,1), box-shadow 0.18s, background 0.25s, border 0.4s",
						boxShadow: done
							? "0 0 36px rgba(246,197,71,0.28), 0 8px 36px rgba(0,0,0,0.45)"
							: pressing
								? "0 2px 14px rgba(56,189,248,0.18), inset 0 3px 10px rgba(0,0,0,0.35)"
								: "0 0 28px rgba(56,189,248,0.18), 0 10px 36px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.10)",
						position: "relative",
						overflow: "hidden",
						display: "flex",
						flexDirection: "column",
						alignItems: "center",
						justifyContent: "center",
						gap: 5,
					}}
				>
					{/* Shine */}
					<div
						style={{
							position: "absolute",
							top: "16%",
							left: "20%",
							width: "32%",
							height: "22%",
							background:
								"radial-gradient(ellipse, rgba(255,255,255,0.20) 0%, transparent 80%)",
							borderRadius: "50%",
							pointerEvents: "none",
						}}
					/>
					{/* Rim */}
					<div
						style={{
							position: "absolute",
							inset: 6,
							borderRadius: "50%",
							border: done
								? "1px solid rgba(246,197,71,0.15)"
								: "1px solid rgba(56,189,248,0.12)",
							pointerEvents: "none",
						}}
					/>

					{/* Ripples */}
					{ripples.map((r) => (
						<span
							key={r.id}
							style={{
								position: "absolute",
								width: 170,
								height: 170,
								borderRadius: "50%",
								background:
									"radial-gradient(circle, rgba(56,189,248,0.22) 0%, transparent 70%)",
								animation: "rippleAnim 0.65s ease-out forwards",
								left: "50%",
								top: "50%",
								transform: "translate(-50%,-50%) scale(0)",
								pointerEvents: "none",
							}}
						/>
					))}

					<div
						style={{
							fontSize: 28,
							lineHeight: 1,
							position: "relative",
							zIndex: 1,
						}}
					>
						📿
					</div>
					<div
						style={{
							fontSize: 10.5,
							letterSpacing: "0.14em",
							fontWeight: 700,
							color: done ? "#f6c547" : "#7dd3fc",
							position: "relative",
							zIndex: 1,
							textShadow: done
								? "0 0 10px rgba(246,197,71,0.5)"
								: "0 0 8px rgba(56,189,248,0.4)",
						}}
					>
						{done ? "COMPLETE" : "TAP"}
					</div>
				</button>
			</div>

			{/* Reset + Total */}
			<div
				style={{
					display: "flex",
					gap: 12,
					alignItems: "center",
					zIndex: 10,
					marginBottom: 14,
				}}
			>
				<button
					onClick={reset}
					style={{
						padding: "9px 22px",
						borderRadius: 11,
						cursor: "pointer",
						border: "1px solid rgba(148,163,184,0.18)",
						background: "rgba(255,255,255,0.04)",
						color: "#94a3b8",
						fontSize: 12.5,
						fontFamily: "Georgia, serif",
						letterSpacing: "0.06em",
						backdropFilter: "blur(8px)",
						transition: "all 0.2s",
					}}
				>
					↺ Reset
				</button>

				<div
					style={{
						padding: "9px 20px",
						borderRadius: 11,
						background: "rgba(246,197,71,0.08)",
						border: "1px solid rgba(246,197,71,0.2)",
						color: "#f6c547",
						fontSize: 12.5,
						fontFamily: "Georgia, serif",
						letterSpacing: "0.06em",
					}}
				>
					✦ Total: {total}
				</div>
			</div>

			{/* Keyboard hint */}
			<div
				style={{
					fontSize: 11,
					color: "#1e3a5f",
					letterSpacing: "0.08em",
					zIndex: 10,
					marginBottom: 14,
				}}
			>
				Press{" "}
				<span
					style={{
						background: "rgba(255,255,255,0.06)",
						padding: "1px 7px",
						borderRadius: 5,
						color: "#334155",
						fontFamily: "monospace",
						fontSize: 10.5,
					}}
				>
					Space
				</span>{" "}
				or{" "}
				<span
					style={{
						background: "rgba(255,255,255,0.06)",
						padding: "1px 7px",
						borderRadius: 5,
						color: "#334155",
						fontFamily: "monospace",
						fontSize: 10.5,
					}}
				>
					Enter
				</span>{" "}
				to count
			</div>

			{/* Arabic footer */}
			<div
				style={{
					fontSize: 20,
					fontFamily: "'Amiri', 'Traditional Arabic', Georgia, serif",
					color: "rgba(246,197,71,0.35)",
					letterSpacing: "0.1em",
					direction: "rtl",
					textShadow: "0 0 20px rgba(246,197,71,0.18)",
					zIndex: 10,
				}}
			>
				رَمَضَان مُبَارَك
			</div>
		</div>
	);
}
