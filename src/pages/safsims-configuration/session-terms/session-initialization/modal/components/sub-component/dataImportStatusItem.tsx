import { Box, Tag, Text } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';

interface IProps {
  title: string;
  loading?: boolean;
}

const DataImportStatusItem: React.FC<IProps> = ({ title, loading }) => {
  return (
    <>
      <Box
        margin="0 0 10px"
        style={{
          borderRadius: '5px',
          border: `1px solid ${Theme.PrimaryBorderColor}`,
        }}
      >
        <Box pad="22px" display="flex" style={{ alignItems: 'center' }}>
          <Box width="50%">
            <Text bold size="12px" color={Theme.PrimaryGrey}>
              {title}
            </Text>
          </Box>
          <Box width="50%" align="right">
            {loading ? (
              <Text size="12px" color={Theme.PrimaryGrey}>
                In progress
              </Text>
            ) : (
              <Tag color={Theme.PrimaryGreen} style={{ border: 'none', borderRadius: '5px' }}>
                <>
                  <i className="saf-fi-rr-check" />
                  <Text style={{ margin: '0 0 0 5px' }}>{`${'Passed'}`}</Text>
                </>
              </Tag>
            )}
          </Box>
        </Box>
      </Box>
    </>
  );
};

export default DataImportStatusItem;
