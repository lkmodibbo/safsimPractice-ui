import { Box, Button, Text } from '@flexisaf/flexibull2';
import { ProjectionStyleCard } from 'pages/safsims-configuration/classArmProfile/projection/styles/ProjectionStyleCard';

const CategoryCard = ({ label, amount, setOpenCategoryListModal }) => {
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
        <Box className="pc_section" style={{ alignItems: 'end' }}>
          <Box className="pc_item">
            <Text className="pc_item_content">{label}</Text>
            <Text className="pc_item_header">{amount}</Text>
          </Box>
          <Box>
            <Button
              onClick={() => {
                setOpenCategoryListModal(true);
              }}
              style={{
                backgroundColor: 'white',
                color: 'black',
                border: '1px solid #D8D8E3',
              }}
            >
              View category
            </Button>
          </Box>
        </Box>
      </ProjectionStyleCard>
    </Box>
  );
};

export default CategoryCard;
