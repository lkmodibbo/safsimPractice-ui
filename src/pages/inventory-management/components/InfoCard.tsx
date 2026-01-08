import { Box, Text } from '@flexisaf/flexibull2';
import Currency from 'components/Currency';
import { Theme } from 'config/theme';
import { ProjectionStyleCard } from 'pages/safsims-configuration/classArmProfile/projection/styles/ProjectionStyleCard';

const InfoCard = ({ value }: { value: number }) => {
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
        }}
      >
        <Box className="pc_icon">
          <i className="saf-tag-2" style={{ fontSize: '24px', color: Theme.PrimaryColory }}></i>
        </Box>
        <Box className="pc_section">
          <Box className="pc_item">
            <Text className="pc_item_content">Total Items Value (In Stock)</Text>
            <Text className="pc_item_header">
              <Currency amount={value} />
            </Text>
          </Box>
        </Box>
      </ProjectionStyleCard>
    </Box>
  );
};

export default InfoCard;
