import { Box, Text } from '@flexisaf/flexibull2';
import Currency from 'components/Currency';
import { ProjectionStyleCard } from 'pages/safsims-configuration/classArmProfile/projection/styles/ProjectionStyleCard';

const PayCard = ({
  label,
  amount,
  color,
  width,
  size,
}: {
  label: string;
  amount: number;
  color: string;
  width?: string;
  size?: string;
}) => {
  return (
    <Box>
      <ProjectionStyleCard
        style={{
          height: '81px',
          flexDirection: 'row',
          justifyContent: 'normal',
          alignItems: 'center',
          gap: '16px',
          padding: '16px',
          minHeight: 'auto',
          minWidth: width,
        }}
      >
        <Box style={{ width: '2px', height: '49px', backgroundColor: color }} />
        <Box className="pc_section">
          <Box className="pc_item">
            <Text className="pc_item_content">{label}</Text>
            <Text className="pc_item_header" style={{ fontSize: size }}>
              <Currency amount={amount} />
            </Text>
          </Box>
        </Box>
      </ProjectionStyleCard>
    </Box>
  );
};

export default PayCard;
