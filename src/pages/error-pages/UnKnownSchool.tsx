import { Box, Button, Spacer, Text } from '@flexisaf/flexibull2';
import notFound from 'assets/404.svg';
import ghost from 'assets/ghost-strokes.svg';
import singleBg from 'assets/singleBg.svg';
import { useNavigate } from 'react-router-dom';

const UnknownSchool = () => {
  const history = useNavigate();
  return (
    <Box relative pad="30px" style={{ overflow: 'hidden' }} maxHeight="100vh" height="100vh">
      <Box margin="10% auto" align="center" style={{ maxWidth: '300px' }}>
        <img src={ghost} />
        <Spacer space="20px" />
        <img src={notFound} />
        <Spacer space="20px" />
        <Text block size="16px">
          Oops!! Seems an error occuried and we are unable to verify your school details.
        </Text>
        <Text block size="16px">
          Please confirm if "<b>{window?.location.origin}</b>" is the correct school URL.
        </Text>
        <Spacer space="30px" />
        <Button
          iconRight={<i className="flexibull-angle-right" />}
          onClick={() => history('/signin')}
        >
          Go to Login
        </Button>
      </Box>
      <img src={singleBg} style={{ position: 'absolute', bottom: '-80px', right: '-100px' }} />
    </Box>
  );
};

export default UnknownSchool;
