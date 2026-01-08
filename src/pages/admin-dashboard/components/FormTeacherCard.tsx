import { Box, Button, Grid, Loader, Text } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import useAcademicStaffsGet from 'general-hooks/useAcademicStaffsGet';
import useClassInformationGet from 'general-hooks/useClassInformationGet';
import { ClassInformationDto } from 'generated';
import useDisclosure from 'utils/useDisclosure/useDisclosure';
import AssignFormTeacherModal from '../modals/AssignFormTeacherModal';

interface IProps {
  termId: string;
}

const FormTeacherCard = ({ termId }: IProps) => {
  const { classInformationList, loading, setClassInformationList } = useClassInformationGet({
    termId,
  });
  const { staffs } = useAcademicStaffsGet();

  const classesWithTeachers = classInformationList.filter(
    (item) => item.main_form_teacher || item.assistant_form_teacher,
  );
  const classesWithoutTeachers = classInformationList.filter(
    (item) => !item.main_form_teacher && !item.assistant_form_teacher,
  );
  const { isOpen, onOpen, onClose } = useDisclosure();

  const callback = (item: ClassInformationDto) => {
    const index = classInformationList.findIndex(
      (data) => data.arm?.id === item.arm?.id && data.class_level?.id === item.class_level?.id,
    );
    if (index !== -1) {
      classInformationList[index] = item;
      setClassInformationList([...classInformationList]);
    }
  };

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
                Assigned form teachers
              </Text>
            </Box>
            <Box>
              <Button onClick={onOpen} color={Theme.PrimaryFontColor}>
                View classes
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
                  Classes with frm. teacher
                </Text>
                <Text size={Theme.H5}>{classesWithTeachers.length}</Text>
              </Box>
              <Box>
                <Text block>Classes without frm. teacher</Text>
                <Text size={Theme.H5}>{classesWithoutTeachers.length}</Text>
              </Box>
            </Grid>
          </Box>
        )}
      </Box>
      <AssignFormTeacherModal
        staffs={staffs}
        open={isOpen}
        close={onClose}
        classInfos={classesWithoutTeachers}
        callback={callback}
        termId={termId}
      />
    </>
  );
};

export default FormTeacherCard;
