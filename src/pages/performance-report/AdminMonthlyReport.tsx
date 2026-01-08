import {
  Avatar,
  Badge,
  Box,
  Button,
  Checkbox,
  FlexiPagination,
  Grid,
  Input,
  Loader,
  Select,
  Table,
  Text,
} from '@flexisaf/flexibull2';

import EmptyFolder from 'assets/emptyFolder.svg';
import DatePicker from 'components/datepicker';
import { CustomEmptyState } from 'components/EmptyState';
import { Wrapper } from 'components/filterWrapper/wrapper';
import { Theme } from 'config/theme';
import useSubjectsByClassLevelsFetch from 'general-hooks/useSubjectsByClassLevelFetch';
import { ClassLevelDto, SubjectDto } from 'generated';
import moment from 'moment';
import { useStudentProjectionComment } from 'pages/safsims-configuration/classArmProfile/projection/hooks/useStudentProjectionComment';
import { Fragment, useCallback, useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchLevelsAndArmsStart } from 'redux/configuration/actions';
import {
  selectCurrentTermDTO,
  selectLevelDataLoading,
  selectListOfClassLevelsWithArms,
} from 'redux/configuration/selector';
import { select_safsims_classes_view } from 'redux/privileges/selectors';
import { selectCurrentStaffClassView, selectCurrentStaffSupervisor } from 'redux/users/selectors';
import { MonthType, SelectOptionType } from 'utils/types';
import { nameOrder, pageOptions } from 'utils/utils';
import MonthlyReportModal from './modals/MonthlyReportModal';
import SendNotificationModal from './modals/SendNotificationModal';

const rendeStatus = (status: string | undefined): JSX.Element => {
  switch (status) {
    case 'READY':
      return <Badge color={Theme.PrimaryGreen} label="Ready" />;
    case 'WAITING':
      return <Badge color={Theme.PrimaryOrange} label="Waiting" />;
    default:
      return <Fragment></Fragment>;
  }
};

