import { Fragment, useMemo, useState } from 'react';

import { Box, Grid, Spacer, Table, Text } from '@flexisaf/flexibull2';
import { ColorBall } from 'components/ColorBall';
import { MobileResult, ResultTable } from 'components/StyledTable';
import { Theme } from 'config/theme';
import {
  CumulativeResultAndAssessmentDef,
  GroupedStudentSkillAssessmentResponse,
  ResultGenerationConfigDto,
  TermResultAndAssessmentDef,
} from 'generated';
import { ResultBookLayout } from 'pages/safsims-configuration/classArmProfile/styles/result';
import { lighten } from 'polished';
import Media from 'react-media';
import { FIX_ANY } from 'utils/types';
import Breakdown from '../modal/breakdown';

const AssessmentColums = ({
  isCumulative,
  cumulativeResult,
  childResult,
}: {
  isCumulative: boolean;
  cumulativeResult?: CumulativeResultAndAssessmentDef;
  childResult?: TermResultAndAssessmentDef;
}) => (
  <>
    {isCumulative
      ? cumulativeResult?.term_results?.map((term) => (
          <th key={term?.term_result?.term?.term_type}>
            {' '}
            <Text uppercase>{term?.term_result?.term?.term_type}</Text>{' '}
          </th>
        )) ?? null
      : childResult?.group_assessment_definition?.assessment_definitions?.map((assessment) => (
          <th key={assessment.id}>
            {' '}
            <Text uppercase>{assessment.assessment_name}</Text>{' '}
          </th>
        )) ?? null}
  </>
);

const SubjectRows = ({
  isCumulative,
  cumulativeResult,
  childResult,
  viewSubjectBreakdown,
}: {
  isCumulative: boolean;
  cumulativeResult?: CumulativeResultAndAssessmentDef;
  childResult?: TermResultAndAssessmentDef;
  viewSubjectBreakdown: (id: string) => void;
}) => (
  <>
    {isCumulative
      ? cumulativeResult?.cumulative_result?.subject_results?.map((cum_subject_result) => (
          <tr key={cum_subject_result?.subject_id}>
            <td>
              <Text bold>{cum_subject_result.subject_name}</Text>
            </td>
            {cumulativeResult?.term_results?.map((term) => {
              const subjectResult = term?.term_result?.subject_results?.find(
                (subj) => subj?.subject_id === cum_subject_result?.subject_id,
              );
              return (
                <td key={`${cum_subject_result?.subject_id}-${term?.term_result?.term?.term_type}`}>
                  <Text>{subjectResult?.result?.final_average}</Text>
                </td>
              );
            })}
            <td>
              <Text bold>{cum_subject_result?.result?.final_average}</Text>
            </td>
            <td>
              <Text bold>{cum_subject_result?.result?.grade}</Text>
            </td>
            <td>
              <Text size="10px">{cum_subject_result?.result?.comments}</Text>
            </td>
          </tr>
        )) ?? null
      : childResult?.term_result?.subject_results?.map((subject) => (
          <tr
            key={subject.subject_id}
            onClick={() => viewSubjectBreakdown(subject?.subject_id as string)}
          >
            <td>
              <Text bold>{subject.subject_name}</Text>
            </td>
            {subject?.assessment_results?.map((item) => (
              <td>
                <Text>{item?.result?.score}</Text>
              </td>
            ))}
            <td>
              <Text bold>{subject?.result?.final_average}</Text>
            </td>
            <td>
              <Text bold>{subject?.result?.grade}</Text>
            </td>
            <td>
              <Text size="10px">{subject?.result?.comments}</Text>
            </td>
          </tr>
        )) ?? null}
  </>
);

type StudentResultProps = {
  childResult?: TermResultAndAssessmentDef;
  studentComments: FIX_ANY[];
  studentSkillsResults: GroupedStudentSkillAssessmentResponse | undefined;
  attendanceSummary: FIX_ANY;
  isCumulative: boolean;
  cumulativeResult?: CumulativeResultAndAssessmentDef;
  resultConfig: ResultGenerationConfigDto;
};

