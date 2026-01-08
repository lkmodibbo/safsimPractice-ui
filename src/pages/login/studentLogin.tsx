import { Avatar, Box, Button, Layout, SplitLoginLayout, Text } from '@flexisaf/flexibull2';
import wlogo from 'assets/logo-white.png';
import loginImg from 'assets/safman.svg';
import { PrimaryExtInput } from 'components/Input/PrimaryExtInput';
import { Theme } from 'config/theme';
import useSchoolInfoGet from 'general-hooks/useSchoolInfoGet';
import moment from 'moment';
import TakePaperProvider, {
  useTakePaperContext,
} from 'pages/cbt/hooks/take-paper/TakePaperProvider';
import { useEffect, useState } from 'react';
import Media from 'react-media';
import { useNavigate } from 'react-router-dom';
import { useAppSelector } from 'redux/hooks/useAppSelector';
import styled from 'styled-components';
import umsConfig from 'utils/umsConfig';

const { UMS_BASE_URL } = umsConfig;

const Error = styled.em`
  color: #ea2a8a;
  display: block;
  margin-top: 4px;
`;

const StudentLogin = () => {
  const history = useNavigate();
  const { schoolInfo } = useSchoolInfoGet();
  const [studentId, setStudentId] = useState<string>('');
  const { loadingExam, fetchTestTakerExam } = useTakePaperContext();
  const student = useAppSelector((state) => state.global.activeStudent);
  const exam = useAppSelector((state) => state.global.activeExam);

  useEffect(() => {
    if (student) {
      history('/exam-info');
    }
  }, [student, history, exam]);

  return (
    <div data-testid="login">
      <Layout theme={Theme}>
        <SplitLoginLayout
          brand={<img src={wlogo} alt="SAFSIMS Logo" width="150px" />}
          image={loginImg}
          leftFoot={
            <Box>
              <Text block>Version 1.0.0</Text>
              <Text>
                Copyright © {moment().format('YYYY')} <strong>Flexisaf Edusoft Limited.</strong> All
                rights reserved.
              </Text>
            </Box>
          }
          rightTop={
            <div style={{ display: 'inline-flex', alignItems: 'center' }}>
              <Media query="(max-width: 480px)">
                {(matches) => {
                  return matches ? (
                    <>
                      <Avatar
                        round
                        size="50px"
                        src={schoolInfo?.basic_school_information_dto?.logo || ''}
                        name={schoolInfo?.basic_school_information_dto?.school_name || ''}
                      />
                    </>
                  ) : (
                    <>
                      <Avatar
                        round
                        size="50px"
                        src={schoolInfo?.basic_school_information_dto?.logo || ''}
                        name={schoolInfo?.basic_school_information_dto?.school_name || ''}
                      />
                      <Text style={{ marginLeft: '10px' }}>
                        {schoolInfo?.basic_school_information_dto?.school_name}
                      </Text>
                    </>
                  );
                }}
              </Media>
            </div>
          }
          rightFoot={
            <Box align="right">
              <Text>
                {' '}
                <a href="http://support.safsims.com" target="_blank">
                  Help
                </a>
              </Text>
              &nbsp;&nbsp;&nbsp;
              <Text>
                {' '}
                <a href="http://safsims.com/privacy" target="_blank">
                  Privacy Policy
                </a>
              </Text>
              &nbsp;&nbsp;&nbsp;
            </Box>
          }
        >
          <Box>
            <Text block capitalize size="1.8rem">
              Login
            </Text>
            <Text style={{ marginTop: '15px' }} color={Theme.PrimaryGrey}>
              Login with your student ID to take your test/exam
            </Text>

            <Box height="1.5rem" />
            <PrimaryExtInput
              label="Enter your Student ID"
              value={studentId}
              onChange={(e) => setStudentId(e.target.value)}
            />

            <Media query="(max-width: 480px)">
              {(matches) => {
                return matches ? (
                  <Box>
                    <Box margin="25px 0 20px">
                      <Button
                        elevate="high"
                        height={46}
                        pad="0 0 0 35px"
                        block
                        iconRight={<i className="flexibull-angle-right" />}
                        disabled={!studentId}
                        progress={loadingExam}
                        onClick={() => fetchTestTakerExam(studentId)}
                      >
                        Login
                      </Button>
                    </Box>
                  </Box>
                ) : (
                  <Box
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'auto max-content',
                      gridGap: '10px',
                    }}
                    pad="20px 0 0 0"
                  >
                    <div />
                    <Button
                      elevate="high"
                      height={46}
                      pad="0 0 0 35px"
                      block
                      iconRight={<i className="flexibull-angle-right" />}
                      disabled={!studentId}
                      progress={loadingExam}
                      onClick={() => fetchTestTakerExam(studentId)}
                    >
                      Login
                    </Button>
                  </Box>
                );
              }}
            </Media>
          </Box>
        </SplitLoginLayout>
      </Layout>
    </div>
  );
};

const StudentLoginScreen = () => {
  return (
    <TakePaperProvider>
      <StudentLogin />
    </TakePaperProvider>
  );
};

export default StudentLoginScreen;
