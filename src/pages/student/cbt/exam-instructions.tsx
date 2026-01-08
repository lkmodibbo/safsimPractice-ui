import {
  Avatar,
  Box,
  Button,
  Grid,
  Spacer,
  StatusIndicator,
  Tag,
  Text,
} from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import TakePaperProvider, {
  useTakePaperContext,
} from 'pages/cbt/hooks/take-paper/TakePaperProvider';
import { useNavigate, useParams } from 'react-router-dom';
import styled, { css } from 'styled-components';
import useBreakpointValue from 'utils/useBreakpointValue/useBreakpointValue';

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
      font-size: 14px;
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
  ${(props) =>
    props.answered &&
    css`
      background-color: ${Theme.PrimaryColor};
      color: #fff;
      border: none;
    `}
`;

const ExamInstructionsComponent = () => {
  const { id } = useParams();
  const history = useNavigate();
  const { student, schoolInfo, paperLite, studentName, loadingTestPaper, handleIsExamOngoing } =
    useTakePaperContext();

  const margin = useBreakpointValue({ base: 'auto 20px', md: 'auto 80px' });
  const schoolSize = useBreakpointValue({ base: '100%', md: '40%' });
  const buttonContainerSize = useBreakpointValue({ base: '16px 20px', md: '16px 80px' });
  return (
    <Box>
      <Grid default="auto max-content" sm="1fr" gap="0">
        <Box style={{ position: 'relative' }}>
          {/* HEADER */}
          <Box pad="20px 0" style={{ borderBottom: `1px solid ${Theme.PrimaryBorderColor}` }}>
            <Box margin={margin} display="flex">
              <Box display="flex" width={schoolSize} style={{ alignItems: 'center' }}>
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
            </Box>
          </Box>
          <Spacer space="50px" />
          <Box pad="30px 0" margin={margin}>
            <Box>
              <Text bold size={Theme.H5}>
                Instructions
              </Text>
            </Box>

            <Box pad="42px 0">
              <List>
                {paperLite?.instruction?.data?.map((item, index) => (
                  <li key={index}>
                    <Text size={Theme.Paragraph}>{item}</Text>
                  </li>
                ))}
              </List>
            </Box>
          </Box>

          <Box
            pad={buttonContainerSize}
            width="100%"
            display="flex"
            background="#FAFAFA"
            style={{
              borderTop: `1px solid ${Theme.PrimaryBorderColor}`,
              position: 'absolute',
              bottom: '0px',
              right: '0px',
              alignItems: 'center',
            }}
          >
            <Box width="50%" display="flex" style={{ alignItems: 'center' }}>
              <Button
                onClick={() => {
                  handleIsExamOngoing(true);
                  history(`/paper-questions/${id}`);
                }}
                iconRight={<i className="saf-arrow-right-1" />}
                progress={loadingTestPaper}
              >
                I’m ready, start paper
              </Button>
            </Box>
          </Box>
        </Box>
        <Box
          height="100vh"
          width="400px"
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
                      {paperLite?.subject?.subject_name}
                    </Text>
                    <Spacer space={3} />
                    <Text block size={Theme.Paragraph} color={Theme.PrimaryGrey}>
                      {paperLite?.name}
                    </Text>
                  </Box>
                  <Box align="right" width="50%">
                    <Tag style={{ borderRadius: Theme.PrimaryRadius }} color={Theme.PrimaryRed}>
                      <Text
                        uppercase
                        size={Theme.Tiny}
                        style={{ fontWeight: '500', letterSpacing: '1px' }}
                      >
                        not started
                      </Text>
                    </Tag>
                  </Box>
                </Box>
              </Box>

              <Box
                pad="0px 20px 20px"
                style={{ borderBottom: `1px solid ${Theme.PrimaryBorderColor}` }}
              >
                <Box display="flex">
                  <Box>
                    <Text block bold size={Theme.Paragraph} color={Theme.PrimaryGreen}>
                      {paperLite?.duration} minutes
                    </Text>
                    <Text size={Theme.Small} color={Theme.PrimaryGrey}>
                      Duration
                    </Text>
                  </Box>
                </Box>
              </Box>

              <Box style={{ borderBottom: `1px solid ${Theme.PrimaryBorderColor}` }}>
                <Box pad="40px 20px 60px">
                  <Text size={Theme.Paragraph} style={{ fontWeight: '600' }}>
                    Question History
                  </Text>
                  <Box margin="30px 0 0">
                    <Box margin="0 0 20px" display="flex">
                      <Box width="80%">
                        <StatusIndicator label={<Text>Total</Text>} color={Theme.PrimaryColor} />
                      </Box>
                      <Box width="20%" align="right">
                        <Text> {paperLite?.number_of_questions}</Text>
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
                      {Array(paperLite?.number_of_questions || 0)
                        .fill('a')
                        .map((item, index) => (
                          <QuestionBox>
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
              width="400px"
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
              <Box width="60%" display="flex" style={{ alignItems: 'center' }}>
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
            </Box>
          </Box>
        </Box>
      </Grid>
    </Box>
  );
};

const ExamInstructions = () => {
  return (
    <TakePaperProvider>
      <ExamInstructionsComponent />
    </TakePaperProvider>
  );
};

export default ExamInstructions;
