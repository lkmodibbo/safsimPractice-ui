import { Box, Button, Grid, Loader, Text } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { ClassLevelDto, SubjectDto } from 'generated';
import useDisclosure from 'utils/useDisclosure/useDisclosure';
import AssignSubjectModal from '../modals/AssignSubjectModal';

interface IProps {
  subjects: SubjectDto[];
  loading?: boolean;
  classLevels: ClassLevelDto[];
  editSubject: (subject: SubjectDto) => void;
}

const SubjectCard = ({ subjects, loading, classLevels, editSubject }: IProps) => {
  const subjectsWithClasses = subjects.filter((item) => item.class_levels?.length);
  const subjectsWithoutClasses = subjects.filter((item) => !item.class_levels?.length);
  const { isOpen, onOpen, onClose } = useDisclosure();

  return (
    <>
      <Box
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
          <Grid default="auto max-content" sm="repeat(2,1fr)" alignItems="center">
            <Box>
              <Text block bold size={Theme.Paragraph}>
                Assigned subjects
              </Text>
            </Box>
            <Box>
              <Button onClick={onOpen} color={Theme.PrimaryFontColor}>
                View subjects
              </Button>
            </Box>
          </Grid>
        </Box>
        {loading ? (
          <Box>
            <Loader section size={60} color={Theme.PrimaryColor} />
          </Box>
        ) : (
          <Box pad="20px">
            <Grid default="1fr 1fr" sm="1fr 1fr" style={{ marginTop: '20px' }}>
              <Box>
                <Text block color="#0066F5">
                  Subjects with class
                </Text>
                <Text size={Theme.H5}>{subjectsWithClasses.length}</Text>
              </Box>
              <Box>
                <Text block>Subjects without classes</Text>
                <Text size={Theme.H5}>{subjectsWithoutClasses.length}</Text>
              </Box>
            </Grid>
          </Box>
        )}
      </Box>

      <AssignSubjectModal
        subjects={subjectsWithoutClasses}
        open={isOpen}
        close={onClose}
        classLevels={classLevels}
        callback={editSubject}
      />
    </>
  );
};

export default SubjectCard;
