import {
  Avatar,
  Box,
  Button,
  CardSelector,
  Grid,
  Spacer,
  StatusIndicator,
  Tag,
  Text,
} from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { QuestionDto, StudentPaperDto } from 'generated';
import parse from 'html-react-parser';
import TakePaperProvider, {
  useTakePaperContext,
} from 'pages/cbt/hooks/take-paper/TakePaperProvider';
import { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { updateGlobalState } from 'redux/global-store/actions';
import { useAppSelector } from 'redux/hooks/useAppSelector';
import styled, { css } from 'styled-components';
import useBreakpointValue from 'utils/useBreakpointValue/useBreakpointValue';
import ConfirmSubmitModal from './modals/confirmSubmitModal';

const Span = styled.span`
  background-color: ${Theme.PrimaryGrey};
  padding: 10px 20px;
  color: #fff;
  border-radius: ${Theme.PrimaryRadius};
`;

const List = styled.ol`
  margin: 0;
  padding: 0;
  list-style-type: none;

  li {
    counter-increment: step-counter;
    margin-bottom: 36px;

    &:before {
      content: counter(step-counter);
      margin-right: 25px;
      font-size: 16px;
      /* background-color: rgb(0, 200, 200); */
      color: ${Theme.PrimaryGrey};
      font-weight: 700;
      /* padding: 15px 20px; */
      border-radius: 100px;
    }
  }
`;

const QuestionBox = styled.div`
  height: 28px;
  width: 28px;
  border-radius: 100px;
  color: ${Theme.PrimaryGrey};
  border: 1px solid ${Theme.PrimaryGrey};
  background-color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  ${(props) =>
    props.answered &&
    css`
      background-color: ${Theme.PrimaryColor};
      color: #fff;
      border: none;
    `}
  ${(props) =>
    props.active &&
    css`
      background-color: ${Theme.PrimaryGreen};
      color: #fff;
      border: none;
    `}
`;

const ExamCenterComponent = () => {
  const lastViewedQuestionId = useAppSelector((state) => state.global.lastViewedQuestionId);
  const dispatch = useDispatch();
  const {
    fetchTestPaper,
    loadingTestPaper,
    testPaper,
    schoolInfo,
    timeLeft,
    student,
    studentName,
    totalAttempted,
    notAttempted,
    questions,
    setActiveQuestion,
    activeQuestion,
    activeIndex,
    setActiveIndex,
    returnQuestionIndex,
    nextQuestion,
    previousQuestion,
    submitAnswer,
    isSubmittingAnswer,
    submitFinalAnswers,
    signOutTestTaker,
  } = useTakePaperContext();

  const [correctOption, setCorrectOption] = useState<string>('');
  const [submitModal, setSubmitModal] = useState<boolean>(false);

  useEffect(() => {
    fetchTestPaper((data: StudentPaperDto) => {
      if (lastViewedQuestionId) {
        setActiveQuestion(data.paper?.questions?.find(({ id }) => id === lastViewedQuestionId));
        const index = returnQuestionIndex(lastViewedQuestionId);
        setActiveIndex(index);
      } else {
        setActiveQuestion(data.paper?.questions?.[0]);
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (activeQuestion) {
      const choice = activeQuestion?.options?.find((option) => option.correct);
      if (choice) {
        setCorrectOption(choice.id!);
      } else {
        const question = questions?.find(({ id }) => id === activeQuestion.id);
        const choice = question?.options?.find((option) => option.correct);
        if (choice) {
          setCorrectOption(choice.id!);
        } else {
          setCorrectOption('');
        }
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeQuestion]);

  const handleSelection = (val: string) => {
    setCorrectOption(val);
    const answer: QuestionDto = {
      ...activeQuestion,
      options: activeQuestion?.options?.map((option) => ({
        ...option,
        correct: option.id === val,
      })),
    };
    submitAnswer(answer);
  };

  const margin = useBreakpointValue({ base: 'auto 20px', md: 'auto 80px' });
  const imgWidth = useBreakpointValue({ base: '120px', md: '300px' });
  const imgHeight = useBreakpointValue({ base: '120px', md: '300px' });
  const imgMargin = useBreakpointValue({ base: '15px 0 100px', md: '0 0 30px' });
  const buttonContainerSize = useBreakpointValue({ base: '25px 20px', md: '20px 80px' });
  const useContainerWidth = useBreakpointValue({ base: '100%', md: '400px' });
  const bottonPosition = useBreakpointValue({ base: 'fixed', md: 'absolute' });
  const bottonBottomSpace = useBreakpointValue({ base: '87px', md: '0px' });

  return (
    <>
      <Box>
        <Grid default="auto max-content" sm="1fr" gap="0">
          <Box style={{ position: 'relative' }}>
            {/* HEADER */}
            <Box pad="20px 0" style={{ borderBottom: `1px solid ${Theme.PrimaryBorderColor}` }}>
              <Box
                margin={margin}
                display="flex"
                style={{ alignItems: 'center', justifyContent: 'space-between' }}
              >
                <Box display="flex" style={{ alignItems: 'center' }}>
                  <Avatar
                    round
                    size="40px"
                    src={schoolInfo?.basic_school_information_dto?.logo || ''}
                    name={schoolInfo?.basic_school_information_dto?.school_name || ''}
                  />
                  <Box margin="0 0 0 10px">
                    <Text size="14px" bold block>
                      {schoolInfo?.basic_school_information_dto?.school_name}
                    </Text>
                    <Text color={Theme.PrimaryGrey}>this is our motton</Text>
                  </Box>
                </Box>
                <Box>
                  <Box display="flex" align="right">
                    <Box>
                      <Text block bold size={Theme.Paragraph} color={Theme.PrimaryGreen}>
                        {timeLeft}
                      </Text>
                      <Text size={Theme.Small} color={Theme.PrimaryGrey}>
                        Time remaining
                      </Text>
                    </Box>
                  </Box>
                </Box>
              </Box>
            </Box>
            <Spacer space="50px" />
            {/* QUESTIONS */}
            <Box pad="30px 0" margin={margin}>
              <Grid default="auto minmax(auto, 500px)" alignItems="center">
                <Box height="100%" style={{ position: 'relative' }}>
                  <Text uppercase bold block size="10px" color={Theme.PrimaryGrey}>
                    Question {activeIndex + 1} of {questions?.length}
                  </Text>
                  <Spacer space="30px" />
                  <Box>{parse(activeQuestion?.text || '')}</Box>

                  <Box
                    margin="40px 0 0"
                    style={{ display: 'flex', justifyContent: 'space-between' }}
                  >
                    <Box width="60%">
                      {activeQuestion?.options?.map((option) => (
                        <CardSelector
                          key={option.id}
                          name="select"
                          value={option.id}
                          view="label"
                          label={option.text}
                          type="radio"
                          checked={option.id === correctOption}
                          onChange={(e) => {
                            e.stopPropagation();
                            handleSelection(e.target.value);
                          }}
                        />
                      ))}
                    </Box>
                  </Box>
                </Box>
                <Box align="center" margin={imgMargin}>
                  {/* QUESTION IMAGE GOES HERE */}
                  {activeQuestion?.image && (
                    <Box style={{ maxWidth: imgWidth, maxHeight: imgHeight }}>
                      <img
                        style={{
                          height: '100%',
                          width: '100%',
                        }}
                        src={activeQuestion?.image || ''}
                        alt="question image"
                      />
                    </Box>
                  )}
                </Box>
              </Grid>
            </Box>
            {/* ACTION BUTTONS */}
            <Box
              pad={buttonContainerSize}
              width="100%"
              display="flex"
              background="#FAFAFA"
              style={{
                borderTop: `1px solid ${Theme.PrimaryBorderColor}`,
                position: bottonPosition,
                bottom: bottonBottomSpace,
                right: '0px',
                alignItems: 'center',
                zIndex: 2,
              }}
            >
              <Box width="50%" display="flex" style={{ alignItems: 'center' }}>
                <Button
                  pale
                  color={Theme.PrimaryGrey}
                  fontColor={Theme.PrimaryGrey}
                  iconLeft={<i className="saf-arrow-left" />}
                  onClick={previousQuestion}
                  disabled={activeIndex === 0}
                >
                  Previous
                </Button>
              </Box>
              <Box width="50%" align="right">
                <Button
                  onClick={nextQuestion}
                  iconRight={<i className="saf-arrow-right-1" />}
                  disabled={activeIndex === (questions?.length || 0) - 1}
                >
                  Next Question
                </Button>
              </Box>
            </Box>
          </Box>
          {/* TRACKER */}
          <Box
            height="100vh"
            width={useContainerWidth}
            background="#fff"
            style={{
              position: 'relative',
              borderLeft: `1px solid ${Theme.PrimaryBorderColor}`,
              borderTop: `1px solid ${Theme.PrimaryBorderColor}`,
            }}
          >
            <Box margin="auto">
              <Grid default="1fr">
                <Box pad="20px">
                  <Box display="flex">
                    <Box width="50%">
                      <Text block bold size={Theme.H6}>
                        {testPaper?.paper?.subject?.subject_name}
                      </Text>
                      <Spacer space={3} />
                      <Text block size={Theme.Paragraph} color={Theme.PrimaryGrey}>
                        {testPaper?.paper?.name}
                      </Text>
                    </Box>
                    <Box align="right" width="50%">
                      <Tag style={{ borderRadius: Theme.PrimaryRadius }} color="#0066F5">
                        <Text size={Theme.Tiny} style={{ fontWeight: '500', letterSpacing: '1px' }}>
                          {testPaper?.staus}
                        </Text>
                      </Tag>
                    </Box>
                  </Box>
                </Box>

                <Box
                  pad="0px 20px 0px"
                  style={{ borderBottom: `1px solid ${Theme.PrimaryBorderColor}` }}
                >
                  {/* <Box display="flex">
                    <Box>
                      <Text block bold size={Theme.Paragraph} color={Theme.PrimaryGreen}>
                        {timeLeft}
                      </Text>
                      <Text size={Theme.Small} color={Theme.PrimaryGrey}>
                        Time remaining
                      </Text>
                    </Box>
                  </Box> */}
                </Box>

                <Box style={{ borderBottom: `1px solid ${Theme.PrimaryBorderColor}` }}>
                  <Box pad="40px 20px 60px">
                    <Text size={Theme.Paragraph} style={{ fontWeight: '600' }}>
                      Question History
                    </Text>
                    <Box margin="30px 0 0">
                      <Box margin="0 0 20px" display="flex">
                        <Box width="80%">
                          <StatusIndicator
                            label={<Text>Attempted</Text>}
                            color={Theme.PrimaryColor}
                          />
                        </Box>
                        <Box width="20%" align="right">
                          <Text>
                            {' '}
                            <b>{totalAttempted}</b>
                          </Text>
                        </Box>
                      </Box>
                      <Box display="flex">
                        <Box width="80%">
                          <StatusIndicator
                            label={<Text>Not Attempted</Text>}
                            color={Theme.PrimaryGrey}
                          />
                        </Box>
                        <Box width="20%" align="right">
                          <Text>
                            <b>{notAttempted}</b>
                          </Text>
                        </Box>
                      </Box>
                    </Box>
                  </Box>
                </Box>

                <Box>
                  <Box pad="40px 20px 20px">
                    <Text size={Theme.Paragraph} style={{ fontWeight: '600' }}>
                      Question List
                    </Text>
                    <Box margin="30px 0 0">
                      <Grid default="1fr 1fr 1fr 1fr 1fr 1fr 1fr" sm="1fr 1fr 1fr 1fr 1fr">
                        {questions?.map((question, index) => (
                          <QuestionBox
                            key={question.id}
                            answered={question.options?.find((x) => x.correct)}
                            active={question.id === activeQuestion?.id}
                            onClick={() => {
                              setActiveQuestion(question);
                              dispatch(
                                updateGlobalState({
                                  lastViewedQuestionId: question.id,
                                }),
                              );
                              setActiveIndex(index);
                            }}
                          >
                            <Text>{index + 1}</Text>
                          </QuestionBox>
                        ))}
                      </Grid>
                    </Box>
                  </Box>
                </Box>
              </Grid>
              <Box
                pad="20px"
                width={useContainerWidth}
                display="flex"
                background="#FAFAFA"
                style={{
                  borderTop: `1px solid ${Theme.PrimaryBorderColor}`,
                  borderLeft: `1px solid ${Theme.PrimaryBorderColor}`,
                  position: 'fixed',
                  bottom: '0px',
                  right: '0px',
                  alignItems: 'center',
                }}
              >
                <Box width="50%" display="flex" style={{ alignItems: 'center' }}>
                  <Avatar round size="30px" name={studentName} src={student?.profile_pic} />
                  <Box margin="0 0 0 10px">
                    <Text bold block size={Theme.Paragraph}>
                      {studentName}
                    </Text>
                    <Text size={Theme.Small} color={Theme.PrimaryGrey}>
                      {student?.student_id}
                    </Text>
                  </Box>
                </Box>
                <Box width="50%" align="right">
                  <Button onClick={() => setSubmitModal(true)} color={Theme.PrimaryGreen}>
                    Submit Paper
                  </Button>
                </Box>
              </Box>
            </Box>
          </Box>
        </Grid>
      </Box>

      <ConfirmSubmitModal
        isOpen={submitModal}
        onClose={() => setSubmitModal(false)}
        isLoading={isSubmittingAnswer}
        onSubmit={submitFinalAnswers}
        notAttempted={notAttempted}
      />
    </>
  );
};

const ExamCenter = () => {
  return (
    <TakePaperProvider>
      <ExamCenterComponent />
    </TakePaperProvider>
  );
};

export default ExamCenter;
