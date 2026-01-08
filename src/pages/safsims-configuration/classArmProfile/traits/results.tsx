import { Box, Input, Loader, Select, Text } from '@flexisaf/flexibull2';
import StudentEmpty from 'assets/student.svg';
import { CustomEmptyState } from 'components/EmptyState';
import { Theme } from 'config/theme';
import useClassLevelTraitsGet from 'general-hooks/useClassLevelTraitsGet';
import { ClassInformationDto, ResultGenerationConfigDto, TermCommentRequest } from 'generated';
import useTemplateConfiguration from 'pages/safsims-configuration/classLevelProfile/hooks/useTemplateConfiguration';
import { Fragment, useCallback, useEffect, useMemo, useState } from 'react';
import Media from 'react-media';
import { useDispatch, useSelector } from 'react-redux';
import {
  getStudentCommentsStart,
  getStudentTraitAssessmentStart,
} from 'redux/configuration/actions';
import { selectParentChildTrait } from 'redux/configuration/selector';
import { FIX_ANY } from 'utils/types';
import { nameOrder, removeDuplicates } from 'utils/utils';
import useTermComment from '../hooks/useTermComment';
import { IClassMember } from '../interface';
import { StudentBox } from '../styles';
import { ResultBookLayout } from '../styles/result';
import StudentResult from './studentResult';

interface IProps {
  classInfo?: ClassInformationDto;
  classMembers: IClassMember[];
  gettingAssessment: boolean;
  studentComments: any;
  currentUser: FIX_ANY;
  formTeacherClasses: ClassInformationDto[];
  headTeacher: boolean;
  buttonLoading: boolean;
  levelId: string;
  armId: string;
  termId: string;
}

interface IListOfStudents {
  id: string;
  name: string;
  code: string;
  photo: string | undefined;
}

