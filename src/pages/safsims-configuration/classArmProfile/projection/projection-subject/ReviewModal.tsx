import {
  Box,
  Button,
  Grid,
  Loader,
  Modal,
  ModalBody,
  ModalClose,
  ModalFooter,
  Tabs,
  Text,
} from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { BookResponse, StudentProjectionAssessmentProgressResponse } from 'generated';
import moment from 'moment';
import { useCallback, useEffect } from 'react';
import { useStudentProjectionAssessment } from '../hooks/useStudentProjectionAssessment';

import ReactHtmlParser from 'react-html-parser';

type ReviewModalProps = {
  open: string | boolean;
  selectedDate: string;
  close: () => void;
  studentProgress: StudentProjectionAssessmentProgressResponse;
  subjectId: string;
  classLevelId: string;
  termId: string;
  books: BookResponse[];
  trackProgress: boolean;
};

const format = 'YYYY-MM-DD';

export const ReviewModal = ({
  open,
  selectedDate,
  close,
  studentProgress,
  subjectId,
  classLevelId,
  termId,
  books,
  trackProgress,
}: ReviewModalProps) => {
  // ######   S T A R T  :  P R O J E C T I O N   A S S E S S M E N T   Q U E S T I O N   L O G I C
  // HANDLE PROJECTION ASSESSMENT QUESTION FETCH
  const {
    loadingFetch: loadingStudentAssessment,
    fetchStudentProjectionAssessment,
    studentAssessmentList,
  } = useStudentProjectionAssessment();

  const onFetchStudentProjectionAssessment = useCallback(async () => {
    if (studentProgress?.student?.id && subjectId && termId && selectedDate) {
      const dateValue = selectedDate
        ? moment(selectedDate).format(format)
        : moment().format(format);
      fetchStudentProjectionAssessment({
        date: dateValue,
        studentId: studentProgress?.student?.id,
        subjectId: subjectId,
        termId: termId,
        classLevelId: classLevelId,
      });
    }
  }, [
    studentProgress?.student?.id,
    subjectId,
    selectedDate,
    fetchStudentProjectionAssessment,
    classLevelId,
    termId,
  ]);

  useEffect(() => {
    onFetchStudentProjectionAssessment();
  }, [onFetchStudentProjectionAssessment]);
  // ######   E N D  :  P R O J E C T I O N   A S S E S S M E N T   Q U E S T I O N   L O G I C

  return (
    <Modal open={open} onClose={close}>
      <ModalBody width="880px">
        <ModalClose onClick={close} style={{ color: '#fff', top: '4px', right: '5px' }}>
          &times;
        </ModalClose>
        <Box pad="30px">
          <Box>
            <Text size="18px">
              Date in Review: {selectedDate && moment(selectedDate)?.format('ll')}{' '}
            </Text>
          </Box>
        </Box>
        <Box pad="35px 10px 20px 10px" style={{ background: '#FFF' }}>
          {loadingStudentAssessment ? (
            <Box align="center">
              <Loader />
            </Box>
          ) : (
            <>
              <Tabs padContent="35px 0 0 0">
                {studentAssessmentList
                  ?.sort((a, b) => {
                    if ((a?.weekly_assessment?.order || 0) > (b?.weekly_assessment?.order || 0)) {
                      return 1;
                    } else {
                      return -1;
                    }
                  })
                  .map((assSection, assSection_index) => {
                    return (
                      <div
                        // @ts-ignore
                        label={assSection?.weekly_assessment?.title}
                        key={assSection?.weekly_assessment?.id}
                        persist={false}
                      >
                        {trackProgress && assSection_index === 0 ? (
                          <Box pad="10px 0">
                            <Grid default="repeat(4, 1fr)" md="repeat(3, 1fr)" sm="repeat(2, 1fr)">
                              <Box pad="0 5px 0 0">
                                <Text block>No. of Pages</Text>
                                <Text bold block>
                                  {assSection?.pages}
                                </Text>
                              </Box>
                              <Box pad="0 0 0 0">
                                <Text block>No. of Lines</Text>
                                <Text bold block>
                                  {assSection?.lines}
                                </Text>
                              </Box>
                            </Grid>
                          </Box>
                        ) : null}
                        {assSection?.question_answer_pairs
                          ?.sort((a, b) => {
                            if (
                              (a?.question?.weekly_assessment_question_order || 0) >
                              (b?.question?.weekly_assessment_question_order || 0)
                            ) {
                              return 1;
                            } else {
                              return -1;
                            }
                          })
                          ?.map((item, index) => {
                            const isCheckBox =
                              item?.question?.weekly_assessment_answer_option_type === 'CHECK_BOX';
                            const isBookRange =
                              item?.question?.weekly_assessment_answer_option_type === 'BOOK_RANGE';
                            const isBook =
                              item?.question?.weekly_assessment_answer_option_type === 'BOOK';
                            const isPersona =
                              item?.question?.weekly_assessment_answer_option_type === 'PERSONA';
                            const isCheckList =
                              item?.question?.weekly_assessment_answer_option_type === 'CHECKLIST';
                            const isText =
                              item?.question?.weekly_assessment_answer_option_type === 'TEXT';
                            const isDropdown =
                              item?.question?.weekly_assessment_answer_option_type === 'DROP_DOWN';

                            const selectedBook: BookResponse =
                              books?.find((bk) => bk?.id === item?.question?.book_id) ?? {};
                            return (
                              <Box
                                key={item?.question?.id}
                                pad="10px 0"
                                style={{ borderBottom: `0.5px solid ${Theme.PrimaryBorderColor}` }}
                              >
                                <Text block>
                                  <b>{index + 1}: </b>{' '}
                                  {isCheckBox ? (
                                    item?.check_box_selected ? (
                                      <i
                                        className="saf-archive-tick"
                                        style={{ color: Theme.PrimaryGreen }}
                                      />
                                    ) : (
                                      <i
                                        className="saf-shield-cross"
                                        style={{ color: Theme.PrimaryRed }}
                                      />
                                    )
                                  ) : null}
                                  {item?.question?.text}
                                </Text>
                                {(isText || isPersona) && (
                                  <Text bold block>
                                    <>
                                      Ans:
                                      <b>
                                        {item?.text_area_value ? (
                                          <>{ReactHtmlParser(item?.text_area_value)}</>
                                        ) : (
                                          ''
                                        )}
                                      </b>
                                    </>
                                  </Text>
                                )}

                                {isDropdown && (
                                  <ul>
                                    {item?.question?.weekly_assessment_answer_options?.map((op) => {
                                      const isAnswer = op?.id === item?.dropdown_option?.id;
                                      if (!isAnswer) {
                                        return null;
                                      }
                                      return (
                                        <li key={op?.id}>
                                          <b>
                                            <i
                                              className="saf-archive-tick"
                                              style={{ color: Theme.PrimaryGreen }}
                                            />
                                            {op?.text}
                                          </b>
                                        </li>
                                      );
                                    })}
                                  </ul>
                                )}

                                {isCheckList && (
                                  <ul>
                                    {item?.question?.weekly_assessment_answer_options?.map((op) => {
                                      const existIndex =
                                        item?.check_list_options?.findIndex(
                                          (cl_op) => cl_op?.id === op?.id,
                                        ) ?? -1;
                                      const isAnswer = existIndex > -1;
                                      if (!isAnswer) {
                                        return null;
                                      }
                                      return (
                                        <li key={op?.id}>
                                          <b>
                                            <i
                                              className="saf-archive-tick"
                                              style={{ color: Theme.PrimaryGreen }}
                                            />
                                            {op?.text}
                                          </b>
                                        </li>
                                      );
                                    })}
                                  </ul>
                                )}

                                {isBook && (
                                  <Text block>
                                    Chapter:{' '}
                                    <b>
                                      {
                                        selectedBook?.chapters?.find(
                                          (cp) => cp?.id === item?.chapter_id,
                                        )?.title
                                      }
                                    </b>
                                    , Verse: <b>{item?.verse_number}</b>.
                                  </Text>
                                )}

                                {isBookRange && (
                                  <Text block>
                                    Chapter:{' '}
                                    <b>
                                      {
                                        selectedBook?.chapters?.find(
                                          (cp) => cp?.id === item?.chapter_id,
                                        )?.title
                                      }
                                    </b>
                                    , Verse:{' '}
                                    <b>
                                      {item?.start_verse_number} ~ {item?.stop_verse_number}{' '}
                                    </b>
                                    .
                                  </Text>
                                )}
                              </Box>
                            );
                          })}
                      </div>
                    );
                  })}
              </Tabs>
            </>
          )}
        </Box>
        <ModalFooter>
          <Box pad="20px" align="right">
            <Button pale color="rgba(0,0,0,0)" onClick={close} fontColor={Theme.PrimaryGrey}>
              Close
            </Button>
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};
