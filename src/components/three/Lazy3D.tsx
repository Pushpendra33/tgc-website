"use client";

import dynamic from "next/dynamic";

const Fallback = () => <div className="h-full w-full animate-pulse rounded-[inherit] bg-white/[0.03]" />;

export const GameObjects3D = dynamic(() => import("./GameObjects"), { ssr: false, loading: Fallback });
export const Rally3D = dynamic(() => import("./RallyGame"), { ssr: false, loading: Fallback });
