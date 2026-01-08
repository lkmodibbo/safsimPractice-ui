import {
  Box,
  FlexiPagination,
  Grid,
  Input,
  Loader,
  PageTitle,
  RadioButton,
  Spacer,
  Text,
} from '@flexisaf/flexibull2';
import BreadCrumbs from 'components/breadcrumb';
import { Theme } from 'config/theme';
import { useState } from 'react';

import FOLDER_EMPTY from 'assets/folder-empty.svg';
import FOLDER_FULL from 'assets/folder-full.svg';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { selectSchoolInfo } from 'redux/configuration/selector';
import useExaminationConfig from './hooks/useExaminationConfig';
import useGetPaginatedExamSubjects from './hooks/useGetPaginatedExamSubjects';
import AssignExaminer from './modals/AssignExaminer';

const ExamConfig = () => {
  const dispatch = useDispatch();
  const history = useNavigate();
  const schoolInfo = useSelector(selectSchoolInfo);

  const [alwaysReady, setAlwaysReady] = useState<'YES' | 'NO'>(() =>
    schoolInfo?.basic_school_information?.students_always_madrasa_exam_ready ? 'YES' : 'NO',
  );

  const [openAssignExaminerModal, setOpenAssignExaminerModal] = useState(false);

  const { loadingSave, toggleReadiness } = useExaminationConfig();

  const handleReadinessToggle = async () => {
    const { success } = await toggleReadiness();
    if (success) {
      setAlwaysReady((prev) => (prev === 'YES' ? 'NO' : 'YES'));
    }
  };

  const {
    loading,
    subjects: listOfSubjects,
    setSearchText,
    limit,
    setOffset,
    setLimit,
    totalElements,
    page,
    pageOptions,
  } = useGetPaginatedExamSubjects();

  return (
    <div>
      <Box pad="20px 20px 40px">
        <PageTitle>
          <Text bold title="Class Arm Broadsheet" size={Theme.H6}>
            {`Examination Configuration`}
          </Text>
        </PageTitle>
        <Spacer space="20px" />
        <BreadCrumbs
          links={[{ path: `/configurations`, text: 'Back' }]}
          last={`Examination Configuration`}
        />
        <Spacer space="20px" />
        <Box
          pad="16px"
          display="flex"
          style={{
            background: '#F5F5F7',
            borderRadius: Theme.SecondaryRadius,
            alignItems: 'center',
            cursor: 'pointer',
          }}
          onClick={() => setOpenAssignExaminerModal(true)}
        >
          <span>
            <Text bold block>
              Set Class Examiner
            </Text>
            <Text block> Assign an exam officer for classes to handle the taking exams</Text>
          </span>
          <i className="saf-arrow-right-1" style={{ margin: '0 0 0 auto', fontSize: '18px' }} />
        </Box>
        <Spacer space="20px" />
        <Box
          pad="16px"
          display="flex"
          style={{
            alignItems: 'center',
            borderBottom: `0.5px dashed ${Theme.PrimaryBorderColor}`,
          }}
        >
          <span>
            <Text bold block>
              Mark students as exam ready always
            </Text>
            <Text block>
              {' '}
              This settings will make all student appear as exam ready to the exam officer all the
              time.
            </Text>
          </span>
          <span style={{ margin: '0 0 0 auto' }}>
            <RadioButton
              onClick={(e) => {
                e?.stopPropagation();
                handleReadinessToggle();
              }}
              checked={alwaysReady === 'YES' ? true : false}
              name="always_ready"
              thickness="1px"
              size="20px"
              label={<Text size="12px">Yes</Text>}
            />
            <RadioButton
              onClick={(e) => {
                e?.stopPropagation();
                handleReadinessToggle();
              }}
              checked={alwaysReady === 'NO' ? true : false}
              name="always_ready"
              thickness="1px"
              size="20px"
              label={<Text size="12px">No</Text>}
            />
          </span>
        </Box>
        <Spacer space="20px" />
        <Input
          name="search"
          placeholder="search subjects"
          onChange={(e) => setSearchText(e?.target?.value)}
        />
        <Spacer space="20px" />
        <Box>
          {loading ? (
            <Box pad="10px" display="flex">
              <Loader style={{ margin: 'auto' }} />
            </Box>
          ) : (
            <Grid default="repeat(4, 1fr)" gap="10px">
              {listOfSubjects?.map((item) => {
                return (
                  <Box style={{ position: 'relative' }}>
                    <img
                      src={(item?.exam_count || 0) > 0 ? FOLDER_FULL : FOLDER_EMPTY}
                      height="202px"
                      width="240px"
                      style={{ cursor: 'pointer' }}
                      onClick={() =>
                        history(
                          `/configurations/examination/${item?.subject_id}?name=${item?.subject_name}`,
                        )
                      }
                    />
                    <span
                      style={{
                        position: 'absolute',
                        bottom: '15px',
                        left: '15px',
                        cursor: 'pointer',
                      }}
                      onClick={() =>
                        history(
                          `/configurations/examination/${item?.subject_id}?name=${item?.subject_name}`,
                        )
                      }
                    >
                      <Text bold block>
                        {item?.subject_name}
                      </Text>
                      <Text>{item?.exam_count} items</Text>
                    </span>
                  </Box>
                );
              })}
            </Grid>
          )}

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
        </Box>
      </Box>
      <AssignExaminer
        open={openAssignExaminerModal}
        onClose={() => setOpenAssignExaminerModal(false)}
      />
    </div>
  );
};

export default ExamConfig;
