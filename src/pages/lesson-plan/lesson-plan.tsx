import {
  Box,
  Button,
  Grid,
  Loader,
  PageTitle,
  Spacer,
  Table,
  Tag,
  Text,
} from '@flexisaf/flexibull2';
import EmptyStateImg from 'assets/classEmptyState.svg';
import { CustomEmptyState } from 'components/EmptyState';
import BreadCrumbs from 'components/breadcrumb';
import { Theme } from 'config/theme';
import { LessonPlanCommentDtoRes } from 'generated';
import { darken, lighten } from 'polished';
import { useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useLocation } from 'react-router-dom';
import { selectCurrentUser } from 'redux/users/selectors';
import useBreakpointValue from 'utils/useBreakpointValue/useBreakpointValue';
import { getUrlParam } from 'utils/utils';
import HtmlRenderer from './components/HtmlRenderer';
import ApprovalStatusComponent from './components/approvalActionBTn';
import useOneGetLessonPlan from './hooks/useGetSinglePlam';

const LessonPlan = () => {
  const padding = useBreakpointValue({ base: '30px 20px', md: '30px 36px' });
  const location = useLocation();
  const { id: userId } = useSelector(selectCurrentUser);
  const LessonPlanId = location.pathname.split('/').pop();
  const { fetchOneLessonPlan, loading, lessonPlan } = useOneGetLessonPlan(LessonPlanId as string);
  const getFileExtension = (filename: string) => {
    const lastDotIndex = filename.lastIndexOf('.');
    return filename.substring(lastDotIndex);
  };

  useEffect(() => {
    fetchOneLessonPlan();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fromPath = getUrlParam('from');
  const fromActiveTab = getUrlParam('activeTab');

  return (
    <>
      <Box pad={padding}>
        <PageTitle>
          <Text size={Theme.H6}>Lesson Plan</Text>
        </PageTitle>
        <BreadCrumbs
          links={[
            {
              // path: `/lesson-plan?activeTab=2`,
              path: fromPath
                ? `/lesson-plan-view/${lessonPlan?.week?.id}`
                : `/lesson-plan?activeTab=${fromActiveTab}`,
              // text: fromPath ? 'Back' : 'Student',
              text: 'Lesson Plan',
            },
          ]}
          last="View"
        />
        {loading ? (
          <Loader section color={Theme.PrimaryColor} />
        ) : (
          <>
            {!lessonPlan ? (
              <CustomEmptyState
                image={EmptyStateImg}
                title="No lesson plan"
                info="No lesson plan has been created, please create one and come back"
              />
            ) : (
              <>
                <Box
                  background={Theme.PrimaryWhite}
                  style={{
                    border: `1px solid ${Theme.PrimaryBorderColor}`,
                    borderRadius: Theme.SecondaryRadius,
                    overflow: 'hidden',
                  }}
                >
                  {/* subject info and approval section */}
                  <Box pad="30px" style={{ borderBottom: `1px solid ${Theme.PrimaryBorderColor}` }}>
                    <Box margin="0 0 20px 0">
                      <Text block bold size={Theme.H3}>
                        {lessonPlan?.week?.name}
                      </Text>
                    </Box>
                    <Grid
                      default="minmax(auto, 400px) auto max-content max-content"
                      md="minmax(auto, 300px) auto max-content max-content"
                      sm="1fr"
                      alignItems="center"
                    >
                      <Box>
                        <Grid default="64px max-content">
                          <Text size="14px" style={{ fontWeight: '600' }}>
                            Subject :
                          </Text>
                          <Text size="14px">{lessonPlan?.subject?.subject_name}</Text>
                        </Grid>
                        <Grid default="64px max-content" style={{ marginTop: '10px' }}>
                          <Text size="14px" style={{ fontWeight: '600' }}>
                            Class :
                          </Text>
                          <Text size="14px">
                            {`${lessonPlan?.class_level?.name} ${lessonPlan?.arm?.name}`}
                          </Text>
                        </Grid>
                      </Box>
                      <Box />
                      <Box>
                        <ApprovalStatusComponent
                          lessonPlan={lessonPlan}
                          status={lessonPlan?.status}
                          userId={userId}
                          approver={lessonPlan?.approver}
                          creatorId={lessonPlan?.creator?.id}
                          comment={lessonPlan?.comments as LessonPlanCommentDtoRes[]}
                          doRefresh={() => {
                            fetchOneLessonPlan();
                          }}
                        />
                      </Box>
                    </Grid>
                  </Box>

                  {/* lesson plan info section */}
                  <Box pad="40px 40px">
                    <Box
                      style={{
                        overflow: 'hidden',
                      }}
                    >
                      <Grid default="1fr 1fr 1fr 1fr" sm="1fr" gap="0">
                        <Box
                          pad="15px"
                          style={{
                            border: `1px solid ${Theme.PrimaryBorderColor}`,
                            borderTopLeftRadius: Theme.SecondaryRadius,
                          }}
                        >
                          <Text
                            uppercase
                            block
                            size={Theme.Small}
                            style={{ letterSpacing: '1px', fontWeight: '500' }}
                          >
                            TOPIC TITLE
                          </Text>
                          <Spacer space={5} />
                          <Text size="14px" style={{ fontWeight: '600' }}>
                            {lessonPlan?.topic}
                          </Text>
                        </Box>
                        <Box pad="15px" style={{ border: `1px solid ${Theme.PrimaryBorderColor}` }}>
                          <Text
                            block
                            size={Theme.Small}
                            style={{ letterSpacing: '1px', fontWeight: '500' }}
                          >
                            SUB-TOPIC
                          </Text>
                          <Spacer space={5} />
                          <Text size="14px" style={{ fontWeight: '600' }}>
                            {lessonPlan?.sub_topic}
                          </Text>
                        </Box>
                        <Box pad="15px" style={{ border: `1px solid ${Theme.PrimaryBorderColor}` }}>
                          <Text
                            uppercase
                            block
                            size={Theme.Small}
                            style={{ letterSpacing: '1px', fontWeight: '500' }}
                          >
                            PERIOD
                          </Text>
                          <Spacer space={5} />
                          <Text size="14px" style={{ fontWeight: '600' }}>
                            {lessonPlan?.period}
                          </Text>
                        </Box>
                        <Box
                          pad="15px"
                          style={{
                            border: `1px solid ${Theme.PrimaryBorderColor}`,
                            borderTopRightRadius: Theme.SecondaryRadius,
                          }}
                        >
                          <Text
                            uppercase
                            block
                            size={Theme.Small}
                            style={{ letterSpacing: '1px', fontWeight: '500' }}
                          >
                            DURATION
                          </Text>
                          <Spacer space={5} />
                          <Text
                            size="14px"
                            style={{ fontWeight: '600' }}
                          >{`${lessonPlan?.duration} minutes`}</Text>
                        </Box>
                      </Grid>
                      <Grid default="100%" sm="1fr" gap="0" style={{ marginTop: '-1px' }}>
                        <Box
                          pad="15px"
                          style={{
                            border: `1px solid ${Theme.PrimaryBorderColor}`,
                            borderBottomRightRadius: Theme.SecondaryRadius,
                            borderBottomLeftRadius: Theme.SecondaryRadius,
                          }}
                        >
                          <Text
                            uppercase
                            block
                            size={Theme.Small}
                            style={{ letterSpacing: '1px', fontWeight: '500' }}
                          >
                            KEY VOCABULARY/TAGS
                          </Text>
                          <Spacer space={10} />
                          {lessonPlan?.tags?.map((tag, index) => (
                            <Tag
                              key={index}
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
                                {tag}
                              </Text>
                            </Tag>
                          ))}
                        </Box>
                      </Grid>
                    </Box>
                    <Spacer space={50} />
                    {lessonPlan?.additional_fields?.length ? (
                      <>
                        <Box margin="0 0 10px 0">
                          <Text size="14px" style={{ fontWeight: '500' }}>
                            {' '}
                            Additional Content{' '}
                          </Text>
                        </Box>
                        <Box
                          round="high"
                          style={{
                            border: `1px solid ${Theme.PrimaryBorderColor}`,
                            overflow: 'hidden',
                          }}
                        >
                          {lessonPlan?.additional_fields?.map((field) => (
                            <Box
                              pad="15px"
                              style={{ borderBottom: `1px solid ${Theme.PrimaryBorderColor}` }}
                            >
                              <Text
                                key={field.order}
                                uppercase
                                bold
                                block
                                size={Theme.Small}
                                style={{ letterSpacing: '1px' }}
                              >
                                {field.name}
                              </Text>
                              <Spacer space={10} />
                              <HtmlRenderer htmlContent={field?.value ? field?.value : ''} />
                              <Spacer space={10} />
                              <span
                                className="saf-star"
                                style={{
                                  position: 'absolute',
                                  top: '10px',
                                  right: '-22px',
                                  fontSize: Theme.H2,
                                  transform: 'rotate(45deg)',
                                  color: lighten(0.1, Theme.SecondaryColor),
                                }}
                              />
                              <span
                                className="saf-star"
                                style={{
                                  position: 'absolute',
                                  top: '10px',
                                  right: '15px',
                                  fontSize: Theme.Small,
                                  transform: 'rotate(45deg)',
                                  color: lighten(0.1, Theme.SecondaryColor),
                                }}
                              />
                              <span
                                className="saf-star"
                                style={{
                                  position: 'absolute',
                                  top: '30px',
                                  right: '30px',
                                  fontSize: Theme.H6,
                                  transform: 'rotate(45deg)',
                                  color: lighten(0.1, Theme.SecondaryColor),
                                }}
                              />
                              <span
                                className="saf-star"
                                style={{
                                  position: 'absolute',
                                  top: '55px',
                                  right: '-2px',
                                  fontSize: Theme.H6,
                                  transform: 'rotate(95deg)',
                                  color: lighten(0.1, Theme.SecondaryColor),
                                }}
                              />
                              <span
                                className="saf-star"
                                style={{
                                  position: 'absolute',
                                  top: '50px',
                                  right: '22px',
                                  fontSize: Theme.H2,
                                  transform: 'rotate(45deg)',
                                  color: lighten(0.1, Theme.SecondaryColor),
                                }}
                              />
                              <span
                                className="saf-star"
                                style={{
                                  position: 'absolute',
                                  top: '-15px',
                                  right: '22px',
                                  fontSize: Theme.H4,
                                  transform: 'rotate(45deg)',
                                  color: lighten(0.1, Theme.SecondaryColor),
                                }}
                              />
                            </Box>
                          ))}
                        </Box>{' '}
                      </>
                    ) : null}
                  </Box>

                  <Box style={{ borderBottom: '1px dashed #d1d1d1' }} />
                  {lessonPlan?.content_rows?.length && lessonPlan?.content_rows ? (
                    <Box pad="40px 40px">
                      <Box margin="0 0 10px 0">
                        <Text size="14px" style={{ fontWeight: '500' }}>
                          {' '}
                          Lesson Plan Content{' '}
                        </Text>
                      </Box>
                      <Table cellPad="12px 15px">
                        <table>
                          <thead>
                            <tr>
                              {lessonPlan?.content_rows?.[0]?.field_data?.map((row) => (
                                <th key={row.order}>{row.name}</th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {lessonPlan?.content_rows?.map((data, index) => {
                              const { field_data } = data;
                              return (
                                <tr key={index}>
                                  {field_data?.map((_data) => (
                                    <td key={_data.order}>{_data.value}</td>
                                  ))}
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </Table>
                    </Box>
                  ) : null}

                  <Box style={{ borderBottom: '1px dashed #d1d1d1' }} />

                  <Box pad="40px 40px">
                    <Box margin="0 0 10px 0">
                      <Text size="14px" style={{ fontWeight: '500' }}>
                        {' '}
                        Uploaded Content{' '}
                      </Text>
                    </Box>
                    <Spacer space={20} />
                    <>
                      {lessonPlan?.content_urls?.length ? (
                        <Grid default="repeat(5, 1fr)" sm="1fr">
                          {lessonPlan?.content_urls?.map((document, index) => {
                            return (
                              <Box key={index} align="center">
                                {/* <DocViewer
                                  // handleDownload={}
                                  name={`File-${index + 1}${getFileExtension(document)}`}
                                /> */}

                                <a href={document} download>
                                  <Button pale>
                                    <i className="saf-import" />{' '}
                                    {`File-${index + 1}${getFileExtension(document)}`}{' '}
                                  </Button>
                                </a>
                              </Box>
                            );
                          })}
                        </Grid>
                      ) : (
                        <Box align="left">
                          <Text size={Theme.H3} color={Theme.PrimaryGrey}>
                            {' '}
                            <span className="saf-folder-open" />{' '}
                          </Text>
                          <Text uppercase size={Theme.H6} color={Theme.PrimaryGrey}>
                            {' '}
                            No content Uploaded{' '}
                          </Text>
                        </Box>
                      )}{' '}
                    </>
                  </Box>
                </Box>

                {/* <Grid default="auto max-content" md=" auto max-content" sm="1fr">
            <Box />
            <Box pad="40px 40px">
              <Button
                height={33}
                pale
                spaceLeft
                spaceRight
                iconLeft={
                  <i
                    className="saf-arrow-down"
                    style={{ fontSize: '15px', position: 'initial', color: '#0066F5' }}
                  ></i>
                }
              >
                Download
              </Button>

              {edit ? ( 
              <Button height={33} spaceLeft disabled={approved || userId === lessonPlan.approver?.id} spaceRight>
                Edit lesson plan
              </Button>
               ) : null 
            </Box>
          </Grid>*/}
              </>
            )}
          </>
        )}
      </Box>
    </>
  );
};

export default LessonPlan;
