import {
  Box,
  Button,
  DashCard,
  FlexiLine,
  FlexiVBar,
  Grid,
  Loader,
  ProgressBar,
  Select,
  Spacer,
  StatusIndicator,
  Tag,
  Text,
} from '@flexisaf/flexibull2';
import EmptyFees from 'assets/emptyFees.svg';
import Currency from 'components/Currency';
import { CustomEmptyState } from 'components/EmptyState';
import DatePicker from 'components/datepicker';
import { Wrapper } from 'components/filterWrapper/wrapper';
import { Theme } from 'config/theme';
import useGroupTermsBySessions from 'general-hooks/term-hooks/useGroupTermsBySessions';
import useIsTermlySetup from 'general-hooks/useIsTermlySetup';
import moment from 'moment';
import { lighten } from 'polished';
import { useState } from 'react';
import { useSelector } from 'react-redux';
import { selectCurrentTerm } from 'redux/configuration/selector';
import styled from 'styled-components';
import { MonthType } from 'utils/types';
import FeesConfigStatus from '../modals/FeesConfigStatusModal';
import useRevenueSummaryGet from '../student-profile-page/hooks/useRevenueSummaryGet';
import useInvoiceSettingsTrack from './hooks/useInvoiceSettingsTrack';

const CardView = styled.div`
  color: #727272;
`;

