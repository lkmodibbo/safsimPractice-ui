import {
  Avatar,
  Box,
  Button,
  DropDown,
  FlexiPagination,
  Grid,
  Input,
  Loader,
  Select,
  Table,
  Text,
} from '@flexisaf/flexibull2';

import EmptyStateImg from 'assets/classEmptyState.svg';
import { CustomEmptyState } from 'components/EmptyState';

import { Badge } from 'components/Badge';
import { Theme } from 'config/theme';
import { ClassInformationDto, SubjectDto, TeacherMadrasaExamStatusResponse } from 'generated';
import ExamStudentProfile from 'pages/safsims-configuration/examination/ExamStudentProfile';
import { useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { Fragment } from 'react/jsx-runtime';
import { select_school_admin, select_super_admin } from 'redux/privileges/selectors';
import { selectCurrentUser } from 'redux/users/selectors';
import { SelectOptionType } from 'utils/types';
import { capitalizeWords, getUrlParam, nameOrder } from 'utils/utils';
import useGetPaginatedExamReady from './hooks/useGetPaginatedExamReady';
import MarkReadyModal from './MarkReadyModal';

const columns = [
  {
    title: 'Students',
    dataIndex: 'student',
    key: 'student',
  },
  {
    title: 'Exam Satus',
    dataIndex: '',
    key: 'status',
  },
  {
    title: 'Actions',
    dataIndex: '',
    key: 'operations',
  },
];

const ExamReady = ({
  classSubjects,
  loadingSubjects,
  formTeacherClasses,
}: {
  classSubjects: SubjectDto[];
  loadingSubjects: boolean;
  formTeacherClasses: ClassInformationDto[];
}) => {
  const urlLevel = getUrlParam('level') as string;
  const urlArm = getUrlParam('arm') as string;
  const urlTerm = getUrlParam('term') as string;

  const superAdmin = useSelector(select_super_admin);
  const schoolAdmin = useSelector(select_school_admin);

  // HANDLE SUBJECT LIST
  const currentUser = useSelector(selectCurrentUser);

  const isFormTeacher = useMemo(
    () =>
      formTeacherClasses?.find(
        (item) =>
          item?.main_form_teacher?.id === currentUser?.id ||
          item?.assistant_form_teacher?.id === currentUser?.id,
      )?.class_level?.id
        ? true
        : false,
    [formTeacherClasses, currentUser?.id],
  );

  const [selectedSubject, setSelectedSubject] = useState<SelectOptionType>(null);

  const modiSubjectList = useMemo(() => {
    const list = classSubjects
      ?.filter(
        (item) =>
          item?.subject_teachers?.find(
            (st) => st?.id === currentUser?.id && st?.class_information?.arm?.id === urlArm,
          ) ||
          isFormTeacher ||
          superAdmin ||
          schoolAdmin,
      )
      ?.map((item) => ({ label: item?.subject_name as string, value: item?.id, extra: item }));

    if (list[0]?.value) {
      setSelectedSubject(list[0]);
    }

    return list;
  }, [classSubjects, currentUser?.id, isFormTeacher, schoolAdmin, superAdmin, urlArm]);

  // ######   S T A R T  :  E X A M   R EA D Y   L O G I C
  const {
    loading,
    examReadyList,
    setSearchText,
    limit,
    setOffset,
    setLimit,
    totalElements,
    page,
    pageOptions,
    searchText,
    offset,
    fetchTeacherExamReady,
  } = useGetPaginatedExamReady({
    classLevelId: urlLevel,
    armId: urlArm,
    termId: urlTerm,
    subjectId: selectedSubject?.value,
  });
  // ######   E N D :  E X A M   R EA D Y   L O G I C

  const [openMarkReadyModal, setOpenMarkReadyModal] = useState<TeacherMadrasaExamStatusResponse>();

  const [selectedStudent, setSelectedStudent] = useState<TeacherMadrasaExamStatusResponse>();
  const handleMenu = (elem: TeacherMadrasaExamStatusResponse) => {
    return [
      {
        label: `View Exam Profile`,
        iconLeft: 'saf-eye',
        onClick: () => setSelectedStudent(elem),
        prviliged: true,
      },
      {
        label: `Mark as ${elem?.exam_status?.status === 'NOT_READY' ? '' : 'Not'} Ready for Exam`,
        iconLeft: 'saf-autobrightness',
        onClick: () => setOpenMarkReadyModal(elem),
        prviliged: elem?.exam_status?.status !== 'PASSED',
      },
    ].filter((item) => item?.prviliged);
  };

  return (
    <div>
      {selectedStudent?.student?.id ? (
        <>
          <Box>
            <Text>
              <span
                onClick={() => setSelectedStudent(undefined)}
                style={{ cursor: 'pointer', color: Theme.PrimaryColor }}
              >
                {' '}
                <i className="saf-arrow-left-2" /> Back{' '}
              </span>{' '}
              / {selectedSubject?.label}
            </Text>
          </Box>
          <ExamStudentProfile
            studentId={selectedStudent?.student?.id}
            subjectId={selectedSubject?.value}
          />
        </>
      ) : (
        <>
          <Box>
            <Grid
              default="minmax(auto, 300px) auto max-content max-content max-content"
              alignItems="center"
              gap="20px"
            >
              <Input
                placeholder="search by student name..."
                name="search"
                value={searchText}
                onChange={(e) => setSearchText(e?.target?.value)}
              />
              <Select
                label="Subject"
                placeholder="Select subject..."
                options={modiSubjectList}
                value={selectedSubject}
                onChange={(value) => setSelectedSubject(value)}
              />
              <Box />
            </Grid>
          </Box>

          <div>
            {loading || loadingSubjects ? (
              <Box pad="150px 0">
                <Loader section />
              </Box>
            ) : (
              <Fragment>
                {examReadyList.length > 0 ? (
                  <Table striped cellPad="12px 15px">
                    <table>
                      <thead>
                        <tr>
                          {columns &&
                            columns.map((elem, index) => {
                              return <th key={elem.key ? elem.key : index}>{elem.title}</th>;
                            })}
                        </tr>
                      </thead>
                      <tbody>
                        {examReadyList &&
                          examReadyList
                            .sort((a, b) =>
                              nameOrder({ data: a?.student }).localeCompare(
                                nameOrder({ data: b?.student }),
                              ),
                            )
                            .map((elem, index) => {
                              const id = elem?.student?.id;
                              const name = nameOrder({ data: elem.student });
                              const profile_pic = elem?.student?.profile_picture;
                              const studentId = elem?.student?.student_id;

                              return (
                                <tr key={index}>
                                  <td key="student" data-label="student">
                                    <Box display="inline-flex" style={{ alignItems: 'center' }}>
                                      <Avatar src={profile_pic} name={name} size="30px" round />
                                      <Box style={{ marginLeft: '10px' }}>
                                        <Text block>{capitalizeWords(name)}</Text>
                                        <Text color={Theme.PrimaryColor}>{studentId}</Text>
                                      </Box>
                                    </Box>
                                  </td>
                                  <td>
                                    <Text
                                      style={{ alignItems: 'center', display: 'flex', gap: '5px' }}
                                    >
                                      {elem?.exam_status?.status === 'NOT_READY' && (
                                        <Badge label="Not Ready" color={Theme.PrimaryGrey} />
                                      )}
                                      {elem?.exam_status?.status === 'READY' && (
                                        <Badge label="Ready" color={Theme.PrimaryBlue} />
                                      )}
                                      {elem?.exam_status?.status === 'PASSED' && (
                                        <Badge label="Passed" color={Theme.PrimaryGreen} />
                                      )}
                                      | {elem?.exam_status?.title}
                                    </Text>
                                  </td>
                                  <td key="action" data-label="action">
                                    <DropDown
                                      label={
                                        <Button
                                          color={Theme.PrimaryFade}
                                          fontColor={Theme.PrimaryGrey}
                                          pad="0 10px"
                                          icon={<i className="saf-more" />}
                                        />
                                      }
                                      menuAlign="bottom right"
                                      menuList={handleMenu(elem)}
                                    />
                                  </td>
                                </tr>
                              );
                            })}
                      </tbody>
                    </table>
                    <Box pad="10px 20px 20px 20px">
                      <FlexiPagination
                        pageCounts={pageOptions}
                        itemsDisplayed
                        total={totalElements}
                        pageSize={limit}
                        onChange={(page) => {
                          setOffset(page - 1);
                        }}
                        changePageSize={({ value }) => setLimit(value)}
                        current={page}
                      />
                    </Box>
                  </Table>
                ) : (
                  <CustomEmptyState image={EmptyStateImg} title="There are currently no records." />
                )}
              </Fragment>
            )}
          </div>
        </>
      )}

      <MarkReadyModal
        open={openMarkReadyModal?.student?.id ? true : false}
        onClose={() => setOpenMarkReadyModal(undefined)}
        data={openMarkReadyModal}
        callBack={() =>
          fetchTeacherExamReady({
            limit: limit,
            offset: offset,
            debouncedSearchText: searchText,
            classLevelId: urlLevel,
            subjectId: selectedSubject?.value,
            termId: urlTerm,
            armId: urlArm,
          })
        }
      />
    </div>
  );
};

export default ExamReady;
