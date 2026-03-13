import { ReactNode } from "react";
import Header from "./header";

type Props = {
  title: string;
  subtitle?: string;
  children: ReactNode;
};

export default function GlassPage({
  title,
  subtitle = "Manage HADI application content and settings",
  children,
}: Props) {
  return (
    <div className="min-h-screen">
      <Header title={title} subtitle={subtitle} />

      <main className="px-6 pb-8 pt-6 md:px-8 md:pb-10 md:pt-8">
        <div className="mx-auto max-w-7xl">{children}</div>
      </main>
    </div>
  );
}