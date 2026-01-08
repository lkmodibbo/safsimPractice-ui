import { Box, Grid, Loader, Spacer, Text } from '@flexisaf/flexibull2';
import EmptyStateImg from 'assets/classEmptyState.svg';
import { CustomEmptyState } from 'components/EmptyState';
import BreadCrumbs from 'components/breadcrumb';
import { Theme } from 'config/theme';
import moment from 'moment';
import qs from 'query-string';
import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import styled from 'styled-components';
import { nameOrder } from 'utils/utils';
import useLevelOrArmsResultApproval from './hooks/useLevelResultApproval';

const HistoryWrapper = styled(Box)`
  & .historyInfo {
    border-left: 1px solid ${Theme.PrimaryBorderColor};
  }

  &:hover {
    background-color: #fafafa;

    & .historyInfo {
      border-left: 1px solid ${Theme.PrimaryGrey};
    }
  }
`;

const TimeLine = (props) => {
  return (
    <HistoryWrapper {...props}>
      <Grid default="max-content auto" alignItems="flex-start">
        <Box pad="32px 24px">
          <Text color={Theme.PrimaryGrey}> {props.date} </Text>
        </Box>
        <Box className="historyInfo" pad="32px 24px">
          <Box>
            {props.approved && (
              <Text size={Theme.H6} style={{ fontWeight: '600' }}>
                <span className="saf-like-shapes" style={{ color: Theme.PrimaryGreen }} /> Result
                approved
              </Text>
            )}
            {props.recalled && (
              <Text size={Theme.H6} style={{ fontWeight: '600' }}>
                <span className="saf-close-circle" style={{ color: Theme.PrimaryRed }} /> Result
                recalled
              </Text>
            )}
          </Box>
          <Spacer space={8} />
          <Box>
            <Text color={Theme.PrimaryGrey}>{props.description}</Text>
          </Box>
          <Spacer space={8} />
          <Box>
            <Text color={Theme.PrimaryGrey}> @{props.time} </Text>
          </Box>
          {props.recalled && (
            <>
              <Spacer space={8} />
              <Box>
                <Text color={Theme.PrimaryGrey}>
                  <b>Reason for result recall:</b> {props?.reason}
                </Text>
              </Box>
            </>
          )}
        </Box>
      </Grid>
    </HistoryWrapper>
  );
};

const ResultApprovalHistory = () => {
  const location = useLocation();
  const {
    armId,
    armName,
    level,
    levelId,
    termId,
    earlyYears,
    traitGroupId,
    termTagValue,
    resultConfigId,
    broadsheetType,
    from,
  } = qs.parse(location.search);

  const {
    approvalButtonLoader,
    getEarlyYearsClassResultsApprovalHistory,
    getSubjectTraitClassResultsApprovalHistory,
    earlyYearsApprovalHistory,
    subjectTraitApprovalHistory,
    getSubjectScoresClassResultsApprovalHistory,
  } = useLevelOrArmsResultApproval(levelId as string, termId as string, armId as string);

  useEffect(() => {
    if (earlyYears) {
      getEarlyYearsClassResultsApprovalHistory(traitGroupId as string);
    } else {
      if (broadsheetType === 'score') {
        getSubjectScoresClassResultsApprovalHistory(resultConfigId as string);
      } else {
        getSubjectTraitClassResultsApprovalHistory();
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const historyData = earlyYears ? earlyYearsApprovalHistory : subjectTraitApprovalHistory;

  const base = `/broadsheet/class-${from ? 'level' : 'arm'}`;
  const commonParams = `levelId=${levelId}&termId=${termId}&level=${level}&armName=${armName}${
    earlyYears ? `&earlyYears=${earlyYears}` : ''
  }`;

  const path = `${base}/${from ? 'level' : 'arm'}?${from ? '' : `armId=${armId}&`}${commonParams}`;

  return (
    <Box pad="30px 36px">
      <BreadCrumbs
        links={[
          {
            path,
            text: 'Broadsheet',
          },
        ]}
        last={`Result Approval History`}
      />

      <Box
        margin="30px 0 0"
        pad="15px 0 30px"
        style={{ borderBottom: `1px solid ${Theme.PrimaryBorderColor}` }}
      >
        <Grid default="auto max-content" sm="1fr" alignItems="center">
          <Box>
            <Text block size={Theme.H5} style={{ fontWeight: '600' }}>
              {level} {armName === '.' ? '' : armName}
            </Text>
            <Spacer />
            <Box display="flex" style={{ alignItems: 'center' }}>
              <Text size="14px">
                Term / Session: <b>{termTagValue}</b>
              </Text>
            </Box>
          </Box>
        </Grid>
      </Box>
      {approvalButtonLoader ? (
        <Box pad="150px 0">
          <Loader color={Theme.PrimaryColor} section />
        </Box>
      ) : (
        <>
          {historyData?.length ? (
            <Box width="50%">
              <Grid default="1fr" gap="0">
                {historyData?.map((entry, index) => {
                  const staffName = nameOrder({ data: entry?.staff });
                  return (
                    <TimeLine
                      key={index}
                      approved={entry.status === 'APPROVED'}
                      recalled={entry.status === 'RECALLED'}
                      date={moment(entry?.time).format('MMM DD, YYYY')}
                      description={
                        entry.all_students ? (
                          <>
                            All students result{' '}
                            {entry.status === 'APPROVED' ? 'Approved' : 'Recalled'} by{' '}
                            <b style={{ letterSpacing: '100%' }}>{staffName}</b>
                          </>
                        ) : (
                          <>
                            <b style={{ letterSpacing: '100%' }}>
                              {' '}
                              {entry?.students?.length
                                ? nameOrder({ data: entry?.students?.[0] as any })
                                : ''}
                            </b>
                            's result {entry.status === 'APPROVED' ? 'Approved' : 'Recalled'} by{' '}
                            <b style={{ letterSpacing: '100%' }}>{staffName}</b>
                          </>
                        )
                      }
                      time={moment(entry?.time).format('hh:mm a')}
                      reason={entry?.recall_reason}
                    />
                  );
                })}
              </Grid>
            </Box>
          ) : (
            <CustomEmptyState
              image={EmptyStateImg}
              title="No history found"
              info="There is no history for this class, yet."
            />
          )}
        </>
      )}
    </Box>
  );
};

export default ResultApprovalHistory;
