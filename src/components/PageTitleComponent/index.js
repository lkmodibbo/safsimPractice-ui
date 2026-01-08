import { Box, Text } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';

const PageTitleComponent = ({ title }) => {
  return (
    <Box style={{ marginBottom: '20px' }}>
      <Text bold title={title} size={Theme.H6}>
        {title}
      </Text>
    </Box>
  );
};

export default PageTitleComponent;
