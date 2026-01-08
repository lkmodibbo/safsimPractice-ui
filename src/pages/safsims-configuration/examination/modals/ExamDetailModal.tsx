import {
  Avatar,
  Box,
  Button,
  Grid,
  Loader,
  Modal,
  ModalBody,
  ModalClose,
  Text,
} from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { ExamAttemptData, FormTeacherData, MadrasaExamAttemptData } from 'generated';
import { useEffect, useMemo, useRef } from 'react';
import { nameOrder } from 'utils/utils';
import useExaminerAssessment from '../hooks/useExaminerAssessment';

import CERTIFICATE_FRAME from 'assets/certificate-frame.svg';
import moment from 'moment';
import { useSelector } from 'react-redux';
import { useReactToPrint } from 'react-to-print';
import { selectSchoolInfo } from 'redux/configuration/selector';

type ExamDetailModalProps = {
  open: boolean;
  onClose: () => void;
  attempt?: ExamAttemptData;
  formTeacher?: FormTeacherData;
};

const borderValue = `0.5px solid ${Theme.PrimaryBorderColor}`;

const ExamDetailModal = ({ open, onClose, attempt, formTeacher }: ExamDetailModalProps) => {
  const schoolInfo = useSelector(selectSchoolInfo);

  const { assessment, loadingAssessment, fetchStudentAssessment } = useExaminerAssessment();
  useEffect(() => {
    if (attempt?.attempt_id) {
      fetchStudentAssessment({ attemptId: attempt.attempt_id });
    }
  }, [attempt, fetchStudentAssessment]);

  const sectionsList = useMemo(() => {
    const dic: Record<string, MadrasaExamAttemptData[]> = {};

    assessment?.attempt_data?.forEach((item) => {
      if (dic[item?.section]) {
        dic[item?.section].push(item);
      } else {
        dic[item?.section] = [item];
      }
    });

    return Object.values(dic);
  }, [assessment?.attempt_data]);

  const studentName = assessment?.student?.id ? nameOrder({ data: assessment?.student }) : '';

  const componentRef = useRef();
  const handlePrint = useReactToPrint({
    content: () => componentRef.current || null,
    documentTitle: `${studentName} ${assessment?.exam_title} result`.replace(/\s+/g, '_'),
  });

  return (
    <Modal onClose={onClose} open={open}>
      <ModalBody width={'90%'} style={{ background: '#FFF' }}>
        <ModalClose onClick={onClose}>&times;</ModalClose>

        <Box display="flex" pad="20px" style={{ alignItems: 'center', gap: '12px' }}>
          {assessment?.student?.profile_picture && (
            <Avatar src={assessment?.student?.profile_picture} size="48px" round />
          )}
          <span>
            <Text bold block size="16px">
              {assessment?.student?.id && nameOrder({ data: assessment?.student })}
            </Text>
            <Text color={Theme.PrimaryBlue} size="12px">
              {assessment?.student?.student_id}
            </Text>
          </span>
          <Button color="#CCC" fontColor={Theme.PrimaryFontColor} onClick={() => handlePrint()}>
            <i className="saf-printer" /> Print
          </Button>
        </Box>

        <Box pad="15px" style={{ textAlign: 'center' }}>
          <Text bold>
            {assessment?.exam_title}
            <span
              style={{
                marginLeft: '10px',
                padding: '8px',
                borderRadius: Theme.SecondaryRadius,
                background: attempt?.passed ? `${Theme.PrimaryGreen}60` : `${Theme.PrimaryRed}60`,
                color: attempt?.passed ? Theme.PrimaryGreen : Theme.PrimaryRed,
                fontWeight: '600',
              }}
            >
              {attempt?.passed ? 'PASS' : 'FAILED'}
            </span>
          </Text>
        </Box>

        <Box pad="20px">
          {loadingAssessment ? (
            <Box pad="10px" display="flex">
              <Loader style={{ margin: 'auto' }} />
            </Box>
          ) : (
            <Box ref={componentRef}>
              {attempt?.passed && (
                <Box pad="10px">
                  <Box style={{ background: `#FFFBF3`, position: 'relative' }}>
                    <img
                      src={CERTIFICATE_FRAME}
                      alt="certificate-frame"
                      style={{ width: '100%' }}
                    />
                    <Box
                      pad="15px"
                      style={{
                        textAlign: 'center',
                        position: 'absolute',
                        top: 0,
                        bottom: 0,
                        right: 0,
                        left: 0,
                        padding: '60px',
                      }}
                    >
                      <Text block bold size="48px" style={{ padding: '40px 20px' }}>
                        Certificate of Achievement
                      </Text>
                      <Text block size="16px" style={{ padding: '15px 5px' }}>
                        To{' '}
                        <b style={{ textDecoration: 'underline', fontSize: '20px' }}>
                          {assessment?.student?.id && nameOrder({ data: assessment?.student })}
                        </b>
                      </Text>
                      <Text block bold size="16px" style={{ padding: '15px 5px' }}>
                        For the successfull completion of{' '}
                        <b style={{ textDecoration: 'underline', fontSize: '20px' }}>
                          {assessment?.exam_title}
                        </b>{' '}
                        on{' '}
                        <b style={{ textDecoration: 'underline', fontSize: '20px' }}>
                          {attempt?.attempt_date && moment(attempt?.attempt_date).format('ll')}
                        </b>
                      </Text>
                      <Text block size="18px" style={{ padding: '15px 5px 40px 5px' }}>
                        This achievement is one step closer to succeeding on your journey with the
                        Qur'an consistency is key.
                      </Text>

                      <Grid
                        default="repeat(3, 1fr)"
                        md="repeat(3, 1fr)"
                        sm="repeat(3, 1fr)"
                        gap="10px"
                        style={{ paddingTop: '30px' }}
                      >
                        <Box pad="0 20px">
                          <Text block>
                            <img
                              src={schoolInfo?.basic_school_information_dto?.principal_signature}
                              alt="logo"
                              style={{ width: 'auto', height: '100px' }}
                            />
                          </Text>
                          <Text
                            block
                            size="18px"
                            style={{ paddingTop: '10px', borderTop: borderValue }}
                          >
                            Principal
                          </Text>
                        </Box>
                        <Box display="flex" pad="5px">
                          <img
                            src={schoolInfo?.basic_school_information_dto?.logo}
                            alt="logo"
                            style={{ width: 'auto', height: '100px', margin: 'auto' }}
                          />
                        </Box>
                        <Box pad="0 20px">
                          <Text block style={{ height: '100px' }}>
                            {formTeacher?.signature_url ? (
                              <img
                                src={formTeacher?.signature_url}
                                alt="form_teacher_signature"
                                style={{ width: 'auto', height: '100px' }}
                              />
                            ) : null}
                          </Text>
                          <Text
                            block
                            size="18px"
                            style={{ paddingTop: '10px', borderTop: borderValue }}
                          >
                            Program - Teacher
                          </Text>
                        </Box>
                      </Grid>
                    </Box>
                  </Box>
                </Box>
              )}
              <Box style={{ border: borderValue, borderRadius: Theme.SecondaryRadius }}>
                <Box style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0' }}>
                  {sectionsList?.map((section, sectionIndex) => {
                    const isOdd = sectionsList.length % 2 !== 0;
                    const isOnly = sectionsList.length === 1;
                    const isLast = sectionIndex === sectionsList.length - 1;
                    const shouldSpanFull = isOnly || (isLast && isOdd);

                    return (
                      <Box
                        key={sectionIndex}
                        style={{
                          gridColumn: shouldSpanFull ? 'span 2' : 'unset',
                          borderRight:
                            !isLast && (isOdd || sectionIndex === 0) ? borderValue : 'unset',
                        }}
                      >
                        <Box
                          pad="20px"
                          display="flex"
                          gap="10px"
                          style={{
                            background: `#F5F5F7`,
                          }}
                        >
                          <Text bold>{section[0]?.section}</Text>
                          <Text bold style={{ marginLeft: 'auto' }}>
                            Achievement
                          </Text>
                        </Box>
                        {section
                          ?.sort((a, b) => (a?.question_order || 0) - (b?.question_order || 0))
                          ?.map((item, itemIndex) => {
                            return (
                              <Box
                                key={itemIndex}
                                pad="20px"
                                display="flex"
                                gap="10px"
                                style={{
                                  alignItems: 'center',
                                  borderTop: itemIndex === 0 ? `unset` : borderValue,
                                }}
                              >
                                <Text bold>{item?.question}</Text>
                                <Text style={{ marginLeft: 'auto' }}>{item?.answer}</Text>
                              </Box>
                            );
                          })}
                      </Box>
                    );
                  })}
                </Box>
                <Box pad="20px 15px" style={{ background: `#F5F5F7`, textAlign: 'center' }}>
                  <Text bold>Comment</Text>
                </Box>
                <Box pad="20px 15px">{assessment?.comments}</Box>
              </Box>
            </Box>
          )}
        </Box>
      </ModalBody>
    </Modal>
  );
};

export default ExamDetailModal;
