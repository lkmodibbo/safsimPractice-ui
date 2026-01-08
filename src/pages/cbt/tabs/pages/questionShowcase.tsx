import {
  Avatar,
  Box,
  Button,
  DropDown,
  Grid,
  Loader,
  RadioButton,
  Spacer,
  Text,
} from '@flexisaf/flexibull2';
import BreadCrumbs from 'components/breadcrumb';
import DeleteModal from 'components/DeleteModal/DeleteModal';
import { Theme } from 'config/theme';
import useSubjectsByTeacherFetch from 'general-hooks/useSubjectsByTeacherFetch';
import parse from 'html-react-parser';
import moment from 'moment';
import useQuestionDelete from 'pages/cbt/hooks/questions/useQuestionDelete';
import useSingleQuestionGet from 'pages/cbt/hooks/questions/useSingleQuestionGet';
import CreateQuestion from 'pages/cbt/modals/createQuestion';
import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { nameOrder } from 'utils/utils';

const QuestionShowcase = () => {
  const { id } = useParams();
  const history = useNavigate();

  const { loading, question, refetch } = useSingleQuestionGet({
    id: id || '',
  });
  const { subjectsByTeacher } = useSubjectsByTeacherFetch();

  const [createQuestion, setCreateQuestion] = useState<boolean>(false);

  const { isDeletingQuestion, deleteQuestion } = useQuestionDelete();
  const [deleteQuestionOpen, setDeleteQuestion] = useState<boolean>(false);
  const handleDeleteQuestion = async ({ questionId }: { questionId?: string }) => {
    if (questionId) {
      const { success } = await deleteQuestion({
        id: questionId,
      });

      if (success) {
        history(`/cbt/subject/${question?.subject?.id}`);
      }
    }
  };

  return (
    <Box pad="30px 36px">
      <BreadCrumbs
        links={[
          { path: `/cbt`, text: 'CBT' },
          {
            path: `/cbt/subject/${question?.subject?.id}`,
            text: question?.subject?.short_name || 'Subject',
          },
        ]}
        last="Question number"
      />

      <Box
        pad="42px"
        margin="50px 0 0"
        background="#FFF"
        style={{
          border: `1px solid ${Theme.PrimaryBorderColor}`,
          borderRadius: Theme.PrimaryRadius,
        }}
      >
        {loading ? (
          <Box pad="150px 0">
            <Loader color={Theme.PrimaryColor} section />
          </Box>
        ) : (
          <>
            <Grid default="max-content auto max-content max-content" alignItems="center">
              {/* <Box>
                <Text color={Theme.PrimaryGrey}> # Question 093 </Text>
              </Box> */}
              <Box />
              <Box />
              <DropDown
                label={
                  <Button
                    color={Theme.PrimaryFade}
                    fontColor={Theme.PrimaryGrey}
                    pad="0 10px"
                    icon={<i className="saf-more" />}
                  />
                }
                trigger="click"
                menuAlign="bottom right"
              >
                <li key="text" style={{ cursor: 'pointer' }}>
                  <Text onClick={() => setCreateQuestion(true)}>
                    <i className="saf-edit-2" /> Edit question
                  </Text>
                </li>
                {/* <li key="text">
                  <Text>
                    <i className="saf-fi-rr-flag" /> Flag question
                  </Text>
                </li> */}
                <li key="text" style={{ cursor: 'pointer' }}>
                  <Text onClick={() => setDeleteQuestion(true)} color={Theme.PrimaryRed}>
                    <i className="saf-close-circle" /> Delete question
                  </Text>
                </li>
              </DropDown>
            </Grid>

            <Box
              margin="20px 0 0"
              pad="0 0 50px 0"
              style={{ borderBottom: `1px solid ${Theme.PrimaryBorderColor}` }}
            >
              <Text uppercase block size="10px">
                Created by
              </Text>
              <Box margin="15px 0 0" display="flex" style={{ alignItems: 'center' }}>
                <Avatar
                  src={question?.created_by?.profile_pic}
                  name={nameOrder({ data: question?.created_by })}
                  size="50px"
                  round
                />
                <Box margin="0 0 0 10px">
                  <Text block size="16px">
                    {nameOrder({ data: question?.created_by })}
                  </Text>
                  <Text color={Theme.PrimaryGrey}>
                    {moment(question?.date_created).format('llll')}
                  </Text>
                </Box>
              </Box>
            </Box>

            <Box pad="50px 0" style={{ borderBottom: `1px solid ${Theme.PrimaryBorderColor}` }}>
              <Grid default="minmax(auto, 250px) minmax(auto, 250px)">
                {/* <Box>
                  <Text uppercase block size="10px">
                    Topic
                  </Text>
                  <Spacer />
                  <Text size="16px"> Grammatical Structure </Text>
                </Box> */}
                <Box>
                  <Text uppercase block size="10px">
                    Question type
                  </Text>
                  <Spacer />
                  <Text size="16px"> {question?.question_type} </Text>
                </Box>
              </Grid>
              <Box margin="50px 0 0 ">
                <Text uppercase block size="10px">
                  Question
                </Text>
                <Box style={{ margin: '10px 0 0' }}>{parse(question?.text || '')}</Box>
              </Box>
              {question?.image && (
                <Box margin="50px 0 0 ">
                  <Text uppercase block size="10px">
                    Image
                  </Text>
                  <img
                    style={{
                      marginTop: '20px',
                    }}
                    src={question?.image || ''}
                    alt="question image"
                  />
                </Box>
              )}
            </Box>

            <Box pad="50px 0">
              <Text uppercase block size="10px">
                Options
              </Text>
              <Box margin="10px 0 ">
                {question?.options?.map((option) => (
                  <Box key={option.id} display="flex" style={{ alignItems: 'center' }}>
                    <i className="saf-braille" style={{ color: Theme.PrimaryGrey }} />
                    <RadioButton
                      spaceLeft
                      disabled
                      checked={option.correct}
                      label={
                        <Text size="16px" color={Theme.PrimaryFontColor}>
                          {option.text}
                        </Text>
                      }
                    />
                    {option.correct && (
                      <Text size="10px" style={{ margin: '0 0 0 10px' }}>
                        <i className="saf-archive-tick" style={{ color: Theme.PrimaryGreen }} />
                        correct answer
                      </Text>
                    )}
                  </Box>
                ))}
              </Box>
            </Box>
          </>
        )}
      </Box>
      {question && (
        <CreateQuestion
          subjects={subjectsByTeacher}
          open={createQuestion}
          question={question}
          close={() => setCreateQuestion(!createQuestion)}
          level={{
            label: question.class_level!.name!,
            value: question.class_level!.class_level_id,
          }}
          subject={question.subject!}
          callback={refetch}
        />
      )}

      {question?.id ? (
        <DeleteModal
          isOpen={deleteQuestionOpen}
          onClose={() => setDeleteQuestion(!deleteQuestionOpen)}
          title="Delete Question"
          description="This action will delete the question from the system"
          isLoading={isDeletingQuestion}
          onDelete={() => handleDeleteQuestion({ questionId: question?.id })}
        />
      ) : null}
    </Box>
  );
};

export default QuestionShowcase;
