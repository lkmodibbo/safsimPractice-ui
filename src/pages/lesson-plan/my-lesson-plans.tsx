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
  Spacer,
  StatusIndicator,
  Tag,
  Text,
} from '@flexisaf/flexibull2';
import DeleteModal from 'components/DeleteModal/DeleteModal';
import { Theme } from 'config/theme';
import useAllSubjectsFetch from 'general-hooks/useAllSubjectsFetch';
import useClassLevelsFetch from 'general-hooks/useClassLevelsFetch';
import moment from 'moment';
import { darken, lighten } from 'polished';
import { useState } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { selectCurrentUser } from 'redux/users/selectors';
import styled from 'styled-components';
import { SelectOptionType } from 'utils/types';
import { nameOrder } from 'utils/utils';
import { useMyLessonPlanGet } from './hooks/useLessonPlan.service';
import useLessonPlanDelete from './lesson-plan-admin/hooks/useLessonPlanDelete';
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

enum StatusEnum {
  APPROVED = 'APPROVED',
  IN_REVIEW = 'IN_REVIEW',
  CHANGE_REQUESTED = 'CHANGE_REQUESTED',
  DRAFT = 'DRAFT',
}

const RenderStatusIndicator = ({ value }: { value?: string }) => {
  switch (value?.toUpperCase()) {
    case 'DRAFT':
      return <StatusIndicator compound label="Draft" color={Theme.PrimaryBlue} />;
    case 'APPROVED':
      return <StatusIndicator compound label="Approved" color={Theme.PrimaryGreen} />;
    case 'IN_REVIEW':
      return <StatusIndicator compound label="In Review" color={Theme.PrimaryOrange} />;
    case 'CHANGE_REQUESTED':
      return <StatusIndicator label="Change Requested" color={Theme.SecondaryColor} />;
    default:
      return <StatusIndicator compound label="- -" color={Theme.PrimaryGrey} />;
  }
};

