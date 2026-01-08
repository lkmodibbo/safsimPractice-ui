import { Avatar, Box, Grid, Loader, SideSheet, Spacer, Tag, Text } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { StudentPaperResultResponse } from 'generated';
import parse from 'html-react-parser';
import { nameOrder } from 'utils/utils';

type Props = {
  open: boolean;
  close(): void;
  studentCbtResult?: StudentPaperResultResponse;
  loading?: boolean;
};

const StudentResultModal = ({ open, close, studentCbtResult, loading }: Props) => {
  const student = studentCbtResult?.student;
  const studentName = nameOrder({ data: student });
  return (
    <SideSheet bottom height="85vh" open={open} onClose={close}>
      {loading ? (
        <Box pad="40vh 0">
          <Loader section color={Theme.PrimaryColor} />
        </Box>
      ) : (
        <>
          <Box pad="30px 30px 20px" display="flex" style={{ alignItems: 'center' }}>
            <Box>
              <Avatar
                name={studentName}
                round
                size="100px"
                style={{ fontSize: Theme.H5 }}
                src={student?.profile_pic}
              />
            </Box>
            <Box margin="0 0 0 15px">
              <Box>
                <Text size={Theme.H5}>{studentName}</Text>
                <Text size={Theme.Paragraph} style={{ margin: '0 10px' }}>
                  {student?.class_level_name} {student?.arm_name}
                </Text>
                &#x2022;
                <Text size={Theme.Paragraph} style={{ margin: '0 10px' }}>
                  {studentCbtResult?.paper?.subject?.subject_name}
                </Text>
              </Box>
              <Spacer space={5} />
              <Box>
                <Text size={Theme.H6} color={Theme.PrimaryGrey}>
                  {student?.student_id}
                </Text>
              </Box>
            </Box>
          </Box>
          <Box margin="15px 0 0">
            <Box
              pad="20px 30px 11px"
              style={{ borderBottom: `1px solid ${Theme.PrimaryBorderColor}` }}
            >
              <Text
                size={Theme.H6}
                style={{ borderBottom: `2px solid ${Theme.PrimaryColor}`, paddingBottom: '10px' }}
              >
                {studentCbtResult?.paper?.subject?.subject_name}{' '}
                <Text size={Theme.Paragraph}>
                  <b>
                    {studentCbtResult?.result?.score} /{' '}
                    {studentCbtResult?.paper?.number_of_questions}
                  </b>
                </Text>
              </Text>
            </Box>

            <Box pad="30px" style={{ overflow: 'auto', maxHeight: '66vh' }}>
              <Grid default="1fr 1fr 1fr">
                {studentCbtResult?.result_breakdown?.map((item, index) => {
                  const isCorrect = item.correct_option?.id === item?.selected_option?.id;
                  return (
                    <Box
                      background="#F8F8F8"
                      round="high"
                      pad="10px"
                      style={{ border: `1px solid ${Theme.PrimaryBorderColor}` }}
                    >
                      <Box
                        pad="0 0 5px"
                        display="flex"
                        style={{ alignItems: 'center', justifyContent: 'space-between' }}
                      >
                        <Box>
                          <Text block>Q{index + 1}.</Text>
                        </Box>
                        <Box>
                          <Tag
                            solid
                            spaceLeft
                            color={isCorrect ? Theme.PrimaryGreen : Theme.PrimaryRed}
                            style={{ borderRadius: '3px', padding: '0px 10px' }}
                          >
                            {isCorrect ? 'Correct' : 'Wrong'}
                          </Tag>
                        </Box>
                      </Box>
                      <Box>
                        <Text block>{parse(item.question_text || '')}</Text>
                      </Box>
                      <Box margin="10px 0" display="flex" style={{ alignItems: 'center' }}>
                        <Text>
                          Ans. <b>{item?.selected_option?.text}</b>
                        </Text>
                      </Box>
                      <Box pad="10px 0">
                        {!isCorrect && (
                          <Text color={Theme.PrimaryGreen}>
                            Correct Ans. <b>{item?.correct_option?.text}</b>
                          </Text>
                        )}
                      </Box>
                    </Box>
                  );
                })}
              </Grid>
            </Box>
          </Box>
        </>
      )}
    </SideSheet>
  );
};

export default StudentResultModal;
