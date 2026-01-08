import { Box, Grid, Select } from '@flexisaf/flexibull2';
import useSubjectsByStudentGet from 'general-hooks/useSubjectsByStudentGet';
import { ProjectionReport } from 'pages/safsims-configuration/classArmProfile/projection/report/ProjectionReport';
import { useEffect, useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { selectCurrentTerm } from 'redux/configuration/selector';
import { SelectOptionType } from 'utils/types';
import { CandidateBubble } from '../styles';
import useStudent from './hooks/custom/useStudent';

const ProjectionResult = () => {
  const [student, setStudent, students] = useStudent();

  const termId = useSelector(selectCurrentTerm);

  // HANDLE STUDENT SUBJECT LIST
  const [selectedSubject, setSelectedSubject] = useState<SelectOptionType>(null);
  const { loadingSubjects, subjects, fetchSubjectsByStudent } = useSubjectsByStudentGet();

  useEffect(() => {
    if (student?.id && student?.class_level_id && student?.arm_id && termId) {
      fetchSubjectsByStudent({
        studentId: student?.id,
        classLevelId: student?.class_level_id,
        armId: student?.arm_id,
        termId: termId,
      });
    }
  }, [termId, fetchSubjectsByStudent, student?.arm_id, student?.class_level_id, student?.id]);

  const modiSubjectList = useMemo(() => {
    return (
      subjects?.map((item) => ({
        label: item?.subject_name ?? '',
        value: item?.id,
        extra: item,
      })) ?? []
    );
  }, [subjects]);

  useEffect(() => {
    if (subjects?.length > 0) {
      setSelectedSubject({
        label: subjects[0].subject_name ?? '',
        value: subjects[0].id,
        extra: subjects[0],
      });
    } else {
      setSelectedSubject(null);
    }
  }, [subjects]);

  return (
    <Box pad="20px">
      <Box pad="10px 0" display="flex" style={{ flexWrap: 'wrap' }}>
        {students?.map((elem) => {
          return (
            <Box pad="2px">
              <CandidateBubble
                key={elem.name}
                src={elem.photo}
                label={elem.name}
                size={50}
                onClick={() => {
                  setStudent(elem);
                }}
                active={student?.id === elem.id}
              />
            </Box>
          );
        })}
      </Box>

      <Grid default="repeat(4, 1fr)" style={{ padding: '20px 0' }}>
        <Select
          label="Subject"
          placeholder="Select subject..."
          loading={loadingSubjects}
          options={modiSubjectList}
          value={selectedSubject}
          onChange={(value) => setSelectedSubject(value)}
        />
        <Box />
      </Grid>

      {student?.id ? (
        <Box>
          <ProjectionReport student={student} subject={selectedSubject?.extra} termId={termId} />
        </Box>
      ) : null}
    </Box>
  );
};

export default ProjectionResult;
