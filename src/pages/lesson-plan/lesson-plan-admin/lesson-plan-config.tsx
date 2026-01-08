import { Box, Button, Grid, Loader, Select, Text } from '@flexisaf/flexibull2';
import EmptyFolder from 'assets/emptyFolder.svg';
import { CustomEmptyState } from 'components/EmptyState';
import PageTitleComponent from 'components/PageTitleComponent';
import { Theme } from 'config/theme';
import useGroupTermsBySessions from 'general-hooks/term-hooks/useGroupTermsBySessions';
import { WeekDto } from 'generated';
import moment from 'moment';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import useDisclosure from 'utils/useDisclosure/useDisclosure';
import useWeeksGet from './hooks/useWeeksGet';
import WeeksModal from './modals/weeks';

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

const LessonPlanConfig = () => {
  const history = useNavigate();
  const { isOpen, onOpen, onClose } = useDisclosure();
  const [swapLayout, setSwapLayout] = useState('grid');
  const [editWeek, setEditWeek] = useState(false);
  const [weekData, setWeekData] = useState<WeekDto>({});
  const [weekModal, setWeekModal] = useState(false);

  const {
    selectTermOptions,
    selectedTerm,
    sessionValue,
    setSelectTermOptions,
    setSelectedTerm,
    setSessionValue,
    groupedTermsBySessions,
  } = useGroupTermsBySessions({});

  const { dataLoading, weeks, refetchWeeks } = useWeeksGet({
    termId: selectedTerm?.value?.term_id,
  });

  const handleListView = () => {
    setSwapLayout('list');
  };

  const handleGridView = () => {
    setSwapLayout('grid');
  };

  const format = 'DD/MM/YYYY';

  const handleEditWeek = (id) => {
    const week: any = weeks?.find((week) => week?.id === id);
    setWeekData(week);
    setEditWeek(true);
    setWeekModal(!weekModal);
  };

  const handleWeekModal = () => {
    setWeekModal(false);
    setWeekData({});
    setEditWeek(false);
  };

  return (
    <>
      <PageTitleComponent title="Weeks" />

      <Box margin="50px 0 18px 0">
        <Grid
          default="minmax(auto, 180px) minmax(auto, 180px) auto max-content"
          md="minmax(auto, 300px) minmax(auto, 300px) auto max-content"
          sm="1fr"
          alginItems="center"
        >
          <Box>
            <Select
              block
              label="Session"
              placeholder="Select session"
              value={sessionValue}
              options={Object.keys(groupedTermsBySessions).map((item) => ({
                label: item,
                value: groupedTermsBySessions[item],
              }))}
              onChange={(e) => {
                setSessionValue(e);
                setSelectedTerm(null);
                setSelectTermOptions(e.value);
              }}
            />
          </Box>
          <Box style={{ marginTop: '20px' }}>
            <Select
              block
              label="Term"
              placeholder="Select term"
              value={selectedTerm}
              options={selectTermOptions?.map((item) => ({
                label: item?.school_term_definition?.name,
                value: item,
              }))}
              onChange={(e) => {
                setSelectedTerm(e);
              }}
            />
          </Box>
          <Box />

          <Box display="flex" style={{ alignItems: 'center' }}>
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
              className="new_template_button"
              style={{ marginRight: '10px' }}
              color={Theme.PrimaryFontColor}
              iconLeft={<i className="saf-setting-2" style={{ fontSize: '15px' }}></i>}
              onClick={() => history('/configure-template?activeTab=1')}
            >
              {' '}
              Configure new template
            </Button>
            <Button
              style={{ marginRight: '10px' }}
              iconLeft={<i className="saf-add" style={{ fontSize: '15px' }}></i>}
              onClick={() => setWeekModal(!weekModal)}
              className="add_week"
            >
              {' '}
              Add Week
            </Button>
          </Box>
        </Grid>
      </Box>

      {dataLoading ? (
        <Box pad="150px 0">
          <Loader color={Theme.PrimaryColor} section />
        </Box>
      ) : (
        <Box pad="15px 0">
          {swapLayout === 'list' ? (
            <Grid default="1fr" sm="1fr">
              {weeks?.length ? (
                weeks
                  ?.sort((a, b) => a.week_order! - b.week_order!)
                  ?.map((week, index) => (
                    <StatsBox style={{ padding: '0' }} key={index}>
                      <Box style={{ zIndex: 3, position: 'relative' }}>
                        <Grid
                          default="auto max-content"
                          alignItems="center"
                          style={{
                            borderBottom: `1px solid ${Theme.PrimaryBorderColor}`,
                            padding: '20px',
                          }}
                        >
                          <Box>
                            <Box margin="10px 6px">
                              <Text block bold size={Theme.H6}>
                                {week?.name}
                              </Text>
                            </Box>
                            <Box margin="0 6px">
                              <Text block>
                                <b>
                                  <span className="saf-calendar-1" />
                                </b>
                                {`${week?.term?.term_name} ${week?.term?.session_id}`}
                              </Text>
                            </Box>
                          </Box>

                          <Box>
                            <Box margin="10px 6px">
                              <Text block>
                                <span className="saf-note-2" />
                                <b> {week?.submitted_lesson_plans}</b> Lesson Plans
                              </Text>
                            </Box>
                          </Box>
                        </Grid>
                        <Box block style={{ background: '#F8F8F8' }}>
                          <Grid
                            default="max-content auto max-content"
                            md="1fr"
                            sm="1fr"
                            alignItems="center"
                            style={{
                              padding: '20px',
                            }}
                          >
                            <Grid default="1fr 1fr">
                              <Box>
                                <Box margin="0 0 5px 6px">
                                  <Text block bold size={Theme.Small}>
                                    START DATE
                                  </Text>
                                </Box>
                                <Box margin="0 6px">
                                  <Text block>{moment(week?.start_date).format(format)}</Text>
                                </Box>
                              </Box>
                              <Box>
                                <Box margin="0 0 5px 6px">
                                  <Text block bold size={Theme.Small}>
                                    END DATE
                                  </Text>
                                </Box>
                                <Box margin="0 6px">
                                  <Text block>{moment(week?.end_date).format(format)}</Text>
                                </Box>
                              </Box>
                            </Grid>
                            <Box />
                            <Box>
                              <Button
                                pale
                                spaceRight
                                color={Theme.PrimaryColor}
                                onClick={() => handleEditWeek(week?.id)}
                              >
                                {' '}
                                Edit week{' '}
                              </Button>
                              <Button
                                color={Theme.PrimaryColor}
                                onClick={() => history(`/lesson-plan-view/${week?.id}`)}
                              >
                                {' '}
                                View week{' '}
                              </Button>
                            </Box>
                          </Grid>
                        </Box>
                      </Box>
                    </StatsBox>
                  ))
              ) : (
                <CustomEmptyState
                  image={EmptyFolder}
                  title="No record found"
                  info="There are currently no records."
                  action={
                    <Box align="center">
                      <Button
                        style={{ marginRight: '10px' }}
                        iconLeft={<i className="saf-add" style={{ fontSize: '15px' }}></i>}
                        onClick={() => setWeekModal(!weekModal)}
                      >
                        Add Week
                      </Button>
                    </Box>
                  }
                />
              )}
            </Grid>
          ) : (
            <Box>
              {weeks?.length ? (
                <Grid default="1fr 1fr 1fr" sm="1fr">
                  {weeks
                    ?.sort((a, b) => a.week_order! - b.week_order!)
                    ?.map((week, index) => (
                      <StatsBox style={{ padding: '0' }} key={index}>
                        <Box style={{ zIndex: 3, position: 'relative' }}>
                          <Grid
                            default="auto max-content"
                            alignItems="center"
                            style={{
                              borderBottom: `1px solid ${Theme.PrimaryBorderColor}`,
                              padding: '20px',
                            }}
                          >
                            <Box>
                              <Box margin="10px 6px">
                                <Text block bold size={Theme.H6}>
                                  {week?.name}
                                </Text>
                              </Box>
                              <Box margin="0 6px">
                                <Text block>
                                  <b>
                                    <span className="saf-calendar-1" />
                                  </b>
                                  {`${week?.term?.term_name} ${week?.term?.session_id}`}
                                </Text>
                              </Box>
                            </Box>

                            <Box>
                              <Box margin="10px 6px">
                                <Text block>
                                  <span className="saf-note-2" />
                                  <b>{week?.submitted_lesson_plans}</b> Lesson Plans
                                </Text>
                              </Box>
                            </Box>
                          </Grid>
                          <Box block style={{ background: '#F8F8F8' }}>
                            <Grid
                              default="auto max-content"
                              md="1fr"
                              sm="1fr"
                              alignItems="center"
                              style={{
                                padding: '20px',
                              }}
                            >
                              <Box display="flex" style={{ alignItems: 'center' }}>
                                <Box>
                                  <Box margin="0 0 5px 6px">
                                    <Text block bold size={Theme.Small}>
                                      START DATE
                                    </Text>
                                  </Box>
                                  <Box margin="0 6px">
                                    <Text block>{moment(week?.start_date).format(format)}</Text>
                                  </Box>
                                </Box>
                                <Box>
                                  <Box margin="0 0 5px 6px">
                                    <Text block bold size={Theme.Small}>
                                      END DATE
                                    </Text>
                                  </Box>
                                  <Box margin="0 6px">
                                    <Text block>{moment(week?.end_date).format(format)}</Text>
                                  </Box>
                                </Box>
                              </Box>
                              <Box>
                                <Button
                                  pale
                                  spaceRight
                                  color={Theme.PrimaryColor}
                                  onClick={() => handleEditWeek(week?.id)}
                                >
                                  {' '}
                                  Edit week{' '}
                                </Button>
                                <Button
                                  color={Theme.PrimaryColor}
                                  onClick={() => history(`/lesson-plan-view/${week?.id}`)}
                                >
                                  {' '}
                                  View week{' '}
                                </Button>
                              </Box>
                            </Grid>
                          </Box>
                        </Box>
                      </StatsBox>
                    ))}
                </Grid>
              ) : (
                <CustomEmptyState
                  image={EmptyFolder}
                  title="No record found"
                  info="There are currently no records, click the button below to add"
                  action={
                    <Button
                      style={{ marginRight: '10px' }}
                      color={Theme.PrimaryFontColor}
                      iconLeft={<i className="saf-add" style={{ fontSize: '15px' }}></i>}
                      onClick={() => setWeekModal(!weekModal)}
                    >
                      Add Week
                    </Button>
                  }
                />
              )}
            </Box>
          )}
        </Box>
      )}
      <WeeksModal
        open={weekModal}
        close={() => handleWeekModal()}
        isEditWeek={editWeek}
        weekData={weekData}
        selectedTermProp={selectedTerm}
        refetchWeeks={refetchWeeks}
        setWeekModal={setWeekModal}
      />
    </>
  );
};

export default LessonPlanConfig;
