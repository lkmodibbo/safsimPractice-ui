import { Box, Button, Grid, Text } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import useAllSubjectsFetch from 'general-hooks/useAllSubjectsFetch';
import useArmsFetch from 'general-hooks/useArmsFetch';
import { ClassLevelDto, StudentDashboardStats, SubjectDto } from 'generated';
import { useState } from 'react';
import { returnUpdatedList } from 'utils/utils';
import ClassesCard from './ClassesCard';
import FormTeacherCard from './FormTeacherCard';
import SubjectCard from './SubjectCard';

interface IProps {
  classLevels: ClassLevelDto[];
  termId: string;
  studentsStats: StudentDashboardStats | undefined;
}

const ClassSubjectTeacherCard = ({ classLevels, termId, studentsStats }: IProps) => {
  const { arms, loadingArms } = useArmsFetch();
  const { subjects, loading, setSubjects } = useAllSubjectsFetch();
  const activeLevels = classLevels?.filter((level) => (level.arms || []).length > 0);

  const editSubject = (subject: SubjectDto) => {
    const newList = returnUpdatedList(subject, subjects, 'id');
    setSubjects([...newList]);
  };

  const [sectionCollapse, setSectionCollapse] = useState<boolean>(false);

  const mobileView = window?.screen.width < 480;

  return (
    <>
      <Box
        margin="40px 0 0"
        background="#fff"
        style={{
          border: `1px solid ${Theme.PrimaryBorderColor}`,
          borderRadius: Theme.SecondaryRadius,
        }}
      >
        <Box
          pad="20px"
          style={{
            borderRadius: `${Theme.SecondaryRadius} ${Theme.SecondaryRadius} 0 0`,
            borderBottom: `1px solid ${Theme.PrimaryBorderColor}`,
          }}
        >
          <Grid default="auto max-content" alignItems="center">
            <Box>
              <Text block bold size={Theme.Paragraph}>
                Class, subject & form teacher configuration
              </Text>
            </Box>
            <Box>
              <Button
                pale
                color={Theme.PrimaryGrey}
                fontColor={Theme.PrimaryGrey}
                onClick={() => setSectionCollapse(!sectionCollapse)}
              >
                {sectionCollapse ? 'Open' : 'Collapse'}
              </Button>
            </Box>
          </Grid>
        </Box>
        {sectionCollapse ? null : (
          <Box pad="40px 20px 20px">
            <Grid default="max-content max-content max-content" sm="1fr" gap="40px">
              <Box display="flex">
                <Box
                  pad="10px"
                  background={Theme.PrimaryBackground}
                  style={{ borderRadius: '100px' }}
                >
                  <Text size={Theme.H4} color={Theme.PrimaryGrey}>
                    <i className="saf-level" />
                  </Text>
                </Box>
                <Box margin="0 0 0 15px">
                  <Text bold block size={Theme.H3}>
                    {classLevels?.length}
                  </Text>
                  <Text>Class level created</Text>
                </Box>
              </Box>
              <Box display="flex">
                <Box
                  pad="10px"
                  background={Theme.PrimaryBackground}
                  style={{ borderRadius: '100px' }}
                >
                  <Text size={Theme.H4} color={Theme.PrimaryGrey}>
                    <i className="saf-data" />
                  </Text>
                </Box>
                <Box margin="0 0 0 15px">
                  <Text bold block size={Theme.H3}>
                    {arms.length}
                  </Text>
                  <Text>Class arm created</Text>
                </Box>
              </Box>
              <Box display="flex">
                <Box
                  pad="10px"
                  background={Theme.PrimaryBackground}
                  style={{ borderRadius: '100px' }}
                >
                  <Text size={Theme.H4} color={Theme.PrimaryGrey}>
                    <i className="saf-task" />
                  </Text>
                </Box>
                <Box margin="0 0 0 15px">
                  <Text bold block size={Theme.H3}>
                    {subjects.length}
                  </Text>
                  <Text>Class subject created</Text>
                </Box>
              </Box>
            </Grid>

            <Box margin={'15px 0'}>
              <Grid default="1fr 1fr 1fr" sm="1fr">
                <ClassesCard
                  termId={termId}
                  studentsStats={studentsStats}
                  classLevels={activeLevels}
                />
                <SubjectCard
                  subjects={subjects}
                  loading={loading}
                  classLevels={classLevels}
                  editSubject={editSubject}
                />
                <FormTeacherCard termId={termId} />
              </Grid>
            </Box>
          </Box>
        )}
      </Box>
    </>
  );
};

export default ClassSubjectTeacherCard;