const MyLessonPlans = () => {
  const history = useNavigate();

  const { weeks, dataLoading } = useWeeksGet({ termId: '' });
  const { isDeleting, deleteLessonPlan } = useLessonPlanDelete();

  const [selectedSubject, setSelectedSubject] = useState<SelectOptionType>();
  const [selectedLevel, setSelectedLevel] = useState<SelectOptionType>();
  const [selectedWeek, setSelectedWeek] = useState<SelectOptionType>();
  const [lessonPlan, setLessonPlan] = useState<any>({});
  const [isDelete, setIsDelete] = useState(false);

  const user = useSelector(selectCurrentUser);

  const [swapLayout, setSwapLayout] = useState('grid');

  const { subjects } = useAllSubjectsFetch();
  const { classLevels } = useClassLevelsFetch();

  const {
    myLessonPlanContent,
    loadingMyLessonPlan,
    pageOptions,
    totalElements,
    setOffset,
    setLimit,
    page,
    limit,
    setSearchText,
    refetch,
  } = useMyLessonPlanGet({
    id: user?.id,
    subjectId: selectedSubject?.value,
    classLevelId: selectedLevel?.value,
  });

  const handleDeleteLessonPlan = (id) => {
    const lesson: any = myLessonPlanContent?.find((lesson) => lesson?.id === id);
    setLessonPlan(lesson);
    setIsDelete(true);
  };

  const refetchCallback = () => {
    if (isDelete) setIsDelete(false);
    refetch();
    close();
  };

  return (
    <>
      {/* <PageTitleComponent title="My Lesson Plans" /> */}

      <Box margin="50px 0 18px 0">
        <Grid
          default="max-content minmax(auto, 200px) minmax(auto, 200px) auto max-content"
          md="minmax(auto, 300px)  minmax(auto, 300px) max-content max-content max-content auto max-content"
          sm="1fr"
        >
          <Box>
            <Input
              placeholder="Search by topic"
              style={{ width: '100%' }}
              onChange={(e) => setSearchText(e?.target?.value)}
            />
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
          {/* <Box>
            <Select
              block
              label="Weeks"
              placeholder="All"
              isClearable
              isLoading={dataLoading}
              options={weeks?.map((week) => ({
                label: week?.name,
                value: week?.id,
              }))}
              onChange={(e) => {
                setSelectedWeek(e);
              }}
            />
          </Box> */}
          <Box />

          <Box display="flex" style={{ alignItems: 'center' }}>
            <Buttongroup>
              <Segment
                color={swapLayout === 'grid' ? Theme.PrimaryColor : Theme.PrimaryFade}
                fontColor={swapLayout === 'grid' ? '#fff' : Theme.PrimaryColor}
                onClick={() => setSwapLayout('grid')}
              >
                <Text size="12px">
                  <i className="saf-grid-8" />
                </Text>
              </Segment>
              <Segment
                color={swapLayout === 'list' ? Theme.PrimaryColor : Theme.PrimaryFade}
                fontColor={swapLayout === 'list' ? '#fff' : Theme.PrimaryColor}
                onClick={() => setSwapLayout('list')}
              >
                <Text size="12px">
                  <i className="saf-row-vertical" />
                </Text>
              </Segment>
            </Buttongroup>
            <Button
              spaceRight
              iconLeft={<i className="saf-arrow-down" style={{ fontSize: '15px' }}></i>}
              color="#FFF"
              fontColor={Theme.PrimaryFontColor}
              style={{ border: `1px solid ${Theme.PrimaryFontColor}` }}
            >
              {' '}
              Downnload all lesson plans
            </Button>
            <Button onClick={() => history('/create-lesson-plan?activeTab=2')}>
              {' '}
              Create lesson plan
            </Button>
          </Box>
        </Grid>
      </Box>
      {loadingMyLessonPlan ? (
        <Box pad="20px 0">
          <Loader color={Theme.PrimaryColor} section />
        </Box>
      ) : (
        <>
          <Box pad="15px 0">
            {swapLayout === 'list' ? (
              <Grid default="1fr" md="1fr" sm="1fr">
                {myLessonPlanContent?.map((item, index) => {
                  return (
                    <StatsBox style={{ padding: '0' }} key={index}>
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
                                  {item?.week?.name}
                                </Text>
                              </Tag>
                            </Box>
                          </Box>

                          <Box>
                            <Box margin="0 6px">
                              <RenderStatusIndicator value={item?.status} />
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
                              >{`${item?.class_level?.name} ${item?.arm?.name}`}</Text>
                            </Box>
                            <Box>
                              <Text uppercase block size={Theme.Small}>
                                Subject
                              </Text>
                              <Text
                                block
                                size="14px"
                                style={{ fontWeight: '600', lineHeight: '2' }}
                              >
                                {item?.subject?.subject_name}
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
                                  {item?.topic}
                                </Text>
                              </Box>
                              <Spacer />
                              {item?.tags?.map((tag, tagIndex) => (
                                <Tag
                                  solid
                                  spaceRight
                                  height={30}
                                  color={lighten(0.25, Theme.PrimaryGrey)}
                                  style={{
                                    marginBottom: '10px',
                                    borderRadius: Theme.PrimaryRadius,
                                  }}
                                  key={tagIndex}
                                >
                                  <Text
                                    uppercase
                                    size={Theme.Small}
                                    color={darken(0.2, Theme.PrimaryGrey)}
                                    style={{ letterSpacing: '1px' }}
                                  >
                                    {tag}
                                  </Text>
                                </Tag>
                              ))}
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
                              {item?.status === StatusEnum.APPROVED ? null : (
                                <Button
                                  height={33}
                                  color={Theme.PrimaryRed}
                                  onClick={() => handleDeleteLessonPlan(item.id)}
                                  iconLeft={<span className="saf-trash" />}
                                  style={{ margin: '0 5px 0 0' }}
                                >
                                  {' '}
                                  Delete lesson plan{' '}
                                </Button>
                              )}
                              {item?.status === StatusEnum.DRAFT ||
                              item?.status === StatusEnum.IN_REVIEW ||
                              item?.status === StatusEnum?.CHANGE_REQUESTED ? (
                                <Button
                                  pale
                                  height={33}
                                  color={Theme.PrimaryColor}
                                  onClick={() =>
                                    history(`/lesson-plan/edit/${item?.id}?activeTab=2`)
                                  }
                                  style={{ margin: '0 5px 0 0' }}
                                >
                                  Edit Plan
                                </Button>
                              ) : null}
                              <Button
                                height={33}
                                color={Theme.PrimaryColor}
                                onClick={() => history(`/lesson-plan/view/${item?.id}?activeTab=2`)}
                              >
                                {' '}
                                View plan{' '}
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
                                Submitted on:{' '}
                                {item?.date_submitted
                                  ? moment(item?.date_submitted).format('lll')
                                  : '--'}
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
                                  item?.creator?.profile_pic ??
                                  'https://safsims.s3.us-east-2.amazonaws.com/default.svg'
                                }
                                name={nameOrder({ data: item?.creator })}
                              />
                              <Box style={{ marginLeft: '10px' }}>
                                <Text block>{nameOrder({ data: item?.creator })}</Text>
                              </Box>
                            </Box>
                          </Grid>
                        </Box>
                      </Box>
                    </StatsBox>
                  );
                })}
              </Grid>
            ) : (
              <Grid default="1fr 1fr" md="1fr" sm="1fr">
                {myLessonPlanContent?.map((item, index) => {
                  return (
                    <StatsBox style={{ padding: '0' }}>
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
                                  {item?.week?.name}
                                </Text>
                              </Tag>
                            </Box>
                          </Box>

                          <Box display="flex" style={{ alignItems: 'center' }}>
                            <Box margin="0 10px">
                              <RenderStatusIndicator value={item?.status} />
                            </Box>
                            <DropDown
                              label={
                                <Button
                                  pale
                                  color={Theme.PrimaryBorderColor}
                                  fontColor={Theme.PrimaryGrey}
                                  pad="0 10px"
                                  icon={<span className="saf-more" />}
                                />
                              }
                              menuAlign="bottom right"
                              trigger="click"
                            >
                              <li
                                key="text"
                                onClick={() => history(`/lesson-plan/view/${item?.id}?activeTab=2`)}
                              >
                                <Text color={Theme.PrimaryFontColor}>
                                  {' '}
                                  <span className="saf-eye" /> View lesson plan
                                </Text>
                              </li>
                              {item?.status === StatusEnum.DRAFT ||
                              item?.status === StatusEnum.IN_REVIEW ||
                              item?.status === StatusEnum?.CHANGE_REQUESTED ? (
                                <li
                                  key="text"
                                  onClick={() =>
                                    history(`/lesson-plan/edit/${item?.id}?activeTab=2`)
                                  }
                                >
                                  <Text color="#0066F5">
                                    {' '}
                                    <span className="saf-edit-2" /> Edit lesson plan
                                  </Text>
                                </li>
                              ) : (
                                <li style={{ display: 'none' }}></li>
                              )}
                              {item?.status === StatusEnum.APPROVED ? (
                                <li style={{ display: 'none' }}></li>
                              ) : (
                                <li key="text" onClick={() => handleDeleteLessonPlan(item.id)}>
                                  <Text color={Theme.PrimaryRed}>
                                    {' '}
                                    <span className="saf-trash" /> Delete lesson plan
                                  </Text>
                                </li>
                              )}
                            </DropDown>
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
                              >{`${item?.class_level?.name} ${item?.arm?.name}`}</Text>
                            </Box>
                            <Box>
                              <Text uppercase block size={Theme.Small}>
                                Subject
                              </Text>
                              <Text
                                block
                                size="14px"
                                style={{ fontWeight: '600', lineHeight: '2' }}
                              >
                                {item?.subject?.subject_name}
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
                                  {item?.topic}
                                </Text>
                              </Box>
                              <Spacer />
                              {item?.tags?.map((tag, tagIndex) => (
                                <Tag
                                  solid
                                  spaceRight
                                  height={30}
                                  color={lighten(0.25, Theme.PrimaryGrey)}
                                  style={{
                                    marginBottom: '10px',
                                    borderRadius: Theme.PrimaryRadius,
                                  }}
                                  key={tagIndex}
                                >
                                  <Text
                                    uppercase
                                    size={Theme.Small}
                                    color={darken(0.2, Theme.PrimaryGrey)}
                                    style={{ letterSpacing: '.5px' }}
                                  >
                                    {tag}
                                  </Text>
                                </Tag>
                              ))}
                            </Box>
                            <Box />
                            {/* <Box>
                              {item?.status === StatusEnum.APPROVED ? null : (
                                <Button
                                  height={33}
                                  color={Theme.PrimaryRed}
                                  onClick={() => handleDeleteLessonPlan(item.id)}
                                  iconLeft={<span className="saf-trash" />}
                                  style={{ margin: '0 5px 0 0' }}
                                >
                                  {' '}
                                  Delete lesson plan{' '}
                                </Button>
                              )}
                              {item?.status === StatusEnum.DRAFT ||
                              item?.status === StatusEnum?.CHANGE_REQUESTED ? (
                                <Button
                                  pale
                                  height={33}
                                  color={Theme.PrimaryColor}
                                  onClick={() =>
                                    history(`/lesson-plan/edit/${item?.id}?activeTab=2`)
                                  }
                                  style={{ margin: '0 5px 0 0' }}
                                >
                                  Edit Plan
                                </Button>
                              ) : null}
                              <Button
                                height={33}
                                color={Theme.PrimaryColor}
                                onClick={() => history(`/lesson-plan/view/${item?.id}?activeTab=2`)}
                              >
                                {' '}
                                View plan{' '}
                              </Button>
                            </Box> */}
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
                          <Grid default="1fr 1fr" md="1fr 1fr" sm="1fr 1fr">
                            <Box
                              style={{
                                borderRight: `0.5px solid ${Theme.PrimaryBorderColor}`,
                              }}
                            >
                              <Text uppercase block size={Theme.Small}>
                                Submitted By
                              </Text>
                              <Text block style={{ display: 'flex', alignItems: 'center' }}>
                                <Avatar
                                  size="20px"
                                  round
                                  src={
                                    item?.creator?.profile_pic ??
                                    'https://safsims.s3.us-east-2.amazonaws.com/default.svg'
                                  }
                                  name={nameOrder({ data: item?.creator })}
                                  style={{ margin: '5px 10px 5px 0' }}
                                />
                                <Box>
                                  <Text block>{nameOrder({ data: item?.creator })}</Text>
                                  <Text size="9px">
                                    On{' '}
                                    {item?.date_submitted
                                      ? moment(item?.date_submitted).format('YYYY-MM-DD')
                                      : '-- --'}
                                  </Text>
                                </Box>
                              </Text>
                            </Box>
                            <Box>
                              <Text uppercase block size={Theme.Small}>
                                Reviewer
                              </Text>
                              <Text block style={{ display: 'flex', alignItems: 'center' }}>
                                <Avatar
                                  size="20px"
                                  round
                                  src={
                                    item?.approver?.profile_pic ??
                                    'https://safsims.s3.us-east-2.amazonaws.com/default.svg'
                                  }
                                  name={nameOrder({ data: item?.approver })}
                                  style={{ margin: '5px 10px 5px 0' }}
                                />
                                <Box>
                                  <Text block>{nameOrder({ data: item?.approver })}</Text>
                                </Box>
                              </Text>
                            </Box>
                          </Grid>
                        </Box>
                      </Box>
                    </StatsBox>
                  );
                })}
              </Grid>
            )}
          </Box>
          <Box pad="20px" margin="40px 0 0 0">
            <DeleteModal
              isOpen={isDelete}
              onClose={() => setIsDelete(!isDelete)}
              title="Delete Lesson Plan"
              description={`This action will delete this lesson plan from the system. Are you sure you want to proceed?`}
              isLoading={isDeleting}
              onDelete={() => deleteLessonPlan(lessonPlan?.id, refetchCallback)}
            />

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
        </>
      )}
    </>
  );
};

export default MyLessonPlans;
