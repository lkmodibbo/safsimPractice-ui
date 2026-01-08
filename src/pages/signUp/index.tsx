import { Box, Notify, Text } from '@flexisaf/flexibull2';
import { useCallback, useState } from 'react';
import { useDebounce } from 'use-debounce';

import blogo from 'assets/logo.svg';
import { AuthenticationRestControllerService, User } from 'generated';
import { handleError } from 'utils/utils';
import EmailForm from './emailForm';
import NotFound from './notFound';
import SelectSchool from './selectSchool';

const SignUpScreen = () => {
  const [step, setStep] = useState<number>(1);

  const [email, setEmail] = useState<string>('');
  const [schools, setSchools] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [notFound, setNotFound] = useState<boolean>(false);
  const [debouncedEmail] = useDebounce(email, 300);

  const showSelectedSchools = () => {
    if (!email || !isValidEmail(email)) {
      Notify('Invalid email address', { status: 'error' });
      return;
    }
    setStep(2);
  };

  const fetchSchools = useCallback(async (email: string) => {
    setLoading(true);
    try {
      const response = await AuthenticationRestControllerService?.getUserOrganizationsUsingGet({
        username: email,
      });

      const list = response?.filter((item) => item?.basic_school_information_dto?.school_id) ?? [];
      setSchools(list);
      if (list?.length > 0) {
        setNotFound(false);
      } else {
        setNotFound(true);
      }
      setEmail(email);
      setStep(2);
      setLoading(false);
    } catch (err) {
      setSchools([]);
      setLoading(false);
      handleError(err);
    }
  }, []);

  return (
    <Box>
      <Box
        style={{
          display: 'flex',
          flexDirection: 'column',
          minHeight: '100vh',
          alignItems: 'center',
          textAlign: 'center',
        }}
      >
        <Box
          margin="auto"
          style={{
            width: '100%',
            maxWidth: step === 1 ? '370px' : '600px',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <Box
            style={{
              marginTop: '25px auto',
            }}
          >
            <img src={blogo} alt="SAFSIMS Logo" width="100%" height={'60px'} />
          </Box>
          <Box
            pad="20px"
            style={{
              width: '100%',
              margin: '10px auto',
            }}
          >
            {step === 1 && <EmailForm fetchSchools={fetchSchools} loading={loading} />}
            {step === 2 &&
              (notFound ? (
                <NotFound email={email} setStep={setStep} />
              ) : (
                <SelectSchool email={email} schools={schools} />
              ))}
          </Box>
        </Box>
        <Box style={{ fontSize: '12px', padding: '15px 0', margin: 'auto 0 0 0' }}>
          <Text>© 2025 SAFSIMS. All rights reserved.</Text>
          <Text>
            <a href="/terms">Terms and Conditions</a> · <a href="/privacy">Privacy Policy</a>
          </Text>
        </Box>
      </Box>
    </Box>
  );
};

export default SignUpScreen;

function isValidEmail(email: string) {
  const emailPattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  return emailPattern.test(email);
}