const TraitResult = (props: IProps) => {
  const [student, setStudent] = useState<any>(null);

  const {
    classMembers,
    gettingAssessment,
    classInfo,
    studentComments,
    buttonLoading,
    currentUser,
    headTeacher,
    formTeacherClasses,
    levelId,
    armId,
    termId,
  } = props;

  const dispatch = useDispatch();

  const { traitGroup, loadingClassLevelTraits } = useClassLevelTraitsGet(
    { classLevelId: levelId, armId, termId },
    true,
  );

  // ######    S T A R T    :   R E  S U L T    C O N F I G    L O  G I C
  type SelectResultConfigOption = {
    label?: string;
    value?: string;
    extra: ResultGenerationConfigDto;
  };

  const [selectedResultConfig, setSelectedResultConfig] = useState<SelectResultConfigOption>();

  const { configurations } = useTemplateConfiguration({
    level_id: classInfo?.class_level?.id,
    termId: classInfo?.term?.term_id,
  });

  const modiResultTemplateList = useMemo(() => {
    const list = configurations
      ?.filter((item) => item?.visible_to_parents === true && item?.trait_group?.id)
      ?.map((item) => ({
        label: `${item?.config_name} (${item?.trait_group?.group_name})`,
        value: item?.id,
        extra: item,
      }));

    if (list[0]) {
      setSelectedResultConfig(list[0]);
    }

    return list;
  }, [configurations]);
  // ######   E N D    :   R E  S U L T    C O N F I G    L O  G I C

  // ######    S T A R T    :  S T U D E N T   T R A I T   L O  G I C
  const studentTrait = useSelector(selectParentChildTrait);
  const getStudentTraitAssessment = useCallback(
    (data) => dispatch(getStudentTraitAssessmentStart(data)),
    [dispatch],
  );

  useEffect(() => {
    if (
      classInfo?.term?.term_id &&
      student?.student?.id &&
      selectedResultConfig?.extra?.trait_group?.id
    ) {
      getStudentTraitAssessment({
        termId: classInfo?.term?.term_id,
        studentId: student?.student?.id,
        includeUnapproved: true,
        traitGroupId: selectedResultConfig?.extra?.trait_group?.id,
      });
    }
  }, [
    classInfo?.term?.term_id,
    getStudentTraitAssessment,
    selectedResultConfig?.extra?.trait_group?.id,
    student?.student?.id,
  ]);
  // ######   E N D    :  S T U D E N T   T R A I T   L O  G I C

  const students: IListOfStudents[] = useMemo(
    () =>
      classMembers.map((classMember) => {
        return {
          id: classMember.student_dto?.id || '',
          name: nameOrder({ data: classMember?.student_dto }),
          code: classMember?.student_dto?.student_id || '',
          photo: classMember?.student_dto?.profile_pic || '',
        };
      }),
    [classMembers],
  );

  const [listOfStudents, setListOfStudents] = useState<IListOfStudents[]>(students);

  const handleStudentSelect = (index, data) => {
    setStudent({ index: index, student: data });
  };

  useEffect(() => {
    setListOfStudents(students);
  }, [students]);

  const nextCounter = () => {
    const len = students.length;
    const current = student?.index;
    let index = current;
    index = current < len - 1 ? current + 1 : 0;

    setStudent({ index: index, student: students[index] });
  };

  const allTraits = useMemo(
    () =>
      studentTrait.length
        ? removeDuplicates(
            studentTrait.map((child) => {
              return child?.trait_definition.trait;
            }),
            'id',
          )
        : [],
    [studentTrait],
  );

  const childTraits = useMemo(
    () =>
      allTraits.map((trait) => {
        const arrOfTraits = studentTrait.filter(
          (student) => student.trait_definition.trait.id === trait.id,
        );
        const subTraits = arrOfTraits.map((item) => ({
          comments: item.comments,
          id: item.trait_definition.id,
          rating: item.trait_rating_definition.rating,
          name: item.trait_definition.definition,
        }));

        return {
          id: trait.id,
          name: trait.trait_name,
          comment: arrOfTraits[0].group_comments,
          session: arrOfTraits[0].term?.session.name,
          term: arrOfTraits[0].term?.school_term_definition.name,
          subTraits,
        };
      }),
    [allTraits, studentTrait],
  );

  const search = (searchInput) => {
    if (!searchInput) {
      setListOfStudents(students);
      return;
    }

    const listNames = students.map((classMember) => classMember.name.toLowerCase());

    const matches = listNames.filter((name) => {
      return name.includes(searchInput.toLowerCase());
    });
    const searchedClassMember: IListOfStudents[] = [];
    matches.forEach((match) => {
      const searching = students.filter((item) => item.name.toLowerCase() === match)[0];
      searchedClassMember.push(searching);
    });

    setListOfStudents(searchedClassMember);
  };

  // ######    S T A R T    :   R E S U L T    C O M M E N T    L O  G I C
  const { saveTermComment, deleteTermComment } = useTermComment({ student, classInfo });

  const getStudentComments = useCallback(
    (data) => dispatch(getStudentCommentsStart(data)),
    [dispatch],
  );

  useEffect(() => {
    if (
      classInfo?.term?.term_id &&
      student?.student?.id &&
      selectedResultConfig?.extra?.trait_group?.id
    ) {
      getStudentComments({
        termId: classInfo?.term?.term_id,
        studentId: student?.student?.id,
        traitGroupId: selectedResultConfig?.extra?.trait_group?.id,
      });
    }
  }, [
    classInfo?.term?.term_id,
    getStudentComments,
    selectedResultConfig?.extra?.trait_group?.id,
    student?.student?.id,
  ]);

  const handleResultComment = (
    comments: string,
    key: 'FORM_TEACHER_COMMENT' | 'PRINCIPAL_COMMENT',
  ) => {
    const existingStudentComment = studentComments?.length
      ? studentComments?.find(
          (item) =>
            item?.staff_comment_type === key &&
            item?.result_generation_config?.id === selectedResultConfig?.value &&
            item?.trait_group?.id === selectedResultConfig?.extra?.trait_group?.id,
        )
      : undefined;

    if (!!existingStudentComment && comments?.length < 1) {
      deleteTermComment({
        termCommentId: existingStudentComment?.id as string,
        commentor: "Class teacher's",
      });
    } else {
      const payload: TermCommentRequest = {
        student_id: student.student.id,
        staff_id: currentUser.id,
        term_id: classInfo?.term?.term_id as string,
        term_comment_type: 'END_OF_TERM',
        staff_comment_type: key,
        result_config_id: selectedResultConfig?.value as string,
        trait_group_id: selectedResultConfig?.extra?.trait_group?.id,
        comments,
        ...(existingStudentComment ? { term_comment_id: existingStudentComment.id } : {}),
      };

      saveTermComment({ payload });
    }
  };
  // ######   E N D    :   R E S U L T    C O M M E N T    L O  G I C

  return (
    <Box pad="10px 0 0 0">
      <Box pad="10px 0 20px">
        <Select
          label="Template"
          options={modiResultTemplateList}
          placeholder="Select Result Template"
          value={selectedResultConfig ?? null}
          onChange={(value) => setSelectedResultConfig(value)}
        />
      </Box>

      {loadingClassLevelTraits ? (
        <Loader section />
      ) : (
        <>
          <Media query="(max-width: 480px)">
            {(matches) => {
              return matches ? (
                <div>
                  {student?.student.id ? (
                    <>
                      <p
                        onClick={() => setStudent(null)}
                        style={{
                          textDecoration: 'underline',
                          color: Theme.PrimaryColor,
                          margin: '0 0 15px 0',
                        }}
                      >
                        <i className="flexibull-left" /> Back to Student List
                      </p>
                      <ResultBookLayout>
                        <div className="gb_assess">
                          {childTraits.length && selectedResultConfig?.value ? (
                            <StudentResult
                              traits={childTraits}
                              student={student.student}
                              handleStudentCommentFormTeacher={(comment: string) =>
                                handleResultComment(comment, 'FORM_TEACHER_COMMENT')
                              }
                              handleStudentCommentHeadTeacher={(comment: string) =>
                                handleResultComment(comment, 'PRINCIPAL_COMMENT')
                              }
                              buttonLoading={buttonLoading}
                              studentComments={studentComments}
                              headTeacher={headTeacher}
                              formTeacherClasses={formTeacherClasses}
                              next={nextCounter}
                              traitGroup={traitGroup}
                              resultConfig={selectedResultConfig?.extra}
                              refresh={getStudentTraitAssessment}
                            />
                          ) : (
                            <CustomEmptyState image={StudentEmpty} title="No records Available" />
                          )}
                        </div>
                      </ResultBookLayout>
                    </>
                  ) : (
                    <>
                      <Box
                        round
                        pad="15px"
                        style={{ borderBottom: `1px solid ${Theme.PrimaryBorderColor}` }}
                      >
                        <Text size={Theme.Paragraph}> Students </Text>
                      </Box>
                      <Box
                        round
                        pad="15px"
                        style={{ borderBottom: `1px solid ${Theme.PrimaryBorderColor}` }}
                      >
                        <Input
                          type="search"
                          onKeyUp={(e) => search(e.target.value)}
                          block
                          placeholder="Search Students"
                        />
                      </Box>
                      <Box>
                        {(listOfStudents.length || 0) > 0 &&
                          listOfStudents
                            .sort((a, b) => a.name.localeCompare(b.name))
                            .map((elem, index) => {
                              return (
                                <StudentBox
                                  name={elem.name}
                                  code={elem.code}
                                  photo={elem.photo}
                                  onClick={() => handleStudentSelect(index, elem)}
                                  active={student && student?.student.id === elem.id}
                                  pale
                                />
                              );
                            })}
                      </Box>
                    </>
                  )}
                </div>
              ) : (
                <ResultBookLayout>
                  <div className="gb_area">
                    <div className="gb_leftpane">
                      <div className="gb_title">
                        <Text size="14px">Students</Text>
                      </div>
                      <div className="gb_search">
                        <Input
                          type="search"
                          onKeyUp={(e) => search(e.target.value)}
                          block
                          placeholder="Search Students"
                        />
                      </div>
                      <div className="gb_scroll">
                        {(listOfStudents.length || 0) > 0 &&
                          listOfStudents
                            .sort((a, b) => a.name.localeCompare(b.name))
                            .map((elem, index) => {
                              return (
                                <StudentBox
                                  name={elem.name}
                                  code={elem.code}
                                  photo={elem.photo}
                                  onClick={() => handleStudentSelect(index, elem)}
                                  active={student && student?.student.id === elem.id}
                                  pale
                                />
                              );
                            })}
                      </div>
                    </div>
                    <div className="gb_assess">
                      {gettingAssessment ? (
                        <Box pad="150px 0">
                          <Loader color={Theme.PrimaryColor} section />
                        </Box>
                      ) : (
                        <>
                          {student ? (
                            <Fragment>
                              {childTraits.length && selectedResultConfig?.value ? (
                                <StudentResult
                                  traits={childTraits}
                                  student={student.student}
                                  handleStudentCommentFormTeacher={(comment: string) =>
                                    handleResultComment(comment, 'FORM_TEACHER_COMMENT')
                                  }
                                  handleStudentCommentHeadTeacher={(comment: string) =>
                                    handleResultComment(comment, 'PRINCIPAL_COMMENT')
                                  }
                                  buttonLoading={buttonLoading}
                                  studentComments={studentComments}
                                  headTeacher={headTeacher}
                                  formTeacherClasses={formTeacherClasses}
                                  next={nextCounter}
                                  traitGroup={traitGroup}
                                  resultConfig={selectedResultConfig?.extra}
                                  refresh={getStudentTraitAssessment}
                                />
                              ) : (
                                <CustomEmptyState
                                  image={StudentEmpty}
                                  title="No records Available"
                                />
                              )}
                            </Fragment>
                          ) : (
                            <CustomEmptyState
                              image={StudentEmpty}
                              title="Select a Student"
                              info="Select a student from the list to the left to view and enter trait records"
                            />
                          )}
                        </>
                      )}
                    </div>
                  </div>
                </ResultBookLayout>
              );
            }}
          </Media>
        </>
      )}
    </Box>
  );
};

export default TraitResult;
