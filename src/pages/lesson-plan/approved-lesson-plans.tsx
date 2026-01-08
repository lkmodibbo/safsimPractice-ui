import {
  Avatar,
  Box,
  Button,
  FlexiPagination,
  Grid,
  Input,
  Loader,
  Select,
  Spacer,
  StatusIndicator,
  Tag,
  Text,
} from '@flexisaf/flexibull2';
import EmptyStateImg from 'assets/classEmptyState.svg';
import { CustomEmptyState } from 'components/EmptyState';
import PageTitleComponent from 'components/PageTitleComponent';
import { Theme } from 'config/theme';
import useAllSubjectsFetch from 'general-hooks/useAllSubjectsFetch';
import useClassLevelsFetch from 'general-hooks/useClassLevelsFetch';
import { TermDto } from 'generated';
import moment from 'moment';
import { darken, lighten } from 'polished';
import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { selectCurrentTermDTO } from 'redux/configuration/selector';
import { selectCurrentUser } from 'redux/users/selectors';
import styled from 'styled-components';
import { SelectOptionType } from 'utils/types';
import { nameOrder } from 'utils/utils';
import useFetchLessonPlanInReview from './hooks/useLessonPlanInReview';
import useWeeksGet from './lesson-plan-admin/hooks/useWeeksGet';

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

