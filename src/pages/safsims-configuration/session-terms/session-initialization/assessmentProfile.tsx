import { Box, Button, Datepicker, Loader, Notify, Spacer, Text } from '@flexisaf/flexibull2';
import BreadCrumbs from 'components/breadcrumb';
import StyledTable, { SubjectContainer } from 'components/StyledTable';
import { Theme } from 'config/theme';
import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import { fetchLevelsAssessmentsStart } from 'redux/assessment/actions';
import {
  SelectActiveLevelAssessment,
  selectIsLoading,
  SelectLevelsAssessments,
} from 'redux/assessment/selectors';
import styled from 'styled-components';
import httpClient from 'utils/http-client';
import { returnUpdatedList } from 'utils/utils';
import AssessmentTimeFrameItem from './components/assessmentTimeFrameItem';
import TimeFrameItem from './components/timeFrameItem';

const StyledDatepicker = styled(Datepicker)`
  background: transparent !important;
  outline: none;
  /* margin: 0 0 0 -5px; */

  & .react-daterange-picker {
    border: none;
    font-size: 10px;

    & .react-daterange-picker__inputGroup {
      padding: 0 5px;

      & .react-daterange-picker__inputGroup__year {
        width: auto !important;
      }
    }

    & .react-daterange-picker__clear-button {
      display: none;
    }
    & .react-daterange-picker__calendar-button {
      display: none;
    }
  }
`;

const RangePicker = styled(Datepicker)`
  & .react-daterange-picker {
    font-size: 10px;

    & .react-daterange-picker__inputGroup {
      padding: 0 5px;

      & .react-daterange-picker__inputGroup__year {
        width: auto !important;
      }
    }

    & .react-daterange-picker__clear-button {
      display: none;
    }
    & .react-daterange-picker__calendar-button {
      display: none;
    }
  }
`;

const AssessmentProfile = () => {
  const dispatch = useDispatch();
  const [currentRow, setCurrentRow] = useState(-1);
  const { id: assessment_id } = useParams();
  const levelAssessments = useSelector(SelectLevelsAssessments);
  const activeAssessment = useSelector(SelectActiveLevelAssessment);
  const loading = useSelector(selectIsLoading);
  const structuredAssessment = useMemo(
    () => ({
      id: activeAssessment.assessment_format.id,
      name: activeAssessment.assessment_format.assessment_format_name,
      assessments: activeAssessment.assessments_and_breakdowns.map((x) => ({
        id: x.assessment.id,
        name: x.assessment.assessment_name,
        assessment_order: x.assessment.assessment_order,
        startDate: '',
        endDate: '',
      })),
    }),
    [activeAssessment],
  );

  const [assessments, setAssessments] = useState(structuredAssessment?.assessments);

  useEffect(() => {
    setAssessments(structuredAssessment.assessments);
  }, [structuredAssessment]);

  const updateGeneralAssessment = (data) => {
    const newList = returnUpdatedList(data, assessments, 'id');
    setAssessments(newList);
  };

  const activeLevels = levelAssessments
    .filter(
      (x) => x.assessments.length > 0 && x.assessments[0].assessment_format.id === assessment_id,
    )
    .map((x, i) => ({
      ...x,
      order: i,
      assessments: x.assessments.map((a) => {
        const tf = x.score_entry_timeframes.find((item) => item.assessment.id === a.id);
        return {
          ...a,
          startDate: tf?.start_date || '',
          endDate: tf?.end_date || '',
        };
      }),
    }));

  const sort = (a, b) => a.assessment_order - b.assessment_order;

  const [buttonLoading, setButtonLoading] = useState(false);

  const SaveAll = async () => {
    try {
      if (assessments.find((x) => x.startDate === '' || x.endDate === '')) {
        Notify('Please fill all fields for each assessment.', {
          status: 'error',
        });
      } else {
        setButtonLoading(true);
        const data: any = [];
        assessments.map((a) => {
          activeLevels.map((x) => {
            data.push({
              class_level_id: x.id,
              term_id: activeAssessment.term_id,
              start_date: a.startDate,
              end_date: a.endDate,
              assessment_id: a.id,
            });
          });
        });
        const response = await httpClient.post('/score-entry-timeframe', {
          timeframes: data,
        });
        Notify('Score timeframes have been updated successfully.');
        setButtonLoading(false);
        dispatch(fetchLevelsAssessmentsStart({ term_id: activeAssessment.term_id }));
      }
    } catch (err) {
      setButtonLoading(false);
      Notify(err?.message, { status: 'error' });
    }
  };

  useEffect(() => {
    dispatch(fetchLevelsAssessmentsStart({ term_id: activeAssessment.term_id }));
  }, [activeAssessment, dispatch]);

  const history = useNavigate();

  return (
    <Box pad="30px 36px">
      <BreadCrumbs
        links={[
          {
            path: '/term-profile/:id',
            text: 'Term profile',
            onClick: () => history(-1),
          },
        ]}
        last="Assessment Name"
      />
      <Box margin="60px 0">
        <Text block color={Theme.PrimaryGrey}>
          {' '}
          Assessment Name{' '}
        </Text>
        <Spacer space="10px" />
        <Text block bold size="28px" color={Theme.PrimaryFontColor}>
          {activeAssessment?.assessment_format?.assessment_format_name}
        </Text>
      </Box>

      {loading ? (
        <Box pad="150px 0">
          <Loader color={Theme.PrimaryColor} section />
        </Box>
      ) : (
        <Box margin="60px 0 0">
          <SubjectContainer>
            <StyledTable>
              <thead>
                <tr>
                  <th
                    // @ts-ignore
                    rowSpan="2"
                  >
                    Level
                  </th>
                  {structuredAssessment?.assessments?.sort(sort).map((x, i) => (
                    <th>{x.name}</th>
                  ))}
                  <th></th>
                </tr>
                <tr>
                  {assessments?.sort(sort).map((x, i) => (
                    <th key={x.id}>
                      <AssessmentTimeFrameItem
                        updateAssessment={(data) => updateGeneralAssessment(data)}
                        assessment={x}
                      />
                    </th>
                  ))}
                  <th>
                    <Button onClick={() => SaveAll()} height={35} progress={buttonLoading}>
                      <Text size="10px">Apply to all & Save</Text>
                    </Button>
                  </th>
                </tr>
              </thead>
              <tbody>
                {activeLevels?.map((x, i) => (
                  <TimeFrameItem
                    key={x.id}
                    isEdit={x.score_entry_timeframes.length > 0}
                    click={() => setCurrentRow(i)}
                    currentRow={currentRow}
                    index={i}
                    level={x}
                    term_id={activeAssessment.term_id}
                  />
                ))}
              </tbody>
            </StyledTable>
          </SubjectContainer>
        </Box>
      )}
    </Box>
  );
};

export default AssessmentProfile;
