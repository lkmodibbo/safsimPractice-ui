import { Box, Button, Input, Loader, Select, Text } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { ClassInformationDto, ClassMemberDto, SubjectDto } from 'generated';
import { useCallback, useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { selectCurrentUser } from 'redux/users/selectors';
import { SelectOptionType } from 'utils/types';
import { nameOrder } from 'utils/utils';
import { useEvaluatorComment } from '../hooks/useEvaluator';
import { CommentCol, GradeBookLayout, StudentBox } from '../styles';

export type EvaluatorCommentSheetPropsI = {
  classMembers: ClassMemberDto[];
  classInfo: ClassInformationDto;
  roleOptions: SelectOptionType[];
};

type AssessmentListPropsI = {
  studentDto: {
    id: string;
    student_id: string;
    name: string;
    first_name: string | undefined;
    surname: string | undefined;
    other_names: string | undefined;
    profile_pic: string;
    subjects: SubjectDto[];
    code: string | undefined;
  };
  evaluatorComments: { id: string | undefined; comment: string | undefined }[];
};

const EvaluatorCommentSheet = ({
  classMembers,
  classInfo,
  roleOptions,
}: EvaluatorCommentSheetPropsI) => {
  const [assessment, setAssessment] = useState<AssessmentListPropsI[]>([]);
  const [search, setSearch] = useState('');
  const [selectedRole, setSelectedRole] = useState<SelectOptionType>(null);
  useEffect(() => {
    if (roleOptions?.length > 0) {
      setSelectedRole(roleOptions[0]);
    }
  }, [roleOptions]);

  const user = useSelector(selectCurrentUser);

  const { loadingSave, loadingFetch, fetchEvaluatorComment, postEvaluatorComment } =
    useEvaluatorComment();

  const fetchAssessment = useCallback(async () => {
    const payload = {
      armId: classInfo?.arm?.id,
      classLevelId: classInfo?.class_level?.id,
      termId: classInfo?.term?.term_id,
    };
    if (payload?.armId && payload?.classLevelId && payload?.termId) {
      const { success, response } = await fetchEvaluatorComment(payload);

      if (success) {
        const assessmentData = classMembers
          ?.map((student) => {
            const data = {
              id: student.student_dto?.id || '',
              student_id: student.student_dto?.student_id || '',
              name: nameOrder({ data: student.student_dto }),
              first_name: student.student_dto?.first_name,
              surname: student.student_dto?.surname,
              other_names: student.student_dto?.other_names,
              profile_pic: student.student_dto?.profile_pic || '',
              subjects: student.subject_dtos || [],
              code: student?.student_dto?.student_id,
            };
            const evaluatorComments = response
              ?.filter((item) => {
                if (item?.class_member?.student_lite_dto?.id === data?.id) {
                  return true;
                } else {
                  return false;
                }
              })
              .map((item) => ({ id: item?.evaluator_role?.id, comment: item?.comment }));

            return { studentDto: data, evaluatorComments };
          })
          .sort((a, b) => a?.studentDto?.name.localeCompare(b?.studentDto?.name));
        setAssessment(assessmentData);
      }
    }
  }, [
    classInfo?.arm?.id,
    classInfo?.class_level?.id,
    classInfo?.term?.term_id,
    fetchEvaluatorComment,
    classMembers,
  ]);

  useEffect(() => {
    // Fetch Evaluator comment.
    fetchAssessment();
  }, [classMembers, fetchAssessment]);

  const updateComment = (e, studentId) => {
    e?.stopPropagation();
    const value = e?.target?.value;
    const newList = [...assessment];
    const studentIndex = newList?.findIndex((nl) => nl?.studentDto?.id === studentId);
    if (studentIndex > -1) {
      const newComments = newList[studentIndex].evaluatorComments;
      const commentIndex = newComments?.findIndex((nc) => nc?.id === selectedRole?.value);
      if (commentIndex > -1) {
        newComments[commentIndex].comment = value;
      } else {
        newComments.push({ id: selectedRole?.value, comment: value });
      }
      newList[studentIndex].evaluatorComments = newComments;
      setAssessment(newList);
    }
  };

  const onSaveEntries = () => {
    const comments: { student_id: string; comment_text: string }[] = [];

    assessment?.forEach((item) => {
      const evluator_comment = item?.evaluatorComments?.find(
        (ec) => ec?.id === selectedRole?.value,
      );
      if (evluator_comment?.id) {
        comments.push({
          student_id: item?.studentDto?.id,
          comment_text: evluator_comment?.comment ?? '',
        });
      }
    });

    const payload = {
      arm_id: classInfo?.arm?.id as string,
      class_level_id: classInfo?.class_level?.id as string,
      term_id: classInfo?.term?.term_id as string,
      evaluator_role_id: selectedRole?.value as string,
      comments,
    };
    if (
      payload?.arm_id &&
      payload?.class_level_id &&
      payload?.term_id &&
      payload?.evaluator_role_id
    ) {
      postEvaluatorComment(payload);
    }
  };

  const filteredStudent = assessment?.filter((item) => {
    if (search) {
      if (item?.studentDto?.name?.toUpperCase().includes(search?.toUpperCase())) {
        return true;
      } else {
        return false;
      }
    }
    return true;
  });

  return (
    <Box pad="10px">
      <Box pad="10px 0" display="flex" alignItems="center">
        <Text style={{ margin: 'auto 10px auto 0' }}>Commenting as a </Text>{' '}
        <Select
          options={roleOptions}
          value={selectedRole}
          onChange={(elem) => setSelectedRole(elem)}
        />
      </Box>
      <Box pad="10px 0" display="flex">
        <Input
          type="search"
          placeholder="Search by name..."
          onChange={(e) => setSearch(e?.target?.value)}
        />
        <Box margin="0 0 0 auto" display="inline-block">
          <Button progress={loadingSave} disable={loadingSave} onClick={() => onSaveEntries()}>
            Save Entries
          </Button>
        </Box>
      </Box>
      {loadingFetch ? (
        <Box display="flex">
          <Loader margin="auto" />
        </Box>
      ) : (
        <GradeBookLayout>
          <Box
            width="100%"
            background="#FFF"
            border={`1px solid ${Theme.PrimaryBorderColor}`}
            borderRadius={Theme.PrimaryRadius}
          >
            <Box className="gb_ass_box">
              <div className="gb_area" style={{ gridTemplateColumns: 'unset' }}>
                <table className="gb_ass_table">
                  <thead>
                    <tr>
                      <th className="gb_tal gb_pd stick" style={{ padding: '14px 10px' }}>
                        <Text size="18" bold>
                          Students
                        </Text>
                      </th>
                      <th className="gb_tal gb_pd" style={{ padding: '14px 10px' }}>
                        <Text size="18" bold>
                          Comment
                        </Text>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredStudent?.map((studElem, index) => {
                      const { studentDto, evaluatorComments } = studElem;
                      const evaluatorComment = evaluatorComments?.find(
                        (item) => item?.id === selectedRole?.value,
                      );
                      return (
                        <tr key={index}>
                          <td className="stick">
                            <StudentBox
                              name={studentDto?.name}
                              code={studentDto?.code}
                              photo={studentDto?.profile_pic}
                              pale
                              noHover
                            />

                            <div className="show_on_print">
                              <Text bold block>
                                {studentDto?.name}
                              </Text>
                              <Text size="0.8em">{studentDto?.code}</Text>
                            </div>
                          </td>
                          <CommentCol style={{ width: '100%' }}>
                            <input
                              placeholder="Comment..."
                              value={evaluatorComment?.comment ?? ''}
                              type="text"
                              style={{ width: '100%', maxWidth: 'unset' }}
                              onChange={(e) => updateComment(e, studentDto?.id)}
                            />
                          </CommentCol>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </Box>
          </Box>
        </GradeBookLayout>
      )}
    </Box>
  );
};

export default EvaluatorCommentSheet;
