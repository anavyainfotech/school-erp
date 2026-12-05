import { AssignedBranchLayout } from "@/components/layout/AssignedBranchLayout";
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <AssignedBranchLayout role="accountant">{children}</AssignedBranchLayout>
  );
}
