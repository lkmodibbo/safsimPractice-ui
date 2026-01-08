import { Box, Grid, Table, Text } from '@flexisaf/flexibull2';
import { Spacer } from '@flexisaf/flexibull2/build/layout';
import { ColorBall } from 'components/ColorBall';
import { Theme } from 'config/theme';
import { GroupedStudentSkillAssessmentResponse } from 'generated';
import { lighten } from 'polished';
import { Fragment } from 'react';
import { FIX_ANY } from 'utils/types';

type StudentPerformanceProps = {
  student: FIX_ANY;
  childTraits: FIX_ANY[];
  studentComments: FIX_ANY[];
  studentSkillsResults: GroupedStudentSkillAssessmentResponse | undefined;
  attendanceSummary: FIX_ANY;
};

const StudentPerformance = (props: StudentPerformanceProps) => {
  const { student, childTraits, studentComments, studentSkillsResults, attendanceSummary } = props;

  const classTeacherComment = studentComments.length
    ? studentComments.filter((item) => item.staff_comment_type === 'FORM_TEACHER_COMMENT')
    : [];
  const principalComment = studentComments.length
    ? studentComments.filter((item) => item.staff_comment_type === 'PRINCIPAL_COMMENT')
    : [];

  return (
    <>
      <div className="gb_grade">
        <div className="gb_result">
          <table>
            {childTraits.map((elem, index) => {
              return (
                <tbody key={index}>
                  <tr>
                    <td className="br lm-60" rowSpan={elem.subTraits.length + 2}>
                      <Box pad="15px 10px">{index + 1}</Box>
                    </td>
                    <td>
                      <Box pad="15px 10px">
                        <Text bold>{elem.name}</Text>
                      </Box>
                    </td>
                    <td>
                      <Box pad="15px 10px">Teacher's Comment</Box>
                    </td>
                    <td width="80px">
                      <Box pad="15px 10px" align="right">
                        Rating
                      </Box>
                    </td>
                  </tr>
                  {elem.subTraits.map((sub, i) => {
                    const studentSubTrait = sub;
                    return (
                      <tr key={i}>
                        <td>
                          <Box pad="10px">{sub.name}</Box>
                        </td>
                        <td>
                          <Box pad="10px">{studentSubTrait && studentSubTrait.comments}</Box>
                        </td>
                        <td>
                          <Box pad="10px" align="right">
                            <strong>{studentSubTrait ? studentSubTrait.rating : '-'}</strong>
                          </Box>
                        </td>
                      </tr>
                    );
                  })}
                  <tr>
                    <td colSpan={3}>
                      <Box pad="25px">
                        <Text block bold size="0.8em" color="#7A8599">
                          Subject teacher's comment
                        </Text>
                        <Spacer space="5px" />
                        <Text size="0.9em" italic block color="#7A8599">
                          <i>{elem?.comment}</i>
                        </Text>
                      </Box>
                    </td>
                  </tr>
                </tbody>
              );
            })}
          </table>

          <Box margin="35px 0" pad="20px">
            <Grid default="1fr 1fr">
              {studentSkillsResults?.assessments?.map((item, ind) => {
                const selectedSkills = item?.skill_assessments?.map(
                  (elem) => elem.skill_rating_definition,
                );

                return (
                  <Fragment key={ind}>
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
                              {item?.skill_assessments?.map((elem) => (
                                <tr key={elem?.skill?.name}>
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

          <div className="gb_comment">
            <Box>
              <Text block bold size="0.8em" color="#7A8599">
                Form teacher's comment
              </Text>
              <Spacer space="5px" />
              <Text size="0.9em" italic block color="#7A8599">
                <i>{classTeacherComment.length ? classTeacherComment[0].comments : ''}</i>
              </Text>
            </Box>
            <Box>
              <Text block bold size="0.8em" color="#7A8599">
                Head teacher's comment
              </Text>
              <Spacer space="5px" />
              <Text size="0.9em" italic block color="#7A8599">
                <i>{principalComment.length ? principalComment[0].comments : ''}</i>
              </Text>
            </Box>
          </div>
        </div>
      </div>
    </>
  );
};

export default StudentPerformance;
