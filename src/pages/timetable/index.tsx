import { Box, EmptyState, Grid, Loader, PageTitle, Spacer, Text } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { Fragment, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { fetchListOfClassInformationStart } from 'redux/class-information/actions';
import { selectIsLoading, selectListOfClassInformation } from 'redux/class-information/selectors';
import { selectCurrentTerm } from 'redux/configuration/selector';
import { select_school_admin, select_super_admin } from 'redux/privileges/selectors';
import { selectCurrentStaffSubjects } from 'redux/users/selectors';
import styled from 'styled-components';

const ClassCell = styled.div`
  background-color: ${Theme.PrimaryWhite};
  border: 1px solid ${Theme.PrimaryBorderColor};
  border-radius: ${Theme.SecondaryRadius};
  padding: 20px;
  display: grid;
  grid-template-columns: auto max-content;
  align-items: center;
  cursor: pointer;
`;

interface DataItem {
  id: string;
  name: string;
  short_name: string;
  active_status: string;
  date_created: string;
  last_modified: string;
  deleted: boolean;
  early_years: boolean | null;
  class_level_signature: any;
  class_order: number;
  student_count: number;
  class_level_head_teacher: any;
  arms: any;
  assessments: any[];
  score_entry_timeframes: any[];
}

const TimeTable = () => {
  const dispatch = useDispatch();
  const currentTerm = useSelector(selectCurrentTerm);
  const isLoading = useSelector(selectIsLoading);
  const listOfClassInformation = useSelector(selectListOfClassInformation);
  const currentStaffSubjects = useSelector(selectCurrentStaffSubjects);
  const superAdmin = useSelector(select_super_admin);
  const schoolAdmin = useSelector(select_school_admin);

  const history = useNavigate();

  const removeDuplicates = (data: DataItem[]): DataItem[] => {
    const uniqueIds = new Set<string>();
    const uniqueData: DataItem[] = [];

    for (const item of data) {
      if (!uniqueIds.has(item.id)) {
        uniqueIds.add(item.id);
        uniqueData.push(item);
      }
    }

    return uniqueData;
  };

  useEffect(() => {
    const data = {
      termId: currentTerm,
    };
    if (!listOfClassInformation?.length) dispatch(fetchListOfClassInformationStart(data));
  }, [currentTerm, dispatch, listOfClassInformation?.length]);

  const listOfLevels = listOfClassInformation.length
    ? listOfClassInformation
        .map((item) => {
          return item?.class_level;
        })
        .filter((item) => !item.early_years)
    : [];

  const unfiltered = listOfClassInformation.length
    ? listOfClassInformation.map((item) => {
        return {
          termId: item?.term?.term_id,
          sessionId: item?.term?.session?.id,
          armId: item?.arm?.id,
          classLevelId: item?.class_level?.id,
          arm_name: item?.arm?.name === '.' ? '' : item?.arm?.name,
          level_name: item?.class_level?.name,
          level_short_name: item?.class_level?.short_name,
          levelOrder: item?.class_level?.class_order,
        };
      })
    : [];

  const classInfo = unfiltered?.filter((x) => {
    return currentStaffSubjects?.find(
      (y) =>
        y?.class_information?.arm?.id === x?.armId &&
        y?.class_information?.class_level?.id === x.classLevelId,
    );
  });

  const classLevels =
    classInfo?.length > 1
      ? listOfLevels?.filter((x) => {
          return currentStaffSubjects?.find((y) => y?.class_information?.class_level?.id === x.id);
        })
      : [];

  const levels = superAdmin || schoolAdmin ? listOfLevels : classLevels;

  return (
    <Box pad="30px 36px">
      <PageTitle>
        <Text size={Theme.H6}> Timetable </Text>
      </PageTitle>
      {isLoading ? (
        <Loader color={Theme.PrimaryColor} section />
      ) : (
        <Fragment>
          <Grid default="auto max-content" alignItems="flex-end">
            <Box>
              <Text block size="14px" style={{ fontWeight: '500' }}>
                {' '}
                Weekly scheduled timetable for all classes{' '}
              </Text>
              <Spacer space={5} />
              <Text size={Theme.Paragraph}>
                This is a rundown display of all classes and subjects with the approved time slot.
                You can choose to add or makes change
              </Text>
            </Box>
          </Grid>

          <Spacer space={30} />
          <Fragment>
            {levels?.length ? (
              <Grid default="1fr">
                {removeDuplicates(levels).map((level) => (
                  <ClassCell
                    onClick={() => {
                      history(`/class-timetable?levelId=${level?.id}`);
                    }}
                    key={level?.id}
                  >
                    <Box>
                      <Text size={Theme.H6} style={{ fontWeight: '600' }}>
                        {level?.short_name}
                      </Text>
                      <Spacer space={5} />
                      <Text size={Theme.Paragraph} color={Theme.PrimaryGrey}>
                        {level?.name}
                      </Text>
                    </Box>
                    <Text size={Theme.H6}>
                      <span className="saf-arrow-right-1" />
                    </Text>
                  </ClassCell>
                ))}
              </Grid>
            ) : (
              <EmptyState type="users" title="There are currently no class levels added." />
            )}
          </Fragment>
        </Fragment>
      )}
    </Box>
  );
};

export default TimeTable;
