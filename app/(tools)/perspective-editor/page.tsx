import PerspectiveEditor from "@/components/view/perspective-editor";
import type { Metadata } from "next";
import { Inter } from "next/font/google";

const inter = Inter({ subsets: ["latin"], variable: "--illustration-inter" });

export const metadata: Metadata = {
	title: "Perspective Editor",
	description:
		"Rotate, move, and scale a UI illustration in 3D with a live preview.",
	alternates: { canonical: "/perspective-editor" },
};

export default function PerspectiveEditorPage() {
	return <PerspectiveEditor className={inter.variable} />;
}
