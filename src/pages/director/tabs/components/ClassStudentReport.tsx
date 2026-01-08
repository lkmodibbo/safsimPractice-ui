import { Box, Button, Grid, Loader, Spacer, Table, Tag, Text } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import useGroupTermsBySessions from 'general-hooks/term-hooks/useGroupTermsBySessions';
import useArmsFetch from 'general-hooks/useArmsFetch';
import useClassLevelsWithStudentCountGet from 'general-hooks/useClassLevelsWithStudentCountGet';
import useClassesGet from 'general-hooks/useClassesGet';
import useStudentsStatisticsGet from 'general-hooks/useStudentsStatisticsGet';
import { darken } from 'polished';
import { useState } from 'react';
import Media from 'react-media';
import styled from 'styled-components';
import useBreakpointValue from 'utils/useBreakpointValue/useBreakpointValue';

const ProfileCard = styled.div`
  border-radius: ${Theme.SecondaryRadius};
  background-color: #fff;
  position: relative;
  border: 1px solid ${Theme.PrimaryBorderColor};
  margin-bottom: 5px;
`;

const ClassStudentReport = () => {
  const { selectedTerm } = useGroupTermsBySessions({});

  const { classes, loading } = useClassesGet({
    termId: selectedTerm?.value?.term_id,
  });
  const { classLevels, loadingClassLevels } = useClassLevelsWithStudentCountGet({
    termId: selectedTerm?.value?.term_id,
  });
  const { arms, loadingArms } = useArmsFetch();
  const { studentsStats, loadingStats } = useStudentsStatisticsGet();

  const structuredClasses = classes.reduce((t, a) => {
    if (!t[a.class_level?.id || '']) t[a.class_level?.id || ''] = { ...a, armCount: 1 };
    else {
      t[a.class_level!.id!].armCount = t[a.class_level?.id || '']?.armCount + 1;
    }
    return t;
  }, {});

  const [sectionCollapse, setSectionCollapse] = useState<boolean>(false);

  const titlePadding = useBreakpointValue({ base: '15px', md: '20px 36px' });
  const contentPadding = useBreakpointValue({ base: '28px 15px', md: '45px 36px' });
  const tablePadding = useBreakpointValue({ base: '20px 15px', md: '20px 36px' });

  return (
    <Box
      margin="0 0 30px"
      background="#fff"
      style={{
        border: `1px solid ${Theme.PrimaryBorderColor}`,
        borderRadius: Theme.SecondaryRadius,
      }}
    >
      <Box pad={titlePadding} style={{ borderBottom: `1px solid ${Theme.PrimaryBorderColor}` }}>
        <Grid default="auto max-content">
          <Box>
            <Text block bold size={Theme.H6}>
              Classes and Student Report
            </Text>
            <Spacer space={10} />
            <Text color={Theme.PrimaryGrey}>
              Total class levels, active & inactive classes, Total student in the current term, Male
              vs Female distribution, active & inactive students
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
      {sectionCollapse ? null : (
        <>
          <Grid default="40% 60%" sm="1fr">
            <Box
              pad={contentPadding}
              style={{ borderRight: `1px solid ${Theme.PrimaryBorderColor}` }}
            >
              {loadingClassLevels || loadingArms || loading ? (
                <Box>
                  <Loader section color={Theme.PrimaryColor} />
                </Box>
              ) : (
                <Grid default="1fr 1fr" sm="1fr 1fr" alignItems="center">
                  <Box display="flex" style={{ alignItems: 'center' }}>
                    <Box margin="0 0 0 25px">
                      <Text block bold size="25px">
                        {classes?.length}
                      </Text>
                      <Text color={Theme.PrimaryGrey}>No. Of classes</Text>
                    </Box>
                  </Box>
                  <Box pad="0 20px">
                    <Box>
                      <Text block bold color={Theme.PrimaryGreen} size="16px">
                        {classLevels.length}
                      </Text>
                      <Text>No. Class Levels</Text>
                    </Box>
                    <Spacer space={30} />
                    <Box>
                      <Text block bold color={Theme.PrimaryOrange} size="16px">
                        {arms.length}
                      </Text>
                      <Text>No. of Arms</Text>
                    </Box>
                  </Box>
                </Grid>
              )}
            </Box>
            <Box
              pad={contentPadding}
              style={{ borderTop: `1px solid ${Theme.PrimaryBorderColor}` }}
            >
              {loadingStats ? (
                <Box>
                  <Loader section color={Theme.PrimaryColor} />
                </Box>
              ) : (
                <Grid default="33% 33% 33%" sm="1fr" alignItems="center">
                  <Box display="flex" style={{ alignItems: 'center' }}>
                    <Box margin="0 0 0 25px">
                      <Text block bold size="25px">
                        {studentsStats?.total}
                      </Text>
                      <Text color={Theme.PrimaryGrey}>No. Of students</Text>
                    </Box>
                  </Box>
                  <Box pad="0 20px" display={titlePadding === '0px 15px' ? 'inline-flex' : 'block'}>
                    <Box margin="0 6px">
                      <Text block bold color={Theme.PrimaryGreen} size="16px">
                        {studentsStats?.total_active}
                      </Text>
                      <Text>No. Active Students</Text>
                    </Box>
                    <Spacer space={30} />
                    <Box margin="0 6px">
                      <Text block bold color={Theme.PrimaryRed} size="16px">
                        {studentsStats?.total_inactive}
                      </Text>
                      <Text>No. Inactive Students</Text>
                    </Box>
                  </Box>
                  <Box pad="0 20px" display={titlePadding === '0px 15px' ? 'inline-flex' : 'block'}>
                    <Box margin="0 7px">
                      <Text block bold color={Theme.PrimaryGreen} size="16px">
                        {studentsStats?.total_males}
                      </Text>
                      <Text>No. Male Students</Text>
                    </Box>
                    <Spacer space={30} />
                    <Box margin="0 7px">
                      <Text block bold color={Theme.PrimaryOrange} size="16px">
                        {studentsStats?.total_females}
                      </Text>
                      <Text>No. Female Students</Text>
                    </Box>
                  </Box>
                </Grid>
              )}
            </Box>
          </Grid>
          <Box pad={tablePadding} style={{ borderTop: `1px solid ${Theme.PrimaryBorderColor}` }}>
            {loadingClassLevels || loading ? (
              <Box pad="50px 0">
                <Loader section color={Theme.PrimaryColor} />
              </Box>
            ) : (
              <Media query="(max-width: 480px)">
                {(matches) => {
                  return matches ? (
                    <>
                      {classLevels.map((level, index) => (
                        <ProfileCard key={level.id}>
                          <Box
                            pad="15px"
                            display="flex"
                            style={{ justifyContent: 'space-between' }}
                          >
                            <Box>
                              <Text block color={Theme.PrimaryFontColor}>
                                {level.name}
                              </Text>
                              <Spacer />
                              <Text color={Theme.PrimaryGrey}>{level.short_name}</Text>
                            </Box>
                            <Box>
                              <Tag
                                color={
                                  level?.active_status === 'ACTIVE'
                                    ? Theme.PrimaryGreen
                                    : Theme.PrimaryRed
                                }
                                style={{
                                  border: 'none',
                                  borderRadius: Theme.SecondaryRadius,
                                  cursor: 'pointer',
                                }}
                              >
                                <Text
                                  color={darken(
                                    0.2,
                                    level?.active_status === 'ACTIVE'
                                      ? Theme.PrimaryGreen
                                      : Theme.PrimaryRed,
                                  )}
                                >
                                  {level?.active_status && level?.active_status}
                                </Text>
                              </Tag>
                            </Box>
                          </Box>
                          <Box
                            pad="10px 15px"
                            style={{
                              borderTop: `1px solid ${Theme.PrimaryBorderColor}`,
                            }}
                          >
                            <Grid sm="1fr 1fr 1fr" gap="15px" alignItems="center">
                              <Box>
                                <Text block>No. Arms</Text>
                                <Text style={{ fontWeight: '700' }}>
                                  {structuredClasses[level.id!]?.armCount || 0}
                                </Text>
                              </Box>
                              <Box>
                                <Text block>No. Studnets</Text>
                                <Text style={{ fontWeight: '700' }}>{level.student_count}</Text>
                              </Box>
                              <Box>
                                <Text block>Promot Order</Text>
                                <Text style={{ fontWeight: '700' }}>{++index}</Text>
                              </Box>
                            </Grid>
                          </Box>
                        </ProfileCard>
                      ))}
                    </>
                  ) : (
                    <Table naked hasShadow striped cellPad="12px 15px">
                      <table>
                        <thead>
                          <tr>
                            <th>Promotion Order</th>
                            <th>Level Name</th>
                            <th>No. of arms</th>
                            <th>No. of students</th>
                            <th>Status</th>
                            {/* <th>Action</th> */}
                          </tr>
                        </thead>
                        <tbody>
                          {classLevels.map((level, index) => (
                            <tr key={level.id}>
                              <td>{++index}</td>
                              <td>
                                <Text block>{level.name}</Text>
                                <Text size="10px" uppercase color={Theme.PrimaryGrey}>
                                  {level.short_name}
                                </Text>
                              </td>
                              <td>{structuredClasses[level.id!]?.armCount || 0}</td>
                              <td> {level.student_count} </td>
                              <td>
                                <Tag
                                  color={
                                    level?.active_status === 'ACTIVE'
                                      ? Theme.PrimaryGreen
                                      : Theme.PrimaryRed
                                  }
                                  style={{
                                    border: 'none',
                                    borderRadius: Theme.SecondaryRadius,
                                    cursor: 'pointer',
                                  }}
                                >
                                  <Text
                                    color={darken(
                                      0.2,
                                      level?.active_status === 'ACTIVE'
                                        ? Theme.PrimaryGreen
                                        : Theme.PrimaryRed,
                                    )}
                                  >
                                    {level?.active_status && level?.active_status}
                                  </Text>
                                </Tag>
                              </td>
                              {/* <td>
                    <Button color={Theme.PrimaryFontColor}>
                      <Text>View class</Text>
                    </Button>
                  </td> */}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </Table>
                  );
                }}
              </Media>
            )}
          </Box>
        </>
      )}
    </Box>
  );
};

export default ClassStudentReport;
