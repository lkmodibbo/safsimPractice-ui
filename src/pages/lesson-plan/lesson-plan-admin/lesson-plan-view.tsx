import {
  Box,
  Button,
  FlexiPagination,
  Grid,
  Input,
  Loader,
  Select,
  Tag,
  Text,
} from '@flexisaf/flexibull2';
import EmptyFolder from 'assets/emptyFolder.svg';
import { CustomEmptyState } from 'components/EmptyState';
import PageTitleComponent from 'components/PageTitleComponent';
import BreadCrumbs from 'components/breadcrumb';
import StatusIndicator from 'components/statusIndicator';
import { Theme } from 'config/theme';
import useAllSubjectsFetch from 'general-hooks/useAllSubjectsFetch';
import useClassLevelsFetch from 'general-hooks/useClassLevelsFetch';
import moment from 'moment';
import { Img } from 'pages/staff-management/styles';
import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import styled from 'styled-components';
import { SelectOptionType } from 'utils/types';
import useBreakpointValue from 'utils/useBreakpointValue/useBreakpointValue';
import useDisclosure from 'utils/useDisclosure/useDisclosure';
import { nameOrder } from 'utils/utils';
import LessonPlantSingleItem from '../components/LessonPlantSingleItem';
import useLessonPlansDownload from './hooks/useLessonPlanDownload';
import useLessonPlansGet from './hooks/useLessonPlansGet';
import useSingleWeekGet from './hooks/useSingleWeekGet';
import LateSubmissionModal from './modals/late-submissions';

const StatsBox = styled.div`
  background-color: #fff;
  border: 1px solid ${Theme.PrimaryBorderColor};
  border-radius: ${Theme.SecondaryRadius};
  padding: 30px;
  position: relative;

  & i {
    position: absolute;
    color: ${(props) => (props.iconColor ? props.iconColor : Theme.PrimaryGrey)};
    display: block;
    top: -30px;
    left: -60px;
    font-size: 100px;
  }
`;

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

