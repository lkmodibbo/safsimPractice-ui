import { Box, Input, Text } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import {
  ProjectionConfigDto,
  StudentProjectionAssessmentProgressResponse,
  WeeklyProjectionDto,
} from 'generated';
import ActualState from 'pages/safsims-configuration/classArmProfile/projection/components/ActualState';
import ProjectedState from 'pages/safsims-configuration/classArmProfile/projection/components/ProjectedState';
import StudentSubjectProjectionTable from 'pages/safsims-configuration/classArmProfile/projection/components/StudentSubjectProjectionTable';
import { WhatsAppReportModal } from 'pages/safsims-configuration/classArmProfile/projection/projection-subject/WhatsAppReport';
import { useMemo, useState } from 'react';
import { nameOrder } from 'utils/utils';
import StudentCard from './components/StudentCard';

type StudentProgressStats = {
  total: number;
  onTrack: number;
};

type props = {
  termId: string;
  subjectId;
  classLevelId;
  armId;
  studentProgressStats: StudentProgressStats;
  studentProgressList: StudentProjectionAssessmentProgressResponse[];
  loadingFetch;
  projectionConfig: ProjectionConfigDto;
  weeklyConfig: WeeklyProjectionDto[];
};

const StudentProjection = ({
  termId,
  armId,
  classLevelId,
  subjectId,
  studentProgressStats,
  studentProgressList,
  loadingFetch,
  projectionConfig,
  weeklyConfig,
}: props) => {
  const [selectedStudent, setSelectedStudent] =
    useState<StudentProjectionAssessmentProgressResponse>({});

  const [openWhatsAppReport, setOpenWhatsAppReport] = useState(false);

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
  return (
    <>
      <Box>
        <StudentCard
          studentProgressStats={studentProgressStats}
          studentProgressList={studentProgressList}
          loadingFetch={loadingFetch}
          termId={termId}
        />
        <Box
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '32px',
          }}
        >
          <Box pad="10px 0">
            <Input
              type="search"
              placeholder="Search students"
              value={search}
              onChange={(e) => setSearch(e?.target?.value)}
            />
          </Box>
          {/* <Button color={Theme.PrimaryGreen} onClick={() => setOpenWhatsAppReport(true)}>
            <i className="saf-whatsapp" />
            Send with Whatsapp
          </Button> */}
        </Box>
        <Box>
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
          <StudentSubjectProjectionTable
            studentProgressList={modiStudentProgressList}
            weeklyConfig={projectionConfig?.track_progress ? weeklyConfig : []}
            handleStudentClick={(value) => setSelectedStudent(value)}
          />
        </Box>
      </Box>
      <WhatsAppReportModal
        open={openWhatsAppReport}
        close={() => setOpenWhatsAppReport(false)}
        subjectId={subjectId}
        classLevelId={classLevelId}
        termId={termId}
        armId={armId}
      />
    </>
  );
};

export default StudentProjection;
