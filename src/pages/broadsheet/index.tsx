import {
  Box,
  Button,
  EmptyState,
  Loader,
  PageTitle,
  Select,
  Table,
  Tag,
  Text,
} from '@flexisaf/flexibull2';
import { Wrapper } from 'components/filterWrapper/wrapper';
import { Theme } from 'config/theme';
import usePermissions from 'general-hooks/usePermissions';
import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { fetchAllExistingTermsStart, fetchLevelsAndArmsStart } from 'redux/configuration/actions';
import {
  selectAllExistingTerms,
  selectCurrentTerm,
  selectLevelDataLoading,
  selectListOfClassLevelsWithArms,
} from 'redux/configuration/selector';
import { selectModules } from 'redux/plans/selectors';
import {
  select_safsims_classes_view,
  select_school_admin,
  select_school_director,
  select_super_admin,
} from 'redux/privileges/selectors';
import {
  selectCurrentStaffClassView,
  selectCurrentStaffSupervisor,
  selectFormTeacherClasses,
} from 'redux/users/selectors';
import { PRIVILEGES } from 'utils/privileges';
import { TermData } from './broadsheet-interfaces';
import useGlobalResultApproval from './hooks/useGlobalApproval';
import ApprovalWarningModal from './modals/approve-result';

const columns = [
  {
    title: '',
    dataIndex: 'dropdown',
    key: 'dropdown',
  },
  {
    title: 'Name',
    dataIndex: 'name',
    key: 'name',
  },
  {
    title: 'No. of Classes',
    dataIndex: 'no_of_classes',
    key: 'no_of_classes',
  },
  {
    title: 'Actions',
    dataIndex: '',
    key: 'operations',
  },
];

interface ClassesType {
  active_status: string;
  arms: any[];
  assessments: any[];
  class_order: number;
  date_created: string;
  deleted: boolean;
  early_years: boolean;
  id: string;
  last_modified: string;
  name: string;
  score_entry_timeframes: any[];
  short_name: string;
}