const LessonPlanView = () => {
  const history = useNavigate();
  const { isOpen, onOpen, onClose } = useDisclosure();
  const padding = useBreakpointValue({ base: '30px 20px', md: '30px 36px' });
  const [swapLayout, setSwapLayout] = useState('grid');
  const [selectedSubject, setSelectedSubject] = useState<SelectOptionType>();
  const [selectedLevel, setSelectedLevel] = useState<SelectOptionType>();

  const handleListView = () => {
    setSwapLayout('list');
  };

  const handleGridView = () => {
    setSwapLayout('grid');
  };

  const { id } = useParams();

  const { week } = useSingleWeekGet({ weekId: id });

  const {
    loading,
    lessonPlans,
    limit,
    offset,
    setOffset,
    setLimit,
    totalElements,
    setPageable,
    page,
    setPage,
    pageOptions,
    searchText,
    setSearchText,
    debouncedSearchText,
  } = useLessonPlansGet({
    weekId: id,
    subjectId: selectedSubject?.value,
    classLevelId: selectedLevel?.value,
  });

  const { subjects } = useAllSubjectsFetch();

  const { classLevels } = useClassLevelsFetch();
  const { downloadLesssonPlan } = useLessonPlansDownload();

  enum StatusEnum {
    APPROVED = 'APPROVED',
    IN_REVIEW = 'IN_REVIEW',
    CHANGE_REQUESTED = 'CHANGE_REQUESTED',
  }

  const statusColor = (status) => {
    if (status === StatusEnum.APPROVED) return Theme.PrimaryGreen;
    else if (status === StatusEnum.IN_REVIEW) return Theme.PrimaryBlue;
    else return Theme.PrimaryRed;
  };

  const statusLabel = (status) =>
    status === StatusEnum.APPROVED
      ? 'Approved'
      : status === StatusEnum.IN_REVIEW
      ? 'In Review'
      : 'Change Requested';

  return (
    <>
      <Box pad={padding}>
        <PageTitleComponent title={week?.name} />
        <BreadCrumbs
          links={[{ path: `/lesson-plan?activeTab=0`, text: 'Lesson Plan Weeks' }]}
          last={week?.name}
        />
        <Box margin="50px 0 18px 0">
          <Grid
            default="max-content minmax(auto, 200px) minmax(auto, 200px) auto max-content"
            md="minmax(auto, 300px)  minmax(auto, 300px) max-content max-content max-content auto max-content"
            sm="1fr"
          >
            <Box>
              <Input
                placeholder="Search by staff name"
                style={{ width: '100%' }}
                onChange={(e) => setSearchText(e.target.value)}
              />
            </Box>
            <Box>
              <Select
                block
                isClearable
                label="Subject"
                placeholder="All subjects"
                options={subjects?.map((subject) => ({
                  label: subject?.subject_name,
                  value: subject?.id,
                }))}
                onChange={(e) => {
                  setSelectedSubject(e);
                }}
              />
            </Box>
            <Box>
              <Select
                block
                isClearable
                label="Class"
                placeholder="All classes"
                options={classLevels?.map((level) => ({
                  label: level?.short_name,
                  value: level?.id,
                }))}
                onChange={(e) => {
                  setSelectedLevel(e);
                }}
              />
            </Box>
            <Box />

            <Box>
              <Buttongroup>
                <Segment
                  color={swapLayout === 'grid' ? Theme.PrimaryColor : Theme.PrimaryFade}
                  fontColor={swapLayout === 'grid' ? '#fff' : Theme.PrimaryColor}
                  onClick={handleGridView}
                >
                  <Text size="12px">
                    <i className="saf-grid-8" />
                  </Text>
                </Segment>
                <Segment
                  color={swapLayout === 'list' ? Theme.PrimaryColor : Theme.PrimaryFade}
                  fontColor={swapLayout === 'list' ? '#fff' : Theme.PrimaryColor}
                  onClick={handleListView}
                >
                  <Text size="12px">
                    <i className="saf-row-vertical" />
                  </Text>
                </Segment>
              </Buttongroup>
              <Button
                pale
                color={Theme.PrimaryRed}
                fontColor={Theme.PrimaryRed}
                spaceRight
                iconLeft={<i className="saf-timer-1" style={{ fontSize: '15px' }}></i>}
                onClick={onOpen}
              >
                {' '}
                Late Submissions
              </Button>
              <a
                target="_blank"
                href={`/lesson-plan-download/${week?.id}?${
                  selectedLevel?.value ? `levelId=${selectedLevel?.value}&` : ''
                }${selectedSubject?.value ? `subjectId=${selectedSubject?.value}&` : ''}${
                  week?.id ? `termId=${week?.term?.term_id}&` : ''
                }`}
              >
                <Button
                  pale
                  spaceRight
                  iconLeft={<i className="saf-arrow-down" style={{ fontSize: '15px' }}></i>}
                >
                  {' '}
                  Download all lesson plans
                </Button>
              </a>
            </Box>
          </Grid>
        </Box>
        {loading ? (
          <Box pad="150px 0">
            <Loader color={Theme.PrimaryColor} section />
          </Box>
        ) : lessonPlans?.length ? (
          <Box>
            <Box pad="15px 0">
              {swapLayout === 'list' ? (
                <Grid default="1fr" md="1fr" sm="1fr">
                  {lessonPlans?.map((lessonPlan, index) => (
                    <StatsBox style={{ padding: '0' }} key={index}>
                      <Box style={{ zIndex: 3, position: 'relative' }}>
                        <Grid
                          default="auto max-content"
                          alignItems="center"
                          style={{
                            borderBottom: `1px solid ${Theme.PrimaryBorderColor}`,
                            padding: '10px',
                          }}
                        >
                          <Box>
                            <Box margin="10px 6px">
                              <Text size={Theme.H6}>{lessonPlan.subject?.subject_name}</Text>
                              <Text style={{ marginLeft: '15px' }}>
                                Class:{' '}
                                {`${lessonPlan?.class_level?.short_name} ${lessonPlan.arm?.name}`}
                              </Text>
                              <Text style={{ marginLeft: '15px' }}>
                                Submitted on:{' '}
                                {moment(lessonPlan.date_submitted).format('DD/MM/YYYY')}
                              </Text>
                            </Box>
                          </Box>

                          <Box>
                            <Box margin="10px 6px">
                              <Tag
                                solid
                                spaceLeft
                                spaceRight
                                height={33}
                                color={Theme.PrimaryBorderColor}
                              >
                                <StatusIndicator
                                  label={statusLabel(lessonPlan.status)}
                                  color={statusColor(lessonPlan.status)}
                                />
                              </Tag>
                              <Button
                                height={33}
                                pale
                                spaceRight
                                iconLeft={
                                  <i
                                    className="saf-arrow-down"
                                    style={{
                                      fontSize: '15px',
                                      position: 'initial',
                                      color: '#0066F5',
                                    }}
                                  ></i>
                                }
                              >
                                Download
                              </Button>
                              <Button
                                height={33}
                                color={Theme.PrimaryColor}
                                onClick={() =>
                                  history(
                                    `/lesson-plan/view/${lessonPlan.id}?from=weeks&activeTab=0`,
                                  )
                                }
                              >
                                {' '}
                                View lesson plan{' '}
                              </Button>
                            </Box>
                          </Box>
                        </Grid>
                        <Box style={{ background: '#F8F8F8' }}>
                          <Grid
                            default="minmax(auto, 800px) auto 10%"
                            md="1fr"
                            sm="1fr"
                            alignItems="center"
                            style={{
                              padding: '20px',
                            }}
                          >
                            <Box>
                              <Text bold size={Theme.H6}>
                                {lessonPlan.topic}
                              </Text>
                              {lessonPlan.tags?.map((tag) => (
                                <Tag
                                  solid
                                  spaceLeft
                                  spaceRight
                                  height={20}
                                  color={Theme.PrimaryBorderColor}
                                  style={{ marginBottom: '10px' }}
                                >
                                  <Text size="10px" bold color={Theme.PrimaryColor}>
                                    {tag}
                                  </Text>
                                </Tag>
                              ))}
                            </Box>
                            <Box />
                            <Box
                              display="inline-flex"
                              style={{
                                alignItems: 'center',
                                cursor: 'pointer',
                              }}
                            >
                              <Img
                                src={lessonPlan.creator?.profile_pic}
                                height="30px"
                                width="30px"
                              />
                              <Box style={{ marginLeft: '10px' }}>
                                <Text block>{nameOrder({ data: lessonPlan.creator })}</Text>
                              </Box>
                            </Box>
                          </Grid>
                        </Box>
                      </Box>
                    </StatsBox>
                  ))}
                </Grid>
              ) : (
                <Grid default="1fr 1fr" md="1fr" sm="1fr">
                  {lessonPlans?.map((lessonPlan, index) => (
                    <Box>
                      <LessonPlantSingleItem item={lessonPlan} key={`lesson-play${index}`} />
                    </Box>
                  ))}
                </Grid>
              )}
            </Box>
            <FlexiPagination
              pageCounts={pageOptions}
              itemsDisplayed
              total={totalElements}
              pageSize={limit}
              onChange={(page) => setOffset(page - 1)}
              changePageSize={({ value }) => setLimit(value)}
              current={page}
            />
          </Box>
        ) : (
          <CustomEmptyState
            image={EmptyFolder}
            title="No lesson plan"
            info="There are currently no lesson plans to view because none has been created"
          />
        )}
      </Box>
      <LateSubmissionModal
        weekId={id as string}
        title="Late Submissions"
        open={isOpen}
        close={() => onClose()}
      />
    </>
  );
};

export default LessonPlanView;
