import '@react-pdf-viewer/core/lib/styles/index.css';
import { useLocation } from 'react-router-dom';

import qs from 'query-string';
import StudentResult from './studentResult';

const StudentReport = () => {
  const location = useLocation();
  const {
    studentId,
    termId,
    classLevelId,
    armId,
    configId,
    reportId,
    cumulative,
    traitGroupId,
    includeUnapproved,
    studentName,
  } = qs.parse(location.search);

  const isIncludeUnapproved = includeUnapproved === 'true' ? true : false;

  return (
    <>
      <StudentResult
        studentId={studentId as string}
        termId={termId as string}
        classLevelId={classLevelId as string}
        armId={armId as string}
        configId={configId as string}
        reportId={reportId as string}
        cumulative={cumulative ? true : false}
        traitGroupId={traitGroupId as string}
        includeUnapproved={includeUnapproved ? isIncludeUnapproved : true}
        showPrint={true}
        studentName={studentName as string}
      />
    </>
  );
};

export default StudentReport;
