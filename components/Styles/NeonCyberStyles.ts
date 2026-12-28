const NEON_RING_BASE =
  "group relative isolate overflow-hidden p-4 sm:p-5 lg:p-6 bg-transparent transition-all duration-300 ease-out hover:-translate-y-0.5 before:content-[''] before:pointer-events-none before:absolute before:-z-20 before:top-1/2 before:left-1/2 before:w-[200vmax] before:h-[200vmax] before:-ml-[100vmax] before:-mt-[100vmax] before:animate-spin after:content-[''] after:pointer-events-none after:absolute after:-z-10 after:transition-all after:duration-300";

export const NeonCyber1 = {
  both: `${NEON_RING_BASE} rounded-2xl before:[animation-duration:6s] group-hover:before:[animation-duration:2.2s] after:inset-[2px] after:rounded-[14px]`,
  light:
    "text-slate-900 shadow-[0_0_18px_rgba(8,145,178,0.22),inset_0_0_12px_rgba(8,145,178,0.08)] hover:shadow-[0_0_30px_rgba(8,145,178,0.38),0_0_18px_rgba(236,72,153,0.2)] before:bg-[conic-gradient(from_0deg,rgba(8,145,178,0.38)_0deg,rgba(56,189,248,0.4)_110deg,rgba(168,85,247,0.38)_220deg,#0891b2_275deg,#38bdf8_305deg,#ffffff_328deg,#ec4899_348deg,rgba(8,145,178,0.38)_360deg)] after:bg-[radial-gradient(circle_at_top_right,rgba(6,182,212,0.1),transparent_55%),linear-gradient(180deg,#f8fafc_0%,#f1f5f9_100%)] after:shadow-[inset_0_0_14px_rgba(8,145,178,0.1)]",
  dark:
    "text-cyan-50 shadow-[0_0_22px_rgba(6,182,212,0.32),0_0_12px_rgba(168,85,247,0.2)] hover:shadow-[0_0_38px_rgba(34,211,238,0.55),0_0_24px_rgba(232,121,249,0.38)] before:bg-[conic-gradient(from_0deg,rgba(0,229,196,0.42)_0deg,rgba(56,189,248,0.42)_110deg,rgba(168,85,247,0.42)_220deg,#00e5c4_275deg,#38bdf8_305deg,#ffffff_328deg,#ff2d78_348deg,rgba(0,229,196,0.42)_360deg)] after:bg-[radial-gradient(circle_at_top_right,rgba(34,211,238,0.14),transparent_55%),linear-gradient(180deg,#070a13_0%,#04060c_100%)] after:shadow-[inset_0_0_18px_rgba(6,182,212,0.18)]",
};

export const NeonCyber2 = {
  both: `${NEON_RING_BASE} rounded-xl before:[animation-duration:5.2s] before:[animation-direction:reverse] group-hover:before:[animation-duration:1.9s] after:inset-[2px] after:rounded-[10px]`,
  light:
    "text-slate-900 shadow-[0_0_18px_rgba(217,70,239,0.22)] hover:shadow-[0_0_32px_rgba(217,70,239,0.4),0_0_18px_rgba(56,189,248,0.25)] before:bg-[conic-gradient(from_0deg,rgba(217,70,239,0.38)_0deg,rgba(139,92,246,0.36)_100deg,#d946ef_145deg,#ffffff_165deg,#06b6d4_185deg,rgba(217,70,239,0.38)_230deg,#ec4899_315deg,#ffffff_338deg,#38bdf8_355deg,rgba(217,70,239,0.38)_360deg)] after:bg-[radial-gradient(circle_at_bottom_left,rgba(217,70,239,0.1),transparent_55%),linear-gradient(180deg,#fdfaff_0%,#faf5ff_100%)] after:shadow-[inset_0_0_14px_rgba(217,70,239,0.1)]",
  dark:
    "text-fuchsia-50 shadow-[0_0_24px_rgba(232,121,249,0.34),0_0_12px_rgba(56,189,248,0.22)] hover:shadow-[0_0_40px_rgba(232,121,249,0.6),0_0_26px_rgba(56,189,248,0.4)] before:bg-[conic-gradient(from_0deg,rgba(232,121,249,0.42)_0deg,rgba(168,85,247,0.38)_100deg,#e879f9_140deg,#ffffff_162deg,#38bdf8_184deg,rgba(232,121,249,0.42)_230deg,#ff2d78_315deg,#ffffff_338deg,#38bdf8_355deg,rgba(232,121,249,0.42)_360deg)] after:bg-[radial-gradient(circle_at_bottom_left,rgba(232,121,249,0.15),transparent_55%),linear-gradient(180deg,#0d0514_0%,#06020a_100%)] after:shadow-[inset_0_0_20px_rgba(232,121,249,0.18)]",
};

