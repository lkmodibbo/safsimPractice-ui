import { Box, Spacer, Text } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { InforBubble } from 'pages/parents/school-fees/makePayment';

const InfoBanner = ({ bgColor, icon, infoTitle, infoText }) => {
  return (
    <InforBubble bgColor={bgColor} margin="0 0 20px 0">
      <Box display="flex" width="80%" style={{ alignItems: 'center' }}>
        <Box>
          <Text size={Theme.H3}>
            <i className={icon} />
          </Text>
        </Box>
        <Box margin="0 0 0 15px">
          <Text uppercase block size={Theme.Small} style={{ fontWeight: '700' }}>
            {infoTitle}
          </Text>
          <Spacer space={5} />
          <Text>{infoText}</Text>
        </Box>
      </Box>
    </InforBubble>
  );
};

export default InfoBanner;
