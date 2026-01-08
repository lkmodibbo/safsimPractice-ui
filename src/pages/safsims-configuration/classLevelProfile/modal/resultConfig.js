import {
  Box,
  Button,
  CheckBoxTree,
  Checkbox,
  Grid,
  Input,
  Modal,
  ModalBody,
  ModalFooter,
  Select,
  Table,
  Text,
} from '@flexisaf/flexibull2';
import TraitGroup from 'components/traitCollapsible';
import { Theme } from 'config/theme';
import useClassLevelTraitsGet from 'general-hooks/useClassLevelTraitsGet';
import React, { useEffect, useMemo, useState } from 'react';
import { mobileMaxWidth } from 'utils/utils';
import ResultConfigItem from './components/resultConfigItem';

const ResultConfiguration = ({
  open,
  close,
  gradingFormat,
  assessmentFormat,
  currentTerm,
  structuredAssessment,
  createConfiguration,
  postLoading,
  activeConfig,
  templates,
  classLevel,
  earlyYearsTrait,
  currentTermUUID,
}) => {
  const [preview, setPreview] = useState(false);

  const [payload, setPayload] = useState([]);
  const [config_name, setConfigName] = useState('');
  const [scale_up, setScaleUp] = useState(false);
  const [cumulative, setCumulative] = useState(false);
  const [hasScores, setHasScores] = useState(true);
  const [hasTraits, setHasTraits] = useState(false);
  const [report_template, setReportTemplate] = useState({
    label: '',
    value: '',
  });

  const isMobile = mobileMaxWidth > window?.screen?.width;

  const { classLevelTraitsGroups, traitGroup, setTraitGroup } = useClassLevelTraitsGet({
    classLevelId: classLevel?.id,
    termId: currentTermUUID,
  });

  useEffect(() => {
    if (activeConfig) {
      setConfigName(activeConfig.config_name);
      setReportTemplate({
        label: activeConfig.report_template_name,
        value: activeConfig.report_template_id,
      });
      setScaleUp(activeConfig.scale_to_percent);
      setCumulative(activeConfig?.type === 'CUMULATIVE' ? true : false);
      setHasScores(activeConfig?.has_subject_scores);
      setHasTraits(activeConfig?.has_subject_traits);
      if (!classLevel?.early_years) {
        const data = [];
        if (activeConfig?.assessment_configuration?.length > 0) {
          activeConfig?.assessment_configuration[0]?.assessment_configurations
            ?.map((x) => x.assessment_breakdowns)
            ?.flat()
            ?.forEach((item) => {
              if (item.assessment_id) {
                data.push({
                  id: item.assessment_id,
                  assessment_id: item.id,
                  assessment_breakdown_name: item.assessment_breakdown_name,
                  percentage: item.percentage,
                  assessment_order: item.assessment_order,
                });
              }
            });
        }
        setPayload([...data]);
      }
      if (classLevel?.early_years || classLevel?.early_years === null) {
        setTraitGroup({
          label: activeConfig?.trait_group?.group_name,
          value: activeConfig?.trait_group?.id,
        });
      }
    }
  }, [activeConfig]);

  const handleChange = (arrayOfValues, pid) => {
    if (arrayOfValues.length === 0) {
      return setPayload((prev) => prev.filter((x) => x.id !== pid));
    }
    const parsed = arrayOfValues.map((x) => JSON.parse(x));
    const filtered = payload.filter((x) => !parsed.some((i) => x.id === i.id));
    const newPayload = [...filtered, ...parsed];
    setPayload(newPayload);
  };

  const assessmentPreview = useMemo(() => {
    const obj = assessmentFormat
      ? assessmentFormat?.assessments_and_breakdowns?.map((x) => ({
          id: x.assessment.id,
          order: x.assessment.assessment_order,
          name: x.assessment.assessment_name,
          marks: payload
            .filter((i) => i.id === x.assessment.id)
            ?.reduce((a, t) => Number(a) + Number(t.percentage), 0),
        }))
      : [];
    return obj;
  }, [payload, assessmentFormat]);

  const onClose = () => {
    setConfigName('');
    setPreview(false);
    setPayload([]);
    close();
  };

  const structuredTraits = earlyYearsTrait?.traits_and_definitions.map((item) => ({
    value: item.trait.id,
    label: item.trait.trait_name,
    children: item.trait_definitions.map((elem) => ({
      value: elem.id,
      label: elem.definition,
    })),
  }));

  const checkedList = structuredTraits?.map((item) => item?.value);

  return (
    <Modal open={open} onClose={onClose}>
      <ModalBody width={isMobile ? '95vw' : '70vw'}>
        <Box pad="10px 20px">
          <Grid default="auto max-content" alignItems="center" style={{ marginTop: '10px' }}>
            <Box>
              <Text size="16px" bold>
                Result Generation Configuration
              </Text>
            </Box>
            {!preview ? (
              <Box>{/* <Select placeholder="copy configuration from" width={300}/> */}</Box>
            ) : null}
          </Grid>
          {!preview ? (
            <React.Fragment>
              <Box margin="35px 0 0">
                <Grid default="1fr 1fr">
                  <Box>
                    <Input
                      value={config_name}
                      onChange={(e) => setConfigName(e?.target?.value)}
                      placeholder="Enter report name"
                      label={<Text size="10px">report name</Text>}
                      width={isMobile ? '100%' : '350px'}
                    />
                  </Box>
                </Grid>
              </Box>
              {!classLevel?.early_years && (
                <Box margin="25px 0 0">
                  <Checkbox
                    label="Scale up to 100 percent"
                    checked={scale_up}
                    onChange={(e) => {
                      e.stopPropagation();
                      setScaleUp(e?.target?.checked);
                    }}
                    elevate="high"
                  />
                </Box>
              )}
              <Box margin="15px 0 0">
                <TraitGroup
                  hideToggle
                  open={true}
                  title={
                    <Box display="flex" style={{ alignItems: 'center' }}>
                      <Box>
                        <Text uppercase block size="10px">
                          {currentTerm?.name}
                        </Text>
                        <Text size="10px" color={Theme.PrimaryGrey}>
                          {currentTerm?.session}
                        </Text>
                      </Box>
                    </Box>
                  }
                >
                  <Box>
                    {classLevel?.early_years ? (
                      <Grid default={isMobile ? '1fr' : '1fr 1fr 1fr'}>
                        {structuredTraits?.map((nodes, i) => (
                          <Box key={nodes.value} width="100%">
                            <CheckBoxTree
                              onDataChange={(e) => console.log(e)}
                              disabled={true}
                              nodes={[nodes]}
                              checked={checkedList}
                            />
                          </Box>
                        ))}
                      </Grid>
                    ) : (
                      <Grid default={isMobile ? '1fr' : '1fr 1fr 1fr'}>
                        {structuredAssessment?.map((nodes, i) => (
                          <ResultConfigItem
                            key={nodes.value}
                            nodes={nodes}
                            handleChange={handleChange}
                            setPayload={setPayload}
                            payload={payload}
                          />
                        ))}
                      </Grid>
                    )}
                  </Box>
                </TraitGroup>
              </Box>
              {!classLevel?.early_years && (
                <Box
                  margin="25px 0 5px 0"
                  pad="10px 0 0 0"
                  style={{ borderTop: `1px solid ${Theme.PrimaryBorderColor}` }}
                >
                  <Checkbox
                    label={
                      <Box>
                        <Text>Cumulative</Text>
                        <br />
                        <Text>This configuration is applicable to cumulative reports only. </Text>
                      </Box>
                    }
                    checked={cumulative}
                    onChange={(e) => {
                      e.stopPropagation();
                      setCumulative(e?.target?.checked);
                    }}
                  />
                </Box>
              )}
              {!classLevel?.early_years && !cumulative && (
                <Box
                  margin="25px 0 5px 0"
                  pad="10px 0 0 0"
                  style={{
                    display: 'flex',
                    flexDirection: isMobile ? 'column' : 'row',
                    gap: isMobile ? '10px' : '0',
                    borderTop: `1px solid ${Theme.PrimaryBorderColor}`,
                  }}
                >
                  <Checkbox
                    label={
                      <Box>
                        <Text>Has subject scores</Text>
                      </Box>
                    }
                    checked={hasScores}
                    onChange={(e) => {
                      e.stopPropagation();
                      setHasScores(e?.target?.checked);
                    }}
                  />
                  <Checkbox
                    label={
                      <Box>
                        <Text>Has subject traits</Text>
                      </Box>
                    }
                    checked={hasTraits}
                    onChange={(e) => {
                      e.stopPropagation();
                      setHasTraits(e?.target?.checked);
                    }}
                  />
                </Box>
              )}
              <Box margin="25px 0" style={{ borderTop: `1px solid ${Theme.PrimaryBorderColor}` }}>
                <Box>
                  <Select
                    spaceTop="30px"
                    placeholder="Select result template"
                    label={
                      <Text size="10px" style={{ whiteSpace: 'nowrap' }}>
                        result template
                      </Text>
                    }
                    value={report_template}
                    options={templates.map((item) => ({
                      label: item.name,
                      value: item.id,
                    }))}
                    onChange={(e) => {
                      setReportTemplate(e);
                    }}
                    width={isMobile ? '100%' : 350}
                    style={{ minWidth: isMobile ? '100%' : '350px' }}
                  />
                </Box>
                {(classLevel?.early_years || classLevel?.early_years === null) && !cumulative && (
                  <Select
                    spaceTop="30px"
                    value={traitGroup}
                    label={
                      <Text size="10px" style={{ whiteSpace: 'nowrap' }}>
                        Trait groups
                      </Text>
                    }
                    options={
                      classLevel?.early_years
                        ? classLevelTraitsGroups?.map((item) => ({
                            label: item.group_name,
                            value: item.id,
                          }))
                        : [
                            { label: 'No trait group', value: null },
                            ...(classLevelTraitsGroups?.map((item) => ({
                              label: item.group_name,
                              value: item.id,
                            })) || []),
                          ]
                    }
                    onChange={(e) => {
                      setTraitGroup(e);
                    }}
                    width={isMobile ? '100%' : 350}
                  />
                )}
              </Box>
            </React.Fragment>
          ) : (
            <Box margin="35px 0 0" style={{ maxHeight: '60vh', overflowY: 'auto' }}>
              <Grid default="max-content max-content">
                <Box>
                  <Text uppercase size="9px">
                    Report Name
                  </Text>
                  <Text block bold>
                    {config_name}
                  </Text>
                </Box>
                <Box>
                  <Text uppercase size="9px">
                    Result Template
                  </Text>
                  <Text block bold>
                    {report_template.label}
                  </Text>
                </Box>
              </Grid>

              <Box margin="35px 0 0">
                <Box
                  style={{
                    width: '100%',
                    border: `1px solid ${Theme.PrimaryBorderColor}`,
                    borderRadius: Theme.SecondaryRadius,
                    overflowX: isMobile ? 'auto' : 'visible',
                  }}
                >
                  <Box
                    pad="10px 0"
                    style={{
                      borderBottom: `1px solid ${Theme.PrimaryBorderColor}`,
                    }}
                  >
                    <Grid>
                      {assessmentPreview &&
                        assessmentPreview
                          .sort((a, b) => a.order - b.order)
                          .map((item) => (
                            <Box key={item.id} align="center">
                              <Text>{item.name}</Text>
                            </Box>
                          ))}
                      <Box align="center">
                        <Text>Total</Text>
                      </Box>
                    </Grid>
                  </Box>
                  <Box pad="10px 0">
                    <Grid>
                      {assessmentPreview &&
                        assessmentPreview
                          .sort((a, b) => a.order - b.order)
                          .map((item) => (
                            <Box key={item.id} align="center">
                              <Text>{item.marks}</Text>
                            </Box>
                          ))}
                      <Box align="center">
                        <Text>{assessmentPreview.reduce((a, t) => a + t.marks, 0)}</Text>
                      </Box>
                    </Grid>
                  </Box>
                </Box>
              </Box>

              <Box margin="35px 0 0">
                <Box>
                  <Text uppercase size="9px">
                    Grading Format
                  </Text>
                  <Text block bold>
                    {gradingFormat?.group_name}
                  </Text>
                </Box>
                <Box margin="20px 0">
                  <div style={{ overflowX: isMobile ? 'auto' : 'visible' }}>
                    <Table striped cellPad="12px 15px">
                      <table>
                        <thead>
                          <tr>
                            <th>Range</th>
                            <th>Grade</th>
                            <th>Remark</th>
                          </tr>
                        </thead>
                        <tbody>
                          {gradingFormat?.grades?.map((grade) => (
                            <tr key={grade.id}>
                              <td>
                                {grade.start_range} - {grade.end_range}
                              </td>
                              <td> {grade.letter_grade} </td>
                              <td> {grade.remark} </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </Table>
                  </div>
                </Box>
              </Box>
            </Box>
          )}
        </Box>
        <ModalFooter>
          <Box pad="20px">
            <Grid default={isMobile ? '1fr' : '1fr 1fr'}>
              <Box />
              <Box
                align="right"
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: isMobile ? '10px' : '0',
                  justifyContent: isMobile ? 'center' : 'flex-end',
                }}
              >
                {!preview ? (
                  <Button
                    onClick={onClose}
                    pale
                    spaceRight
                    color={Theme.PrimaryGrey}
                    fontColor={Theme.PrimaryGrey}
                  >
                    Cancel
                  </Button>
                ) : (
                  <Button
                    pale
                    spaceRight
                    onClick={() => setPreview(false)}
                    color={Theme.PrimaryGrey}
                    fontColor={Theme.PrimaryGrey}
                  >
                    Back
                  </Button>
                )}
                {!preview ? (
                  <>
                    {classLevel?.early_years ? (
                      <Button
                        disabled={!config_name || !report_template.value}
                        progress={postLoading}
                        onClick={() =>
                          createConfiguration(
                            {
                              payload,
                              config_name,
                              report_template: report_template.value,
                              trait_group_id: traitGroup?.value,
                              type: cumulative ? 'CUMULATIVE' : 'NORMAL',
                            },
                            onClose,
                            activeConfig ? activeConfig.id : undefined,
                            activeConfig ? activeConfig.visible_to_parents : false,
                          )
                        }
                      >
                        {' '}
                        Save{' '}
                      </Button>
                    ) : (
                      <Button
                        disabled={
                          !config_name ||
                          !report_template.value ||
                          (hasScores && !payload.length) ||
                          (!hasScores && !hasTraits && !payload.length)
                        }
                        onClick={() => setPreview(true)}
                      >
                        {' '}
                        Preview{' '}
                      </Button>
                    )}
                  </>
                ) : (
                  <Button
                    disabled={!config_name || !report_template.value}
                    progress={postLoading}
                    onClick={() =>
                      createConfiguration(
                        {
                          payload,
                          type: cumulative ? 'CUMULATIVE' : 'NORMAL',
                          config_name,
                          report_template: report_template.value,
                          scale_to_percent: scale_up,
                          trait_group_id: traitGroup?.value,
                          has_subject_scores: hasScores,
                          has_subject_traits: hasTraits,
                        },
                        onClose,
                        activeConfig ? activeConfig.id : undefined,
                        activeConfig ? activeConfig.visible_to_parents : false,
                      )
                    }
                  >
                    {' '}
                    Save{' '}
                  </Button>
                )}
              </Box>
            </Grid>
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

export default ResultConfiguration;