export const NeonCyber3 = {
  both: `${NEON_RING_BASE} rounded-lg before:[animation-duration:4.8s] group-hover:before:[animation-duration:1.7s] after:inset-[2px] after:rounded-[6px]`,
  light:
    "text-neutral-900 shadow-[0_0_18px_rgba(132,204,22,0.24)] hover:shadow-[0_0_32px_rgba(132,204,22,0.44),0_0_16px_rgba(16,185,129,0.24)] before:bg-[conic-gradient(from_90deg,rgba(132,204,22,0.4)_0deg,rgba(16,185,129,0.4)_160deg,#84cc16_255deg,#bef264_290deg,#ffffff_320deg,#10b981_345deg,rgba(132,204,22,0.4)_360deg)] after:bg-[repeating-linear-gradient(0deg,rgba(101,163,13,0.035)_0px,rgba(101,163,13,0.035)_1px,transparent_1px,transparent_4px),linear-gradient(180deg,#fbfff5_0%,#f3fde8_100%)] after:shadow-[inset_0_0_14px_rgba(132,204,22,0.12)]",
  dark:
    "text-lime-50 shadow-[0_0_24px_rgba(163,230,53,0.34),0_0_12px_rgba(16,185,129,0.2)] hover:shadow-[0_0_40px_rgba(163,230,53,0.6),0_0_26px_rgba(52,211,153,0.4)] before:bg-[conic-gradient(from_90deg,rgba(163,230,53,0.42)_0deg,rgba(52,211,153,0.4)_160deg,#a3e635_255deg,#ecfccb_290deg,#ffffff_320deg,#34d399_345deg,rgba(163,230,53,0.42)_360deg)] after:bg-[repeating-linear-gradient(0deg,rgba(163,230,53,0.05)_0px,rgba(163,230,53,0.05)_1px,transparent_1px,transparent_4px),linear-gradient(180deg,#061106_0%,#030803_100%)] after:shadow-[inset_0_0_20px_rgba(163,230,53,0.18)]",
};

export const NeonCyber4 = {
  both: `${NEON_RING_BASE} rounded-xl before:[animation-duration:6.5s] group-hover:before:[animation-duration:2.2s] after:inset-[2px] after:rounded-[10px]`,
  light:
    "text-stone-900 shadow-[0_0_18px_rgba(245,158,11,0.24)] hover:shadow-[0_0_32px_rgba(245,158,11,0.44),0_0_18px_rgba(249,115,22,0.24)] before:bg-[conic-gradient(from_45deg,rgba(245,158,11,0.4)_0deg,rgba(249,115,22,0.38)_140deg,#f59e0b_250deg,#fbbf24_285deg,#ffffff_318deg,#f97316_345deg,rgba(245,158,11,0.4)_360deg)] after:bg-[radial-gradient(circle_at_top_left,rgba(245,158,11,0.1),transparent_55%),linear-gradient(180deg,#fffdf5_0%,#fef7e0_100%)] after:shadow-[inset_0_0_14px_rgba(245,158,11,0.1)]",
  dark:
    "text-amber-50 shadow-[0_0_24px_rgba(251,191,36,0.34),0_0_12px_rgba(249,115,22,0.22)] hover:shadow-[0_0_40px_rgba(251,191,36,0.6),0_0_26px_rgba(251,146,60,0.42)] before:bg-[conic-gradient(from_45deg,rgba(251,191,36,0.42)_0deg,rgba(251,146,60,0.4)_140deg,#fbbf24_250deg,#fde68a_285deg,#ffffff_318deg,#fb923c_345deg,rgba(251,191,36,0.42)_360deg)] after:bg-[radial-gradient(circle_at_top_left,rgba(251,191,36,0.14),transparent_55%),linear-gradient(180deg,#120b03_0%,#090501_100%)] after:shadow-[inset_0_0_20px_rgba(251,191,36,0.18)]",
};

