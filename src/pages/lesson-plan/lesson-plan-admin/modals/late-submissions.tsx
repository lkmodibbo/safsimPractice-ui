import { Box, Button, FlexiPagination, Grid, SideSheet, Text } from '@flexisaf/flexibull2';
import EmptyFolder from 'assets/emptyFolder.svg';
import { CustomEmptyState } from 'components/EmptyState';
import { Theme } from 'config/theme';
import moment from 'moment';
import { Img } from 'pages/staff-management/styles';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { nameOrder } from 'utils/utils';
import useLateLessonPlansGet from '../hooks/useLateLessonPlansGet';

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

interface IProps {
  open: boolean;
  close: () => void;
  title: string;
  weekId: string;
}

const LateSubmissionModal = ({ open, close, title, weekId }: IProps) => {
  const history = useNavigate();

  const { loading, lateLessonPlans, limit, setOffset, setLimit, totalElements, page, pageOptions } =
    useLateLessonPlansGet({ weekId: weekId });

  return (
    <>
      <SideSheet open={open} onClose={close}>
        <Box round pad="28px" background="#fff" height="inherit">
          <Box margin="0 0 20px 0">
            <Text block size="18px">
              {title}
            </Text>

            {lateLessonPlans?.length ? (
              <Box pad="25px 0">
                <Grid default="1fr" sm="1fr">
                  <StatsBox style={{ padding: '0' }}>
                    <Box style={{ zIndex: 3, position: 'relative' }}>
                      {lateLessonPlans?.map((lessonPlan, index) => (
                        <Grid
                          default="auto auto auto max-content"
                          alignItems="center"
                          style={{
                            borderBottom: `1px solid ${Theme.PrimaryBorderColor}`,
                            padding: '10px',
                          }}
                          key={index}
                        >
                          <Box margin="10px 6px">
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
                              <Box style={{ marginLeft: '10px', marginRight: '10px' }}>
                                <Text block>{nameOrder({ data: lessonPlan.creator })}</Text>
                                <Text>
                                  Submitted on:{' '}
                                  {moment(lessonPlan.date_submitted).format('DD/MM/YYYY')}
                                </Text>
                              </Box>
                            </Box>
                          </Box>

                          <Box>
                            <Text>{lessonPlan.subject?.subject_name}</Text>
                          </Box>
                          <Box>
                            <Text>{lessonPlan.class_level?.name}</Text>
                          </Box>

                          <Box margin="10px 6px">
                            <Button
                              pale
                              height={33}
                              color={Theme.PrimaryColor}
                              onClick={() => history(`/lesson-plan/view/${lessonPlan.id}`)}
                            >
                              {' '}
                              View{' '}
                            </Button>
                          </Box>
                        </Grid>
                      ))}
                    </Box>
                  </StatsBox>
                </Grid>
              </Box>
            ) : (
              <CustomEmptyState
                image={EmptyFolder}
                title="No record found"
                info="There are currently no late submissions."
              />
            )}
          </Box>
          {lateLessonPlans?.length >= 10 && (
            <FlexiPagination
              pageCounts={pageOptions}
              itemsDisplayed
              total={totalElements}
              pageSize={limit}
              onChange={(page) => setOffset(page - 1)}
              changePageSize={({ value }) => setLimit(value)}
              current={page}
            />
          )}
        </Box>
      </SideSheet>
    </>
  );
};

export default LateSubmissionModal;
