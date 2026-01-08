import { Box, Notify, Text } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import PropTypes from 'prop-types';
import Upload from 'rc-upload';

const getBase64 = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result);
    reader.onerror = (error) => reject(error);
  });
};

export const Uploader = ({ height, maxSize, types, multiple, callBack, message, customBody }) => {
  // handle logic for uploading an image
  const beforeUpload = (file) => {
    let isType = types?.length ? types.includes(file.type) : false;

    if (!(types?.length > 0)) {
      isType = true;
    }

    if (!isType && types?.length > 0) {
      Notify(`You can only upload${types.map((item) => ` ${item},`)} file format.`, {
        status: 'info',
      });
    }

    const isSize = file.size / 1024 / 1024 < maxSize;
    if (!isSize) {
      Notify(`File must be smaller than ${maxSize}MB!`, { status: 'info' });
    }
    if (isType && isSize) {
      handleFileUploader(file);
      return isType && isSize;
    }
  };

  const handleFileUploader = (file) => {
    getBase64(file).then((data) => {
      const base64Data = data.split(',')[1];
      callBack({
        file: file,
        base64: base64Data,
        type: file.type,
        name: file.name,
        size: file.size,
      });
    });
  };

  return (
    <Upload
      type="drap"
      multiple={multiple}
      beforeUpload={(file) => beforeUpload(file)}
      onChange={() => {}}
    >
      {customBody ? (
        customBody
      ) : (
        <Box
          height={height ? height : '80px'}
          width="100%"
          border={`1px dashed ${Theme.PrimaryGrey}`}
          display="flex"
          style={{ border: `1px dashed ${Theme.PrimaryGrey}` }}
        >
          <Box margin="auto" align="center">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="17" viewBox="0 0 20 17">
              <path d="M10 0l-5.2 4.9h3.3v5.1h3.8v-5.1h3.3l-5.2-4.9zm9.3 11.5l-3.2-2.1h-2l3.4 2.6h-3.5c-.1 0-.2.1-.2.1l-.8 2.3h-6l-.8-2.2c-.1-.1-.1-.2-.2-.2h-3.6l3.4-2.6h-2l-3.2 2.1c-.4.3-.7 1-.6 1.5l.6 3.1c.1.5.7.9 1.2.9h16.3c.6 0 1.1-.4 1.3-.9l.6-3.1c.1-.5-.2-1.2-.7-1.5z" />
            </svg>
            <Text pad="5px">{message} </Text>
          </Box>
        </Box>
      )}
    </Upload>
  );
};

Uploader.defaultProps = {
  maxSize: 10,
  multiple: false,
  callBack: () => {},
  message: 'Click or drag file here to upload',
  types: [],
};

Uploader.propTypes = {
  maxSize: PropTypes.number,
  multiple: PropTypes.bool,
  callBack: PropTypes.func,
  message: PropTypes.string,
  types: PropTypes.array,
  customBody: PropTypes.any,
  height: PropTypes.string,
};
