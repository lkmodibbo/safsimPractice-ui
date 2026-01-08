import { Avatar, Box, Button, SideSheet, Spacer, Text } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { StudentProjectionAssessmentProgressResponse, WeeklyProjectionDto } from 'generated';
import { lighten } from 'polished';
import { useEffect, useState } from 'react';
import { nameOrder } from 'utils/utils';
import { useWeeklyProjection } from '../../hooks/useWeeklyProjection';
import { useStudentProjectionAssessment } from '../hooks/useStudentProjectionAssessment';

type StartWeekModalProps = {
  open: boolean;
  onClose: () => any;
  studentProgress: StudentProjectionAssessmentProgressResponse;
  levelId: string;
  subjectId: string;
  termId: string;
  callback: () => any;
};

const StartWeekModal = ({
  open,
  onClose,
  studentProgress,
  levelId,
  subjectId,
  termId,
  callback,
}: StartWeekModalProps) => {
  const [newStart, setNewStart] = useState<WeeklyProjectionDto | undefined>(
    studentProgress?.start_week,
  );

  // ######   S T A R T  :  W E E K L Y   P R O J E C T I O N   L O G I C
  // HANDLE WEEKLY PROJECTION FETCH
  const { loadingFetch: loadingWeekly, weeklyConfig, fetchWeeklyConfig } = useWeeklyProjection();
  useEffect(() => {
    if (subjectId && levelId) {
      fetchWeeklyConfig({ classLevelId: levelId, subjectId: subjectId });
    }
  }, [fetchWeeklyConfig, subjectId, levelId]);
  // ######   E N D  :  W E E K L Y   P R O J E C T I O N   L O G I C

  // ######   S T A R T  :  S T U D E N T   P R O J E C T I O N    S T A R T  L O G I C
  const { loadingSave, postStudentProjectionStart } = useStudentProjectionAssessment();
  const onSubmit = async () => {
    if (studentProgress?.student?.id && newStart?.id) {
      const payload = {
        student_id: studentProgress?.student?.id,
        subject_id: subjectId,
        term_id: termId,
        weekly_projection_id: newStart?.id,
      };

      const { success, response } = await postStudentProjectionStart(payload);
      if (success) {
        // Update the student progression list and selected student
        callback();
        onClose();
      }
    }
  };
  // ######   E N D  :  S T U D E N T   P R O J E C T I O N    S T A R T  L O G I C

  return (
    <SideSheet open={open} onClose={onClose} width="400px" style={{ position: 'relative' }}>
      <Box pad="24px">
        <Text block bold size={Theme.H6} style={{ fontSize: '700' }}>
          Adjusting Starting Week
        </Text>
        <Spacer />
        <Text block>Make Adjustments to the week a student starts from</Text>
        <Spacer space={40} />

        <Box style={{ maxHeight: 'calc(100vh - 190px)', overflowY: 'scroll' }}>
          {weeklyConfig?.map((item, index) => {
            const isActive = item?.id === newStart?.id;
            return (
              <Box
                pad="5px"
                margin="10px 0"
                background={lighten(0.3, Theme.PrimaryGrey)}
                style={{
                  borderRadius: Theme.PrimaryRadius,
                  border: `0.5px solid ${Theme.PrimaryBorderColor}`,
                }}
                key={item?.id}
              >
                <Text
                  style={{
                    padding: '5px 0',
                    borderBottom: isActive ? `0.5px solid ${Theme.PrimaryBorderColor}` : 'unset',
                    display: 'flex',
                    alignItems: 'center',
                  }}
                  bold
                  block
                >
                  <span
                    style={{
                      padding: '5px 8px',
                      border: `0.5px solid ${Theme.PrimaryBorderColor}`,
                      background: '#ffffff',
                      margin: '0 10px 0 0',
                      borderRadius: '50%',
                    }}
                  >
                    {index + 1}
                  </span>
                  {item?.title}
                  {isActive ? (
                    <span
                      style={{
                        margin: '0 0 0 auto',
                        cursor: 'pointer',
                        fontWeight: 'normal',
                      }}
                    >
                      <i className="saf-radar-1" style={{ color: Theme.PrimaryGreen }} /> Starting
                      Week
                    </span>
                  ) : (
                    <span
                      style={{
                        margin: '0 0 0 auto',
                        cursor: 'pointer',
                        fontWeight: 'normal',
                        color: Theme.PrimaryBlue,
                      }}
                      onClick={() => setNewStart(item)}
                    >
                      {' '}
                      Mark as Start
                    </span>
                  )}
                </Text>
                {isActive && (
                  <Box display="flex" pad="5px">
                    <Avatar
                      round
                      size="25px"
                      src={studentProgress?.student?.profile_pic}
                      name={
                        studentProgress?.student && nameOrder({ data: studentProgress?.student })
                      }
                    />
                    <Text
                      block
                      style={{ display: 'flex', alignItems: 'center', padding: '0 0 0 10px' }}
                    >
                      {nameOrder({ data: studentProgress?.student })}
                    </Text>
                  </Box>
                )}
              </Box>
            );
          })}
        </Box>

        <Box pad="20px 24px" width="100%" style={{ position: 'fixed', bottom: '0', left: '0' }}>
          <Button
            disabled={studentProgress?.start_week?.id === newStart?.id || loadingSave}
            loading={loadingSave}
            onClick={() => onSubmit()}
            spaceRight
          >
            Save Changes
          </Button>
          <Button
            onClick={onClose}
            pale
            color={Theme.PrimaryFontColor}
            fontColor={Theme.PrimaryFontColor}
          >
            Cancel
          </Button>
        </Box>
      </Box>
    </SideSheet>
  );
};

export default StartWeekModal;
