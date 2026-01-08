import { Avatar, Box, Button, Grid, Loader, Notify, Select, Text } from '@flexisaf/flexibull2';
import { MyCropper } from 'components/ImageUploader/cropper';
import { SectionCard } from 'components/sectionCard';
import { Theme } from 'config/theme';
import { useCallback, useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchAllTeachersStart } from 'redux/class-information/actions';
import { selectTeachers } from 'redux/class-information/selectors';
import styled from 'styled-components';
import useBreakpointValue from 'utils/useBreakpointValue/useBreakpointValue';
import { nameOrder } from 'utils/utils';
import useLevelSignature from './hooks/useLevelSignature';

const InfoSect = styled.div`
  border: 1px solid rgb(238, 222, 254);
  background-color: rgba(206, 158, 252, 0.1);
  padding: 20px;
  border-radius: ${Theme.SecondaryRadius};
  display: flex;
  align-items: center;
`;

const ClassSignature = ({ classLevelData }) => {
  const {
    class_level_signature,
    id,
    class_level_head_teacher,
    supervisor: class_level_supervisor,
  } = classLevelData;
  const dispatch = useDispatch();
  const allTeachers = useSelector(selectTeachers);
  const headTeacherData = allTeachers.find((teacher) => {
    return teacher.id === class_level_head_teacher?.id;
  });

  const classLevelSupervisor = allTeachers.find((teacher) => {
    return teacher.id === class_level_supervisor?.id;
  });

  const [uploadSignature, setUploadSignature] = useState(false);
  const [headTeacher, setHeadTeacher] = useState<any>(
    class_level_head_teacher
      ? {
          value: headTeacherData?.staff_id,
          label: nameOrder({ data: headTeacherData }),
          id: headTeacherData?.id,
        }
      : '',
  );
  const [supervisor, setSupervisor] = useState<
    { value: string; label: string; id: string } | undefined
  >(
    class_level_supervisor
      ? {
          value: classLevelSupervisor?.staff_id,
          label: nameOrder({ data: classLevelSupervisor }),
          id: classLevelSupervisor?.id,
        }
      : undefined,
  );

  const width = useBreakpointValue({ base: '100%', md: '60%' });

  const { uploader, loadingSupervisor, uploadClassLevelSignature, assignClassLevelSupervisor } =
    useLevelSignature();

  useEffect(() => {
    dispatch(fetchAllTeachersStart());
  }, [dispatch]);

  const handleSignatureUpload = useCallback(
    (file) => {
      if (!headTeacher) {
        return Notify('Please select a head teacher', { status: 'warning' });
      } else {
        const data = new FormData();
        data.append('signature', file);
        uploadClassLevelSignature(id, data, headTeacher.id);
      }
    },
    [uploadClassLevelSignature, id, headTeacher],
  );

  const handleSubjectTeacherSelect = (e) => {
    if (e?.value) {
      setHeadTeacher(e);
    }
  };

  const handleSupervisorSelect = (e) => {
    if (e?.value) {
      setSupervisor(e);
    }
  };

  return (
    <Box>
      <InfoSect>
        <Box>
          {' '}
          <Text size={Theme.H6}>
            <i className="saf-information" />
          </Text>{' '}
        </Box>
        <Box margin="0 0 0 10px">
          {' '}
          <Text>
            <b>NB:</b> This feature is reserved if you have different head teacher and signatures
            for your different class levels
          </Text>{' '}
        </Box>
      </InfoSect>

      <Grid
        margin="30px 0"
        default="minmax(auto, 45%) auto minmax(auto, 45%)"
        md="max-content auto"
        sm="1fr"
      >
        <Box pad="10px 0">
          {/* empty state when no head teacher is selected */}
          {headTeacher ? (
            <>
              <Box width="450px" margin="30px 0">
                <Box margin="20px 0">
                  <Text size={Theme.Paragraph}> Head Teacher </Text>
                </Box>
                <Grid default="max-content auto max-content" sm="1fr" alignItems="center">
                  <Box style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <Avatar name={headTeacher?.label} size="35px" round />
                    <Box margin="0 0 0 5px">
                      <Text block size={Theme.Paragraph}>
                        {headTeacher?.label}
                      </Text>
                      <Text color={Theme.PrimaryGrey}> {headTeacher?.value} </Text>
                    </Box>
                  </Box>
                  <Box />
                  <Button
                    pale
                    color="rgba(0, 0, 0, 0)"
                    fontColor={Theme.PrimaryRed}
                    iconRight={<i className="saf-trash" />}
                    onClick={() => setHeadTeacher('')}
                  >
                    <Text> Remove </Text>
                  </Button>
                </Grid>
              </Box>
            </>
          ) : (
            <>
              <Select
                isSearchable
                placeholder="Search head teacher"
                iconLeft="saf-search-normal-1"
                label="Head Teacher"
                style={{ width: '400px' }}
                options={allTeachers?.map((item) => ({
                  value: item?.staff_id,
                  label: nameOrder({ data: item }),
                  id: item.id,
                }))}
                onChange={(e) => handleSubjectTeacherSelect(e)}
              />
              <Box display="flex" style={{ alignItems: 'center' }} margin="30px 0 0 0">
                <Box pad="5px">
                  <Text color={Theme.PrimaryGrey} size={Theme.H5}>
                    {' '}
                    <i className="saf-frame-1" />{' '}
                  </Text>
                </Box>
                <Box margin="0 0 0 5px">
                  <Text color={Theme.PrimaryGrey} size={Theme.Paragraph}>
                    <i>No head teacher has been selected</i>
                  </Text>
                </Box>
              </Box>
            </>
          )}
        </Box>
        <Box />
        <Box pad="10px 0">
          {supervisor ? (
            <>
              {loadingSupervisor ? (
                <Box pad="40px 0 0 0">
                  <Loader />
                </Box>
              ) : (
                <Box margin="30px 0">
                  <Box margin="20px 0">
                    <Text size={Theme.Paragraph}> Supervisor </Text>
                  </Box>
                  <Grid default="max-content auto max-content" sm="1fr" alignItems="center">
                    <Box style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <Avatar name={supervisor?.label} size="35px" round />
                      <Box margin="0 0 0 5px">
                        <Text block size={Theme.Paragraph}>
                          {supervisor?.label}
                        </Text>
                        <Text color={Theme.PrimaryGrey}> {supervisor?.value} </Text>
                      </Box>
                    </Box>
                    <Box />
                    <Button
                      pale
                      color="rgba(0, 0, 0, 0)"
                      fontColor={Theme.PrimaryRed}
                      iconRight={<i className="saf-trash" />}
                      onClick={() => setSupervisor(undefined)}
                    >
                      <Text> Remove </Text>
                    </Button>
                  </Grid>
                </Box>
              )}
            </>
          ) : (
            <>
              <Select
                isSearchable
                placeholder="Search supervisor"
                iconLeft="saf-search-normal-1"
                label="Supervisor"
                style={{ width: '400px' }}
                options={allTeachers?.map((item) => ({
                  value: item?.staff_id,
                  label: nameOrder({ data: item }),
                  id: item.id,
                }))}
                onChange={(e) => {
                  handleSupervisorSelect(e);
                  if (e?.id) {
                    assignClassLevelSupervisor({
                      class_level_id: id,
                      staff_id: e.id,
                    });
                  }
                }}
              />
              <Box display="flex" style={{ alignItems: 'center' }} margin="30px 0 0 0">
                <Box pad="5px">
                  <Text color={Theme.PrimaryGrey} size={Theme.H5}>
                    {' '}
                    <i className="saf-frame-1" />{' '}
                  </Text>
                </Box>
                <Box margin="0 0 0 5px">
                  <Text color={Theme.PrimaryGrey} size={Theme.Paragraph}>
                    <i>No supervisor has been selected</i>
                  </Text>
                </Box>
              </Box>
            </>
          )}
        </Box>
      </Grid>
      <Box margin="50px 0 0">
        <SectionCard
          title="Class Signature"
          width={width}
          margin="0 0 30px 0"
          dashedBorder
          className="second_step"
        >
          <Box pad="15px 30px 30px">
            <Box align="center">
              {uploadSignature ? (
                <>
                  <MyCropper
                    imageName="school_logo"
                    // @ts-ignore
                    style={{ margin: 'auto' }}
                    onUpload={handleSignatureUpload}
                    loading={uploader}
                  />
                  <Button
                    pale
                    color={Theme.PrimaryGrey}
                    fontColor={Theme.PrimaryGrey}
                    // elevate="low"
                    onClick={() => setUploadSignature(false)}
                    style={{ width: '30%', marginTop: '10px' }}
                  >
                    Cancel
                  </Button>
                </>
              ) : (
                <>
                  <Box>
                    <Avatar
                      curved
                      color="#fff"
                      src={class_level_signature ? `${class_level_signature}?id=${Date.now()}` : ''}
                      name=""
                      size="150px"
                      margin="0 10px"
                    />
                  </Box>
                  <Box margin="10px 0 0">
                    <Button
                      color="#FFF"
                      fontColor={Theme.PrimaryGrey}
                      round
                      elevate="low"
                      onClick={() => setUploadSignature(true)}
                    >
                      Upload Signature
                    </Button>
                  </Box>
                  {/* <ImageUploader
                    mini
                    onChange={handleUpdatePicture}
                    loading={logoLoading}
                    imageName="school_logo"
                    placeholder={photo}
                  /> */}
                </>
              )}
            </Box>
          </Box>
        </SectionCard>
      </Box>
    </Box>
  );
};

export default ClassSignature;
