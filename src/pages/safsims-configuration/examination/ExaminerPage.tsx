import { useNavigate } from 'react-router-dom';

import { Box, Grid, PageTitle, Spacer, Text } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { useEffect, useMemo } from 'react';
import { useSelector } from 'react-redux';
import { selectCurrentTermDTO } from 'redux/configuration/selector';
import { selectCurrentUser } from 'redux/users/selectors';
import ExaminerStudentList from './ExaminerStudentList';
import useExaminer from './hooks/useExaminer';

const ExaminerPage = () => {
  const history = useNavigate();
  const currentUser = useSelector(selectCurrentUser);
  const currentTerm = useSelector(selectCurrentTermDTO);

  // ######   S T A R T  :   E X A M I N E R    L O G I C
  const {
    loadingFetch,
    examinerClasslevels,
    fetchExaminerClasslevels,
    fetchExaminerReadyClassCount,
    readyCount,
  } = useExaminer();

  useEffect(() => {
    if (currentUser?.id) {
      fetchExaminerReadyClassCount({
        examinerId: currentUser.id,
        termId: currentTerm?.term_id,
      });
    }
  }, [currentUser?.id, currentTerm?.term_id, fetchExaminerReadyClassCount]);

  useEffect(() => {
    if (currentUser?.id) {
      fetchExaminerClasslevels({ examinerId: currentUser.id });
    }
  }, [currentUser?.id, fetchExaminerClasslevels]);
  // ######   E N D  :   E X A M I N E R    L O G I C

  const modiClassList = useMemo(() => {
    return examinerClasslevels.map((classLevel) => ({
      label: classLevel?.name ?? '',
      value: classLevel?.class_level_id,
    }));
  }, [examinerClasslevels]);

  return (
    <div>
      <Box>
        <Box pad="20px 20px 40px">
          <PageTitle>
            <Text bold title="Examination" size={Theme.H6}>
              {`Examination `}
            </Text>
          </PageTitle>
          <Spacer space="20px" />
          <Box
            pad="20px"
            style={{
              borderRadius: Theme.SecondaryRadius,
              border: `0.5px solid #D8D8E3`,
              boxShadow: `0 0 0 2 #00000005`,
            }}
          >
            <Text block>Ready for Exam </Text>
            <Spacer space="10px" />
            <Text block size={'38px'}>
              {readyCount?.reduce((acc, curr) => acc + (curr?.ready_count ?? 0), 0)}
            </Text>
            <Spacer space="10px" />
            <Grid default="repeat(6, 1fr)" gap="10px">
              {readyCount?.map((classLevel, index) => (
                <Box
                  key={classLevel?.class_level_id || index}
                  pad="10px"
                  style={{ background: `#FAF8F9`, borderRadius: Theme.SecondaryRadius }}
                >
                  <Text block>{classLevel?.class_level_name || 'Unknown Class'}</Text>
                  <Text block size={'24px'}>
                    {classLevel?.ready_count || 0}
                  </Text>
                </Box>
              ))}
            </Grid>
          </Box>
          <Spacer space="20px" />

          <ExaminerStudentList classList={modiClassList} termId={currentTerm?.term_id} />
        </Box>
      </Box>
    </div>
  );
};

export default ExaminerPage;
