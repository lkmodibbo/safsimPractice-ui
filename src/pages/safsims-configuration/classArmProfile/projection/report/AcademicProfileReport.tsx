import { StudentDto } from 'generated';
import useAcademicProfileConfig from 'pages/safsims-configuration/classLevelProfile/hooks/useAcademicProfileConfig';
import { useEffect } from 'react';
import { nameOrder } from 'utils/utils';
import { useAcademicProfileAssessment } from '../../academicProfile/hooks/useAcademicProfileAssessment';

import { Avatar, Box, Loader, Spacer, Text } from '@flexisaf/flexibull2';
import { CustomEmptyState } from 'components/EmptyState';
import { Theme } from 'config/theme';
import useClassInformationGet from 'general-hooks/useClassInformationGet';
import { useSelector } from 'react-redux';
import { selectSchoolInfo } from 'redux/configuration/selector';

import EmptyStateImg from 'assets/classEmptyState.svg';

const borderValue = `0.5px solid ${Theme.PrimaryBorderColor}`;

type AcademicProfileDisplayProps = {
  studentInfo: StudentDto;
  templateId: string;
  termId?: string;
};

export const AcademicProfileDisplay = ({
  studentInfo,
  templateId,
  termId,
}: AcademicProfileDisplayProps) => {
  const { basic_school_information } = useSelector(selectSchoolInfo);

  // ######   S T A R T  : C L A S S   L E V E L   I N F O   L O G I C
  const { loading, classInfo } = useClassInformationGet({
    classLevelId: studentInfo?.class_level_id ?? '',
    armId: studentInfo?.arm_id ?? '',
    termId: termId ?? '',
  });
  // ######   S T A R T  : C L A S S   L E V E L   I N F O   L O G I C

  // ######   S T A R T  : T E M P L A T E    L O G I C
  const {
    fetchSingleAcademicProfileConfig,
    loadingFetch: loadingTemplate,
    singleAcademicProfile,
  } = useAcademicProfileConfig();

  useEffect(() => {
    if (templateId) {
      fetchSingleAcademicProfileConfig(templateId);
    }
  }, [templateId, fetchSingleAcademicProfileConfig]);
  // ######   E N D  : T E M P L A T E    L O G I C

  // ######   S T A R T  : S T U D E N T   A S S E S S M E N T    L O G I C
  const {
    loadingFetch: loadingAssessment,
    fetchStudentAssessmentWithDataSource,
    studentAssessment,
  } = useAcademicProfileAssessment();

  useEffect(() => {
    if (studentInfo?.id && templateId) {
      fetchStudentAssessmentWithDataSource({
        profileTemplateId: templateId,
        studentId: studentInfo?.id,
      });
    }
  }, [fetchStudentAssessmentWithDataSource, studentInfo?.id, templateId]);
  // ######   E N D  : S T U D E N T   A S S E S S M E N T    L O G I C

  const studentName = studentInfo?.id ? nameOrder({ data: studentInfo }) : '';
  return (
    <div>
      {loadingAssessment || loadingTemplate || loading ? (
        <Box pad="20px" display="flex">
          <Loader style={{ margin: 'auto' }} />
        </Box>
      ) : (
        <>
          {(studentAssessment?.sections?.length || 0) > 0 ? (
            <>
              <Box pad="10px 0">
                <Box pad="10px" display="flex">
                  {basic_school_information?.logo ? (
                    <img
                      src={basic_school_information.logo}
                      height="120px"
                      alt="school logo"
                      style={{ margin: 'auto', maxHeight: '120px' }}
                    />
                  ) : (
                    ''
                  )}
                </Box>
                <Box
                  pad="20px 0"
                  margin="0 20px 0 20px"
                  style={{
                    borderTop: `0.5px dashed ${Theme.PrimaryColor}`,
                    borderBottom: `0.5px dashed ${Theme.PrimaryColor}`,
                    textAlign: 'center',
                    display: 'flex',
                  }}
                >
                  <p
                    style={{ display: 'flex', gap: '10px', alignItems: 'center', margin: '0 auto' }}
                  >
                    {studentInfo?.profile_pic ? (
                      <Avatar src={studentInfo?.profile_pic} name={studentName} size="70px" round />
                    ) : null}
                    <span>
                      <Text textAlign="center" size="26px" color={Theme.PrimaryColor} bold>
                        {studentName}
                      </Text>
                      <Spacer />
                      <Text textAlign="center" color={Theme.PrimaryColor}>
                        {studentInfo?.class_level_name} {studentInfo?.arm_name}
                      </Text>
                    </span>
                  </p>
                </Box>
                <Box pad="20px 0">
                  <Text size="18px" bold block style={{ textAlign: 'center' }}>
                    STUDENT ACADEMIC PROFILE REPORT
                  </Text>
                  <Spacer />
                  <Text block style={{ textAlign: 'center' }}>
                    {singleAcademicProfile?.title}
                  </Text>
                </Box>

                {studentAssessment?.sections?.map((section, sectionIndex) => {
                  return (
                    <Box key={`${sectionIndex}`}>
                      {section?.title && section?.title !== '.' ? (
                        <Box
                          pad="20px"
                          style={{ background: Theme.PrimaryColor, textAlign: 'center' }}
                        >
                          <Text bold size="18px" color="#FFF">
                            {section?.title}
                          </Text>
                        </Box>
                      ) : null}
                      {section?.question_answer_pairs?.map(
                        (questionAndAnswer, questionAndAnswerIndex) => {
                          if (
                            questionAndAnswer?.question?.question_type === 'OPTIONS' ||
                            questionAndAnswer?.question?.question_type === 'DATA_SOURCE' ||
                            questionAndAnswer?.question?.question_type === 'NOTE'
                          ) {
                            return (
                              <Box
                                key={`${sectionIndex}-${questionAndAnswerIndex}`}
                                style={{ display: 'flex', borderBottom: borderValue }}
                                className="print-no-break"
                              >
                                <Box
                                  pad="10px 20px"
                                  style={{ width: '50%', borderRight: borderValue }}
                                >
                                  <Text block>{questionAndAnswer?.question?.text}</Text>

                                  {questionAndAnswer?.question?.description && (
                                    <>
                                      <br />
                                      <Text size="10px" color={Theme.PrimaryRed}>
                                        {questionAndAnswer?.question?.description}
                                      </Text>
                                    </>
                                  )}
                                </Box>
                                <Box pad="10px 20px" style={{ width: '50%', display: 'flex' }}>
                                  {questionAndAnswer?.question?.question_type === 'OPTIONS' && (
                                    <Text bold style={{ margin: 'auto' }}>
                                      {questionAndAnswer?.selected_option?.text}
                                    </Text>
                                  )}

                                  {questionAndAnswer?.question?.question_type === 'DATA_SOURCE' && (
                                    <Text bold style={{ margin: 'auto' }}>
                                      {questionAndAnswer?.data_source_value}
                                    </Text>
                                  )}

                                  {questionAndAnswer?.question?.question_type === 'NOTE' && (
                                    <Text bold style={{ margin: 'auto' }}>
                                      {questionAndAnswer?.notes}
                                    </Text>
                                  )}
                                </Box>
                              </Box>
                            );
                          }

                          if (
                            questionAndAnswer?.question?.question_type === 'OPTIONS_WITH_COMMENTS'
                          ) {
                            return (
                              <Box>
                                {questionAndAnswer?.question?.text &&
                                questionAndAnswer?.question?.text !== '.' ? (
                                  <Box
                                    pad="20px"
                                    style={{
                                      background: `${Theme.PrimaryColor}90`,
                                      textAlign: 'center',
                                    }}
                                  >
                                    <Text size="16px" color="#FFF" bold>
                                      {questionAndAnswer?.question?.text}
                                    </Text>
                                  </Box>
                                ) : null}
                                <Box
                                  pad="20px"
                                  style={{
                                    background: `${Theme.PrimaryGrey}65`,
                                    textAlign: 'center',
                                  }}
                                >
                                  <Text size="16px" bold>
                                    {questionAndAnswer?.selected_option?.text}
                                  </Text>
                                </Box>
                                {questionAndAnswer?.question?.options?.map(
                                  (option, optionIndex) => {
                                    const isAnswer =
                                      questionAndAnswer?.selected_option?.id === option?.id;

                                    if (!isAnswer) {
                                      return null;
                                    }
                                    return (
                                      <Box
                                        key={`${sectionIndex}-${questionAndAnswerIndex}-${optionIndex}`}
                                        style={{ display: 'flex', borderBottom: borderValue }}
                                      >
                                        <Box
                                          pad="10px 20px"
                                          style={{ width: '50%', borderRight: borderValue }}
                                        >
                                          <Text block>{option?.text}</Text>

                                          {option?.description && (
                                            <>
                                              <br />
                                              <Text size="12px">{option?.description}</Text>
                                            </>
                                          )}
                                        </Box>
                                        <Box
                                          pad="10px 20px"
                                          style={{ width: '50%', display: 'flex' }}
                                        >
                                          <Text textAlign="center" bold style={{ margin: 'auto' }}>
                                            {isAnswer && questionAndAnswer?.comments}
                                          </Text>
                                        </Box>
                                      </Box>
                                    );
                                  },
                                )}
                              </Box>
                            );
                          }
                        },
                      )}
                    </Box>
                  );
                })}

                <Box pad="20px" style={{ display: 'flex' }}>
                  <Box pad="" style={{ textAlign: 'center' }}>
                    <Box height="80px" margin="0 0 20px 0">
                      {basic_school_information?.principal_signature ? (
                        <img
                          src={basic_school_information?.principal_signature}
                          alt="principal_signature"
                          style={{ height: '80px' }}
                        />
                      ) : null}
                    </Box>
                    <Text
                      size="18px"
                      style={{
                        borderTop: `0.5px solid ${Theme.PrimaryBorderColor}`,
                        paddingTop: '5px',
                      }}
                    >
                      Principal
                    </Text>
                  </Box>

                  <Box pad="" style={{ margin: '0 0 0 auto', textAlign: 'center' }}>
                    <Box height="80px" margin="0 0 20px 0">
                      {classInfo?.main_form_teacher?.signature_url ? (
                        <img
                          src={classInfo?.main_form_teacher?.signature_url}
                          alt="principal_signature"
                          style={{ height: '80px' }}
                        />
                      ) : null}
                    </Box>
                    <Text
                      size="18px"
                      style={{
                        borderTop: `0.5px solid ${Theme.PrimaryBorderColor}`,
                        paddingTop: '5px',
                      }}
                    >
                      Form Teacher
                    </Text>
                  </Box>
                </Box>
              </Box>
            </>
          ) : (
            <Box>
              <CustomEmptyState
                image={EmptyStateImg}
                title="No report avaliable"
                info="There is currently no report for this template."
              />
            </Box>
          )}
        </>
      )}
    </div>
  );
};