export const NeonCyber5 = {
  both: `${NEON_RING_BASE} rounded-2xl before:[animation-duration:5.8s] before:[animation-direction:reverse] group-hover:before:[animation-duration:2s] after:inset-[2px] after:rounded-[14px]`,
  light:
    "text-slate-900 shadow-[0_0_18px_rgba(139,92,246,0.24)] hover:shadow-[0_0_32px_rgba(139,92,246,0.44),0_0_18px_rgba(56,189,248,0.25)] before:bg-[conic-gradient(from_180deg,rgba(139,92,246,0.4)_0deg,rgba(56,189,248,0.4)_150deg,#8b5cf6_260deg,#c084fc_295deg,#ffffff_325deg,#38bdf8_348deg,rgba(139,92,246,0.4)_360deg)] after:bg-[radial-gradient(circle_at_center,rgba(139,92,246,0.08),transparent_65%),linear-gradient(180deg,#fbfaff_0%,#f3f0ff_100%)] after:shadow-[inset_0_0_14px_rgba(139,92,246,0.1)]",
  dark:
    "text-violet-50 shadow-[0_0_24px_rgba(167,139,250,0.36),0_0_14px_rgba(56,189,248,0.22)] hover:shadow-[0_0_42px_rgba(167,139,250,0.62),0_0_28px_rgba(56,189,248,0.42)] before:bg-[conic-gradient(from_180deg,rgba(167,139,250,0.42)_0deg,rgba(56,189,248,0.4)_150deg,#a78bfa_260deg,#e879f9_295deg,#ffffff_325deg,#38bdf8_348deg,rgba(167,139,250,0.42)_360deg)] after:bg-[radial-gradient(circle_at_center,rgba(167,139,250,0.14),transparent_65%),linear-gradient(180deg,#090518_0%,#04020c_100%)] after:shadow-[inset_0_0_20px_rgba(167,139,250,0.18)]",
};

export const NeonCyber6 = {
  both: `${NEON_RING_BASE} rounded-xl before:[animation-duration:4.5s] group-hover:before:[animation-duration:1.5s] after:inset-[3px] after:rounded-[9px]`,
  light:
    "text-neutral-900 shadow-[0_0_18px_rgba(244,63,94,0.24)] hover:shadow-[0_0_34px_rgba(244,63,94,0.46),0_0_18px_rgba(249,115,22,0.26)] before:bg-[conic-gradient(from_0deg,rgba(244,63,94,0.4)_0deg,#f43f5e_60deg,#ffffff_82deg,#fb923c_104deg,rgba(244,63,94,0.4)_160deg,#f43f5e_240deg,#ffffff_262deg,#ec4899_284deg,rgba(244,63,94,0.4)_360deg)] after:bg-[radial-gradient(circle_at_bottom_right,rgba(244,63,94,0.09),transparent_55%),linear-gradient(180deg,#fff7f8_0%,#ffecef_100%)] after:shadow-[inset_0_0_14px_rgba(244,63,94,0.1)]",
  dark:
    "text-rose-50 shadow-[0_0_24px_rgba(251,113,133,0.38),0_0_14px_rgba(249,115,22,0.24)] hover:shadow-[0_0_42px_rgba(244,63,94,0.65),0_0_28px_rgba(251,146,60,0.44)] before:bg-[conic-gradient(from_0deg,rgba(251,113,133,0.42)_0deg,#ff2d78_60deg,#ffffff_82deg,#fb923c_104deg,rgba(251,113,133,0.42)_160deg,#f43f5e_240deg,#ffffff_262deg,#fb7185_284deg,rgba(251,113,133,0.42)_360deg)] after:bg-[radial-gradient(circle_at_bottom_right,rgba(244,63,94,0.15),transparent_55%),linear-gradient(180deg,#150409_0%,#0a0204_100%)] after:shadow-[inset_0_0_20px_rgba(244,63,94,0.2)]",
};

