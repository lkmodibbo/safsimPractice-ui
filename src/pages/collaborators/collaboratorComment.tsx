import { Box, Button, Input, Loader, Select, Text } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { SubCollaboratorStudentSkillCommentRequest } from 'generated';
import {
  CommentCol,
  GradeBookLayout,
  StudentBox,
} from 'pages/safsims-configuration/classArmProfile/styles';
import { useCallback, useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { selectCurrentTermDTO } from 'redux/configuration/selector';
import { selectCurrentUser } from 'redux/users/selectors';

import { SelectOptionType } from 'utils/types';
import { nameOrder } from 'utils/utils';
import { CollaboratorAssessmentPropsI } from './collaboratorAssessment';
import { useCollaboratorComments } from './hooks/useCollaboratorComment';

type AssessmentListPropsI = {
  studentDto: {
    id: string;
    student_id: string;
    name: string;
    first_name: string | undefined;
    surname: string | undefined;
    other_names: string | undefined;
    profile_pic: string;
    code: string | undefined;
    class_level_id: string | undefined;
  };
  comment: string;
};

const CollaboratorCommentSheet = ({
  subCollaborator,
  classLevels,
}: CollaboratorAssessmentPropsI) => {
  const [assessment, setAssessment] = useState<AssessmentListPropsI[]>([]);
  const [search, setSearch] = useState('');
  const [selectedClassLevel, setSelectedClassLevel] = useState<SelectOptionType>(null);

  const user = useSelector(selectCurrentUser);
  const currentTermDto = useSelector(selectCurrentTermDTO);

  const { loadingSave, loadingFetch, getCollaboratorComments, postCollaboratorComments } =
    useCollaboratorComments();

  const fetchAssessment = useCallback(async () => {
    const payload = {
      subCollaboratorId: subCollaborator?.id as string,
      termId: currentTermDto?.term_id as string,
    };
    if (payload?.subCollaboratorId && payload?.termId) {
      const { success, response } = await getCollaboratorComments(payload);

      if (success) {
        const assessmentData =
          subCollaborator?.students
            ?.map((student) => {
              const studentInfo = {
                id: student?.id || '',
                student_id: student?.student_id || '',
                name: nameOrder({ data: student }),
                first_name: student?.first_name,
                surname: student?.surname,
                other_names: student?.other_names,
                profile_pic: student?.profile_pic || '',
                code: `${student?.class_level_name} ${student?.arm_name}`,
                class_level_id: student?.class_level_id,
              };
              const studentComment =
                response?.find((item) => item?.student?.id === student?.id)?.comment ?? '';

              return { studentDto: studentInfo, comment: studentComment };
            })
            .sort((a, b) => a?.studentDto?.name.localeCompare(b?.studentDto?.name)) ?? [];
        setAssessment(assessmentData);
      }
    }
  }, [currentTermDto?.term_id, getCollaboratorComments, subCollaborator]);

  useEffect(() => {
    // Fetch Evaluator comment.
    fetchAssessment();
  }, [fetchAssessment]);

  const updateComment = (e, studentId) => {
    e?.stopPropagation();
    const value = e?.target?.value;
    const newList = [...assessment];
    const studentIndex = newList?.findIndex((nl) => nl?.studentDto?.id === studentId);
    if (studentIndex > -1) {
      newList[studentIndex].comment = value;
      setAssessment(newList);
    }
  };

  const onSaveEntries = async () => {
    const comments: { student_id: string; comment: string }[] =
      assessment?.map((item) => ({
        student_id: item?.studentDto?.id,
        comment: item?.comment ?? '',
      })) ?? [];

    const payload = {
      sub_collaborator_id: subCollaborator?.id,
      term_id: currentTermDto?.term_id,
      student_comments: comments,
    } as SubCollaboratorStudentSkillCommentRequest;

    if (payload?.sub_collaborator_id && payload?.term_id && comments?.length > 0) {
      const { success } = await postCollaboratorComments(payload);
    }
  };

  const filteredStudent = assessment?.filter((item) => {
    if (
      selectedClassLevel?.value &&
      selectedClassLevel?.value !== item?.studentDto?.class_level_id
    ) {
      return false;
    }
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
      <Box pad="10px 0 20px" display="flex">
        <Input
          type="search"
          placeholder="Search by name..."
          onChange={(e) => setSearch(e?.target?.value)}
          style={{ marginRight: '10px' }}
        />
        <Select
          placeholder="Select Class ..."
          options={classLevels?.map((cl) => ({
            label: cl?.name,
            value: cl?.id,
            extra: cl,
          }))}
          label="Class Level"
          onChange={(elem) => setSelectedClassLevel(elem)}
          isClearable={true}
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
            // border={`1px solid ${Theme.PrimaryBorderColor}`}
            borderRadius={Theme.PrimaryRadius}
          >
            <Box className="gb_ass_box">
              <div className="gb_area" style={{ gridTemplateColumns: 'unset', borderTop: 'none' }}>
                <table className="gb_ass_table" style={{ borderTop: 'none' }}>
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
                      const { studentDto, comment } = studElem;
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
                              value={comment}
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

export default CollaboratorCommentSheet;
