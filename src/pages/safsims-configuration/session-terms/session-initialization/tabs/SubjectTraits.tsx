import { Box, Button, EmptyState, Grid, Spacer, Text } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { SubjectTraitGroupDto } from 'generated';
import moment from 'moment';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';

const TraitsGroup = styled(Box)`
  padding: 20px;
  border: 1px solid ${(props) => (props.assigned ? '#2cda9d' : Theme.PrimaryBorderColor)};
  border-radius: 5px;
  cursor: pointer;
  &:hover {
    border: 1px solid #2cda9d;
  }
`;

const SubjectTraits = ({
  subjectTraitGroups,
  buttonLoading,
  assignedSubjectTraitGroups,
  assigningSubjectTraitGroups,
  term_id,
}) => {
  const [subjectTrait, setSelectedSubjectTrait] = useState<SubjectTraitGroupDto>({});
  const history = useNavigate();

  return (
    <Box>
      {subjectTraitGroups.length ? (
        <>
          <Box
            margin="0 0 24px 0"
            align="right"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'right',
              gap: '10px',
            }}
          >
            <Button onClick={() => history(`/performance-config`)} plain>
              Create New Formats
            </Button>
          </Box>
          <Grid default="1fr 1fr 1fr" gap="30px">
            {subjectTraitGroups.map((item) => (
              <TraitsGroup
                assigned={assignedSubjectTraitGroups && assignedSubjectTraitGroups?.id === item.id}
                onMouseEnter={() => setSelectedSubjectTrait(item)}
              >
                <Box>
                  <Grid default="auto max-content max-content" alignItems="center" gap="0">
                    <Grid default="1fr 1fr">
                      <Box>
                        <Text size={Theme.H6} style={{ fontWeight: '500' }}>
                          {item.group_name}
                        </Text>
                        <p>{item?.subject_traits?.length} subject traits</p>
                      </Box>
                      <Box align="right">
                        {assignedSubjectTraitGroups &&
                        assignedSubjectTraitGroups?.id === item.id ? (
                          <Button
                            iconRight={
                              <i className="saf-clipboard-tick" style={{ fontSize: '15px' }}></i>
                            }
                            progress={buttonLoading && subjectTrait?.id === item.id}
                            color="#CAF5E6"
                            fontColor="#2CDA9D"
                          >
                            Assigned
                          </Button>
                        ) : (
                          <Button
                            progress={buttonLoading && subjectTrait?.id === item.id}
                            onClick={() =>
                              assigningSubjectTraitGroups({ term_id, trait_group_id: item.id })
                            }
                            color="#383A3F"
                          >
                            Set as assigned
                          </Button>
                        )}
                      </Box>
                    </Grid>
                  </Grid>
                </Box>
                <Box>
                  <Spacer space={10} />
                  <Box>
                    <Text uppercase bold color={Theme.PrimaryGrey} size="0.7rem">
                      Date Created
                    </Text>
                    <p>{moment(item.date_created).format('ddd, MMM Do YYYY')}</p>
                  </Box>
                </Box>
              </TraitsGroup>
            ))}
          </Grid>
        </>
      ) : (
        <EmptyState type="documents" title="There are currently no records." />
      )}
    </Box>
  );
};

export default SubjectTraits;
