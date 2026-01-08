import { Box, Text } from '@flexisaf/flexibull2';
import { TranscriptDto } from 'generated';
import moment from 'moment';
import React from 'react';
import styled from 'styled-components';
import { nameOrder } from 'utils/utils';

type StudentTranscriptProps = {
  transcript: TranscriptDto[];
  forwardedRef: React.RefObject<HTMLDivElement>;
} & React.HTMLAttributes<HTMLDivElement>;

const TranscriptWrapper = styled.div`
  width: 100%;
  border-collapse: collapse;

  /* Hide table on screen */
  @media screen {
    display: none;
  }

  /* Show table only when printing */
  @media print {
    display: table;
    font-size: 9px;
    @page {
      size: landscape;
      margin: 1cm; /* Adjust page margin for printing */
    }
  }
`;

const SchoolLogo = styled.img`
  border-radius: 100px;
  height: 50px; /* Reduced size */
  width: 50px; /* Reduced size */
  display: inline-block;
`;

const TitleWrapper = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2px; /* Reduced gap */
  align-items: center;
  justify-content: center;
`;

const StudentProfilePic = styled.img`
  height: 50px; /* Reduced size */
  width: 50px; /* Reduced size */
  display: inline-block;
`;

const StudentTranscript = ({
  student,
  schoolInfo,
  groupedData,
  subjectDataMap,
  selectedSessions,
  transcript,
}) => {
  const age = moment().diff(moment(student?.dob), 'years');

  const filteredAndSortedGroupData = groupedData
    ?.filter((sessionData) => selectedSessions?.includes(sessionData.session))
    ?.sort((a, b) => {
      const startYearA = parseInt(a.session.split('-')[0], 10);
      const startYearB = parseInt(b.session.split('-')[0], 10);
      return startYearA - startYearB;
    });

  const termMap = {
    'FIRST TERM': '1ST TERM',
    'SECOND TERM': '2ND TERM',
    'THIRD TERM': '3RD TERM',
  };

  const allSubjects = Object.values(subjectDataMap);

  const subjectsToShow = allSubjects.filter((subject: any) => {
    return filteredAndSortedGroupData.some((sessionData) => {
      return sessionData.terms.some((term) => {
        return subject.results[sessionData.session]?.[term.term.term_type] !== undefined;
      });
    });
  });

  const isMultiSession = filteredAndSortedGroupData && filteredAndSortedGroupData.length > 1;
  const boldBorderStyle = { borderLeft: '2px solid black' };

  return (
    <TranscriptWrapper>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 10px' /* Reduced padding */,
        }}
      >
        <div>
          <SchoolLogo src={schoolInfo?.basic_school_information_dto.logo} />
        </div>
        <TitleWrapper>
          {schoolInfo?.basic_school_information_dto && (
            <>
              <Text style={{ fontWeight: 'bold', fontSize: '16px', textTransform: 'uppercase' }}>
                {schoolInfo.basic_school_information_dto?.school_name}
              </Text>
              <Text style={{ fontSize: '10px' }}>
                Motto: {schoolInfo.basic_school_information_dto?.motto}
              </Text>
              <Text style={{ fontSize: '10px' }}>
                {schoolInfo.basic_school_information_dto?.address}, Phone:{' '}
                {schoolInfo.basic_school_information_dto?.support_phone_number}
              </Text>
              <Text
                style={{ textTransform: 'uppercase', fontWeight: 'bold', margin: '10px 0 5px' }}
              >
                STUDENT'S ACADEMIC TRANSCRIPT
              </Text>
            </>
          )}
        </TitleWrapper>
        <div>
          {student?.profile_pic ? (
            <StudentProfilePic src={student?.profile_pic} />
          ) : (
            <Text block style={{ fontSize: '8px' }}>
              {moment(new Date()).format('Do MMM YYYY, h:mm:ss a')}
            </Text>
          )}
        </div>
      </div>

      <div style={{ padding: '0 10px', fontFamily: 'Arial, sans-serif', fontSize: '10px' }}>
        <Box
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginTop: '5px',
          }}
        >
          <Box>
            <Box>
              <Text bold>Name: </Text>
              <Text>{nameOrder({ data: student })}</Text>
            </Box>
            <Box>
              <Text bold>Student ID: </Text>
              <Text>{student?.student_id}</Text>
            </Box>
          </Box>
          <Box>
            <Box>
              <Text bold>Sex: </Text>
              <Text>{student?.gender}</Text>
            </Box>
            <Box>
              <Text bold>Age: </Text>
              <Text>{age}</Text>
            </Box>
          </Box>
          <Box>
            <Box>
              <Text bold>From: </Text>
              <Text>{filteredAndSortedGroupData?.[0]?.class_level?.short_name}</Text>
            </Box>
            <Box>
              <Text bold>To: </Text>
              <Text>
                {
                  filteredAndSortedGroupData?.[filteredAndSortedGroupData?.length - 1]?.class_level
                    ?.short_name
                }
              </Text>
            </Box>
          </Box>
        </Box>

        <table
          style={{
            width: '100%',
            borderCollapse: 'collapse',
            marginTop: '10px',
            fontSize: '9px',
            border: '2px solid black',
          }}
        >
          <thead
            style={{
              border: `1px solid black`,
              textAlign: 'center',
              fontWeight: 'bold',
            }}
          >
            <tr>
              <th style={{ borderRight: `2px solid black` }}></th>
              {filteredAndSortedGroupData?.map((session, sessionIndex) => (
                <th
                  key={sessionIndex}
                  colSpan={session.terms.length * 2}
                  className="session-header"
                  style={{
                    borderTop: '1px solid black',
                    borderBottom: '1px solid black',
                    borderLeft: '1px solid black',
                    borderRight: '1px solid black',
                    padding: '2px',
                    textAlign: 'center',
                    ...(isMultiSession && sessionIndex > 0 && boldBorderStyle),
                  }}
                >
                  {session?.class_level?.short_name}
                </th>
              ))}
            </tr>
            <tr>
              <th style={{ borderRight: `2px solid black` }}></th>
              {filteredAndSortedGroupData?.map((session, sessionIndex) => (
                <th
                  key={sessionIndex}
                  colSpan={session.terms.length * 2}
                  className="session-header"
                  style={{
                    border: `1px solid black`,
                    padding: '2px',
                    textAlign: 'center',
                    ...(isMultiSession && sessionIndex > 0 && boldBorderStyle),
                  }}
                >
                  {session?.session}
                </th>
              ))}
            </tr>
            <tr>
              <th style={{ padding: '2px', borderRight: `2px solid black` }}>SUBJECTS</th>
              {filteredAndSortedGroupData?.map((session, sessionIndex) => (
                <React.Fragment key={session.session}>
                  {session.terms.map((term, termIndex) => (
                    <th
                      key={term.term.id}
                      colSpan={2}
                      style={{
                        border: `1px solid black`,
                        padding: '2px',
                        textAlign: 'center',
                        transform: 'rotate(270deg)',
                        height: '60px' /* Reduced height */,
                        whiteSpace: 'nowrap',
                        ...(isMultiSession &&
                          sessionIndex > 0 &&
                          termIndex === 0 &&
                          boldBorderStyle),
                      }}
                    >
                      {termMap[`${term?.term?.term_type} TERM`] || term?.term?.term_type}
                    </th>
                  ))}
                </React.Fragment>
              ))}
            </tr>
          </thead>
          <tbody style={{ border: '1px solid black' }}>
            {subjectsToShow.map((subject: any, subjectIndex) => (
              <tr key={subjectIndex}>
                <td
                  style={{
                    borderTop: `1px solid black`,
                    borderBottom: `1px solid black`,
                    borderRight: `2px solid black`,
                    padding: '2px 4px',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {subject.name}
                </td>
                {filteredAndSortedGroupData?.map((session, sessionIndex) =>
                  session.terms.map((term, termIndex) => {
                    const results = subject.results[session.session]?.[term.term.term_type];
                    return (
                      <td
                        key={`${subject?.name}-${session.session}-${term.term.id}-${termIndex}`}
                        colSpan={2}
                        style={{
                          border: `1px solid black`,
                          padding: '2px',
                          textAlign: 'center',
                          ...(isMultiSession &&
                            sessionIndex > 0 &&
                            termIndex === 0 &&
                            boldBorderStyle),
                        }}
                      >
                        {results?.score !== undefined ? results.score : '-'}
                      </td>
                    );
                  }),
                )}
              </tr>
            ))}
          </tbody>
        </table>

        <div
          style={{
            margin: '20px 0 0' /* Reduced margin */,
            display: 'flex',
            justifyContent: 'space-around',
            alignItems: 'center',
            fontSize: '8px',
          }}
        >
          <div>
            <Text>NB: Any alteration on this transcript renders it invalid</Text>
          </div>
          <div>
            <hr style={{ borderTop: `1px solid black`, marginBottom: '2px' }} />
            <div style={{ padding: '0 15px', textAlign: 'center' }}>HEAD OF SCHOOL</div>
          </div>
          <div>All grades indicated in this result are in percentages</div>
        </div>
        <div style={{ width: '500px' }}>
          <table
            style={{
              width: '100%',
              borderCollapse: 'collapse',
              marginTop: '10px',
              fontSize: '9px',
              border: '2px solid black',
            }}
          >
            <thead
              style={{
                border: `1px solid black`,
                textAlign: 'center',
                fontWeight: 'bold',
              }}
            >
              <tr>
                <th style={{ border: '1px solid black' }}>GRADE</th>
                <th style={{ border: '1px solid black' }}>REMARK</th>
                <th style={{ border: '1px solid black' }}>RANGE</th>
              </tr>
            </thead>
            <tbody style={{ border: '1px solid black' }}>
              {transcript?.[0]?.grades?.map((grade, index) => (
                <tr key={index}>
                  <td style={{ border: '1px solid black', textAlign: 'center' }}>
                    {grade?.letter_grade}
                  </td>
                  <td style={{ border: '1px solid black', textAlign: 'center' }}>
                    {grade?.remark}
                  </td>
                  <td style={{ border: '1px solid black', textAlign: 'center' }}>
                    {grade?.start_range} - {grade?.end_range}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </TranscriptWrapper>
  );
};

export default StudentTranscript;