const Broadsheet = () => {
  const dispatch = useDispatch();
  const modules = useSelector(selectModules);
  const selectedModules = modules?.modules
    ?.filter((item) => item.selected === true)
    .map((item) => item.name);

  const academics = selectedModules?.find((item) => item === 'ACADEMICS');
  const superAdmin = useSelector(select_super_admin);
  const schoolAdmin = useSelector(select_school_admin);
  const schoolDirector = useSelector(select_school_director);
  const supervisor = useSelector(selectCurrentStaffSupervisor);
  const classesView = useSelector(select_safsims_classes_view);
  const formTeacherClasses = useSelector(selectFormTeacherClasses);
  const isSupervisor = supervisor?.length > 0;

  const currentTerm: string = useSelector(selectCurrentTerm);
  const listOfClassLevelsWithArms: ClassesType[] = useSelector(selectListOfClassLevelsWithArms);
  const currentStaffClassView = useSelector(selectCurrentStaffClassView);
  const levelDataLoading: boolean = useSelector(selectLevelDataLoading);
  const allTerms: TermData[] = useSelector(selectAllExistingTerms);

  const { checkPermission } = usePermissions();
  const broadsheetView = useMemo(
    () => checkPermission(PRIVILEGES.BROADSHEET_VIEW),
    [checkPermission],
  );

  const [termId, setTermId] = useState(currentTerm);
  const [termTagValue, setTermTagValue] = useState({ label: 'Select Term', value: '' });
  const [modal, setModal] = useState<boolean>(false);

  const { loading, approveAllResults } = useGlobalResultApproval(() => setModal(false));

  const classesEdit = superAdmin || schoolAdmin || schoolDirector;

  useEffect(() => {
    dispatch(fetchAllExistingTermsStart());
    dispatch(fetchLevelsAndArmsStart(termId));
  }, [dispatch, termId]);

  const ClassLevels = useMemo(
    () =>
      listOfClassLevelsWithArms
        ?.filter((data) => {
          const staffVisibleClass = !!currentStaffClassView?.find((y) => y.class_level === data.id);
          const supervisorVisileClass = !!supervisor?.find((y) => y.class_level_id === data.id);
          const isFormTeacherLevel = formTeacherClasses?.find(
            (item) => item?.class_level?.id === data?.id,
          );

          return (
            broadsheetView ||
            (((classesView
              ? classesView
              : isSupervisor
              ? supervisorVisileClass
              : staffVisibleClass) ||
              !!isFormTeacherLevel) &&
              data?.arms?.length)
          );
        })
        .map((level) => {
          const staffVisibleClass = !!currentStaffClassView?.find(
            (y) => y.class_level === level?.id,
          );
          const supervisorVisileClass = !!supervisor?.find((y) => y.class_level_id === level?.id);
          const isFormTeacherLevel = formTeacherClasses?.find(
            (item) => item?.class_level?.id === level?.id,
          );
          return {
            level_id: level.id,
            class_order: level.class_order,
            level_name: level.name,
            level_code: level.short_name,
            no_of_classes: level.arms ? level.arms.length : 0,
            status: level.active_status,
            arms:
              isFormTeacherLevel && !broadsheetView
                ? level?.arms?.filter((item) =>
                    formTeacherClasses?.find((ftClasses) => ftClasses?.arm?.id === item?.id),
                  )
                : level?.arms,
            early_years: level.early_years,
            showLevelBroadSheet:
              (level.early_years ||
                (isFormTeacherLevel &&
                  !(classesView
                    ? classesView
                    : isSupervisor
                    ? supervisorVisileClass
                    : staffVisibleClass))) &&
              !broadsheetView
                ? false
                : true,
          };
        })
        .sort((a, b) => a.class_order - b.class_order),
    [
      broadsheetView,
      classesView,
      currentStaffClassView,
      formTeacherClasses,
      isSupervisor,
      listOfClassLevelsWithArms,
      supervisor,
    ],
  );

  // Auto expansion of all broadsheet class levels
  useEffect(() => {
    const list: number[] = [];
    const obj = {};
    ClassLevels?.forEach((_level, index) => {
      list.push(index);
      obj[index] = true;
    });
    setExpandedRows(list);
    setExpandState(obj);
  }, [ClassLevels]);

  // State variable to keep track of all the expanded rows
  // By default, nothing expanded. Hence initialized with empty array.
  const [expandedRows, setExpandedRows] = useState<any[]>([]);
  // State variable to keep track which row is currently expanded.
  const [expandState, setExpandState] = useState({});

  /**
   * This function gets called when show/hide link is clicked.
   */
  const handleEpandRow = (_event, userId: number) => {
    const currentExpandedRows = expandedRows;
    const isRowExpanded = currentExpandedRows.includes(userId);

    const obj = {};
    obj[userId] = isRowExpanded ? false : true;
    setExpandState(obj);

    // If the row is expanded, we are here to hide it. Hence remove
    // it from the state variable. Otherwise add to it.
    const newExpandedRows = isRowExpanded
      ? currentExpandedRows.filter((id) => id !== userId)
      : currentExpandedRows.concat(userId);

    setExpandedRows(newExpandedRows);
  };

  const filterCallback = (data) => {
    dispatch(fetchLevelsAndArmsStart(data.termId));
  };

  const removeCallback = (data) => {
    setTermId(currentTerm);
    dispatch(fetchLevelsAndArmsStart(currentTerm));
  };

  return (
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
        const handleTerm = (e) => {
          filter(e, 'termId', filterCallback);
          setTermId(e.value);
        };

        const filtersKeys: string[] = [];
        const Tags: Record<string, string>[] = [];
        for (const key in allFilters) {
          filtersKeys.push(key);
          Tags.push({ key, value: allFilters[key] });
        }
        const tags = Tags.filter((item) => item.key !== 'limit' && item.key !== 'offset');

        const termTag = (arr) => {
          const termItem = arr[0];

          const selectedTerm = allTerms.filter((term) => term.term_id === termItem.value)[0];

          return (
            <Tag
              onClose={(e) => {
                removeTag(termItem, removeCallback);
                setTermTagValue({ label: 'Select Term', value: '' });
              }}
              round
              spaceRight
            >
              {`${selectedTerm?.school_term_definition?.name} ${selectedTerm?.session?.id}`}
            </Tag>
          );
        };

        return levelDataLoading ? (
          <Loader color={Theme.PrimaryColor} section />
        ) : (
          <Box pad="30px 36px">
            <PageTitle>
              {' '}
              <Text bold title="Broadsheet" size={Theme.H6}>
                Broadsheet
              </Text>{' '}
            </PageTitle>

            <Box display="flex" style={{ justifyContent: 'space-between' }}>
              <Select
                placeholder="Select term"
                value={termTagValue}
                options={allTerms?.map((item) => {
                  return {
                    label: `${item.school_term_definition?.term_definition.description} ${item.session?.id}`,
                    value: item.term_id,
                  };
                })}
                onChange={(e) => {
                  handleTerm(e);
                  setTermTagValue(e);
                }}
              />
              {
                // classesEdit && (
                //   <Button
                //     color={Theme.PrimaryGreen}
                //     fontColor="#fff"
                //     onClick={() => setModal(true)}
                //     disabled={ClassLevels.length === 0}
                //     iconLeft={
                //       <span
                //         className="saf-like-1
                //   "
                //       />
                //     }
                //   >
                //     Approve all results
                //   </Button>
                // )
              }
            </Box>

            {tags.length ? (
              <Box pad="30px 0px 10px 0px">
                {filtersKeys.includes('termId') ? termTag(tags) : null}
              </Box>
            ) : null}

            {!ClassLevels?.length ? (
              <EmptyState type="users" title="There are currently no classes created." />
            ) : (
              <Box>
                <Table naked hasShadow cellPad="12px 15px">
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
                      {ClassLevels &&
                        ClassLevels.map((elem, index) => {
                          const classArms = elem.arms;
                          const levelId = elem.level_id;
                          const level = elem.level_code;

                          return (
                            <>
                              <tr key={levelId}>
                                <td style={{ width: '80px' }}>
                                  <small
                                    onClick={(event) => handleEpandRow(event, index)}
                                    style={{
                                      cursor: 'pointer',
                                      fontSize: '8px',
                                      marginRight: '10px',
                                      padding: '4px',
                                      borderRadius: `${Theme.PrimaryRadius}`,
                                      backgroundColor: Theme.PrimaryFade,
                                    }}
                                  >
                                    {expandState[index] ? (
                                      <i
                                        className="saf-arrow-up-2"
                                        style={{ cursor: 'pointer', color: '#000' }}
                                      />
                                    ) : (
                                      <i
                                        className="saf-arrow-down-1"
                                        style={{ cursor: 'pointer', color: '#000' }}
                                      />
                                    )}
                                  </small>
                                </td>
                                <td key="name" data-label="name" style={{ width: '60%' }}>
                                  <Text block bold color={Theme.PrimaryColor}>
                                    {' '}
                                    {elem.level_code}{' '}
                                  </Text>
                                  <Text size="10px" color={Theme.PrimaryGrey}>
                                    {' '}
                                    {elem.level_name}{' '}
                                  </Text>
                                </td>
                                <td key="no_of_classes" data-label="no_of_classes">
                                  <Text>{elem.no_of_classes}</Text>
                                </td>
                                <td key="action" data-label="action">
                                  {!elem?.showLevelBroadSheet ? null : (
                                    <Link
                                      to={`/broadsheet/class-level/level?levelId=${levelId}&termId=${termId}&level=${level}`}
                                      target="_self"
                                    >
                                      <Button color={Theme.PrimaryFontColor} fontColor="#fff">
                                        <Text style={{ fontWeight: '400' }}>
                                          {' '}
                                          View class level broadsheet{' '}
                                        </Text>
                                      </Button>
                                    </Link>
                                  )}
                                </td>
                              </tr>
                              <>
                                {expandedRows.includes(index) && (
                                  <>
                                    {classArms.map((item) => {
                                      const armId = item.id;
                                      const armName = item.name;
                                      return (
                                        <tr
                                          key={armId}
                                          style={{ backgroundColor: Theme.PrimaryFade }}
                                        >
                                          <td></td>
                                          <td>
                                            <Text>{`${elem.level_code} ${item.name}`}</Text>
                                          </td>
                                          <td></td>
                                          <td>
                                            <Box>
                                              <Link
                                                to={`/broadsheet/class-arm/arm?armId=${armId}&levelId=${levelId}&termId=${termId}&level=${level}&armName=${armName}${
                                                  elem.early_years
                                                    ? `&earlyYears=${elem.early_years}`
                                                    : ''
                                                }`}
                                                target="_self"
                                              >
                                                <Button
                                                  pale
                                                  height="30"
                                                  color={Theme.PrimaryFontColor}
                                                  fontColor={Theme.PrimaryFontColor}
                                                >
                                                  <Text style={{ fontWeight: '400' }}>
                                                    View broadsheet
                                                  </Text>
                                                </Button>
                                              </Link>
                                            </Box>
                                          </td>
                                        </tr>
                                      );
                                    })}
                                  </>
                                )}
                              </>
                            </>
                          );
                        })}
                    </tbody>
                  </table>
                </Table>
              </Box>
            )}
            <ApprovalWarningModal
              open={modal}
              close={() => setModal(false)}
              loading={loading}
              term={currentTerm === termId ? 'the Current Term' : termTagValue.label}
              approveAllResults={() => approveAllResults(termId)}
            />
          </Box>
        );
      }}
    />
  );
};

export default Broadsheet;
