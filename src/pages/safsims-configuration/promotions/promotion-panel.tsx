import {
  Box,
  Checkbox,
  Grid,
  Input,
  Loader,
  Select,
  Spacer,
  Table,
  Text,
} from '@flexisaf/flexibull2';
import Empty_student from 'assets/student.svg';
import { CustomEmptyState } from 'components/EmptyState';
import BreadCrumbs from 'components/breadcrumb';
import { Theme } from 'config/theme';
import useArmsFetch from 'general-hooks/useArmsFetch';
import useClassLevelsStudentCountFetch from 'general-hooks/useClassLevelsStudentCountFetch';
import useClassLevelsWithArmsFetch from 'general-hooks/useClassLevelsWithArmsFetch';
import useClassMemberLiteFetch from 'general-hooks/useClassMemberLiteFetch';
import { StudentLiteDto } from 'generated';
import { useState } from 'react';
import { useParams } from 'react-router-dom';
import styled from 'styled-components';
import { SelectOptionType } from 'utils/types';
import usePreviousTermGet from '../../../general-hooks/term-hooks/usePreviousTermGet';
import PromotionLevelSide from './components/PromotionLevelSide';
import StudentRow from './components/StudentRow';

const Panel = styled(Box)`
  margin-top: 38px;
  border-radius: ${Theme.SecondaryRadius} ${Theme.SecondaryRadius} 0 0;
  border: 1px solid ${Theme.PrimaryBorderColor};
  position: sticky;
  bottom: 0;
  height: 90%;
  background-color: #fff;
  display: flex;

  .studentList {
    width: 60%;
    border-right: 1px solid ${Theme.PrimaryBorderColor};
    height: 100%;
    position: relative;

    & .flexi-select {
      height: 60px;
      border-right: 1px solid ${Theme.PrimaryBorderColor};
      & .flexi__control {
        border: none;
        /* border-right: 1px solid ${Theme.PrimaryBorderColor}; */
      }
    }

    & .flexi-input {
      height: 60px;
      width: 220px;
      border: none;
    }

    ${Table} {
      border-radius: 0;
      border: none;
      margin-top: 0px;
    }

    &::after {
      content: '→';
      border-radius: 100px;
      color: #fff;
      height: 48px;
      width: 48px;
      font-size: 20px;
      display: flex;
      align-items: center;
      justify-content: center;
      background-color: ${Theme.PrimaryFontColor};
      position: absolute;
      top: 40%;
      right: -24px;
      z-index: 10;
    }
  }
  .classList {
    width: 40%;
    background-color: #fafafa;
    height: 100%;
    border-radius: 0 ${Theme.SecondaryRadius} 0 0;
  }
`;

const listHeader = [
  {
    title: 'Student',
    key: 'student',
  },
  {
    title: 'Class Arm',
    key: 'class_arm',
  },
  // {
  //   title: 'Status',
  //   key: 'status',
  // },
  {
    title: 'Promoted to',
    key: 'promoted_to',
  },
  {
    title: '',
    key: 'action',
  },
];

