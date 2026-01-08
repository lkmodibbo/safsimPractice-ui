import { Box, Text } from '@flexisaf/flexibull2';
import {
  CumulativeResultAndAssessmentDef,
  ResultGenerationConfigDto,
  TermResultAndAssessmentDef,
} from 'generated';

type IProps = {
  student: any;
  traitResult: any;
  childResult: TermResultAndAssessmentDef | undefined;
  resultConfig: ResultGenerationConfigDto | undefined;
  cumulativeResult?: CumulativeResultAndAssessmentDef;
  isCumulative: boolean;
};

const ResultSummary = ({
  student,
  traitResult,
  childResult,
  resultConfig,
  cumulativeResult,
  isCumulative,
}: IProps) => {
  const outOf = isCumulative
    ? cumulativeResult?.cumulative_result?.result?.out_of
    : childResult?.term_result?.result?.out_of;

  const averageScore = isCumulative
    ? cumulativeResult?.cumulative_result?.result?.average_score
    : childResult?.term_result?.result?.average_score;

  const highestScore = isCumulative
    ? cumulativeResult?.cumulative_result?.result?.highest_score
    : childResult?.term_result?.result?.highest_score;

  const lowestScore = isCumulative
    ? cumulativeResult?.cumulative_result?.result?.lowest_score
    : childResult?.term_result?.result?.lowest_score;

  const finalAverage = isCumulative
    ? cumulativeResult?.cumulative_result?.result?.final_average
    : childResult?.term_result?.result?.final_average;

  const grade = isCumulative
    ? cumulativeResult?.cumulative_result?.result?.grade
    : childResult?.term_result?.result?.grade;
  return (
    <>
      <Box>
        <Text block>Student</Text>
        <Text bold>{`${student?.name}`}</Text>
      </Box>
      <Box>
        <Text block>Report</Text>
        <Text bold>{`${student?.class_level_name} (${student?.arm_name})`}</Text>
      </Box>
      <Box>
        <Text block>Session</Text>
        <Text bold>{resultConfig?.term?.session?.id}</Text>
      </Box>
      <Box>
        <Text block>Term</Text>
        <Text bold>{resultConfig?.term?.school_term_definition?.name}</Text>
      </Box>
      <Box>
        <Text block>No. of students: </Text>
        <Text bold> {outOf}</Text>
      </Box>
      {resultConfig?.has_subject_scores && (
        <>
          <Box style={{ marginTop: '20px' }}>
            <Text block>Class Average: </Text>
            <Text bold>{averageScore}</Text>
          </Box>
          <Box style={{ marginTop: '20px' }}>
            <Text block> Highest Average: </Text>
            <Text bold>{highestScore}</Text>
          </Box>
          <Box style={{ marginTop: '20px' }}>
            <Text block>Lowest Average: </Text>
            <Text bold>{lowestScore}</Text>
          </Box>
          <Box style={{ marginTop: '20px' }}>
            <Text block>Final Average: </Text>
            <Text bold>{finalAverage}</Text>
          </Box>
          <Box style={{ marginTop: '20px' }}>
            <Text block>Final Grade: </Text>
            <Text bold>{grade}</Text>
          </Box>
        </>
      )}
    </>
  );
};

export default ResultSummary;