export const NeonCyber7 = {
  both: `${NEON_RING_BASE} rounded-2xl before:[animation-duration:5.5s] group-hover:before:[animation-duration:1.8s] after:inset-[2px] after:rounded-[14px]`,
  light:
    "text-slate-900 shadow-[0_0_20px_rgba(14,165,233,0.24),0_0_20px_rgba(236,72,153,0.18)] hover:shadow-[0_0_34px_rgba(14,165,233,0.44),0_0_30px_rgba(236,72,153,0.36)] before:bg-[conic-gradient(from_0deg,#06b6d4_0deg,#ffffff_25deg,#38bdf8_65deg,rgba(56,189,248,0.35)_125deg,#ec4899_180deg,#ffffff_205deg,#a855f7_245deg,rgba(168,85,247,0.35)_305deg,#06b6d4_360deg)] after:bg-[radial-gradient(circle_at_top_left,rgba(14,165,233,0.1),transparent_50%),radial-gradient(circle_at_bottom_right,rgba(236,72,153,0.1),transparent_50%),linear-gradient(180deg,#f8fafc_0%,#f1f5f9_100%)] after:shadow-[inset_0_0_16px_rgba(56,189,248,0.1)]",
  dark:
    "text-slate-100 shadow-[0_0_26px_rgba(34,211,238,0.34),0_0_22px_rgba(244,114,182,0.26)] hover:shadow-[0_0_44px_rgba(34,211,238,0.58),0_0_38px_rgba(244,114,182,0.46)] before:bg-[conic-gradient(from_0deg,#00e5c4_0deg,#ffffff_25deg,#38bdf8_65deg,rgba(56,189,248,0.36)_125deg,#ff2d78_180deg,#ffffff_205deg,#a855f7_245deg,rgba(168,85,247,0.36)_305deg,#00e5c4_360deg)] after:bg-[radial-gradient(circle_at_top_left,rgba(34,211,238,0.15),transparent_50%),radial-gradient(circle_at_bottom_right,rgba(244,114,182,0.15),transparent_50%),linear-gradient(180deg,#070916_0%,#04050c_100%)] after:shadow-[inset_0_0_20px_rgba(34,211,238,0.15)]",
};

export const NeonCyber8 = {
  both: `${NEON_RING_BASE} rounded-xl before:[animation-duration:7s] before:[animation-direction:reverse] group-hover:before:[animation-duration:2.4s] after:inset-[2px] after:rounded-[10px]`,
  light:
    "text-slate-900 shadow-[0_0_18px_rgba(56,189,248,0.24)] hover:shadow-[0_0_32px_rgba(56,189,248,0.44),0_0_18px_rgba(99,102,241,0.22)] before:bg-[conic-gradient(from_120deg,rgba(56,189,248,0.4)_0deg,rgba(99,102,241,0.38)_140deg,#38bdf8_250deg,#e0f2fe_285deg,#ffffff_315deg,#6366f1_345deg,rgba(56,189,248,0.4)_360deg)] after:bg-[linear-gradient(135deg,rgba(56,189,248,0.1)_0%,transparent_45%,rgba(99,102,241,0.08)_100%),linear-gradient(180deg,#f5faff_0%,#edf6ff_100%)] after:shadow-[inset_0_0_14px_rgba(56,189,248,0.12)]",
  dark:
    "text-sky-50 shadow-[0_0_24px_rgba(56,189,248,0.36),0_0_12px_rgba(99,102,241,0.22)] hover:shadow-[0_0_40px_rgba(125,211,252,0.6),0_0_26px_rgba(129,140,248,0.42)] before:bg-[conic-gradient(from_120deg,rgba(56,189,248,0.42)_0deg,rgba(129,140,248,0.4)_140deg,#38bdf8_250deg,#bae6fd_285deg,#ffffff_315deg,#818cf8_345deg,rgba(56,189,248,0.42)_360deg)] after:bg-[linear-gradient(135deg,rgba(125,211,252,0.14)_0%,transparent_45%,rgba(99,102,241,0.12)_100%),linear-gradient(180deg,#050e1f_0%,#030812_100%)] after:shadow-[inset_0_0_20px_rgba(56,189,248,0.18)]",
};

