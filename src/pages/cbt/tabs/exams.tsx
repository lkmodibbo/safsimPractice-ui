import {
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
import Empty_Exam from 'assets/empty_exam.svg';
import Paper from 'assets/paper.svg';
import DeleteModal from 'components/DeleteModal/DeleteModal';
import { CustomEmptyState } from 'components/EmptyState';
import PermissionChecker from 'components/permissionChecker';
import { Theme } from 'config/theme';
import useClassLevelsFetch from 'general-hooks/useClassLevelsFetch';
import usePermissions from 'general-hooks/usePermissions';
import { ExamDto } from 'generated';
import moment from 'moment';
import { useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { select_school_admin, select_super_admin } from 'redux/privileges/selectors';
import { selectCurrentStaffClassLevelView } from 'redux/users/selectors';
import styled from 'styled-components';
import { PRIVILEGES } from 'utils/privileges';
import { SelectOptionType } from 'utils/types';
import useDisclosure from 'utils/useDisclosure/useDisclosure';
import { returnUpdatedList } from 'utils/utils';
import useExamPut from '../hooks/exam/useExamPut';
import useExamsGet from '../hooks/exam/useExamsGet';

const Segment = styled.div`
  font-size: ${(props) => props.size};
  background-color: ${(props) => props.color};
  color: ${(props) => props.fontColor};
  cursor: pointer;
  width: auto;
  padding: 8px;

  &:first-child {
    border-top-left-radius: ${Theme.PrimaryRadius};
    border-bottom-left-radius: ${Theme.PrimaryRadius};
  }

  &:last-child {
    border-top-right-radius: ${Theme.PrimaryRadius};
    border-bottom-right-radius: ${Theme.PrimaryRadius};
  }
`;

const Buttongroup = styled.div`
  border: 1px solid ${Theme.PrimaryColor};
  display: inline-flex;
  border-radius: ${Theme.PrimaryRadius};
  width: auto;
  margin-right: 10px;
`;

const Exams = () => {
  const isSuperAdmin = useSelector(select_super_admin);
  const isSchoolAdmin = useSelector(select_school_admin);
  const isAdmin = isSuperAdmin || isSchoolAdmin;
  const history = useNavigate();

  const handleRedirect = () => {
    history('/cbt/exams/create');
  };

  const [selectedLevel, setSelectedLevel] = useState<SelectOptionType>(null);

  const {
    loadingExams,
    exams,
    setOffset,
    setLimit,
    limit,
    totalElements,
    page,
    pageOptions,
    searchText,
    setSearchText,
    setExams,
  } = useExamsGet({
    classLevelId: selectedLevel?.value,
  });

  const { loadingClassLevels, classLevels } = useClassLevelsFetch();

  const [swapLayout, setSwapLayout] = useState('list');

  const handleListView = () => {
    setSwapLayout('list');
  };

  const handleGridView = () => {
    setSwapLayout('grid');
  };

  const [examToActivate, setExamToActivate] = useState<ExamDto | undefined>(undefined);
  const { updateExam, isUpdatingExam } = useExamPut();
  const { isOpen, onOpen, onClose } = useDisclosure();
  const {
    isOpen: isDeactivateOpen,
    onOpen: onDeactivateOpen,
    onClose: onDeactivateClose,
  } = useDisclosure();

  const handleActivation = (exam: ExamDto, active: boolean) =>
    updateExam({
      updatePaperRequest: {
        active,
        class_level_id: exam.class_level?.id,
        end_date: exam.end_date,
        start_date: exam.start_date,
        name: exam.name,
        instruction: { data: exam.instruction?.data },
        id: exam.id,
      },
      callback: () => {
        const updatedExam = { ...exam, active };
        const newList = returnUpdatedList(updatedExam, exams, 'id');
        setExams([...newList]);
        onClose();
        onDeactivateClose();
      },
    });

  const { checkPermission } = usePermissions();

  const cbtExamView_P = useMemo(() => checkPermission(PRIVILEGES.CBT_EXAM_VIEW), [checkPermission]);

  const cbtExamCreate_P = useMemo(
    () => checkPermission(PRIVILEGES.CBT_EXAM_CREATE),
    [checkPermission],
  );

  const cbtExamEdit_P = useMemo(() => checkPermission(PRIVILEGES.CBT_EXAM_EDIT), [checkPermission]);
  const cbtExamDelete_P = useMemo(
    () => checkPermission(PRIVILEGES.CBT_EXAM_DELETE),
    [checkPermission],
  );

  const handleMenu = (exam: ExamDto) => {
    return [
      {
        onClick: () => history(`/cbt/exams/${exam.id}`),
        label: 'View all papers',
        iconLeft: 'saf-eye',
        privilege: cbtExamView_P,
      },
      {
        label: exam.active ? 'Deactivate' : 'Make actvie',
        iconLeft: 'saf-arrow-swap-horizontal',
        color: exam.active ? Theme.PrimaryRed : Theme.PrimaryGreen,
        onClick: () => {
          setExamToActivate(exam);
          if (exam.active) {
            onDeactivateOpen();
          } else {
            onOpen();
          }
        },
        privilege: cbtExamDelete_P || cbtExamEdit_P,
      },
    ].filter((x) => x?.privilege);
  };

  // ######   S T A R T  :   S U B J E C T   T E A C H E R   L O G I C
  const staffVisibleClassLevels = useSelector(selectCurrentStaffClassLevelView);

  const modiLeveList = useMemo(() => {
    const list = classLevels
      ?.filter(
        (x) =>
          (staffVisibleClassLevels?.find((y) => y?.class_level === x?.id)?.class_level
            ? true
            : false) || isAdmin,
      )
      .map((level) => ({ label: level?.short_name ?? '', value: level?.id }));

    if (!isAdmin && list?.length > 0) {
      setSelectedLevel(list[0]);
    }

    return list;
  }, [classLevels, isAdmin, staffVisibleClassLevels]);
  // ######   E N D  :   S U B J E C T   T E A C H E R   L O G I C

  return (
    <Box>
      <Box margin="15px 0">
        <Text size={Theme.Paragraph}>
          <i className="saf-note" />
          <b>{totalElements}</b> Exams created
        </Text>
      </Box>
      <Grid default="max-content max-content auto max-content" alignItems="center">
        <Input
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          placeholder="Search exams"
          width="300px"
        />

        <Select
          placeholder="Select class level"
          value={selectedLevel}
          options={modiLeveList}
          onChange={(val) => {
            setSelectedLevel(val);
            setOffset(0);
          }}
        />
        <Box></Box>
        <Box display="flex" style={{ alignItems: 'center' }}>
          <Buttongroup>
            <Segment
              color={swapLayout === 'list' ? Theme.PrimaryColor : Theme.PrimaryWhite}
              fontColor={swapLayout === 'list' ? '#fff' : Theme.PrimaryColor}
              onClick={handleListView}
            >
              <Text size="12px">
                <i className="saf-row-vertical" />
              </Text>
            </Segment>
            <Segment
              color={swapLayout === 'grid' ? Theme.PrimaryColor : Theme.PrimaryWhite}
              fontColor={swapLayout === 'grid' ? '#fff' : Theme.PrimaryColor}
              onClick={handleGridView}
            >
              <Text size="12px">
                <i className="saf-grid-8" />
              </Text>
            </Segment>
          </Buttongroup>
          <PermissionChecker permission={cbtExamCreate_P}>
            <Button onClick={handleRedirect}>
              <Text>Create exam</Text>
            </Button>
          </PermissionChecker>
        </Box>
      </Grid>

      <Box margin="15px 0">
        {loadingExams || loadingClassLevels ? (
          <Box pad="150px 0">
            <Loader color={Theme.PrimaryColor} section />
          </Box>
        ) : exams?.length > 0 ? (
          <>
            {swapLayout === 'grid' ? (
              <Grid default="1fr 1fr 1fr">
                {exams.map((exam) => (
                  <Box
                    onClick={() => history(`/cbt/exams/${exam.id}`)}
                    style={{
                      borderRadius: Theme.SecondaryRadius,
                      cursor: 'pointer',
                      border: `0.5px solid ${Theme.PrimaryBorderColor}`,
                      boxShadow: `1px 1px 2px ${Theme.PrimaryBorderColor}`,
                    }}
                    background="#fafafa"
                  >
                    <Box
                      pad="25px"
                      background="#FFF"
                      style={{
                        borderRadius: `${Theme.SecondaryRadius} ${Theme.SecondaryRadius} 0 0`,
                      }}
                    >
                      <Box>
                        <Text block size="10px" uppercase color={Theme.PrimaryGrey}>
                          Exam Name
                        </Text>
                        <Text block bold capitalize size="16px">
                          {exam.name}
                        </Text>
                      </Box>

                      <Box display="flex" margin="25px 0 0">
                        <Box width="33%">
                          <Text block size="10px" uppercase color={Theme.PrimaryGrey}>
                            Date Created
                          </Text>
                          <Text block capitalize size="12px">
                            {moment(exam.date_created).format('ll')}
                          </Text>
                        </Box>
                        <Box width="33%">
                          <Text block size="10px" uppercase color={Theme.PrimaryGrey}>
                            Papers
                          </Text>
                          <Text block capitalize size="12px">
                            {exam.papers?.length}
                          </Text>
                        </Box>
                        <Box width="33%">
                          <Text block size="10px" uppercase color={Theme.PrimaryGrey}>
                            Class
                          </Text>
                          <Text block capitalize size="12px">
                            {exam.class_level?.short_name}
                          </Text>
                        </Box>
                      </Box>
                    </Box>

                    <Box
                      pad="25px"
                      background="#fafafa"
                      style={{
                        borderRadius: `0 0 ${Theme.SecondaryRadius} ${Theme.SecondaryRadius}`,
                      }}
                    >
                      <Grid default="1fr 1fr 1fr 1fr">
                        {exam.papers?.map((paper) => (
                          <Box align="center" margin="0 0 15px 0">
                            <img src={Paper} height="30px" />
                            <Text block size="10px">
                              {paper?.name}
                            </Text>
                          </Box>
                        ))}
                      </Grid>

                      {exam.papers?.length ? (
                        <Box align="center">
                          <Button
                            onClick={() => history(`/cbt/exams/${exam.id}`)}
                            color={Theme.PrimaryFontColor}
                            fontColor="#FFF"
                            height={32}
                          >
                            <Text size="11px">View all papers</Text>
                          </Button>
                        </Box>
                      ) : (
                        <Box align="center">
                          <Text> This exam has no paper attached to it. </Text>
                        </Box>
                      )}
                    </Box>
                  </Box>
                ))}
              </Grid>
            ) : (
              <Table naked hasShadow striped cellPad="12px 15px">
                <table>
                  <thead>
                    <tr>
                      <th>S/N</th>
                      <th>Exam Name</th>
                      <th>No. of Paper</th>
                      <th>Class</th>
                      <th>Date Created</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {exams.map((exam, index) => (
                      <tr>
                        <td style={{ width: '60px' }}>{index++ + 1}</td>
                        <td>
                          <Text
                            onClick={() => history(`/cbt/exams/${exam.id}`)}
                            style={{ cursor: 'pointer' }}
                          >
                            {exam.name}
                          </Text>
                        </td>
                        <td>{exam.papers?.length}</td>
                        <td>{exam.class_level?.short_name}</td>
                        <td>{moment(exam.date_created).format('ll')}</td>
                        <td>
                          <DropDown
                            label={
                              <Box
                                round
                                background={Theme.PrimaryFade}
                                fontColor={Theme.PrimaryGrey}
                                pad="2px 5px"
                              >
                                <i className="saf-more" />
                              </Box>
                            }
                            menuAlign="bottom right"
                            menuList={handleMenu(exam)}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </Table>
            )}

            <FlexiPagination
              pageCounts={pageOptions}
              itemsDisplayed
              total={totalElements}
              pageSize={limit}
              onChange={(page) => setOffset(page - 1)}
              changePageSize={({ value }) => setLimit(value)}
              current={page}
            />
          </>
        ) : (
          <Box align="center">
            <CustomEmptyState
              image={Empty_Exam}
              title="Nothing to see here"
              info="There’s currently no exam created"
            />
          </Box>
        )}
      </Box>

      <DeleteModal
        isOpen={isDeactivateOpen}
        onClose={() => {
          setExamToActivate(undefined);
          onDeactivateClose();
        }}
        isLoading={isUpdatingExam}
        onDelete={() => handleActivation(examToActivate!, false)}
        deleteText="Deactivate"
        title={`Deactivate ${examToActivate?.name}`}
        description={`This action will deactivate ${examToActivate?.name} for the class level ${examToActivate?.class_level?.short_name}.`}
      />

      <DeleteModal
        isOpen={isOpen}
        onClose={() => {
          setExamToActivate(undefined);
          onClose();
        }}
        isLoading={isUpdatingExam}
        onDelete={() => handleActivation(examToActivate!, true)}
        deleteText="Activate"
        title={`Activate ${examToActivate?.name}`}
        description={`This action will activate ${examToActivate?.name} for the class level ${examToActivate?.class_level?.short_name}.`}
        iconColor={Theme.PrimaryGreen}
        buttonColor={Theme.PrimaryGreen}
      />
    </Box>
  );
};

export default Exams;
