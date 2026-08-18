import { PostventaTabs } from "@/components/postventa/PostventaTabs";

export default function PostventaLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col">
      <PostventaTabs />
      {children}
    </div>
  );
}
