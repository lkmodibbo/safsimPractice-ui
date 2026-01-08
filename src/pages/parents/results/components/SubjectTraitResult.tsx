import { Box, Text } from '@flexisaf/flexibull2';
import StudentEmpty from 'assets/student.svg';
import { CustomEmptyState } from 'components/EmptyState';
import { StudentSubjectTraitAssessmentResponse } from 'generated';
import { ResultBookLayout } from 'pages/safsims-configuration/classArmProfile/styles/result';

const SubjectTraitResult = ({
  assessments,
}: {
  assessments: StudentSubjectTraitAssessmentResponse | undefined;
}) => {
  return (
    <ResultBookLayout>
      <div className="gb_assess">
        {(assessments?.subject_scores?.length || 0) > 0 ? (
          <div className="gb_grade">
            {assessments?.subject_scores?.map((item, index) => {
              return (
                <div className="rb-subject-box" style={{ margin: '10px' }} key={index}>
                  <table style={{ width: '100%' }}>
                    <tbody>
                      <tr>
                        <td
                          className="rb-subject-title"
                          rowSpan={2 + (item?.scores?.length || 0)}
                          style={{ verticalAlign: 'top' }}
                        >
                          {index + 1}{' '}
                        </td>
                        <td className="rb-subject-title" style={{ borderRight: 'none' }}>
                          {' '}
                          {item?.subject?.subject_name}
                        </td>
                        <td className="rb-subject-title" align="right">
                          Rating
                        </td>
                      </tr>
                      {item?.scores?.map((score, scoreIndex) => (
                        <tr key={scoreIndex}>
                          <td className="rb-subject-trait"> {score?.subject_trait?.title}</td>
                          <td className="rb-subject-rating" align="right">
                            {score?.remark}
                          </td>
                        </tr>
                      ))}
                      <tr>
                        <td className="rb-subject-trait" colSpan={2}>
                          <span className="rb-subject-comment">SUBJECT TEACHER COMMENT</span>
                          <br />
                          {/* {item?.comments} */}
                          {item?.comments}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              );
            })}
            <div className="gb_result" style={{ margin: '10px' }}>
              <div className="gb_comment">
                <Box>
                  <Box
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: '10px',
                    }}
                  >
                    <Text className="gb_comment_label" bold size="0.9em">
                      Form teacher's comment
                    </Text>
                  </Box>
                  <Text className="gb_comment_label" bold size="0.9em">
                    {assessments?.form_teacher_comments}
                  </Text>
                </Box>

                <Box>
                  <Box
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: '10px',
                    }}
                  >
                    <Text className="gb_comment_label" bold size="0.9em">
                      Head teacher's comment
                    </Text>
                  </Box>
                  <Text>{assessments?.principal_comments}</Text>
                </Box>
              </div>
            </div>
          </div>
        ) : (
          <Box align="center" pad="40px">
            <CustomEmptyState
              image={StudentEmpty}
              title="No Trait found."
              info="No subject trait recorded for this student."
            />
          </Box>
        )}
      </div>
    </ResultBookLayout>
  );
};

export default SubjectTraitResult;