const Dashboard = () => {
  const currentTerm = useSelector(selectCurrentTerm);
  const isTermly = useIsTermlySetup();

  const [statusList, setStatusList] = useState(false);

  const {
    selectTermOptions,
    selectedTerm,
    sessionValue,
    setSelectTermOptions,
    setSelectedTerm,
    setSessionValue,
    groupedTermsBySessions,
  } = useGroupTermsBySessions({});

  const [selectedDate, setSelectedDate] = useState<string>(moment().toISOString());

  const {
    dataLoading,
    revenueSummary,
    fetchRevenueSummary,
    xData,
    yData,
    xData1,
    yData1,
    mDistribution,
    lDistribution,
  } = useRevenueSummaryGet({
    termId: selectedTerm?.value?.term_id,
    month: isTermly ? undefined : (moment(selectedDate).format('MMMM').toUpperCase() as MonthType),
    year: isTermly ? undefined : parseInt(moment(selectedDate).format('YYYY')),
  });

  const removeCallback = () => {
    fetchRevenueSummary({ termId: currentTerm });
  };

  const {
    configured,
    percentageConfigured,
    totalLevels,
    levelConfigurations,
    loadingSettings,
    isComplete,
  } = useInvoiceSettingsTrack({
    termId: selectedTerm?.value?.term_id,
    month: isTermly ? undefined : (moment(selectedDate).format('MMMM').toUpperCase() as MonthType),
    year: isTermly ? undefined : parseInt(moment(selectedDate).format('YYYY')),
  });

  return (
    <Wrapper
      render={(allFilters, removeTag) => {
        const fitersKeys: any[] = [];
        const Tags: any[] = [];
        for (const key in allFilters) {
          fitersKeys.push(key);
          Tags.push({ key, value: allFilters[key] });
        }
        const tags = Tags.filter(
          (item) => item.key !== 'limit' && item.key !== 'offset' && item.key !== 'search',
        );

        const termTag = (arr) => {
          const termItem = arr.find((item) => item.key === 'term-id');
          return (
            <Tag
              onClose={(e) => {
                removeTag(termItem, removeCallback);
                setSelectedTerm({ label: 'Select term', value: '' });
                setSessionValue({ label: 'Select session', value: '' });
              }}
              round
              spaceRight
            >
              {selectedTerm?.value?.school_term_definition?.term_definition.description}
            </Tag>
          );
        };

        return (
          <Box>
            <Box pad="20px 0">
              <Text> Filter by : </Text>
              <Spacer space={10} />
              <Grid default="max-content max-content">
                {isTermly ? (
                  <>
                    <Select
                      placeholder="Select session"
                      label={<Text size="9px">Session</Text>}
                      style={{ width: '150px' }}
                      spaceTop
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
                    <Select
                      placeholder="Select term"
                      label={<Text size="9px">Term</Text>}
                      style={{ width: '150px' }}
                      spaceTop
                      value={selectedTerm}
                      options={selectTermOptions?.map((item) => ({
                        label: item?.school_term_definition?.name,
                        value: item,
                      }))}
                      onChange={(e) => {
                        setSelectedTerm(e);
                      }}
                    />
                  </>
                ) : (
                  <Box style={{ display: 'flex' }} margin="20px 0">
                    <DatePicker
                      label={<Text size="10px">Month/Year</Text>}
                      hideDay
                      value={selectedDate}
                      onDateChange={(date) =>
                        setSelectedDate(moment(date).startOf('month').toISOString())
                      }
                    />
                  </Box>
                )}
              </Grid>
              {tags.length ? (
                <Box pad="30px 0px 10px 0px">
                  {fitersKeys.includes('term-id') ? termTag(Tags) : null}
                </Box>
              ) : null}
            </Box>
            {dataLoading || loadingSettings ? (
              <Box pad="150px 0">
                <Loader color={Theme.PrimaryColor} section />
              </Box>
            ) : (
              <>
                {Object.keys(revenueSummary).length ? (
                  <>
                    <Box pad="20px 0" margin="0 0 40px 0">
                      <Grid default="1.5fr 1.5fr 1.5fr 2fr " gap="20px">
                        <DashCard iconColor={Theme.PrimaryColor}>
                          <CardView>
                            <Text block bold size="22px" color={Theme.PrimaryColor}>
                              {' '}
                              <Currency amount={revenueSummary?.total_expected_revenue ?? 0} />{' '}
                            </Text>
                            <Text block style={{ marginTop: '10px' }}>
                              Expected Revenue
                            </Text>
                          </CardView>
                        </DashCard>
                        <DashCard iconColor={Theme.PrimaryGreen}>
                          <CardView>
                            {/* <Box display="flex" style={{ alignItems: 'center' }}> */}
                            <Box width="100%">
                              <Text block bold size="22px" color={Theme.PrimaryGreen}>
                                {' '}
                                <Currency
                                  amount={revenueSummary?.total_generated_revenue ?? 0}
                                />{' '}
                              </Text>
                              <Text block style={{ marginTop: '10px' }}>
                                Generated Revenue
                              </Text>
                              <Box pad="5px 0" margin="10px 0 0">
                                <Text size="11px" color={Theme.PrimaryFontColor}>
                                  <i className="saf-trend-up" />
                                  {revenueSummary?.generated_revenue_percentage ?? 0}% of expected
                                  revenue
                                </Text>
                              </Box>
                            </Box>
                            {/* <Box width="40%">
                        <Box pad="5px 10px" height="50%" align="right">
                          <Text color={Theme.PrimaryGrey}> Full payment </Text>
                          <Spacer />
                          <Text size="12px">
                            <Currency amount={13723} color={Theme.PrimaryFontColor} />
                          </Text>
                        </Box>
                        <Box pad="5px 10px" height="50%" align="right">
                          <Text color={Theme.PrimaryGrey}> Part payment </Text>
                          <Spacer />
                          <Text size="12px" color={Theme.PrimaryFontColor}>
                            <Currency amount={19277} />
                          </Text>
                        </Box>
                      </Box> */}
                            {/* </Box> */}
                          </CardView>
                        </DashCard>
                        <DashCard iconColor={Theme.PrimaryRed}>
                          <CardView>
                            <Text block bold size="22px" color={Theme.PrimaryRed}>
                              {' '}
                              <Currency amount={revenueSummary?.total_outstanding ?? 0} />{' '}
                            </Text>
                            <Text block style={{ marginTop: '10px' }}>
                              Outstanding
                            </Text>
                            <Box pad="5px 0" margin="10px 0 0">
                              <Text size="11px" color={Theme.PrimaryFontColor}>
                                <i className="saf-trend-down" />
                                {revenueSummary?.outstanding_percentage ?? 0}% of expected still
                                outstanding
                              </Text>
                            </Box>
                          </CardView>
                        </DashCard>
                        <Box
                          width="100%"
                          height="100%"
                          background={lighten(
                            0.68,
                            isComplete ? Theme.PrimaryGreen : Theme.PrimaryFontColor,
                          )}
                          style={{
                            border: `1px solid ${
                              isComplete ? Theme.PrimaryGreen : Theme.PrimaryFontColor
                            }`,
                            borderRadius: Theme.SecondaryRadius,
                          }}
                          pad="16px"
                        >
                          <Grid default="1fr 1fr" alignItems="center">
                            <Box>
                              <Text bold size="13px">
                                {configured}
                              </Text>
                              <Text style={{ fontWeight: '400' }}>
                                /{totalLevels} class level(s) configured
                              </Text>
                            </Box>
                            <Box align="right">
                              <Button
                                color={isComplete ? Theme.PrimaryGreen : Theme.PrimaryFontColor}
                                fontColor="#FFF"
                                iconRight={<i className="saf-arrow-right-1" />}
                                height={32}
                                onClick={() => setStatusList(!statusList)}
                              >
                                {' '}
                                view list
                              </Button>
                            </Box>
                          </Grid>
                          <Box pad="15px 0">
                            <ProgressBar
                              height="6px"
                              value={percentageConfigured}
                              color={isComplete ? Theme.PrimaryGreen : Theme.PrimaryFontColor}
                            />
                          </Box>
                          <Box>
                            <StatusIndicator
                              label="Configured"
                              color={isComplete ? Theme.PrimaryGreen : Theme.PrimaryFontColor}
                            />
                            <StatusIndicator
                              label="Not Configured"
                              color={Theme.PrimaryBackground}
                            />
                          </Box>
                        </Box>
                      </Grid>
                    </Box>

                    {mDistribution.length > 0 && (
                      <Box margin="60px 0 18px 0">
                        <Text>
                          Payment Distibution on numbers by{' '}
                          <Text bold size="16px">
                            Month
                          </Text>
                        </Text>

                        <Spacer space="30px" />
                        {mDistribution.length ? (
                          <FlexiLine
                            xAxis
                            yAxis
                            xData={xData}
                            yData={yData}
                            grid="2 2"
                            height={300}
                            tooltip
                            xLabel="Months"
                            yLabel="No. of payments"
                          />
                        ) : (
                          <></>
                        )}
                      </Box>
                    )}

                    {lDistribution.length > 0 && (
                      <Box margin="60px 0 18px 0">
                        <Text>
                          Payment Breakdown on paid and outstanding by{' '}
                          <Text bold size="16px">
                            Class Level
                          </Text>
                        </Text>
                        <Spacer space="30px" />
                        {lDistribution.length ? (
                          <FlexiVBar
                            xAxis
                            yAxis
                            grid="2 2"
                            xData={xData1}
                            yData={yData1}
                            stack
                            tooltip
                            legend
                            colors={[Theme.PrimaryColor, Theme.PrimaryRed]}
                            yLabel="Class Level"
                            xLabel="Amount"
                            height={800}
                          />
                        ) : (
                          <></>
                        )}
                      </Box>
                    )}
                  </>
                ) : (
                  <CustomEmptyState
                    image={EmptyFees}
                    title="No records found"
                    info="There are currently no records."
                  />
                )}
              </>
            )}

            <FeesConfigStatus
              levelConfigurations={levelConfigurations}
              open={statusList}
              close={() => setStatusList(!statusList)}
              termId={selectedTerm?.value?.term_id}
            />
          </Box>
        );
      }}
    />
  );
};

export default Dashboard;