const AdminMonthlyReport = () => {
  const dispatch = useDispatch();

  const [selectedDate, setSelectedDate] = useState(moment().format('YYYY-MM-DD'));

  const currentTerm = useSelector(selectCurrentTermDTO);
  const termId = currentTerm?.term_id ?? '';

  const [openMonthlyModal, setOpenMonthlyModal] = useState<any>({});

  // ######   S T A R T  :  C L A S S   L E V E L   L I S T
  const [selectedClass, setSelectedClass] = useState<SelectOptionType | null>(null);
  const classList: ClassLevelDto[] = useSelector(selectListOfClassLevelsWithArms);
  const loadingClassLevelList = useSelector(selectLevelDataLoading);

  const staffVisibleClasses = useSelector(selectCurrentStaffClassView);
  const supervisorClassess = useSelector(selectCurrentStaffSupervisor);
  const classesView = useSelector(select_safsims_classes_view);

  const modiClassList = useMemo(() => {
    const list: SelectOptionType[] = [];

    classList
      ?.sort((a, b) => {
        if ((a?.class_order || 0) > (b?.class_order || 0)) {
          return 1;
        } else {
          return -1;
        }
      })
      .forEach((level) => {
        const isClassView = Array.isArray(staffVisibleClasses)
          ? staffVisibleClasses.find((y) => y.class_level === level.id)
          : undefined;
        const isSuperviosr = Array.isArray(supervisorClassess)
          ? supervisorClassess.find((y) => y.class_level_id === level.id)
          : undefined;

        const classLevelAccess = classesView ? classesView : isClassView || isSuperviosr;

        if (classLevelAccess) {
          level?.arms?.forEach((arm) => {
            const isArmView = Array.isArray(staffVisibleClasses)
              ? staffVisibleClasses.find((y) => y.arm === arm?.id && y.class_level === level?.id)
              : undefined;
            const armAccess = classesView ? classesView : isArmView || isSuperviosr;

            if (armAccess) {
              list.push({
                label: `${level?.name} ${arm?.name}`,
                value: `${level?.id}-${arm?.id}`,
                extra: {
                  level: level,
                  arm: arm,
                },
              });
            }
          });
        }
      });

    if (list?.length > 0) {
      setSelectedClass(list[0]);
    }
    return list;
  }, [classList, classesView, staffVisibleClasses, supervisorClassess]);

  useEffect(() => {
    dispatch(fetchLevelsAndArmsStart(termId));
  }, [dispatch, termId]);
  // ######   E N D  :  C L A S S   L E V E L   L I S T

  // ######   S T A R T  :  C L A S S    S U B J E C T   L I S T
  const [selectedSubject, setSelectedSubject] = useState<SelectOptionType | null>(null);
  const { loadingSubjects, subjects } = useSubjectsByClassLevelsFetch({
    classLevelId: selectedClass?.extra?.level?.id,
  });
  const modiSubjects = useMemo(() => {
    const list: SelectOptionType[] = [];
    subjects?.forEach((item) =>
      list.push({ label: `${item?.subject_name}`, value: item?.id, extra: item }),
    );

    if (list?.length > 0) {
      setSelectedSubject(list[0]);
    }

    return list;
  }, [subjects]);
  // ######   E N D  :  C L A S S    S U B J E C T   L I S T

  // ######   S T A R T  :   S T U D E NT   M O N T H L Y  C O M M E N T
  const { fetchAllStudentMonthlyReportComment, loadingFetch, allMonthlyComments, allPagination } =
    useStudentProjectionComment();

  const fetchComments = useCallback(
    (data: any) => {
      const payload = {
        month: moment(selectedDate).format('MMMM').toUpperCase() as MonthType,
        year: parseInt(moment(selectedDate).format('YYYY')),
        classLevelId: selectedClass?.extra?.level?.id,
        subjectId: selectedSubject?.value,
        armId: selectedClass?.extra?.arm?.id,
        limit: data?.limit,
        offset: data?.offset,
      };

      if (data?.search) {
        payload['search'] = data.search;
      }
      fetchAllStudentMonthlyReportComment(payload);
    },
    [
      fetchAllStudentMonthlyReportComment,
      selectedClass?.extra?.level?.id,
      selectedClass?.extra?.arm?.id,
      selectedDate,
      selectedSubject?.value,
    ],
  );

  useEffect(() => {
    if (selectedClass?.value && selectedSubject?.value) {
      fetchComments({ limit: 10, offset: 0 });
    }
  }, [fetchComments, selectedClass?.value, selectedSubject?.value]);
  // ######   E N D  :   S T U D E NT   M O N T H L Y  C O M M E N T

  const handleToggleStudent = (value) => {
    const listLength = allMonthlyComments?.length;
    if (listLength > 1) {
      const currentIndex = allMonthlyComments?.findIndex(
        (item) => item?.student?.id === openMonthlyModal?.student?.id,
      );

      let nextIndex = currentIndex;
      if (value === 'NEXT') {
        nextIndex = currentIndex + 1;
        if (nextIndex === listLength) {
          nextIndex = 0;
        }
      }

      if (value === 'PREVIOUS') {
        nextIndex = currentIndex - 1;
        if (nextIndex === -1) {
          nextIndex = listLength - 1;
        }
      }

      setOpenMonthlyModal(() => ({
        selectedClass,
        selectedSubject,
        selectedDate,
        id: allMonthlyComments[nextIndex]?.student?.id,
        student: allMonthlyComments[nextIndex]?.student,
        comment: allMonthlyComments[nextIndex]?.comment,
        status: allMonthlyComments[nextIndex]?.status,
      }));
    }
  };

  // ######   S T A R T  :  B U L K  L I S T
  const [bulkList, setBulkList] = useState<Record<string, string>>({});
  const handleBulkList = ({
    studentId,
    action,
  }: {
    studentId: string;
    action: 'ADD' | 'REMOVE';
  }) => {
    const newList = { ...bulkList };
    if (studentId) {
      if (action === 'ADD') {
        newList[studentId] = studentId;
      }

      if (action === 'REMOVE') {
        delete newList[studentId];
      }

      setBulkList(newList);
    }
  };

  const handleCheckAll = (type: 'ADD' | 'REMOVE') => {
    if (type === 'ADD') {
      const list = { ...bulkList };
      allMonthlyComments?.forEach(
        (item) => item?.student?.id && (list[item?.student?.id] = item?.student?.id),
      );
      setBulkList(list);
    }
    if (type === 'REMOVE') {
      setBulkList({});
    }
  };
  const totalBulkList = Object.values(bulkList).length;

  const isAllChecked = useMemo(() => {
    let value = true;
    allMonthlyComments?.forEach((item) => {
      if (item?.student?.id && !bulkList[item?.student?.id]) {
        value = false;
      }
    });

    if (allMonthlyComments?.length < 1) {
      value = false;
    }

    return value;
  }, [bulkList, allMonthlyComments]);

  // ######   E N D  :  B U L K  L I S T

  // ######   S T A R T  : S E N D    N OT I F I C A T I O N
  const [openSendNotificationModal, setOpenNotificationModal] = useState(false);
  // ######   E N D  : S E N D    N OT I F I C A T I O N

  return (
    <div>
      <Box pad="5px 0">
        <Box pad="10px 0">
          <Grid default="repeat(5,1fr)" md="repeat(5,1fr)" sm="repeat(1, 1fr)">
            <Box>
              <DatePicker
                label={<Text size="10px">Year/Month</Text>}
                hideDay
                value={selectedDate}
                onDateChange={(date) =>
                  setSelectedDate(moment(date).startOf('month').toISOString())
                }
              />
            </Box>
            <Box>
              <Select
                label="Class"
                placeholder="Select Class..."
                loading={loadingClassLevelList}
                options={modiClassList}
                value={selectedClass}
                onChange={(value) => {
                  setSelectedSubject(null);
                  setSelectedClass(value);
                  setBulkList({});
                }}
              />
            </Box>
            <Box>
              <Select
                label="Subject"
                placeholder="Select subject..."
                loading={loadingSubjects}
                options={modiSubjects}
                value={selectedSubject}
                onChange={(value) => {
                  setSelectedSubject(value);
                  setBulkList({});
                }}
              />
            </Box>
          </Grid>
        </Box>

        {selectedSubject?.value ? (
          <Wrapper
            render={(
              handlePagination,
              changePageSize,
              search,
              currentPage,
              pageSize,
              filter,
              allFilters,
              removeTag,
            ) => {
              return (
                <>
                  <Grid default="repeat(4, 1fr)" gap="5px">
                    <Box pad="10px 0">
                      <Input
                        type="search"
                        placeholder="Search by name..."
                        onChange={(e) => search(e, fetchComments)}
                      />
                    </Box>

                    <div />
                    <Box style={{ marginLeft: 'atuo', display: 'flex', alignItems: 'center' }}>
                      {totalBulkList > 0 ? `Selected: ${totalBulkList}` : ''}
                    </Box>
                    <Box pad="10px 0">
                      <Button
                        color={'#000000'}
                        fontColor="#fff"
                        disabled={totalBulkList > 0 && selectedSubject?.value ? false : true}
                        onClick={() => setOpenNotificationModal(true)}
                      >
                        Send Notification
                      </Button>
                    </Box>
                  </Grid>

                  {loadingFetch ? (
                    <Box pad="20px" display="flex">
                      <Loader style={{ margin: 'auto' }} />
                    </Box>
                  ) : (
                    <Box pad="10px 0">
                      {allMonthlyComments?.length > 0 ? (
                        <>
                          {' '}
                          <Table>
                            <table>
                              <thead>
                                <tr>
                                  <th style={{ width: '50px' }}>
                                    <Checkbox
                                      label=""
                                      checked={isAllChecked}
                                      onChange={(e) =>
                                        handleCheckAll(isAllChecked ? 'REMOVE' : 'ADD')
                                      }
                                      size="15px"
                                    />
                                  </th>
                                  <th>Student</th>
                                  <th style={{ width: '100px', textAlign: 'center' }}>Status</th>
                                  <th>Comment</th>
                                  <th>Action</th>
                                </tr>
                              </thead>
                              <tbody>
                                {allMonthlyComments?.map((item, index) => {
                                  const studentName = nameOrder({ data: item?.student }) ?? '';
                                  const isExistingInBulkList =
                                    item?.student?.id && bulkList[item?.student?.id];
                                  return (
                                    <tr key={index}>
                                      <td>
                                        <Checkbox
                                          label=""
                                          checked={isExistingInBulkList ? true : false}
                                          onChange={(e) =>
                                            handleBulkList({
                                              studentId: item?.student?.id ?? '',
                                              action: isExistingInBulkList ? 'REMOVE' : 'ADD',
                                            })
                                          }
                                          size="15px"
                                        />
                                      </td>
                                      <td>
                                        <p style={{ display: 'flex', gap: '5px' }}>
                                          <Avatar
                                            src={item?.student?.profile_pic}
                                            name={studentName}
                                            size="30px"
                                            round
                                          />
                                          <span>
                                            {studentName} <br />
                                            <span style={{ color: Theme.PrimaryColor }}>
                                              {item?.student?.student_id}
                                            </span>
                                          </span>
                                        </p>
                                      </td>
                                      <td>{rendeStatus(item?.status)}</td>
                                      <td>
                                        <p>{item?.comment}</p>
                                      </td>
                                      <td>
                                        <Button
                                          color="#000000"
                                          onClick={() =>
                                            setOpenMonthlyModal({
                                              id: item?.student?.id,
                                              student: item?.student,
                                              selectedClass,
                                              selectedSubject,
                                              selectedDate,
                                              comment: item?.comment,
                                              status: item?.status,
                                            })
                                          }
                                          style={{ margin: '0' }}
                                        >
                                          <i className="saf-eye" /> View Report
                                        </Button>
                                      </td>
                                    </tr>
                                  );
                                })}
                              </tbody>
                            </table>
                          </Table>
                          <FlexiPagination
                            pageCounts={pageOptions}
                            itemsDisplayed
                            total={allPagination?.total}
                            pageSize={pageSize}
                            onChange={(page) => handlePagination(page, fetchComments)}
                            changePageSize={(pageSize) => changePageSize(pageSize, fetchComments)}
                            current={currentPage}
                          />
                        </>
                      ) : (
                        <Box>
                          <CustomEmptyState
                            image={EmptyFolder}
                            title="No record found"
                            info="There are currently no records found."
                          />
                        </Box>
                      )}
                    </Box>
                  )}
                </>
              );
            }}
          />
        ) : (
          <Box>
            <CustomEmptyState
              image={EmptyFolder}
              title="No subject found"
              info="There are currently no subjects in this class."
            />
          </Box>
        )}
      </Box>
      <MonthlyReportModal
        open={openMonthlyModal?.id ? true : false}
        onClose={() => setOpenMonthlyModal({})}
        data={openMonthlyModal}
        toggleStudent={(value) => handleToggleStudent(value)}
      />
      <SendNotificationModal
        open={openSendNotificationModal}
        onClose={() => setOpenNotificationModal(false)}
        data={bulkList}
        month={moment(selectedDate).format('MMMM').toUpperCase() as MonthType}
        year={parseInt(moment(selectedDate).format('YYYY'))}
        type={'MONTHLY_REPORT'}
        subject={selectedSubject?.extra as SubjectDto}
      />
    </div>
  );
};

export default AdminMonthlyReport;
