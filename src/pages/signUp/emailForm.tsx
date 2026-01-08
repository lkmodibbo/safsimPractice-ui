import { Box, Button, Input, Notify, Text } from '@flexisaf/flexibull2';
import { useState } from 'react';

type EmailFormProps = {
  fetchSchools: (email: string) => void;
  loading: boolean;
};
const EmailForm = ({ fetchSchools, loading }: EmailFormProps) => {
  const [email, setEmail] = useState('');
  const onSubmit = () => {
    if (email) {
      fetchSchools(email);
    } else {
      Notify('Email is required', { status: 'info' });
    }
  };
  return (
    <Box>
      <Box style={{ marginBottom: '20px' }}>
        <Box pad="20px 0">
          <Text block bold size={'28px'}>
            Sign In
          </Text>
        </Box>
        <Text block size={18}>
          Enter your email address below to display your schools
        </Text>
      </Box>

      <form style={{ margin: '10px auto' }}>
        <div style={{ margin: '10px auto' }}>
          <Input
            width={'100%'}
            placeholder="Enter your email address"
            iconLeft="saf-sms"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <Button progress={loading} width={'100%'} block onClick={onSubmit}>
          Continue
        </Button>
      </form>
    </Box>
  );
};

export default EmailForm;
