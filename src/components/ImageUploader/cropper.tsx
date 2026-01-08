import { Box, Button, Notify, Text } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { ChangeEvent, useRef, useState } from 'react';
import { Cropper, CropperRef } from 'react-advanced-cropper';
import 'react-advanced-cropper/dist/style.css';
import styled from 'styled-components';

const Wrapper = styled.div`
  width: ${(props) => (props.size ? props.size : '300px')};
  height: ${(props) => (props.size ? props.size : '300px')};
  position: relative;
  /* border-radius: ${Theme.SecondaryRadius}; */
  border-radius: 8px;
  border: 1px solid ${Theme.PrimaryBorderColor};

  &::after {
    content: '';
    position: absolute;
  }

  & .cropper {
    background-color: #fafafa;
    border-radius: 8px;
    height: ${(props) => (props.size ? props.size : '300px')};
  }

  & .buttons-wrapper {
    position: absolute;
    bottom: 0px;
    right: 0px;

    & .button {
      border: none;
      color: ${Theme.PrimaryFontColor};
      cursor: pointer;
      width: ${(props) => (props.size ? props.size : '298px')};
      border-radius: 0 0 8px 8px;
      padding: 15px 0;

      & input {
        display: none;
      }
    }
  }
`;

const btnStyle = {
  backgroundColor: Theme.PrimaryColor,
  color: '#FFF',
};

interface ICropperProps {
  size?: string;
  onUpload: (Blob) => void;
  imageName: string;
  loading?: boolean;
}

interface Image {
  type?: string;
  src: string;
}

function urltoFile(url, filename, mimeType) {
  return fetch(url)
    .then((res) => res.arrayBuffer())
    .then((buf) => new File([buf], filename + mimeType.replace('image/', '.'), { type: mimeType }));
}

function base64Mime(encoded) {
  let result = '';
  if (typeof encoded !== 'string') {
    return result;
  }
  const mime = encoded.match(/data:([a-zA-Z0-9]+\/[a-zA-Z0-9-.+]+).*,.*/);
  if (mime && mime.length) {
    result = mime[1];
  }
  return result;
}

export const MyCropper = (props: ICropperProps, ref: any) => {
  const cropperRef = useRef<CropperRef>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [image, setImage] = useState<Image | null>(null);
  const [fileTooBig, setFileTooBig] = useState<boolean>(false);
  const maxFileSize = 2 * 1024 * 1024;
  const onOpenExplorer = () => {
    if (inputRef.current) {
      inputRef.current.click();
    }
  };

  const onHandleUpload = () => {
    const canvas = cropperRef.current?.getCanvas();

    if (canvas) {
      const croppedData = canvas.toDataURL();

      const mimeType = base64Mime(croppedData);
      urltoFile(croppedData, props.imageName, mimeType).then((file) => {
        props?.onUpload(file);
      });
    }
  };

  const onLoadImage = (event: ChangeEvent<HTMLInputElement>) => {
    // Reference to the DOM input element
    const { files } = event.target;

    // Ensure that you have a file before attempting to read it
    if (files && files[0]) {
      // Create the blob link to the file to optimize performance:
      const blob = URL.createObjectURL(files[0]);

      // Get the image type from the extension. It's the simplest way, though be careful it can lead to an incorrect result:
      setImage({
        src: blob,
        type: files[0].type,
      });
      if (files[0].size > maxFileSize) {
        Notify('File is too big, file must not exceed 2mb', {
          position: 'top-right',
          status: 'warning',
        });
        setFileTooBig(true);
        setImage(null);
      }
    }
    // Clear the event target value to give the possibility to upload the same image:
    event.target.value = '';
  };

  return (
    <Wrapper {...props}>
      <Cropper src={image && image.src} ref={cropperRef} className={'cropper'} />
      {image != null ? null : (
        <Box style={{ position: 'absolute', top: '35%', right: '40%' }}>
          <Text block color={Theme.PrimaryGrey} size={Theme.H1}>
            {' '}
            <i className="saf-image" />{' '}
          </Text>
        </Box>
      )}
      <div className="buttons-wrapper">
        <Button
          className="button"
          onClick={
            image != null && fileTooBig == false
              ? onHandleUpload
              : image == null || fileTooBig == true
              ? onOpenExplorer
              : onOpenExplorer
          }
          color={
            image != null && fileTooBig == false
              ? Theme.PrimaryColor
              : image == null || fileTooBig == true
              ? '#efefef'
              : '#efefef'
          }
          fontColor={
            image != null && fileTooBig == false
              ? '#fff'
              : image == null || fileTooBig == true
              ? Theme.PrimaryFontColor
              : Theme.PrimaryFontColor
          }
          style={{ borderRadius: '0 0 8px 8px' }}
          progress={props.loading}
          disabled={props.loading}
        >
          <input ref={inputRef} type="file" accept="image/*" onChange={onLoadImage} />
          <Text size={Theme.Paragraph}>
            {image != null && fileTooBig == false
              ? 'Upload file'
              : image == null || fileTooBig == true
              ? 'Browse file'
              : 'Browse file'}
          </Text>
        </Button>
      </div>
    </Wrapper>
  );
};
