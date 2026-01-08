import { Box, Loader } from '@flexisaf/flexibull2';
import useSingleExamGet from 'pages/cbt/hooks/exam/useSingleExamGet';
import { useParams } from 'react-router-dom';
import { Theme } from 'config/theme';
import { ExamComponent } from './createExams';

const EditExam = () => {
  const { id } = useParams();
  const { exam, loading, refetch } = useSingleExamGet({
    examId: id || '',
  });

  return (
    <>
      <Box>
        {loading ? (
          <Box pad="150px 0">
            <Loader color={Theme.PrimaryColor} section />
          </Box>
        ) : (
          <ExamComponent examToEdit={exam} editCallback={refetch} />
        )}
      </Box>
    </>
  );
};

export default EditExam;
