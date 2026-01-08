import { Box, Grid, Input, Loader, Text } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import {
  ProjectionConfigDto,
  StudentProjectionAssessmentProgressResponse,
  SubjectDto,
} from 'generated';
import { useEffect, useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { select_school_admin, select_super_admin } from 'redux/privileges/selectors';
import { getUrlParam, nameOrder } from 'utils/utils';
import { useWeeklyProjection } from '../../hooks/useWeeklyProjection';
import { useStudentProjection } from '../hooks/useStudentProjection';
import { StudentRibbon } from '../projection-subject';
import { WhatsAppReportModal } from '../projection-subject/WhatsAppReport';
import ActualState from './ActualState';
import ProjectedState from './ProjectedState';
import { StudentProgressTab } from './StudentProgressTab';
import StudentSubjectProjectionTable from './StudentSubjectProjectionTable';
import SubjectProjectionCard from './SubjectProjectionCard';

type IProps = {
  subject: SubjectDto;
  projectionConfig: ProjectionConfigDto;
};

const SubjectProjectionProgress: React.FC<IProps> = ({ subject, projectionConfig }) => {
  const history = useNavigate();
  const urlLevel = getUrlParam('level') as string;
  const urlArm = getUrlParam('arm') as string;
  const urlTerm = getUrlParam('term') as string;

  const superAdmin = useSelector(select_super_admin);
  const schoolAdmin = useSelector(select_school_admin);

  const [openWhatsAppReport, setOpenWhatsAppReport] = useState(false);

  // ######   S T A R T  :  W E E K L Y   P R O J E C T I O N   L O G I C
  // HANDLE WEEKLY PROJECTION FETCH
  const { loadingFetch: loadingWeekly, weeklyConfig, fetchWeeklyConfig } = useWeeklyProjection();
  useEffect(() => {
    if (subject?.id && projectionConfig?.track_progress) {
      fetchWeeklyConfig({ classLevelId: urlLevel, subjectId: subject?.id });
    }
  }, [urlLevel, fetchWeeklyConfig, subject?.id, projectionConfig?.track_progress]);
  // ######   E N D  :  W E E K L Y   P R O J E C T I O N   L O G I C

  // ######   S T A R T  :  S T U D E N T   P R O J E C T I O N   P R O G R E S S    L O G I C
  const [selectedStudent, setSelectedStudent] =
    useState<StudentProjectionAssessmentProgressResponse>({});
  const {
    loadingFetch: loadingStudentProjectionProgress,
    fetchStudentProjectionProgress,
    studentProgressList,
    studentProgressStats,
  } = useStudentProjection();

  useEffect(() => {
    if (urlLevel && urlTerm && urlArm && subject?.id) {
      fetchStudentProjectionProgress({
        armId: urlArm,
        classLevelId: urlLevel,
        subjectId: subject?.id,
        termId: urlTerm,
      });
    }
  }, [urlLevel, urlTerm, urlArm, subject?.id, fetchStudentProjectionProgress]);

  // Handle the Next and Previous toggle of student
  const toggleStudent = (direction: string) => {
    const listCount = studentProgressList?.length;
    const currentPositon = studentProgressList?.findIndex(
      (item) => item?.student?.id === selectedStudent?.student?.id,
    );

    if (currentPositon > -1) {
      if (direction === 'NEXT') {
        const nextPosition = listCount > currentPositon + 1 ? currentPositon + 1 : 0;
        setSelectedStudent(studentProgressList[nextPosition]);
      } else {
        const prevPosition = currentPositon === 0 ? listCount - 1 : currentPositon - 1;
        setSelectedStudent(studentProgressList[prevPosition]);
      }
    }
  };

  const [search, setSearch] = useState('');
  const modiStudentProgressList = useMemo(() => {
    return studentProgressList?.filter((item) => {
      const name = nameOrder({ data: item?.student });
      if (name.toUpperCase().includes(search?.toUpperCase())) {
        return true;
      } else {
        return false;
      }
    });
  }, [search, studentProgressList]);
  // ######   E N D  :  S T U D E N T   P R O J E C T I O N   P R O G R E S S    L O G I C

  return (
    <Box pad="20px 0" style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
      {/* header */}
      {selectedStudent?.student?.id ? null : (
        <Grid default="repeat(4, 1fr)">
          <Input
            name="firstname"
            iconLeft="saf-search"
            type="search"
            placeholder="Search student by name"
            value={search}
            onChange={(e) => setSearch(e?.target?.value)}
          />
        </Grid>
      )}

      {subject?.id && (
        <>
          {loadingStudentProjectionProgress || loadingWeekly ? (
            <Box align="center">
              <Loader margin="auto" />
            </Box>
          ) : (
            <>
              {selectedStudent?.student?.id ? (
                <>
                  <Box>
                    <Text
                      style={{ color: Theme.PrimaryBlue, cursor: 'pointer' }}
                      onClick={() => setSelectedStudent({})}
                    >
                      {'< '} Back to student list
                    </Text>
                  </Box>
                  <Box pad="5px">
                    <StudentRibbon
                      studentProgressList={studentProgressList}
                      selectedStudent={selectedStudent}
                      handleSelection={(value) => setSelectedStudent(value)}
                    />
                  </Box>
                  <StudentProgressTab
                    studentProgress={selectedStudent}
                    projectionConfig={projectionConfig}
                    subject={subject}
                    toggleStudent={toggleStudent}
                    setOpenStartWeekModal={undefined}
                    termId={urlTerm}
                  />
                </>
              ) : (
                <>
                  {/* Subject projection student summary */}
                  <SubjectProjectionCard
                    totalStudents={studentProgressStats?.total}
                    totalOnTrack={studentProgressStats?.onTrack}
                    totalLacking={studentProgressStats?.total - studentProgressStats?.onTrack}
                  />

                  {/* Student subject projection table */}
                  <Grid default="repeat(2, 1fr)" tablet="repeat(2, 1fr)" sm="repeat(2, 1fr)">
                    {projectionConfig?.track_progress ? (
                      <Box
                        pad="10px 0"
                        style={{
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'flex-start',
                          gap: '5px',
                        }}
                      >
                        <Text bold size={Theme.Small}>
                          LEGEND
                        </Text>
                        <Box style={{ display: 'flex', gap: '10px' }}>
                          <ActualState label="Actual" />
                          <ProjectedState label="Projection" />
                        </Box>
                      </Box>
                    ) : (
                      <Box />
                    )}
                    {/* <Box pad="10px 0" display="flex">
                      {(schoolAdmin || superAdmin) && (
                        <Button
                          color={Theme.PrimaryGreen}
                          spaceLeft
                          onClick={() => setOpenWhatsAppReport(true)}
                          style={{ marginLeft: 'auto' }}
                        >
                          <i className="saf-whatsapp" />
                          Send via WhatsApp
                        </Button>
                      )}
                    </Box> */}
                  </Grid>
                  <StudentSubjectProjectionTable
                    studentProgressList={modiStudentProgressList}
                    weeklyConfig={projectionConfig?.track_progress ? weeklyConfig : []}
                    handleStudentClick={(value) => setSelectedStudent(value)}
                  />
                </>
              )}
            </>
          )}
          <WhatsAppReportModal
            open={openWhatsAppReport}
            close={() => setOpenWhatsAppReport(false)}
            subjectId={subject?.id}
            classLevelId={urlLevel}
            termId={urlTerm}
            armId={urlArm}
          />
        </>
      )}
    </Box>
  );
};

export default SubjectProjectionProgress;