export const NeonCyber9 = {
  both: `${NEON_RING_BASE} rounded-lg before:[animation-duration:5s] group-hover:before:[animation-duration:1.8s] after:inset-[2px] after:rounded-[6px]`,
  light:
    "text-neutral-900 shadow-[0_0_18px_rgba(16,185,129,0.24)] hover:shadow-[0_0_32px_rgba(16,185,129,0.44),0_0_18px_rgba(6,182,212,0.22)] before:bg-[conic-gradient(from_0deg,rgba(16,185,129,0.4)_0deg,rgba(6,182,212,0.38)_140deg,#10b981_255deg,#34d399_290deg,#ffffff_320deg,#06b6d4_345deg,rgba(16,185,129,0.4)_360deg)] after:bg-[repeating-linear-gradient(0deg,rgba(16,185,129,0.035)_0px,rgba(16,185,129,0.035)_1px,transparent_1px,transparent_4px),linear-gradient(180deg,#f5fffb_0%,#ecfdf5_100%)] after:shadow-[inset_0_0_14px_rgba(16,185,129,0.12)]",
  dark:
    "text-emerald-50 shadow-[0_0_24px_rgba(52,211,153,0.36),0_0_12px_rgba(0,229,196,0.22)] hover:shadow-[0_0_40px_rgba(52,211,153,0.6),0_0_26px_rgba(0,229,196,0.42)] before:bg-[conic-gradient(from_0deg,rgba(52,211,153,0.42)_0deg,rgba(0,229,196,0.4)_140deg,#10b981_255deg,#6ee7b7_290deg,#ffffff_320deg,#00e5c4_345deg,rgba(52,211,153,0.42)_360deg)] after:bg-[repeating-linear-gradient(0deg,rgba(52,211,153,0.05)_0px,rgba(52,211,153,0.05)_1px,transparent_1px,transparent_4px),linear-gradient(180deg,#02120a_0%,#010905_100%)] after:shadow-[inset_0_0_20px_rgba(52,211,153,0.18)]",
};

export const NeonCyber10 = {
  both: `${NEON_RING_BASE} rounded-2xl before:[animation-duration:4.6s] group-hover:before:[animation-duration:1.6s] after:inset-[2px] after:rounded-[14px]`,
  light:
    "text-slate-900 shadow-[0_0_20px_rgba(99,102,241,0.24),0_0_16px_rgba(6,182,212,0.2)] hover:shadow-[0_0_36px_rgba(99,102,241,0.46),0_0_28px_rgba(6,182,212,0.36)] before:bg-[conic-gradient(from_0deg,#06b6d4,#3b82f6,#8b5cf6,#ec4899,#ffffff,#06b6d4)] after:bg-[radial-gradient(ellipse_at_top,rgba(99,102,241,0.09),transparent_55%),radial-gradient(ellipse_at_bottom,rgba(6,182,212,0.09),transparent_55%),linear-gradient(180deg,#ffffff_0%,#f8fafc_100%)] after:shadow-[inset_0_0_16px_rgba(99,102,241,0.1)]",
  dark:
    "text-white shadow-[0_0_26px_rgba(129,140,248,0.36),0_0_18px_rgba(0,229,196,0.26)] hover:shadow-[0_0_44px_rgba(129,140,248,0.62),0_0_34px_rgba(0,229,196,0.48)] before:bg-[conic-gradient(from_0deg,#00e5c4,#38bdf8,#a855f7,#ff2d78,#ffffff,#00e5c4)] after:bg-[radial-gradient(ellipse_at_top,rgba(129,140,248,0.15),transparent_55%),radial-gradient(ellipse_at_bottom,rgba(0,229,196,0.13),transparent_55%),linear-gradient(180deg,#080717_0%,#04030c_100%)] after:shadow-[inset_0_0_20px_rgba(129,140,248,0.16)]",
};
