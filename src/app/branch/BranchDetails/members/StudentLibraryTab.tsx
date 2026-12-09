import { useState } from "react";
import LibraryIssuesView from "../library/LibraryIssuesView";
import IssueBookModal from "../library/IssueBookModal";

interface StudentLibraryTabProps {
  branchId: string;
  student: {
    memberId: string;
    name: string;
    serialNo?: number | null;
    phone?: string | null;
  };
}

const StudentLibraryTab = ({ branchId, student }: StudentLibraryTabProps) => {
  const [isIssueOpen, setIsIssueOpen] = useState(false);

  return (
    <div className="space-y-4">
      <LibraryIssuesView
        branchId={branchId}
        memberId={student.memberId}
        onOpenIssueModal={() => setIsIssueOpen(true)}
      />

      <IssueBookModal
        isOpen={isIssueOpen}
        onClose={() => setIsIssueOpen(false)}
        branchId={branchId}
        preselectedMember={{
          id: student.memberId,
          name: student.name,
          serial_no: student.serialNo,
          phone: student.phone,
        }}
      />
    </div>
  );
};

export default StudentLibraryTab;
