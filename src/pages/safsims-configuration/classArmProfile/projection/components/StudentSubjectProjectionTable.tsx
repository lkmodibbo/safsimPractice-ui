import { Avatar, Box, Text } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { StudentProjectionAssessmentProgressResponse, WeeklyProjectionDto } from 'generated';
import { lighten } from 'polished';
import Media from 'react-media';
import { nameOrder } from 'utils/utils';
import { CellLegend } from '../styles/CellLegend';
import { SubjectProjectionProgress } from '../styles/SubjectProjectionProgress';
import ActualState from './ActualState';
import ProjectedState from './ProjectedState';

type StudentSubjectProjectionTableProps = {
  studentProgressList: StudentProjectionAssessmentProgressResponse[];
  weeklyConfig: WeeklyProjectionDto[];
  handleStudentClick: (studentProgress: StudentProjectionAssessmentProgressResponse) => void;
};

const StudentSubjectProjectionTable = ({
  studentProgressList,
  weeklyConfig,
  handleStudentClick,
}: StudentSubjectProjectionTableProps) => {
  return (
    <Media query="(max-width: 480px)">
      {(matches) => {
        return matches ? (
          <>
            {studentProgressList?.map((student, index) => {
              return (
                <Box
                  key={index}
                  margin="5px"
                  style={{
                    border: `0.5px solid ${Theme.PrimaryBorderColor}`,
                    borderRadius: Theme.PrimaryRadius,
                  }}
                >
                  <Box pad="10px">
                    <Box display="flex">
                      <Avatar src={student?.student?.profile_pic} name={''} size="30px" round />
                      <Box style={{ marginLeft: '10px' }} align="left">
                        <Text block>{nameOrder({ data: student?.student })}</Text>
                        <Text color={Theme.PrimaryColor}>{student?.student?.student_id}</Text>
                      </Box>
                    </Box>
                  </Box>
                  <Box
                    display="flex"
                    style={{ borderTop: `0.5px solid ${Theme.PrimaryBorderColor}` }}
                  >
                    <Box
                      pad="10px"
                      style={{
                        width: '50%',
                        borderRight: `0.5px solid ${Theme.PrimaryBorderColor}`,
                      }}
                    >
                      <Text block>{student?.actual_week?.title}</Text>
                      <Text>Actual</Text>
                    </Box>
                    <Box pad="10px" style={{ width: '50%' }}>
                      <Text block>{student?.projection_week?.title}</Text>
                      <Text>Expected</Text>
                    </Box>
                  </Box>
                </Box>
              );
            })}
          </>
        ) : (
          <SubjectProjectionProgress>
            <Box className="sp_progress_box">
              <div className="sp_progress_scroll">
                <table className="sp_progress_table">
                  <thead>
                    <tr>
                      <th rowSpan={3} className="p_tal p_pd stick">
                        <Text size="18" bold>
                          Students
                        </Text>
                      </th>
                      {weeklyConfig?.map((item) => {
                        return <th key={item.id}>{item.title}</th>;
                      })}
                    </tr>
                  </thead>
                  <tbody>
                    {studentProgressList?.map((student, index) => {
                      return (
                        <tr key={index}>
                          <td className="stick">
                            {student?.student?.id && (
                              // <StudentSnippetInfo
                              //   name={nameOrder({ data: student?.student })}
                              //   onAssmentNavigation={() => onAssmentNavigation(student?.student?.id)}
                              // />
                              <>
                                <Box display="flex">
                                  <Avatar
                                    src={student?.student?.profile_pic}
                                    name={''}
                                    size="30px"
                                    round
                                  />
                                  <Box style={{ marginLeft: '10px' }} align="left">
                                    <Text
                                      block
                                      onClick={() => handleStudentClick(student)}
                                      style={{ cursor: 'pointer' }}
                                    >
                                      {nameOrder({ data: student?.student })}
                                    </Text>
                                    <Text color={Theme.PrimaryColor}>
                                      {student?.student?.student_id}
                                    </Text>
                                  </Box>
                                </Box>
                              </>
                            )}
                          </td>

                          {weeklyConfig?.map((week) => {
                            const isActual = student?.actual_week?.id === week?.id;
                            const isExpected = student?.projection_week?.id === week?.id;
                            const isTracked = (student?.start_week?.order || 0) > (week.order || 0);

                            let backgroundColor = Theme.PrimaryWhite;
                            if (isTracked) {
                              backgroundColor = `${lighten(0.3, Theme.PrimaryGrey)}`;
                            }

                            if (week?.revision_week) {
                              backgroundColor = `${lighten(0.4, Theme.PrimaryBlue)}`;
                            }

                            return (
                              <td
                                style={{
                                  background: backgroundColor,
                                }}
                                key={week?.id}
                              >
                                <CellLegend>
                                  {isActual && <ActualState />} {isExpected && <ProjectedState />}
                                </CellLegend>
                              </td>
                            );
                          })}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </Box>
          </SubjectProjectionProgress>
        );
      }}
    </Media>
  );
};

export default StudentSubjectProjectionTable;
