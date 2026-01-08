import { Box, Grid, Spacer, Text } from '@flexisaf/flexibull2';
import { Progress } from 'components/segmentedProgressbar';
import { Theme } from 'config/theme';
import { AnalysisProgressDto } from 'pages/analysis/interface';

type GProps = {
  analysis: AnalysisProgressDto[];
};

const GeneralAnalysis: React.FC<GProps> = ({ analysis }) => {
  return (
    <Box
      pad="30px 0 30px 0"
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '20px',
        borderBottom: `1px solid ${Theme.PrimaryBorderColor}`,
      }}
    >
      <Grid default="auto" gap="0" alignItems="start">
        <Text bold size={Theme.H6}>
          General attendance statistics
        </Text>
        <Spacer />
        <Text size={Theme.Paragraph}>
          A percentages breakdown of all attendance put together for all classes
        </Text>
      </Grid>

      <Box pad="10px 0">
        <Box>
          <Progress noRadius height="20px" noDetail progressDetail options={analysis} />
        </Box>
      </Box>
    </Box>
  );
};

export default GeneralAnalysis;
