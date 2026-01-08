import { Box, Text } from '@flexisaf/flexibull2';
import { ProjectionStyleCard } from 'pages/safsims-configuration/classArmProfile/projection/styles/ProjectionStyleCard';

const StaffCard = ({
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
              {amount}
            </Text>
          </Box>
        </Box>
      </ProjectionStyleCard>
    </Box>
  );
};

export default StaffCard;
