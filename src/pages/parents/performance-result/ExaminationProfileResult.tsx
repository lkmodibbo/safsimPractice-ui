import useStudentInfoByTermGet from 'general-hooks/useStudenInfoByTermGet';
import useSubjectsByClassLevelsFetch from 'general-hooks/useSubjectsByClassLevelFetch';
import { useMemo, useState } from 'react';

import { Box, Select } from '@flexisaf/flexibull2';

import useGroupTermsBySessions from 'general-hooks/term-hooks/useGroupTermsBySessions';
import ExamStudentProfile from 'pages/safsims-configuration/examination/ExamStudentProfile';
import { SelectOptionType } from 'utils/types';

const ExaminationProfileResult = ({ studentID }: { studentID: string }) => {
  const { sessionValue, selectedTerm, loading, groupedTermsBySessions, setSessionValue } =
    useGroupTermsBySessions({});

  const { studentInfo, loadingStudent } = useStudentInfoByTermGet({
    termId: sessionValue?.value?.term_id,
    studentId: studentID,
  });

  // HANDLE SUBJECT LIST
  const [selectedSubject, setSelectedSubject] = useState<SelectOptionType>(null);
  const { loadingSubjects, subjects } = useSubjectsByClassLevelsFetch({
    classLevelId: studentInfo?.class_level_id ?? '',
  });

  const modiSubjectList = useMemo(() => {
    const list = subjects?.map((item) => ({
      label: item?.subject_name as string,
      value: item?.id,
      extra: item,
    }));

    if (list[0]?.value) {
      setSelectedSubject(list[0]);
    }

    return list;
  }, [subjects]);

  return (
    <div>
      <Box pad="20px 0" display="flex" style={{ gap: '10px' }}>
        <Box>
          <Select
            label="Session"
            placeholder="Select session..."
            loading={loading}
            options={Object?.entries(groupedTermsBySessions)?.map(([sessionId, session]) => ({
              label: sessionId,
              value: session ? session[0] : {},
            }))}
            value={sessionValue}
            onChange={(value) => {
              setSelectedSubject(null);
              setSessionValue(value);
            }}
          />
        </Box>

        <Select
          label="Subject"
          placeholder="Select subject..."
          loading={loadingSubjects}
          options={modiSubjectList}
          value={selectedSubject}
          onChange={(value) => setSelectedSubject(value)}
        />
      </Box>

      {selectedSubject?.value && (
        <Box>
          <ExamStudentProfile studentId={studentID} subjectId={selectedSubject?.value} />
        </Box>
      )}
    </div>
  );
};

export default ExaminationProfileResult;
