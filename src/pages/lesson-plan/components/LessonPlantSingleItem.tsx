import { Box, Button, Grid, Spacer, Tag, Text } from '@flexisaf/flexibull2';
import StatusIndicator from 'components/statusIndicator';
import { Theme } from 'config/theme';
import { LessonPlanDtoRes } from 'generated';
import moment from 'moment';
import { Img } from 'pages/staff-management/styles';
import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { useReactToPrint } from 'react-to-print';
import styled from 'styled-components';
import { nameOrder } from 'utils/utils';
import LessonPlanReport from './LessonPlanReport';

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

const ReportWrapper = styled.div`
  display: none;
  @media print {
    .lesson-plan-report {
      page-break-after: always;
    }
    .lesson-plan-report:last-child {
      page-break-after: unset;
    }

    width: 100%;
    display: block;

    @page {
      margin: 1.5cm 1cm;
      size: portrait;
    }

    margin: 50px auto;
  }
`;

const LessonPlanSingleItem = ({ item }: { item: LessonPlanDtoRes }) => {
  const componentRef = useRef(null);

  const handlePrint = useReactToPrint({
    content: () => componentRef?.current,
  });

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
      <StatsBox style={{ padding: '0' }}>
        <Box style={{ zIndex: 3, position: 'relative' }}>
          <Grid
            default="auto max-content"
            alignItems="center"
            style={{
              borderBottom: `1px solid ${Theme.PrimaryBorderColor}`,
              padding: '10px',
            }}
          >
            <Box margin="0 6px">
              <Text size="14px">{`${item?.class_level?.name} ${item.arm?.name}`}</Text>
            </Box>

            <Box>
              <Box margin="0 6px">
                <Tag solid spaceLeft height={30} color={Theme.PrimaryBorderColor}>
                  <StatusIndicator
                    label={statusLabel(item.status)}
                    color={statusColor(item.status)}
                  />
                </Tag>
              </Box>
            </Box>
          </Grid>
          <Box pad="20px">
            <Grid default="max-content auto max-content" md="1fr" sm="1fr" alignItems="center">
              <Box>
                <Text block size="14px">
                  {item.subject?.subject_name}
                </Text>
                <Spacer />
                <Text block bold size={Theme.H6}>
                  {item.topic}
                </Text>
                <Spacer />
                {item.tags?.map((tag) => (
                  <Tag solid spaceRight height={20} color={Theme.PrimaryBorderColor}>
                    <Text size="10px" bold color={Theme.PrimaryColor}>
                      {tag}
                    </Text>
                  </Tag>
                ))}
              </Box>
              <Box />
              <Box>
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
                  onClick={handlePrint}
                >
                  Download
                </Button>
                <Link to={`/lesson-plan/view/${item.id}?from=weeks&activeTab=0`}>
                  <Button height={33} color={Theme.PrimaryColor}>
                    {' '}
                    View lesson plan{' '}
                  </Button>
                </Link>
              </Box>
            </Grid>
            <Spacer />
            <Grid default="max-content auto max-content">
              <Box display="inline-flex" style={{ alignItems: 'center' }}>
                <Text>Submitted on: {moment(item.date_submitted).format('DD/MM/YYYY')}</Text>
              </Box>
              <Box />
              <Box
                display="inline-flex"
                style={{
                  alignItems: 'center',
                  cursor: 'pointer',
                }}
              >
                <Img src={item?.creator?.profile_pic} height="30px" width="30px" />
                <Box style={{ marginLeft: '10px' }}>
                  <Text block>{nameOrder({ data: item?.creator })}</Text>
                </Box>
              </Box>
            </Grid>
          </Box>
        </Box>
      </StatsBox>

      <ReportWrapper ref={componentRef}>
        <LessonPlanReport item={item} />
      </ReportWrapper>
    </>
  );
};

export default LessonPlanSingleItem;
