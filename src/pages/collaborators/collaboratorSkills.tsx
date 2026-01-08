import { Box, Input, Select, Text } from '@flexisaf/flexibull2';
import { CustomEmptyState } from 'components/EmptyState';
import { SkillConfiguration, SkillRatingResponse } from 'generated';
import { StudentBox } from 'pages/safsims-configuration/classArmProfile/styles';
import { Fragment, useEffect, useMemo, useState } from 'react';

import StudentEmpty from 'assets/student.svg';
import Media from 'react-media';
import { connect, useSelector } from 'react-redux';
import {
  selectButtonLoading,
  selectIsFetching,
  selectSkillGroups,
  selectSkillRatings,
  selectStudentSkills,
} from 'redux/cognitve-skills/selectors';
import { selectCurrentTermDTO } from 'redux/configuration/selector';
import { createStructuredSelector } from 'reselect';
// import useSkillGroupsGet from '../cognitive/hooks/useSkillGroupsGet';
// import { ResultBookLayout } from '../styles/result';
import useSkillGroupsGet from 'pages/safsims-configuration/classArmProfile/cognitive/hooks/useSkillGroupsGet';
import { ResultBookLayout } from 'pages/safsims-configuration/classArmProfile/styles/result';
import { SelectOptionType } from 'utils/types';
import { nameOrder } from 'utils/utils';
import { CollaboratorAssessmentPropsI } from './collaboratorAssessment';
import CollaboratorStudentResult from './collaboratorStudentResult';

// type CollaboratorSkillsPropsI = {
//   subCollaborator: SubCollaboratorDto;
// };

const CollaboratorSkills = ({ subCollaborator, classLevels }: CollaboratorAssessmentPropsI) => {
  const currentTermDto = useSelector(selectCurrentTermDTO);

  const [student, setStudent] = useState<any>({});
  const [search, setSearch] = useState('');
  const [selectedClassLevel, setSelectedClassLevel] = useState<SelectOptionType>(null);

  // // Logic to Manage the skill group option & selection
  const { levelSkillGroups, levelSkillRatings } = useSkillGroupsGet({
    termId: currentTermDto?.term_id,
  });
  const [levelSkills, setLevelSkills] = useState<SkillConfiguration[]>([]);
  const [skillRatings, setSkillRatings] = useState<SkillRatingResponse | undefined>({});

  // const [selectedGroup, setSelectedGroup] = useState<SelectOptionType>(null);
  useEffect(() => {
    if (levelSkillGroups?.length && student?.class_level_id) {
      const list = levelSkillGroups?.filter((skillGroup) =>
        skillGroup?.class_levels?.find(
          (level) => level?.class_level_id === student?.class_level_id,
        ),
      );
      setLevelSkills(list);
    }

    if (levelSkillRatings?.length && student?.class_level_id) {
      const newRating = levelSkillRatings?.find((item) =>
        item?.class_levels?.find((cl) => cl.class_level_id === student?.class_level_id),
      );
      setSkillRatings(newRating);
    }
  }, [levelSkillGroups, levelSkillRatings, student?.class_level_id]);

  const studentList = useMemo(
    () =>
      subCollaborator?.students
        ?.map((student) => {
          const studentName = nameOrder({ data: student });
          return {
            id: student.id,
            name: studentName,
            code: student?.student_id,
            photo: student?.profile_pic,
            class: `${student?.class_level_name} ${student?.arm_name}`,
            class_level_id: student?.class_level_id,
          };
        })
        .sort((a, b) => a.name.localeCompare(b.name)),
    [subCollaborator?.students],
  );

  const filteredStudent = studentList?.filter((item) => {
    if (selectedClassLevel?.value && selectedClassLevel?.value !== item?.class_level_id) {
      return false;
    }

    if (search) {
      if (item?.name.toLocaleUpperCase().includes(search?.toLocaleUpperCase())) {
        return true;
      } else {
        return false;
      }
    } else {
      return true;
    }
  });

  const nextCounter = () => {
    const len = filteredStudent?.length ?? 0;
    const currentIndex = filteredStudent?.findIndex((item) => item?.id === student?.id) ?? -1;

    if (len > 0) {
      let newIndex = currentIndex;
      newIndex = currentIndex < len - 1 ? currentIndex + 1 : 0;
      const data = filteredStudent ? filteredStudent[newIndex] : {};

      if (data) {
        setStudent(data);
      }
    }
  };

  return (
    <Box>
      <Media query="(max-width: 480px)">
        {(matches) => {
          return matches ? null : (
            <>
              <Fragment>
                <Box pad="10px 0" display="flex">
                  <Input
                    type="search"
                    placeholder="Search by name..."
                    onKeyUp={(e) => setSearch(e?.target?.value)}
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
                    value={selectedClassLevel}
                    isClearable={true}
                  />
                </Box>
                <ResultBookLayout>
                  <div className="gb_area">
                    <div className="gb_leftpane">
                      <div className="gb_title">
                        <Text size="14px">Students</Text>
                      </div>
                      <div className="gb_scroll">
                        {filteredStudent?.map((elem, index) => {
                          return (
                            <StudentBox
                              key={index}
                              name={elem.name}
                              code={elem.class}
                              photo={elem.photo}
                              onClick={() => setStudent(elem)}
                              active={student && student?.id === elem.id}
                              pale
                            />
                          );
                        })}
                      </div>
                    </div>
                    <div className="gb_assess">
                      {student?.id ? (
                        <span>
                          <CollaboratorStudentResult
                            subCollaborator={subCollaborator}
                            student={student}
                            skillRatings={skillRatings?.skill_rating_definitions ?? []}
                            next={nextCounter}
                            termId={currentTermDto?.term_id}
                            skillsGroup={levelSkills}
                            permission={true} // TODO: Confirm if the user is an evaluator for this class arm
                          />
                        </span>
                      ) : (
                        <CustomEmptyState
                          image={StudentEmpty}
                          title="Select a Student"
                          info="Select a student from the list to the left to view and enter skill records"
                        />
                      )}
                    </div>
                  </div>
                </ResultBookLayout>
              </Fragment>
            </>
          );
        }}
      </Media>
    </Box>
  );
};

const mapStateToProps = createStructuredSelector({
  skillGroups: selectSkillGroups,
  skillRatings: selectSkillRatings,
  studentSkills: selectStudentSkills,
  isFetching: selectIsFetching,
  buttonLoading: selectButtonLoading,
});

const mapDispatchToProps = (dispatch) => ({
  // fetchStudentCognitiveAssessment: (data) => dispatch(fetchStudentCognitiveAssessmentStart(data)),
  // assignSkillRating: (data) => dispatch(assignSkillRatingStart(data)),
});

export default connect(mapStateToProps, mapDispatchToProps)(CollaboratorSkills);
