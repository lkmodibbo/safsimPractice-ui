import {
  Box,
  Button,
  FlexiLine,
  FlexiVBar,
  Grid,
  Loader,
  Spacer,
  Text,
} from '@flexisaf/flexibull2';
import Expected from 'assets/expected-2.svg';
import Outstanding from 'assets/outstanding-1.svg';
import Paid from 'assets/paid-1.svg';
import Currency from 'components/Currency';
import { Theme } from 'config/theme';
import useGroupTermsBySessions from 'general-hooks/term-hooks/useGroupTermsBySessions';
import useRevenueSummaryGet from 'pages/fees-management/student-profile-page/hooks/useRevenueSummaryGet';
import { useState } from 'react';
import useBreakpointValue from 'utils/useBreakpointValue/useBreakpointValue';

const FinancialSummary = () => {
  const {
    selectTermOptions,
    selectedTerm,
    sessionValue,
    setSelectTermOptions,
    setSelectedTerm,
    setSessionValue,
    groupedTermsBySessions,
  } = useGroupTermsBySessions({});

  const {
    dataLoading,
    revenueSummary,
    xData,
    yData,
    xData1,
    yData1,
    mDistribution,
    lDistribution,
  } = useRevenueSummaryGet({
    termId: selectedTerm?.value?.term_id,
  });

  const titlePadding = useBreakpointValue({ base: '15px', md: '20px 36px' });
  const contentPadding = useBreakpointValue({ base: '28px 15px', md: '45px 36px' });

  const [sectionCollapse, setSectionCollapse] = useState<boolean>(false);

  return (
    <>
      <Box
        margin="0 0 30px"
        background="#fff"
        style={{
          border: `1px solid ${Theme.PrimaryBorderColor}`,
          borderRadius: Theme.SecondaryRadius,
        }}
      >
        <Box pad={titlePadding} style={{ borderBottom: `1px solid ${Theme.PrimaryBorderColor}` }}>
          <Grid default="auto max-content" alignItems="center">
            <Box>
              <Text block bold size={Theme.H6}>
                Financial Report
              </Text>
              <Spacer space={10} />
              <Text color={Theme.PrimaryGrey}>
                Expected Revenue, Generated Revenue, Outstanding Revenue and breakdown of payment by
                Months and Class Level
              </Text>
            </Box>
            <Box>
              <Button
                pale
                color={Theme.PrimaryGrey}
                fontColor={Theme.PrimaryGrey}
                onClick={() => setSectionCollapse(!sectionCollapse)}
              >
                {sectionCollapse ? 'Open' : 'Collapse'}
              </Button>
            </Box>
          </Grid>
        </Box>
        {dataLoading ? (
          <Box pad="50px 0">
            <Loader section color={Theme.PrimaryColor} />
          </Box>
        ) : (
          <>
            {sectionCollapse ? null : (
              <>
                <Box
                  pad={contentPadding}
                  style={{ borderBottom: `1px solid ${Theme.PrimaryBorderColor}` }}
                >
                  <Grid default="1fr 1fr 1fr" sm="1fr" gap="20px">
                    <Box display="flex">
                      <img src={Expected} height="40px" />
                      <Box margin="0 0 0 10px">
                        <Text block bold size={Theme.H5} color={Theme.PrimaryColor}>
                          {' '}
                          <Currency amount={revenueSummary?.total_expected_revenue ?? 0} />
                        </Text>
                        <Text block style={{ marginTop: '10px' }}>
                          Expected Revenue
                        </Text>
                      </Box>
                    </Box>
                    <Box display="flex">
                      <img src={Paid} height="40px" />
                      <Box margin="0 0 0 10px">
                        <Text block bold size={Theme.H5} color={Theme.PrimaryGreen}>
                          {' '}
                          <Currency amount={revenueSummary?.total_generated_revenue ?? 0} />
                        </Text>
                        <Text block style={{ marginTop: '10px' }}>
                          Generated Revenue
                        </Text>
                        <Box pad="5px 0" margin="10px 0 0">
                          <Text size="11px" color={Theme.PrimaryFontColor}>
                            <i className="saf-trend-up" />
                            {revenueSummary?.generated_revenue_percentage ?? 0}% of expected revenue
                          </Text>
                        </Box>
                      </Box>
                    </Box>
                    <Box display="flex">
                      <img src={Outstanding} height="40px" />
                      <Box margin="0 0 0 10px">
                        <Text block bold size={Theme.H5} color={Theme.PrimaryRed}>
                          {' '}
                          <Currency amount={revenueSummary?.total_outstanding ?? 0} />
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
                      </Box>
                    </Box>
                  </Grid>
                </Box>
                <Box pad={contentPadding}>
                  {mDistribution.length > 0 ? (
                    <Box margin="60px 0 18px 0">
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
                  ) : (
                    <></>
                  )}

                  <Spacer space={50} />
                  {lDistribution.length > 0 ? (
                    lDistribution.length ? (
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
                    )
                  ) : (
                    <></>
                  )}
                </Box>
              </>
            )}
          </>
        )}
      </Box>
    </>
  );
};

export default FinancialSummary;