const ApprovedLessonPlans = () => {
  const history = useNavigate();
  const { id: approverId } = useSelector(selectCurrentUser);
  const currentTermDTO: TermDto = useSelector(selectCurrentTermDTO);

  const [selectedSubject, setSelectedSubject] = useState<SelectOptionType>();
  const [selectedLevel, setSelectedLevel] = useState<SelectOptionType>();
  const [week, selectWeek] = useState<SelectOptionType>();
  const [status, setStatus] = useState<'APPROVED' | 'CHANGE_REQUESTED' | 'DRAFT' | 'IN_REVIEW'>(
    'APPROVED',
  );

  const {
    loading,
    fetchLessonPlansToReview,
    planstoReview,
    limit,
    setOffset,
    setLimit,
    totalElements,
    page,
    pageOptions,
  } = useFetchLessonPlanInReview(approverId);

  const { weeks } = useWeeksGet({
    termId: currentTermDTO.term_id,
  });
  const { subjects } = useAllSubjectsFetch();
  const { classLevels } = useClassLevelsFetch();

  useEffect(() => {
    fetchLessonPlansToReview({
      status: status,
      subjectId: selectedSubject?.value as string,
      classLevelId: selectedLevel?.value,
      weekId: week?.value,
    });
  }, [fetchLessonPlansToReview, status, selectedSubject, selectedLevel, week]);

  const statusName = status?.replaceAll('_', ' ');

  return (
    <>
      <PageTitleComponent title="Approved List" />

      <Box margin="50px 0 18px 0">
        <Grid
          default="max-content  minmax(auto, 200px) minmax(auto, 200px) minmax(auto, 200px) minmax(auto, 100px) auto max-content"
          md="minmax(auto, 300px)  minmax(auto, 300px) max-content max-content max-content auto max-content"
          sm="1fr"
        >
          <Box>
            <Input placeholder="Search by staff name" style={{ width: '100%' }} />
          </Box>
          {/* <Box>
            <Select
              block
              label="Session"
              placeholder="Select session"
              options={[
                { label: '2022-2023', value: '2023' },
                { label: '2021-2022', value: '2022' },
              ]}
            />
          </Box> */}
          <Box>
            <Select
              block
              label="Status"
              placeholder="Approved"
              options={[
                {
                  label: 'Approved',
                  value: 'APPROVED',
                },
                {
                  label: 'Change Requested',
                  value: 'CHANGE_REQUESTED',
                },
              ]}
              onChange={(e) => {
                setStatus(e.value);
              }}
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
          <Box>
            <Select
              block
              label="Weeks"
              placeholder="All"
              isClearable
              options={weeks?.map((week) => ({
                label: week?.name,
                value: week?.id,
              }))}
              onChange={(e) => {
                selectWeek(e);
              }}
            />
          </Box>
          <Box />

          {/* <Box>
            <Button
              pale
              spaceRight
              iconLeft={<i className="saf-arrow-down" style={{ fontSize: '15px' }}></i>}
            >
              {' '}
              Downnload all lesson plans
            </Button>
          </Box> */}
        </Grid>
      </Box>

      {loading ? (
        <Box>
          <Loader section color={Theme.PrimaryColor} />
        </Box>
      ) : planstoReview?.length > 0 ? (
        <>
          <Box pad="15px 0">
            <Grid default="1fr" md="1fr" sm="1fr">
              {planstoReview.map((data) => {
                const {
                  id,
                  subject,
                  creator,
                  tags,
                  status,
                  topic,
                  arm,
                  class_level,
                  date_submitted,
                  week,
                } = data;
                const color = status === 'APPROVED' ? Theme.PrimaryGreen : Theme.PrimaryRed;

                return (
                  <StatsBox key={id} style={{ padding: '0' }}>
                    <Box style={{ zIndex: 3, position: 'relative' }}>
                      <Grid
                        default="auto max-content"
                        alignItems="center"
                        style={{
                          // borderBottom: `1px solid ${Theme.PrimaryBorderColor}`,
                          padding: '10px',
                        }}
                      >
                        <Box>
                          <Box margin="0 6px">
                            <Tag
                              solid
                              spaceRight
                              round={false}
                              height={25}
                              color={lighten(0.28, Theme.PrimaryBlue)}
                            >
                              <Text
                                uppercase
                                color={darken(0.2, Theme.PrimaryBlue)}
                                size={Theme.Small}
                                style={{ fontWeight: '600' }}
                              >
                                {week?.name}
                              </Text>
                            </Tag>
                          </Box>
                        </Box>

                        <Box>
                          <Box margin="0 6px">
                            <StatusIndicator
                              compound
                              color={color}
                              label={statusName}
                              style={{ textTransform: 'capitalize' }}
                            />
                          </Box>
                        </Box>
                      </Grid>
                      <Box
                        pad="20px"
                        style={{ borderBottom: `1px solid ${Theme.PrimaryBorderColor}` }}
                      >
                        <Grid default="max-content max-content" gap="30px">
                          <Box>
                            <Text uppercase block size={Theme.Small}>
                              Class Name
                            </Text>
                            <Text
                              size="14px"
                              style={{ fontWeight: '600', lineHeight: '2' }}
                            >{`${class_level?.short_name} ${arm?.name}`}</Text>
                          </Box>
                          <Box>
                            <Text uppercase block size={Theme.Small}>
                              Subject
                            </Text>
                            <Text block size="14px" style={{ fontWeight: '600', lineHeight: '2' }}>
                              {subject?.subject_name}
                            </Text>
                          </Box>
                        </Grid>
                      </Box>
                      <Box pad="20px">
                        <Grid
                          default="max-content auto max-content"
                          md="1fr"
                          sm="1fr"
                          alignItems="flex-end"
                        >
                          <Box>
                            <Box>
                              <Text uppercase block size={Theme.Small}>
                                Topic
                              </Text>
                              <Text size="14px" style={{ fontWeight: '600', lineHeight: '2' }}>
                                {topic}
                              </Text>
                            </Box>
                            <Spacer />
                            {tags ? (
                              <Tag
                                solid
                                spaceRight
                                height={30}
                                color={lighten(0.25, Theme.PrimaryGrey)}
                                style={{
                                  marginBottom: '10px',
                                  borderRadius: Theme.PrimaryRadius,
                                }}
                              >
                                <Text
                                  uppercase
                                  size={Theme.Small}
                                  color={darken(0.2, Theme.PrimaryGrey)}
                                  style={{ letterSpacing: '1px' }}
                                >
                                  {tags?.[0]}
                                </Text>
                              </Tag>
                            ) : null}
                          </Box>
                          <Box />
                          <Box>
                            {/* <Button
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
                              </Button> */}
                            <Button
                              height={33}
                              color={Theme.PrimaryColor}
                              onClick={() => history(`/lesson-plan/view/${id}?activeTab=3`)}
                            >
                              {' '}
                              View lesson plan{' '}
                            </Button>
                          </Box>
                        </Grid>
                      </Box>
                      <Box
                        background="#FAFAFA"
                        pad="20px"
                        style={{
                          borderTop: `1px solid ${Theme.PrimaryBorderColor}`,
                          borderRadius: `0 0 ${Theme.SecondaryRadius} ${Theme.SecondaryRadius}`,
                        }}
                      >
                        <Grid default="auto max-content">
                          <Box display="inline-flex" style={{ alignItems: 'center' }}>
                            <Text>
                              {`Submitted on: ${moment(date_submitted).format('YYYY-MM-DD')}`}
                            </Text>
                          </Box>
                          <Box
                            display="inline-flex"
                            style={{
                              alignItems: 'center',
                              cursor: 'pointer',
                            }}
                          >
                            <Avatar
                              size="20px"
                              round
                              src={
                                creator?.profile_pic ??
                                'https://safsims.s3.us-east-2.amazonaws.com/default.svg'
                              }
                              name={nameOrder({ data: creator })}
                            />
                            <Box style={{ marginLeft: '10px' }}>
                              <Text block>{nameOrder({ data: creator })}</Text>
                            </Box>
                          </Box>
                        </Grid>
                      </Box>
                    </Box>
                  </StatsBox>
                );
              })}
            </Grid>
          </Box>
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
        </>
      ) : (
        <CustomEmptyState
          image={EmptyStateImg}
          title="Nothing to approve"
          info="You have not approved any lesson Plan yet"
        />
      )}
    </>
  );
};

export default ApprovedLessonPlans;