const StudentResult = (props: StudentResultProps) => {
  const {
    childResult,
    studentComments,
    studentSkillsResults,
    attendanceSummary,
    isCumulative,
    cumulativeResult,
    resultConfig,
  } = props;

  const [breakdownModal, setBreakdownModal] = useState(false);
  const [subjectBreakdown, setSubjectBreakdown] = useState({});

  const resultComment = useMemo(() => {
    let principalComment =
      studentComments?.find(
        (item) =>
          item.staff_comment_type === 'PRINCIPAL_COMMENT' &&
          item?.result_generation_config?.id === resultConfig?.id,
      )?.comments ?? '';
    let formTeacherComment =
      studentComments?.find(
        (item) =>
          item.staff_comment_type === 'FORM_TEACHER_COMMENT' &&
          item?.result_generation_config?.id === resultConfig?.id,
      )?.comments ?? '';

    // If no result config comment exist, check for existing comment that have no result config id.
    if (principalComment === '') {
      principalComment =
        studentComments?.find(
          (item) =>
            item.staff_comment_type === 'PRINCIPAL_COMMENT' &&
            item?.result_generation_config?.id === undefined,
        )?.comments ?? '';
    }
    if (formTeacherComment === '') {
      formTeacherComment =
        studentComments?.find(
          (item) =>
            item.staff_comment_type === 'FORM_TEACHER_COMMENT' &&
            item?.result_generation_config?.id === undefined,
        )?.comments ?? '';
    }

    return {
      principalComment,
      formTeacherComment,
    };
  }, [resultConfig?.id, studentComments]);

  const classTeacherComment = studentComments.length
    ? studentComments.filter((item) => item.staff_comment_type === 'FORM_TEACHER_COMMENT')
    : [];
  const principalComment = studentComments.length
    ? studentComments.filter((item) => item.staff_comment_type === 'PRINCIPAL_COMMENT')
    : [];

  const viewSubjectBreakdown = (id) => {
    const subject =
      childResult?.term_result?.subject_results?.filter((result) => {
        return result.subject_id == id;
      })[0] ?? [];
    setSubjectBreakdown(subject);
    setBreakdownModal(true);
  };

  return (
    <>
      <Media query="(max-width: 480px)">
        {(matches) => {
          return matches ? (
            <Box margin="20px 0 0">
              {childResult?.term_result?.subject_results?.map((subject) => (
                <MobileResult>
                  <div className="subjectHeader">
                    <Grid sm="auto max-content">
                      <Box>
                        <Text bold>{subject.subject_name}</Text>
                      </Box>
                      <Box>
                        <Text>{subject?.result?.grade}</Text>
                      </Box>
                    </Grid>
                  </div>
                  <Box display="flex">
                    {subject?.assessment_results?.map((item) => (
                      <div className="subjectResult">
                        <div className="assessmentName">
                          <Text size="10px">
                            {item?.result?.assessment_name} ({item?.result?.percentage})
                          </Text>
                        </div>
                        <div className="assessmentScore">
                          <Text size="10px">{item?.result?.score}</Text>
                        </div>
                      </div>
                    ))}

                    <div className="subjectResult">
                      <div className="assessmentName">
                        <Text size="10px"> Total </Text>
                      </div>
                      <div className="assessmentScore">
                        <Text size="10px">{subject?.result?.final_average}</Text>
                      </div>
                    </div>
                  </Box>
                  <div className="subjectComment">
                    <Text size="10px">{subject?.result?.comments}</Text>
                  </div>
                </MobileResult>
              ))}
            </Box>
          ) : (
            <>
              <ResultTable>
                <thead>
                  <tr>
                    <th>
                      {' '}
                      <Text uppercase>subjects</Text>{' '}
                    </th>
                    <AssessmentColums
                      isCumulative={isCumulative}
                      childResult={childResult}
                      cumulativeResult={cumulativeResult}
                    />
                    <th>
                      {' '}
                      <Text uppercase>total</Text>{' '}
                    </th>
                    <th>
                      {' '}
                      <Text uppercase>grade</Text>{' '}
                    </th>
                    <th>
                      {' '}
                      <Text uppercase>comment</Text>{' '}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <SubjectRows
                    isCumulative={isCumulative}
                    childResult={childResult}
                    cumulativeResult={cumulativeResult}
                    viewSubjectBreakdown={viewSubjectBreakdown}
                  />
                </tbody>
              </ResultTable>
            </>
          );
        }}
      </Media>

      <Box margin="35px 0">
        <Grid default="1fr 1fr">
          {studentSkillsResults?.assessments?.map((item) => {
            const selectedSkills = item?.skill_assessments?.map(
              (elem) => elem.skill_rating_definition,
            );

            return (
              <Fragment>
                {selectedSkills?.some((item) => item === null) ? null : (
                  <Box style={{ height: 'fit-content' }}>
                    <Table firstColBorder cellPad="15px">
                      <table style={{ height: 'fit-content' }}>
                        <td
                          colSpan={4}
                          style={{
                            borderBottom: `1px solid ${lighten(0.2, Theme.PrimaryGrey)}`,
                            padding: '15px',
                          }}
                        >
                          <Text bold size="14px">
                            {item?.skill_group?.name}
                          </Text>
                        </td>
                        <tbody>
                          <Media query="(max-width: 480px)">
                            {(matches) => {
                              return matches ? (
                                <>
                                  {item?.skill_assessments?.map((elem) => (
                                    <tr>
                                      <td>
                                        <Text size="10px">{elem?.skill?.name}</Text>
                                      </td>
                                      <td>
                                        <Text bold size="10px">
                                          {elem?.skill_rating_definition?.rating}
                                        </Text>
                                      </td>
                                      <td>
                                        <Text size="10px" color={Theme.PrimaryGrey}>
                                          {' '}
                                          <i>{elem?.skill_rating_definition?.remark}</i>{' '}
                                        </Text>
                                      </td>
                                      <td>
                                        <ColorBall color={elem?.skill_rating_definition?.color} />
                                      </td>
                                    </tr>
                                  ))}
                                </>
                              ) : (
                                <>
                                  {item?.skill_assessments?.map((elem) => (
                                    <tr>
                                      <td>
                                        <Text>{elem?.skill?.name}</Text>
                                      </td>
                                      <td>
                                        <Text>{elem?.skill_rating_definition?.rating}</Text>
                                      </td>
                                      <td>
                                        <Text color={Theme.PrimaryGrey}>
                                          {' '}
                                          <i>{elem?.skill_rating_definition?.remark}</i>{' '}
                                        </Text>
                                      </td>
                                      <td>
                                        <ColorBall color={elem?.skill_rating_definition?.color} />
                                      </td>
                                    </tr>
                                  ))}
                                </>
                              );
                            }}
                          </Media>
                        </tbody>
                      </table>
                    </Table>
                  </Box>
                )}
              </Fragment>
            );
          })}
        </Grid>

        {
          // <StudentAttendance attendanceSummary={attendanceSummary} />
        }
      </Box>

      <ResultBookLayout pale>
        <Media query="(max-width: 480px)">
          {(matches) => {
            return matches ? (
              <>
                <Box margin="-10px 0 0">
                  <Text block bold size="0.8em" color="#7A8599">
                    Form teacher's comment
                  </Text>
                  <Spacer space="5px" />
                  <Text size="0.9em" italic block color="#7A8599">
                    <i>{resultComment?.formTeacherComment ?? ''}</i>
                  </Text>
                </Box>
                <Box margin="15px 0">
                  <Text block bold size="0.8em" color="#7A8599">
                    Head teacher's comment
                  </Text>
                  <Spacer space="5px" />
                  <Text size="0.9em" italic block color="#7A8599">
                    <i>{resultComment?.principalComment ?? ''}</i>
                  </Text>
                </Box>
              </>
            ) : (
              <div className="gb_comment">
                <Box>
                  <Text block bold size="0.8em" color="#7A8599">
                    Form teacher's comment
                  </Text>
                  <Spacer space="5px" />
                  <Text size="0.9em" italic block color="#7A8599">
                    <i>{resultComment?.formTeacherComment ?? ''}</i>
                  </Text>
                </Box>
                <Box>
                  <Text block bold size="0.8em" color="#7A8599">
                    Head teacher's comment
                  </Text>
                  <Spacer space="5px" />
                  <Text size="0.9em" italic block color="#7A8599">
                    <i>{resultComment?.principalComment ?? ''}</i>
                  </Text>
                </Box>
              </div>
            );
          }}
        </Media>
      </ResultBookLayout>

      <Breakdown
        open={breakdownModal}
        close={() => setBreakdownModal(false)}
        subjectResultBreakdown={subjectBreakdown}
        childData={childResult?.term_result}
      />
    </>
  );
};

export default StudentResult;
