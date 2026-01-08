import {
  Box,
  Button,
  DashCard,
  FlexiLine,
  FlexiVBar,
  Grid,
  Loader,
  Text,
} from '@flexisaf/flexibull2';
import Expected from 'assets/expected-2.svg';
import Outstanding from 'assets/outstanding-1.svg';
import Paid from 'assets/paid-1.svg';
import Currency from 'components/Currency';
import { Theme } from 'config/theme';
import useRevenueSummaryGet from 'pages/fees-management/student-profile-page/hooks/useRevenueSummaryGet';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

interface IProps {
  termId: string;
}

const FinancialReportCard = ({ termId }: IProps) => {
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
    termId,
  });

  const history = useNavigate();

  const [section1Collapse, setSection1Collapse] = useState<boolean>(false);
  const [section2Collapse, setSection2Collapse] = useState<boolean>(false);

  return (
    <>
      <Box
        margin="40px 0 0"
        background="#fff"
        style={{
          border: `1px solid ${Theme.PrimaryBorderColor}`,
          borderRadius: Theme.SecondaryRadius,
        }}
      >
        <Box
          pad="20px"
          style={{
            borderRadius: `${Theme.SecondaryRadius} ${Theme.SecondaryRadius} 0 0`,
            borderBottom: `1px solid ${Theme.PrimaryBorderColor}`,
          }}
        >
          <Grid default="auto max-content" alignItems="center">
            <Box>
              <Text block bold size={Theme.Paragraph}>
                Financial Report
              </Text>
            </Box>
            <Box>
              <Button
                pale
                color={Theme.PrimaryGrey}
                fontColor={Theme.PrimaryGrey}
                onClick={() => setSection1Collapse(!section1Collapse)}
              >
                {section1Collapse ? 'Open' : 'Collapse'}
              </Button>
            </Box>
          </Grid>
        </Box>
        {section1Collapse ? null : (
          <Box pad="20px">
            <Grid default="max-content auto" sm="1fr" gap="20px">
              <Box>
                <Grid default="1fr" sm="1fr">
                  <DashCard
                    iconColor={Theme.PrimaryColor}
                    elevate="low"
                    style={{ border: `1px solid ${Theme.PrimaryBorderColor}` }}
                  >
                    <div>
                      <Box display="flex" style={{ alignItems: 'start' }}>
                        <img src={Expected} />
                        <Box margin="0 0 0 15px">
                          <Text block bold size="22px" color={Theme.PrimaryColor}>
                            {' '}
                            <Currency amount={revenueSummary?.total_expected_revenue || 0} />{' '}
                          </Text>
                          <Text block size={Theme.Paragraph} style={{ marginTop: '10px' }}>
                            Expected Revenue
                          </Text>
                        </Box>
                      </Box>
                    </div>
                  </DashCard>
                  <DashCard
                    iconColor={Theme.PrimaryGreen}
                    elevate="low"
                    style={{ border: `1px solid ${Theme.PrimaryBorderColor}` }}
                  >
                    <div>
                      <Box width="100%" display="flex" style={{ alignItems: 'start' }}>
                        <img src={Paid} />
                        <Box margin="0 0 0 15px">
                          <Text block bold size={Theme.H5} color={Theme.PrimaryGreen}>
                            {' '}
                            <Currency amount={revenueSummary?.total_generated_revenue || 0} />{' '}
                          </Text>
                          <Text block size={Theme.Paragraph} style={{ marginTop: '10px' }}>
                            Generated Revenue
                          </Text>
                          <Box pad="5px 0" margin="10px 0 0">
                            <Text size={Theme.Small} color={Theme.PrimaryFontColor}>
                              <i className="saf-trend-up" />
                              {revenueSummary?.generated_revenue_percentage || 0}% of expected
                              revenue
                            </Text>
                          </Box>
                        </Box>
                      </Box>
                    </div>
                  </DashCard>
                  <DashCard
                    iconColor={Theme.PrimaryRed}
                    elevate="low"
                    style={{ border: `1px solid ${Theme.PrimaryBorderColor}` }}
                  >
                    <div>
                      <Box display="flex" style={{ alignItems: 'start' }}>
                        <img src={Outstanding} />
                        <Box margin="0 0 0 15px">
                          <Text block bold size={Theme.H5} color={Theme.PrimaryRed}>
                            {' '}
                            <Currency amount={revenueSummary?.total_outstanding || 0} />{' '}
                          </Text>
                          <Text block size={Theme.Paragraph} style={{ marginTop: '10px' }}>
                            Outstanding
                          </Text>
                          <Box pad="5px 0" margin="10px 0 0">
                            <Text size={Theme.Small} color={Theme.PrimaryFontColor}>
                              <i className="saf-trend-down" />
                              {revenueSummary?.outstanding_percentage || 0}% of expected still
                              outstanding
                            </Text>
                          </Box>
                        </Box>
                      </Box>
                    </div>
                  </DashCard>
                </Grid>
              </Box>
              <Box width="98%">
                <Box margin="20px 0">
                  <Grid default="auto max-content" alignItems="center">
                    <Box>
                      <Text>
                        Payment distribution by <b>Month</b>
                      </Text>
                    </Box>
                    <Box>
                      <Button
                        onClick={() => history('/fees?activeTab=1')}
                        color={Theme.PrimaryFontColor}
                      >
                        View student list
                      </Button>
                    </Box>
                  </Grid>
                </Box>
                {dataLoading ? (
                  <Box>
                    <Loader section color={Theme.PrimaryColor} />
                  </Box>
                ) : mDistribution.length > 0 ? (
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
              </Box>
            </Grid>
          </Box>
        )}
      </Box>

      <Box
        margin="40px 0 0"
        background="#fff"
        style={{
          border: `1px solid ${Theme.PrimaryBorderColor}`,
          borderRadius: Theme.SecondaryRadius,
        }}
      >
        <Box
          pad="20px"
          style={{
            borderRadius: `${Theme.SecondaryRadius} ${Theme.SecondaryRadius} 0 0`,
            borderBottom: `1px solid ${Theme.PrimaryBorderColor}`,
          }}
        >
          <Grid default="auto max-content" alignItems="center">
            <Box>
              <Text block bold size={Theme.Paragraph}>
                Financial Report <Text style={{ fontWeight: '400' }}>class level breakdown</Text>
              </Text>
            </Box>
            <Box>
              <Button
                pale
                color={Theme.PrimaryGrey}
                fontColor={Theme.PrimaryGrey}
                onClick={() => setSection2Collapse(!section2Collapse)}
              >
                {section2Collapse ? 'Open' : 'Collapse'}
              </Button>
            </Box>
          </Grid>
        </Box>
        {section2Collapse ? null : (
          <Box pad="40px 20px 20px">
            {dataLoading ? (
              <Box>
                <Loader section color={Theme.PrimaryColor} />
              </Box>
            ) : lDistribution.length > 0 ? (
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
        )}
      </Box>
    </>
  );
};

export default FinancialReportCard;
