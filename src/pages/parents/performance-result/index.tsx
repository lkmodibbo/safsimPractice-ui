import { Box, Tabs } from '@flexisaf/flexibull2';
import moment from 'moment';

import useStudent from '../results/hooks/custom/useStudent';
import { CandidateBubble } from '../styles';

import useSchoolType from 'general-hooks/useSchoolType';
import AcademicProfileResult from './AcademicProfileResult';
import ExaminationProfileResult from './ExaminationProfileResult';
import MonthlyReportResult from './MonthlyReportResult';

const PerformanceResult = () => {
  const [student, setStudent, students] = useStudent();
  const { isProjection, isAcademicProfileActive } = useSchoolType();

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

      <Tabs padContent="20px 0">
        {isProjection ? (
          <Box
            label="Monthly Report"
            iconRight={<i className="saf-calendar-1" style={{ fontSize: '16px' }} />}
            persist={false}
          >
            <MonthlyReportResult
              studentID={student?.id ?? ''}
              selectedDate={moment().startOf('month').format('YYYY-MM-DD')}
            />
          </Box>
        ) : null}
        {isAcademicProfileActive ? (
          <Box
            label="Academic Profile"
            iconRight={<i className="saf-personalcard" style={{ fontSize: '16px' }} />}
            persist={false}
          >
            {student?.id && <AcademicProfileResult studentId={student?.id} />}
          </Box>
        ) : null}
        {isProjection ? (
          <Box
            label="Examination Report"
            iconRight={<i className="saf-note-2" style={{ fontSize: '16px' }} />}
            persist={false}
          >
            <ExaminationProfileResult studentID={student?.id ?? ''} />
          </Box>
        ) : null}
      </Tabs>
    </Box>
  );
};

export default PerformanceResult;
