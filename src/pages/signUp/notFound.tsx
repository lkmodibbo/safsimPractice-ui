import { Box, Text, Button } from '@flexisaf/flexibull2';

type NotFoundProps = {
  email: string;
  setStep: (val: number) => void;
};
const NotFound = ({ email, setStep }: NotFoundProps) => {
  return (
    <Box
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        textAlign: 'center',
        width: '50%',
        margin: '0 auto',
      }}
    >
      <Box
        style={{
          borderRadius: '100%',
          border: '1px solid #FBDEC8',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          backgroundColor: '#FBDEC8',
          width: '50px',
          height: '50px',
          padding: 'auto',
          boxSizing: 'border-box',
        }}
      >
        <i className="saf-danger" style={{ fontSize: '30px', color: '#EF7E23' }} />
      </Box>

      <Text block bold size={'28px'}>
        Account not found
      </Text>
      <Text style={{ margin: '18px auto' }} size={'16px'}>
        {' '}
        Sorry we couldn’t find any account associated with this email <strong>{email}</strong>, if
        this is an error contact your school admin
      </Text>
      <Button
        onClick={() => setStep(1)}
        color="#fff"
        fontColor="#383A3F"
        style={{ border: '1px solid #ccc', width: '80%' }}
      >
        ← Go back
      </Button>
    </Box>
  );
};

export default NotFound;
