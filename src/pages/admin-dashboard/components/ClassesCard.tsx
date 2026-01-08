import { Box, Button, Grid, Loader, Text } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import useStudentsWithoutClassGet from 'general-hooks/useStudentsWithoutClassGet';
import { ClassLevelDto, StudentDashboardStats, StudentDto } from 'generated';
import { useEffect, useState } from 'react';
import useDisclosure from 'utils/useDisclosure/useDisclosure';
import AssignStudentsModal from '../modals/AssignStudentsModal';

interface IProps {
  termId: string;
  studentsStats: StudentDashboardStats | undefined;
  classLevels: ClassLevelDto[];
}

const ClassesCard = ({ termId, studentsStats, classLevels }: IProps) => {
  const {
    loading,
    students: studentsWithoutClass,
    limit,
    setOffset,
    setLimit,
    totalElements,
    page,
    setTotalElements,
    pageOptions,
  } = useStudentsWithoutClassGet({
    termId,
  });
  const { isOpen, onOpen, onClose } = useDisclosure();

  const studentsWithClass = studentsStats?.total_active || 0 - totalElements;

  const [students, setStudents] = useState<StudentDto[]>(studentsWithoutClass);

  useEffect(() => {
    setStudents(studentsWithoutClass);
  }, [studentsWithoutClass]);

  const callback = (id: string) => {
    setStudents((prev) => prev.filter((item) => item.id !== id));
    setTotalElements((prev) => prev - 1);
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
                Assigned to classes
              </Text>
            </Box>
            <Box onClick={onOpen}>
              <Button color={Theme.PrimaryFontColor}>View students</Button>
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
                  Students with class
                </Text>
                <Text size={Theme.H5}>{studentsWithClass}</Text>
              </Box>
              <Box>
                <Text block>Students without classes</Text>
                <Text size={Theme.H5}>{totalElements}</Text>
              </Box>
            </Grid>
          </Box>
        )}
      </Box>

      <AssignStudentsModal
        termId={termId}
        students={students}
        open={isOpen}
        close={onClose}
        classLevels={classLevels}
        page={page}
        pageOptions={pageOptions}
        limit={limit}
        setLimit={setLimit}
        setOffset={setOffset}
        totalElements={totalElements}
        callback={callback}
        fetching={loading}
      />
    </>
  );
};

export default ClassesCard;
