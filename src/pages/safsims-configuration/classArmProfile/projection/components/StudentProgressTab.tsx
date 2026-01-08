import { Box, Grid, Text } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import {
  ProjectionConfigDto,
  StudentProjectionAssessmentProgressResponse,
  SubjectDto,
} from 'generated';
import { useState } from 'react';
import styled from 'styled-components';
import { nameOrder } from 'utils/utils';
import { StudentNavigation } from '../projection-subject';
import CalendarAssessment from '../projection-subject/CalendarAssessment';
import { ProjectionReport } from '../report/ProjectionReport';

const Segment = styled.div`
  font-size: ${(props) => props.size};
  background-color: ${(props) => props.color};
  color: ${(props) => props.fontColor};
  cursor: pointer;
  width: auto;
  padding: 8px;

  &:first-child {
    border-top-left-radius: ${Theme.PrimaryRadius};
    border-bottom-left-radius: ${Theme.PrimaryRadius};
  }

  &:last-child {
    border-top-right-radius: ${Theme.PrimaryRadius};
    border-bottom-right-radius: ${Theme.PrimaryRadius};
  }
`;

const Buttongroup = styled.div`
  border: 1px solid ${Theme.PrimaryColor};
  display: inline-flex;
  border-radius: ${Theme.PrimaryRadius};
  width: auto;
  margin-right: 10px;
`;

type StudentProgressTabProps = {
  studentProgress: StudentProjectionAssessmentProgressResponse;
  toggleStudent: (direction: string) => void;
  projectionConfig: ProjectionConfigDto;
  setOpenStartWeekModal: any;
  subject: SubjectDto;
  termId?: string;
};

export const StudentProgressTab = ({
  studentProgress,
  projectionConfig,
  subject,
  toggleStudent,
  termId,
}: StudentProgressTabProps) => {
  const [view, setView] = useState('GRID');
  const studentDetail = {
    name: studentProgress?.student?.first_name
      ? (nameOrder({ data: studentProgress?.student }) as string)
      : '',
    id: studentProgress?.student?.id as string,
    student_id: studentProgress?.student?.student_id as string,
    photo: studentProgress?.student?.profile_pic as string,
    firstName: studentProgress?.student?.first_name as string,
    class_level_name: studentProgress?.student?.class_level_name as string,
    arm_name: studentProgress?.student?.arm_name as string,
    arm_id: studentProgress?.student?.id as string,
    class_level_id: studentProgress?.student?.class_level_id as string,
    early_years: 'false',
  };
  return (
    <Box pad="15px 0">
      <StudentNavigation
        studentProgress={studentProgress}
        toggleStudent={toggleStudent}
        trackProgress={projectionConfig?.track_progress ? true : false}
        setOpenStartWeekModal={null}
        subjectName={subject?.subject_name ?? ''}
      />

      <Box
        pad="10px 10px"
        style={{
          borderTop: `1px solid ${Theme.PrimaryBorderColor}`,
          borderBottom: `1px solid ${Theme.PrimaryBorderColor}`,
          boxShadow: '0 3px 6px rgba(122, 133, 153, .16)',
        }}
      >
        <Grid default="max-content auto max-content">
          <Box margin="auto 0">
            <Text bold size={Theme.Paragraph}>
              Assessment List
            </Text>
          </Box>
          <Box align="right">
            <Buttongroup>
              <Segment
                color={view === 'GRID' ? Theme.PrimaryColor : Theme.PrimaryFade}
                fontColor={view === 'GRID' ? '#fff' : Theme.PrimaryColor}
                onClick={() => setView('GRID')}
              >
                <Text size="12px">
                  <i className="saf-grid-8" /> Calendar
                </Text>
              </Segment>
              <Segment
                color={view === 'TABLE' ? Theme.PrimaryColor : Theme.PrimaryFade}
                fontColor={view === 'TABLE' ? '#fff' : Theme.PrimaryColor}
                onClick={() => setView('TABLE')}
              >
                <Text size="12px">
                  <i className="saf-row-vertical" /> Table
                </Text>
              </Segment>
            </Buttongroup>
          </Box>
        </Grid>
      </Box>

      {view === 'GRID' && (
        <Box>
          <CalendarAssessment
            projectionConfig={projectionConfig}
            studentProgress={studentProgress}
            subjectId={subject?.id ?? ''}
          />
        </Box>
      )}
      {view === 'TABLE' && (
        <Box>
          {studentProgress?.student?.id && (
            <ProjectionReport student={studentDetail} subject={subject} termId={termId} />
          )}
        </Box>
      )}
    </Box>
  );
};
