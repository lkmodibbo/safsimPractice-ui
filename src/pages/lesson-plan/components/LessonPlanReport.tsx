import { Avatar, Box, Grid, Spacer, Table, Tag, Text } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { LessonPlanDtoRes } from 'generated';
import moment from 'moment';
import { darken, lighten } from 'polished';
import React from 'react';
import { useSelector } from 'react-redux';
import { selectSchoolInfo } from 'redux/configuration/selector';
import { getFileExtension, nameOrder } from 'utils/utils';
import HtmlRenderer from '../components/HtmlRenderer';
const LessonPlanReport = ({ item }: { item: LessonPlanDtoRes }) => {
  const schoolInfo = useSelector(selectSchoolInfo);
  return (
    <Box
      className="lesson-plan-report"
      // pad="30px 36px"
      margin="5px 0"
      style={{
        border: `1px solid ${Theme.PrimaryBorderColor}`,
        borderRadius: Theme.SecondaryRadius,
        overflow: 'hidden',
      }}
    >
      {/* school info section */}
      <Box
        className="school-info"
        display="flex"
        background="#FAFAFA"
        pad="30px"
        style={{ alignItems: 'center', justifyContent: 'space-between' }}
      >
        <Box display="flex" style={{ alignItems: 'center' }}>
          <img height={'80px'} src={schoolInfo?.basic_school_information_dto?.logo} />
          <Box className="school-info-left">
            <Text size={Theme.H6} bold block>
              {schoolInfo?.basic_school_information_dto?.school_name}
            </Text>
            <Spacer space={5} />
            <Text size={Theme.Paragraph} block>
              {schoolInfo?.basic_school_information_dto?.address}
            </Text>
            <Spacer space={5} />
            <Text size={Theme.Paragraph}>
              {schoolInfo?.basic_school_information_dto?.phone_number} |{' '}
              {schoolInfo?.basic_school_information_dto?.email}
            </Text>
          </Box>
        </Box>
        <Box className="school-info-right" align="right">
          <Text block bold size={Theme.H3}>
            {' '}
            {item?.week?.name}{' '}
          </Text>
          <Spacer space={5} />
          <Text size={Theme.Paragraph}>
            Date:
            <Text> {moment(new Date()).format('Do MMM YYYY')}</Text>
          </Text>
        </Box>
      </Box>

      {/* subject info section */}
      <Box margin="30px 0 0" pad="0 30px">
        {/* subject, class, session & term */}
        <Box display="flex">
          <Box>
            <Grid default="64px max-content">
              <Text size="14px" style={{ fontWeight: '600' }}>
                Subject :
              </Text>
              <Text size="14px">{item?.subject?.subject_name} </Text>
            </Grid>
            <Grid default="64px max-content" style={{ marginTop: '10px' }}>
              <Text size="14px" style={{ fontWeight: '600' }}>
                Class :
              </Text>
              <Text size="14px">{`${item?.class_level?.name} ${item?.arm?.name}`} </Text>
            </Grid>
          </Box>
          <Box margin="0 0 0 40px">
            <Grid default="64px max-content">
              <Text size="14px" style={{ fontWeight: '600' }}>
                Session :
              </Text>
              <Text size="14px">{item?.week?.term?.session_id} </Text>
            </Grid>
            <Grid default="64px max-content" style={{ marginTop: '10px' }}>
              <Text size="14px" style={{ fontWeight: '600' }}>
                Term :
              </Text>
              <Text size="14px"> {item?.week?.term?.term_name} </Text>
            </Grid>
          </Box>
        </Box>
        <Spacer space={20} />
        <Box>
          <Avatar
            size="25px"
            round
            name={nameOrder({ data: item?.creator })}
            style={{ marginRight: '5px' }}
          />
          <Text size={Theme.Paragraph} style={{ fontWeight: '600' }}>
            {nameOrder({ data: item?.creator })}{' '}
          </Text>
          <Text size={Theme.Paragraph}>@ {moment(item?.date_created).format('lll')}</Text>
        </Box>
      </Box>

      <Box margin="30px 0 0" pad="0 30px">
        <Box
          style={{
            overflow: 'hidden',
          }}
        >
          <Grid default="1fr 1fr 1fr 1fr" sm="1fr" gap="0">
            <Box
              pad="15px"
              style={{
                border: `1px solid ${Theme.PrimaryBorderColor}`,
                borderTopLeftRadius: Theme.SecondaryRadius,
              }}
            >
              <Text
                uppercase
                block
                size={Theme.Small}
                style={{ letterSpacing: '1px', fontWeight: '500' }}
              >
                TOPIC TITLE
              </Text>
              <Spacer space={5} />
              <Text size="14px" style={{ fontWeight: '600' }}>
                {item?.topic}
              </Text>
            </Box>
            <Box pad="15px" style={{ border: `1px solid ${Theme.PrimaryBorderColor}` }}>
              <Text block size={Theme.Small} style={{ letterSpacing: '1px', fontWeight: '500' }}>
                SUB-TOPIC
              </Text>
              <Spacer space={5} />
              <Text size="14px" style={{ fontWeight: '600' }}>
                {item?.sub_topic}
              </Text>
            </Box>
            <Box pad="15px" style={{ border: `1px solid ${Theme.PrimaryBorderColor}` }}>
              <Text
                uppercase
                block
                size={Theme.Small}
                style={{ letterSpacing: '1px', fontWeight: '500' }}
              >
                PERIOD
              </Text>
              <Spacer space={5} />
              <Text size="14px" style={{ fontWeight: '600' }}>
                {item?.period}
              </Text>
            </Box>
            <Box
              pad="15px"
              style={{
                border: `1px solid ${Theme.PrimaryBorderColor}`,
                borderTopRightRadius: Theme.SecondaryRadius,
              }}
            >
              <Text
                uppercase
                block
                size={Theme.Small}
                style={{ letterSpacing: '1px', fontWeight: '500' }}
              >
                DURATION
              </Text>
              <Spacer space={5} />
              <Text size="14px" style={{ fontWeight: '600' }}>{`${item?.duration} minutes`}</Text>
            </Box>
          </Grid>
          <Grid default="100%" sm="1fr" gap="0" style={{ marginTop: '-1px' }}>
            <Box
              pad="15px"
              style={{
                border: `1px solid ${Theme.PrimaryBorderColor}`,
                borderBottomRightRadius: Theme.SecondaryRadius,
                borderBottomLeftRadius: Theme.SecondaryRadius,
              }}
            >
              <Text
                uppercase
                block
                size={Theme.Small}
                style={{ letterSpacing: '1px', fontWeight: '500' }}
              >
                KEY VOCABULARY/TAGS
              </Text>
              <Spacer space={10} />
              {item?.tags?.map((tag, index) => (
                <Tag
                  key={index}
                  solid
                  spaceRight
                  height={30}
                  color={lighten(0.25, Theme.PrimaryGrey)}
                  style={{
                    marginBottom: '10px',
                    borderRadius: Theme.PrimaryRadius,
                  }}
                >
                  <Text
                    uppercase
                    size={Theme.Small}
                    color={darken(0.2, Theme.PrimaryGrey)}
                    style={{ letterSpacing: '1px' }}
                  >
                    {tag}
                  </Text>
                </Tag>
              ))}
            </Box>
          </Grid>
        </Box>
        <Spacer space={30} />

        {/* additional content section */}
        {item?.additional_fields?.length ? (
          <React.Fragment>
            <Box margin="0 0 10px 0">
              <Text size="14px" style={{ fontWeight: '500' }}>
                {' '}
                Additional Content{' '}
              </Text>
            </Box>
            <Box
              round="high"
              style={{ border: `1px solid ${Theme.PrimaryBorderColor}`, overflow: 'hidden' }}
            >
              {item?.additional_fields?.map((field) => (
                <Box pad="15px" style={{ borderBottom: `1px solid ${Theme.PrimaryBorderColor}` }}>
                  <Text
                    key={field.order}
                    uppercase
                    bold
                    block
                    size={Theme.Small}
                    style={{ letterSpacing: '1px' }}
                  >
                    {field.name}
                  </Text>
                  <Spacer space={5} />
                  <HtmlRenderer htmlContent={field?.value ? field?.value : ''} />
                </Box>
              ))}
            </Box>
          </React.Fragment>
        ) : null}
      </Box>

      <Spacer space={30} />

      {/* lesson plan section */}
      <Box pad="0px 30px">
        <Box margin="0 0 10px 0">
          <Text size="14px" style={{ fontWeight: '500' }}>
            {' '}
            Lesson Plan Content{' '}
          </Text>
        </Box>
        {item?.content_rows?.length ? (
          <>
            <Table cellPad="12px 15px">
              <table>
                <thead>
                  <tr>
                    {item?.content_rows?.[0]?.field_data?.map((row) => (
                      <th key={row.order}>{row.name}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {item?.content_rows?.map((data, index) => {
                    const { field_data } = data;
                    return (
                      <tr key={index}>
                        {field_data?.map((_data) => (
                          <td key={_data.order}>{_data.value}</td>
                        ))}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </Table>
          </>
        ) : (
          <Box align="left">
            <Text size={Theme.H5} color={Theme.PrimaryGrey}>
              {' '}
              <span className="saf-folder-open" />{' '}
            </Text>
            <Text uppercase size={Theme.H6} color={Theme.PrimaryGrey}>
              {' '}
              No plan content
            </Text>
          </Box>
        )}
      </Box>

      <Spacer space={30} />

      {/* uploaded content section */}
      <Box pad="0 30px 30px">
        <Box margin="0 0 10px 0">
          <Text size="14px" style={{ fontWeight: '500' }}>
            {' '}
            Uploaded Content{' '}
          </Text>
        </Box>
        <Spacer space={20} />
        <>
          {item?.content_urls?.length ? (
            <Grid default="1fr 1fr 1fr" sm="1fr" gap="20px">
              {item?.content_urls?.map((document, index) => {
                const type = getFileExtension(document);
                return (
                  <li key={index}>
                    <a href={document} download>
                      <Text
                      // style={{
                      //   whiteSpace: 'nowrap',
                      //   overflow: 'hidden',
                      //   textOverflow: 'ellipsis',
                      // }}
                      >
                        {document}
                      </Text>
                    </a>{' '}
                    {type === '.png' || type === '.jpg' || type === '.jpeg' ? (
                      <>
                        <br />
                        <img width={'100%'} src={document} alt={document} />{' '}
                      </>
                    ) : null}
                  </li>
                );
              })}
            </Grid>
          ) : (
            <Box align="left">
              <Text size={Theme.H5} color={Theme.PrimaryGrey}>
                {' '}
                <span className="saf-folder-open" />{' '}
              </Text>
              <Text uppercase size={Theme.H6} color={Theme.PrimaryGrey}>
                {' '}
                No content Uploaded{' '}
              </Text>
            </Box>
          )}{' '}
        </>
      </Box>
    </Box>
  );
};

export default LessonPlanReport;
