import { Box, Grid, Input, Loader, Notify, Select, Text } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { GradeBookLayout, StudentBox } from 'pages/safsims-configuration/classArmProfile/styles';
import {
  ITraitAndDefinition,
  ITraitDefinition,
} from 'pages/safsims-configuration/session-terms/session-initialization/modal/components/interfaces';
import { createForm } from 'rc-form';
import React, { useMemo, useState } from 'react';
import { nameOrder } from 'utils/utils';
import { IClassInfo, IClassMember } from '../../interface';
import StudentSheet from './studentSheet';

interface IProps {
  classLevelTraits: ITraitAndDefinition[];
  classLevelTraitsRating: any;
  traits: ITraitDefinition[];
  classMembers: IClassMember[];
  classInfo: IClassInfo;
  gettingAssessment: boolean;
  currentStudentAssessment: any;
  getStudentTraitAssessment: (data: any) => void;
  saveStudentTraitAssessment: (data: any) => void;
  buttonLoading: boolean;
  formTeacherClasses: IClassInfo[];
  form: any;
  onClose: (data: boolean) => void;
}

interface IListOfStudents {
  id: string;
  name: string;
  code?: string;
  photo: string | undefined;
}

const AssessTraitMobile = (props: IProps) => {
  const [hideAssessForm, showAssessForm] = useState(false);

  const {
    classMembers,
    classInfo,
    classLevelTraits,
    classLevelTraitsRating,
    form,
    gettingAssessment,
    currentStudentAssessment,
    getStudentTraitAssessment,
    saveStudentTraitAssessment,
    buttonLoading,
    traits,
  } = props;

  const { getFieldProps, getFieldError } = form;

  const listOfClassMembers: IListOfStudents[] = classMembers.map((classMember) => {
    return {
      id: classMember.student_dto?.id || '',
      name: nameOrder({ data: classMember?.student_dto }),
      code: classMember?.student_dto?.student_id,
      photo: classMember?.student_dto?.profile_pic,
    };
  });
  const [student, setStudent] = useState<IListOfStudents | null>(null);
  const [listOfStudents, setListOfStudents] = useState<IListOfStudents[]>(listOfClassMembers);
  const [currentTrait, setCurrentTrait] = useState({
    label: classLevelTraits[0]?.trait?.trait_name,
    value: classLevelTraits[0]?.trait?.id,
  });

  const handleTrait = (data) => {
    setCurrentTrait(data);

    if (student) {
      getStudentTraitAssessment({
        termId: classInfo?.term?.term_id,
        studentId: student.id,
        traitId: data.value,
        includeUnapproved: true,
      });
    } else {
      Notify('Select a student first', { status: 'error' });
    }
  };

  const handleStudentSelect = (data) => {
    setStudent(data);
    showAssessForm(true);
    getStudentTraitAssessment({
      termId: classInfo?.term.term_id,
      studentId: data.id,
      traitId: currentTrait.value ? currentTrait.value : classLevelTraits[0].trait.id,
      includeUnapproved: true,
    });
  };

  const search = (searchInput) => {
    if (!searchInput) {
      setListOfStudents(listOfClassMembers);
      return;
    }

    const listNames = listOfClassMembers.map((classMember) => classMember.name.toLowerCase());

    const matches = listNames.filter((name) => {
      return name.includes(searchInput.toLowerCase());
    });
    const searchedClassMember: IListOfStudents[] = [];
    matches.forEach((match) => {
      const searching = listOfClassMembers.filter((item) => item.name.toLowerCase() === match)[0];
      searchedClassMember.push(searching);
    });

    setListOfStudents(searchedClassMember);
  };

  const traitList = useMemo(() => {
    return (
      classLevelTraits?.find((clt) => clt?.trait?.id === currentTrait?.value)?.trait_definitions ??
      []
    );
  }, [classLevelTraits, currentTrait?.value]);

  let errors;

  return (
    <GradeBookLayout>
      <div className="gb_header">
        <Text size="18px" block>
          <i className="saf-book-saved" style={{ fontSize: '18px' }} /> GRADE BOOK
        </Text>
        <div className="gb_icon">
          <i
            className="saf-close-circle"
            style={{ fontSize: '16px' }}
            onClick={() => props.onClose(false)}
          />
        </div>
      </div>
      <Box pad="20px" className="gb_current">
        <Grid default="auto max-content max-content" alignItems="center">
          <div>
            <Text size="16px" color={Theme.PrimaryColor}>
              Nursery 1:
            </Text>{' '}
            <Text size="16px">Literacy</Text>
          </div>
          <div>Select Subject</div>
          <div>
            <Select
              height={34}
              options={classLevelTraits.map((item) => {
                return {
                  label: item.trait?.trait_name,
                  value: item.trait?.id,
                };
              })}
              error={(errors = getFieldError('trait') ? 'trait is required' : null)}
              {...getFieldProps('trait', {
                initialValue: classLevelTraits[0]?.trait?.id
                  ? {
                      label: classLevelTraits[0]?.trait?.trait_name,
                      value: classLevelTraits[0]?.trait?.id,
                    }
                  : null,
                onChange: (values) => handleTrait(values),
                rules: [{ required: false }],
              })}
            />
          </div>
        </Grid>
      </Box>
      <div className="gb_area">
        <Box width="100vw">
          {!hideAssessForm ? (
            <React.Fragment>
              <div className="gb_title">
                <Text size="14px">Students</Text>
              </div>
              <div className="gb_search">
                <Input
                  type="search"
                  block
                  placeholder="Search Students"
                  style={{ width: '100%' }}
                />
              </div>
              <div className="gb_scroll">
                {listOfStudents.map((elem, index) => {
                  return (
                    <StudentBox
                      key={`${elem?.id}-${index}`}
                      name={elem.name}
                      code={elem.code}
                      photo={elem.photo}
                      onClick={() => handleStudentSelect(elem)}
                      active={student === elem}
                    />
                  );
                })}
              </div>
            </React.Fragment>
          ) : (
            <div className="gb_assess">
              {gettingAssessment ? (
                <Box pad="50px 0">
                  <Loader color={Theme.PrimaryColor} section />
                </Box>
              ) : (
                <StudentSheet
                  traits={traitList}
                  traitName={currentTrait.label}
                  student={student}
                  classLevelTraitsRating={classLevelTraitsRating}
                  term_id={classInfo?.term.term_id}
                  saveStudentTraitAssessment={saveStudentTraitAssessment}
                  buttonLoading={buttonLoading}
                  currentStudentAssessment={currentStudentAssessment}
                  close={() => showAssessForm(false)}
                />
              )}
            </div>
          )}
        </Box>
      </div>
    </GradeBookLayout>
  );
};

export default createForm()(AssessTraitMobile);