const PromotionPanel = () => {
  const { id } = useParams();
  const { arms: allArms } = useArmsFetch();
  const { term: currentTerm, termText } = usePreviousTermGet({
    lastOfPreviousSession: true,
  });

  const [arm, setArm] = useState<SelectOptionType>();

  const { loading, classLevelsWithStudentCount } = useClassLevelsStudentCountFetch({
    termId: currentTerm.id,
  });
  const { loadingClassLevels, classLevelsWithArms } = useClassLevelsWithArmsFetch({
    termId: currentTerm.id,
  });

  const classLevel = classLevelsWithStudentCount.find((level) => level.id === id);
  const armOptions = (classLevelsWithArms.find((level) => level.id === id)?.arms || []).map(
    (arm) => ({
      label: arm.name,
      value: arm.id,
    }),
  );

  const [selectedStudents, setSelectedStudents] = useState<StudentLiteDto[]>([]);
  const [allChecked, setAllChecked] = useState<boolean>(false);
  const no_selected = selectedStudents.length;

  const handleCheckAll = (e) => {
    const val = e.target.checked;
    setAllChecked(val);
    if (val) {
      const students = classMembers.map((item) => item.student_lite_dto!);
      setSelectedStudents(students);
    } else {
      setSelectedStudents([]);
    }
  };

  const addStudent = (student: StudentLiteDto) => {
    const newList = selectedStudents.filter(({ id }) => id !== student.id);
    setSelectedStudents([...newList, student]);
  };

  const removeStudent = (id: string) => {
    const newList = selectedStudents.filter((student) => id !== student.id);
    setSelectedStudents([...newList]);
  };

  const {
    search,
    setSearch,
    classMembers,
    loading: loadingClassMembers,
    refetch,
  } = useClassMemberLiteFetch({
    termId: currentTerm.id,
    armId: arm?.value || '',
    classLevelId: id || '',
  });

  return (
    <Box pad="30px 36px" height="90.8vh">
      <BreadCrumbs
        links={[{ path: `/promotions`, text: 'Class list' }]}
        last={`${classLevel?.short_name} promotion list`}
      />
      <Spacer />
      <Box>
        <Text block bold size="20px">
          {classLevel?.short_name}
        </Text>
        <Text>
          {classLevel?.name} &nbsp;&#8226;&nbsp; {termText}
          &nbsp;&#8226;&nbsp; {classLevel?.student_count || 0} total students
        </Text>
      </Box>
      <Spacer />
      <Panel>
        <div className="studentList">
          <Box style={{ borderBottom: `1px solid ${Theme.PrimaryBorderColor}` }}>
            <Grid default="max-content max-content auto max-content">
              <Select
                options={armOptions}
                value={arm}
                onChange={(e) => setArm(e)}
                placeholder="Select class arm"
              />
              <Input
                type="search"
                placeholder="Search by name or student id"
                spaceRight
                required
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                iconLeft="saf-search-normal-1"
              />
              <Box />
              <Box align="right" width="100%" vAlign pad="0 20px 0 0">
                <Text>
                  <b>{no_selected}</b> students selected
                </Text>
              </Box>
            </Grid>
          </Box>
          {loadingClassMembers || loadingClassLevels || loading ? (
            <Box pad="150px 0">
              <Loader color={Theme.PrimaryColor} section />
            </Box>
          ) : (
            <Box>
              {classMembers?.length ? (
                <Table striped>
                  <table>
                    <thead>
                      <tr>
                        <th>
                          <Checkbox
                            checked={allChecked}
                            onChange={(e) => handleCheckAll(e)}
                            size="18px"
                            thickness="1px"
                          />
                        </th>
                        {listHeader &&
                          listHeader?.map((elem, index) => {
                            return (
                              <th scope="row" key={elem.key ? elem.key : index}>
                                {elem.title}
                              </th>
                            );
                          })}
                      </tr>
                    </thead>
                    <tbody>
                      {classMembers &&
                        classMembers?.map((elem) => {
                          const student = elem.student_lite_dto;
                          const checked = selectedStudents.find(({ id }) => id === student?.id);
                          return (
                            <StudentRow
                              key={student?.id}
                              promotionData={elem.promotion_data}
                              addStudent={() => addStudent(student!)}
                              removeStudent={() => removeStudent(student!.id!)}
                              student={student}
                              checked={!!checked}
                              arm={arm}
                              classLevels={classLevelsWithStudentCount}
                              allArms={allArms}
                            />
                          );
                        })}
                    </tbody>
                  </table>
                </Table>
              ) : (
                <Box margin="150px 0 0">
                  <CustomEmptyState
                    image={Empty_student}
                    imgHeight="100px"
                    title={arm ? 'No students in this class.' : 'Select a class arm'}
                    info={`Select ${
                      arm ? 'another' : 'a'
                    } class arm from the dropdown above to display students`}
                  />
                </Box>
              )}
            </Box>
          )}
        </div>

        <PromotionLevelSide
          defaultLevel={classLevel}
          selectedStudents={selectedStudents}
          previousArm={arm}
          currentTerm={currentTerm}
          refetchClassMembers={() => {
            refetch();
            setSelectedStudents([]);
          }}
        />
      </Panel>
    </Box>
  );
};

export default PromotionPanel;
