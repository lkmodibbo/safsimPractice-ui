/* eslint-disable */
import {
  Box,
  FlexiPagination,
  Loader,
  PageTitle,
  Select,
  StatusIndicator,
  Table,
  Text,
} from '@flexisaf/flexibull2';
import EmptyState from 'assets/academics.svg';
import { CustomEmptyState } from 'components/EmptyState';
import { Theme } from 'config/theme';
import useGroupTermsBySessions from 'general-hooks/term-hooks/useGroupTermsBySessions';
import moment from 'moment';
import { useState } from 'react';
import Media from 'react-media';
import { useSelector } from 'react-redux';
import { selectCurrentUser } from 'redux/users/selectors';
import { nameOrder } from 'utils/utils';
import { CandidateBubble } from '../styles';
import useFetchCollectibleById from './../../safsims-configuration/tabs/hooks/useFetchCollectibleById';

const ChildCollectibles = () => {
  const currentUser = useSelector(selectCurrentUser);

  const students =
    currentUser?.linked_students?.map((item) => {
      return {
        name: nameOrder({ data: item.student }),
        id: item.student?.id,
        student_id: item.student?.student_id,
        photo: item.student?.profile_pic,
        firstName: item.student?.first_name,
        class_level_name: item.student?.class_level_name,
        arm_name: item.student?.arm_name,
        class_level_id: item.student?.class_level_id,
        early_years: item?.student?.early_years,
      };
    }) || [];

  const [student, setStudent] = useState(students?.[0]);

  const {
    selectTermOptions,
    selectedTerm,
    sessionValue,
    setSelectTermOptions,
    setSelectedTerm,
    setSessionValue,
    groupedTermsBySessions,
  } = useGroupTermsBySessions({});

  const {
    stats,
    loading,
    collectibleDto,
    buttonLoading,
    updateCollectible,
    setOffset,
    setLimit,
    limit,
    lastPage,
    firstPage,
    totalElements,
    totalPages,
    numberOfElements,
    setPageable,
    page,
    setPage,
    pageOptions,
  } = useFetchCollectibleById({
    studentId: student?.id,
    termId: selectedTerm?.value?.term_id,
  });

  return (
    <Box pad="30px 36px">
      <PageTitle>
        <Text size={Theme.H6}> Collectibles </Text>
      </PageTitle>

      <Box margin="0 0 80px">
        <Media query="(max-width: 480px)">
          {(matches) =>
            students.map((elem, index) => (
              <CandidateBubble
                className="candidate-bubble"
                key={index}
                src={elem.photo}
                label={elem.name}
                size={matches ? 30 : 50}
                onClick={() => setStudent(elem)}
                active={student?.id === elem.id}
                style={{ margin: '15px 0 0 0' }}
              />
            ))
          }
        </Media>
      </Box>

      <Box display="flex" style={{ gap: '10px' }}>
        <Select
          value={sessionValue}
          options={Object.keys(groupedTermsBySessions).map((item) => ({
            label: item,
            value: groupedTermsBySessions[item],
          }))}
          onChange={(e) => {
            setSessionValue(e);
            setSelectedTerm(null);
            setSelectTermOptions(e.value);
          }}
          label={<Text size={Theme.Paragraph}> Session </Text>}
        />
        <Select
          value={selectedTerm}
          options={selectTermOptions?.map((item) => ({
            label: item?.school_term_definition?.name,
            value: item,
          }))}
          onChange={(e) => {
            setSelectedTerm(e);
          }}
          label={<Text size={Theme.Paragraph}> Term </Text>}
        />
      </Box>

      {loading ? (
        <Box pad="150px 0">
          <Loader color={Theme.PrimaryColor} section />
        </Box>
      ) : (
        <Box pad="0 0 10px 0">
          {collectibleDto.length ? (
            <>
              <Table striped cellPad="12px 15px">
                <table>
                  <thead>
                    <tr>
                      <th>S/N</th>
                      <th>Name</th>
                      <th>Status</th>
                      <th>Date Collected</th>
                    </tr>
                  </thead>
                  <tbody>
                    {collectibleDto.map((item, index) => (
                      <tr key={item?.id}>
                        <td>{++index}</td>
                        <td>{item.payable_item?.name}</td>
                        <td>
                          {item?.status === 'COLLECTED' ? (
                            <StatusIndicator label="Collected" color={Theme.PrimaryGreen} />
                          ) : (
                            <StatusIndicator
                              label="Pending collection"
                              color={Theme.PrimaryOrange}
                            />
                          )}
                        </td>
                        <td>
                          <Text size={Theme.Paragraph}>
                            {item.status === 'COLLECTED'
                              ? moment(item.date_issued).format('DD MMMM, YYYY')
                              : '-- / --'}
                          </Text>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </Table>
              <FlexiPagination
                pageCounts={pageOptions}
                itemsDisplayed
                total={totalElements}
                pageSize={limit}
                onChange={(page) => {
                  setOffset(page - 1);
                }}
                changePageSize={({ value }) => setLimit(value)}
                current={page}
              />
            </>
          ) : (
            <CustomEmptyState
              image={EmptyState}
              title="No record found"
              info="There are currently no records of dispatched collectibles"
            />
          )}
        </Box>
      )}
    </Box>
  );
};

export default ChildCollectibles;
