import { Box, Button, Grid, Input, PageTitle, Select, Spacer, Text } from '@flexisaf/flexibull2';
import { PrimaryInput } from 'components/Input/PrimaryInput';
import BreadCrumbs from 'components/breadcrumb';
import TraitGroup from 'components/traitCollapsible';
import { Theme } from 'config/theme';
import { createForm } from 'rc-form';
import React, { Fragment, useState } from 'react';
import { useParams } from 'react-router-dom';
import { onlyNumbers } from 'utils/utils';
import useEditAssessmentAndBreakdownName from './hook/useEditAssessmentAndBreakdownName';
import useGetSingleAssessment from './hook/useGetSingleAssessment';
import { HandleBar, SpcInput } from './modals/editAssessment';

const EditAssessment = ({ form }) => {
  const [assessmentIds, setAssessmentIds] = useState<any[]>([]);
  const [breakDownIds, setBreakDownIds] = useState<any[]>([]);
  const [showButton, setShowButton] = useState(false);
  const [showBreakDownButton, setShowBreakDownButton] = useState(false);
  const [assessmentNames, setAssessmentNames] = useState({});
  const [breakdownNames, setBreakdownNames] = useState({});

  const { getFieldProps } = form;

  const { id } = useParams();

  const { assessment } = useGetSingleAssessment(id as string);

  const assessmentData: any = assessment;

  const handleAssessmentCancel = (id) => {
    const filtered = assessmentIds.filter((item) => item !== id);

    setAssessmentIds(filtered);
  };

  const resetBreakDown = (id) => {
    const filtered = breakDownIds.filter((item) => item !== id);

    setBreakDownIds(filtered);
  };

  const { editBreakdownName, editAssessmentName, refresh, loading } =
    useEditAssessmentAndBreakdownName();

  const handleUpdatingAssessmentName = (id) => {
    editAssessmentName({
      assessment_id: id,
      new_name: assessmentNames[id],
    });
  };

  const handleUpdatingAssessmentBreakdownName = (id) => {
    editBreakdownName({
      assessment_breakdown_id: id,
      new_name: breakdownNames[id],
    });
  };

  return (
    <Box pad="30px 36px">
      <PageTitle>
        <Text size={Theme.H6}> Performance Configuration </Text>
      </PageTitle>

      <Grid default="1fr" gap="30px">
        <Box>
          <BreadCrumbs
            links={[{ path: `/performance-config`, text: 'Performance config' }]}
            last="Edit assessment"
          />
        </Box>

        <Box pad="15px 0">
          <Input
            spaceTop="30px"
            spaceBottom="40px"
            label={<Text>Format Name</Text>}
            desc={
              <Text size={Theme.Paragraph}>What will be the name of this assessment group</Text>
            }
            placeholder="Enter name"
            width="450px"
            disabled
            value={assessmentData?.assessment_format?.assessment_format_name}
          />
          <Box style={{ borderTop: `1px solid ${Theme.PrimaryBorderColor}` }} />
          <Box pad="15px 0">
            <Box margin="30px 0 0">
              <Text block size="14px" style={{ fontWeight: '500' }}>
                {' '}
                Assessment{' '}
              </Text>
              <Spacer space="3" />
              <Text size={Theme.Paragraph}>
                {' '}
                Sub assessment which will be used to grade the assessment{' '}
              </Text>
              <Spacer />

              <Fragment>
                {assessmentData?.assessments_and_breakdowns
                  ?.sort((a, b) => a.assessment?.assessment_order - b.assessment?.assessment_order)
                  ?.map((item, index) => (
                    <Box margin="34px 0 13px 0">
                      <TraitGroup
                        open={true}
                        title={
                          <React.Fragment>
                            <Box display="flex">
                              <PrimaryInput
                                spaceRight
                                spaceTop
                                label={
                                  <Text
                                    size="10px"
                                    style={{ textTransform: 'capitalize', fontWeight: '300' }}
                                  >
                                    Assessment Name
                                  </Text>
                                }
                                height="32px"
                                width="400px"
                                required
                                onClick={() => {
                                  setAssessmentIds([...assessmentIds, item?.assessment?.id]);
                                  setShowButton(true);
                                }}
                                {...getFieldProps(`assessment_name${index}`, {
                                  initialValue: item?.assessment?.assessment_name,
                                  onChange: (e) => {
                                    const value = e.target.value;
                                    assessmentNames[item?.assessment?.id] = value;
                                    setAssessmentNames(assessmentNames);
                                  },
                                  rules: [{ required: true }],
                                })}
                              />
                              <SpcInput>
                                <PrimaryInput
                                  type="number"
                                  required
                                  label={
                                    <Text
                                      size="10px"
                                      style={{ textTransform: 'capitalize', fontWeight: '300' }}
                                    >
                                      Assessment Percent
                                    </Text>
                                  }
                                  onKeyUp={(e) => onlyNumbers(e)}
                                  disabled
                                  height="32px"
                                  width="100px"
                                  value={item?.assessment && item?.assessment?.percentage}
                                />
                                <div className="symbol">
                                  <Text>%</Text>
                                </div>
                              </SpcInput>
                              <Select
                                spaceRight
                                spaceTop
                                required
                                label={
                                  <Text
                                    size="10px"
                                    style={{ textTransform: 'capitalize', fontWeight: '300' }}
                                  >
                                    Assessment Type
                                  </Text>
                                }
                                block
                                height={32}
                                disable
                                {...getFieldProps(`assessment_type${index}`, {
                                  disable: true,
                                  initialValue: {
                                    label: item?.assessment?.assessment_type,
                                    value: item?.assessment?.assessment_type,
                                  },
                                  rules: [{ required: true }],
                                })}
                              />
                            </Box>
                            {showButton && assessmentIds.includes(item?.assessment?.id) && (
                              <Box style={{ margin: '10px 0' }}>
                                <Button
                                  color={Theme.PrimaryGreen}
                                  onClick={() => handleUpdatingAssessmentName(item?.assessment?.id)}
                                  disabled={!assessmentNames[item?.assessment?.id]}
                                  progress={loading}
                                >
                                  Save
                                </Button>
                                <Button
                                  pale
                                  width={100}
                                  color="rgba(0,0,0,0)"
                                  fontColor={Theme.PrimaryRed}
                                  onClick={() => handleAssessmentCancel(item?.assessment?.id)}
                                >
                                  Cancel
                                </Button>
                              </Box>
                            )}
                          </React.Fragment>
                        }
                      >
                        <Box>
                          <Text size="10px">
                            <b>NB:</b> Sub assessments accumulates to form assessment percentage
                          </Text>
                          {item?.breakdowns
                            ?.sort((a, b) => {
                              if ((a?.assessment_order || 1) > (b?.assessment_order || 1)) return 1;
                              if ((a?.assessment_order || 1) < (b?.assessment_order || 1))
                                return -1;
                              return 0;
                            })
                            .map((elem, idx) => {
                              return (
                                <Box margin="20px 0">
                                  <Grid
                                    default="max-content max-content max-content"
                                    alignItems="center"
                                  >
                                    <Box margin="0 25px 0 0">
                                      <HandleBar />
                                    </Box>
                                    <Box margin="0 10px">
                                      <PrimaryInput
                                        placeholder="Type in sub-assessment"
                                        height="32px"
                                        width="300px"
                                        spaceRight
                                        value={elem.assessment_breakdown_name}
                                        onClick={() => {
                                          setBreakDownIds([...breakDownIds, elem.id]);
                                          setShowBreakDownButton(true);
                                        }}
                                        {...getFieldProps(`breakdown_name${index}${idx}`, {
                                          initialValue: elem.assessment_breakdown_name,
                                          onChange: (e) => {
                                            const value = e.target.value;
                                            breakdownNames[elem.id] = value;
                                            setBreakdownNames(breakdownNames);
                                          },
                                        })}
                                      />
                                      <PrimaryInput
                                        placeholder="Score"
                                        height="32px"
                                        type="number"
                                        width="100px"
                                        spaceRight
                                        disabled
                                        value={elem.percentage}
                                      />
                                    </Box>
                                    <Box>
                                      {showBreakDownButton && breakDownIds.includes(elem.id) ? (
                                        <>
                                          <Button
                                            color={Theme.PrimaryGreen}
                                            progress={loading}
                                            onClick={() =>
                                              handleUpdatingAssessmentBreakdownName(elem.id)
                                            }
                                            disabled={!breakdownNames[elem.id]}
                                          >
                                            Save
                                          </Button>
                                          <Button
                                            pale
                                            color="rgba(0,0,0,0)"
                                            fontColor={Theme.PrimaryRed}
                                            onClick={() => resetBreakDown(elem.id)}
                                          >
                                            Cancel
                                          </Button>
                                        </>
                                      ) : null}
                                    </Box>
                                  </Grid>
                                </Box>
                              );
                            })}
                        </Box>
                      </TraitGroup>
                    </Box>
                  ))}
              </Fragment>
            </Box>
          </Box>
        </Box>
      </Grid>

      {/* <AssessmentTemplate
        open={modal}
        close={() => setModal(false)}
        submit={(val) => handleSaveTemplate(val)}
      /> */}
    </Box>
  );
};

export default createForm()(EditAssessment);
