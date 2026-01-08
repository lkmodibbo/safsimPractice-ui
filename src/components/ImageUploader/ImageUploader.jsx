import { Box, Button, Text } from '@flexisaf/flexibull2';
import ImageCropper from 'components/ImageUploader';
import { Theme } from 'config/theme';
import { darken, transparentize } from 'polished';
import PropTypes from 'prop-types';
import { useCallback, useEffect, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import styled, { css } from 'styled-components';
import Placeholder from './placeholder';

const UploaderWrapper = styled.div`
  border: 1px dashed ${() => darken(0.1, Theme.PrimaryBorderColor)};
  border-radius: ${(props) => props.theme.SecondaryRadius};
  background: rgba(255, 255, 255, 0.6);
  padding: 30px;
  display: grid;
  grid-template-columns: max-content auto max-content;
  ${(props) =>
    props.mini &&
    css`
      width: 100%;
      max-width: 400px;
      justify-items: center;
      padding: 30px 0;
      display: inline-grid;
      grid-template-columns: 1fr;
    `}
  grid-gap: 20px;
  align-items: center;

  & li {
    list-style: none;
    display: block;
    padding: 5px;
    margin: 2px;
    border-radius: 2px;
    background: ${() => transparentize(0.6, Theme.PrimaryBorderColor)};
    color: ${() => darken(0.4, Theme.PrimaryBorderColor)};
    width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  & .iconer {
    color: ${() => darken(0.2, Theme.PrimaryBorderColor)};
    display: inline-block;
    & svg {
      fill: ${() => darken(0.1, Theme.PrimaryBorderColor)};
    }
  }
  & .error-span {
    color: ${(props) => props.theme.PrimaryRed};
    font-size: 10px;
    padding: 5px;
    margin: 2px;
    border-radius: 2px;
    display: block;
    width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    background: ${(props) => transparentize(0.9, props.theme.PrimaryRed)};
  }
`;

const thumb = {
  display: 'inline-flex',
  borderRadius: 2,
  border: '1px solid #eaeaea',
  marginBottom: 8,
  marginRight: 8,
  width: 100,
  height: 100,
  padding: 4,
  boxSizing: 'border-box',
};

const thumbInner = {
  display: 'flex',
  minWidth: 0,
  overflow: 'hidden',
  justifyContent: 'center',
  alignItems: 'center',
  padding: '5px',
};

const img = {
  display: 'block',
  width: 'auto',
  height: '100%',
};

const UploadedFile = (props) => {
  const { type } = props;
  let image = 'flexibull-doc';
  const typo = type.split('/');
  if (typo[0] === 'image') {
    image = 'flexibull-file-image';
  }

  if (typo[0] === 'video') {
    image = 'flexibull-file-video';
  }

  if (typo[0] === 'text') {
    image = 'flexibull-doc-text';
  }

  if (typo[1] === 'pdf') {
    image = 'flexibull-file-pdf';
  }
  if (typo[1] === 'zip') {
    image = 'flexibull-file-archive';
  }

  return <i className={image} />;
};

UploadedFile.propTypes = {
  type: PropTypes.string,
};

const ImageUploader = (props) => {
  const { loading, onChange, imageName, placeholder, closeOnCrop, setPreviewImage } = props;
  const [base64Data, setBase64Data] = useState(placeholder);

  const [imgSrc, setImgSrc] = useState(null);
  const [bannerImg, setBannerImg] = useState(placeholder);
  const [showModal, setShowModal] = useState(false);
  const [banner, setBanner] = useState(null);
  const [encodedFiles, setEncodedFiles] = useState([]);
  const [uploadedFiles, setUploadedFiles] = useState([]);

  const onFileChange = (banner) => {
    if (banner !== undefined) {
      const file = banner;
      const reader = new FileReader();

      reader.addEventListener(
        'load',
        () => {
          setBase64Data(reader.result);
          if (setPreviewImage) setPreviewImage(reader.result);
        },

        false,
      );

      if (file) {
        reader.readAsDataURL(file);
      }
    }
  };

  const reset = () => {
    setBase64Data(placeholder);
    setImgSrc(null);
    setBannerImg(placeholder);
    setShowModal(false);
    setBanner(null);
    setEncodedFiles([]);
    setUploadedFiles([]);
  };

  const onDrop = useCallback(
    (acceptedFiles) => {
      setShowModal(true);
      setEncodedFiles(acceptedFiles);
      setBanner(acceptedFiles[0]);
      setImgSrc(acceptedFiles[0]);
      onFileChange(acceptedFiles[0]);
      setUploadedFiles(acceptedFiles);
    },
    [setEncodedFiles, setShowModal, setImgSrc],
  );

  const { acceptedFiles, getRootProps, getInputProps, fileRejections } = useDropzone({
    multiple: false,
    onDrop,
  });

  const files = uploadedFiles.map((file) => (
    // @ts-ignore
    <li key={file.path}>
      <UploadedFile type={file.type} /> {file.path.slice(0, 8)} - {file.size} bytes
    </li>
  ));

  useEffect(() => {
    if (bannerImg !== null) {
      setBase64Data(bannerImg?.bannerUrl || bannerImg);
      if (setPreviewImage) setPreviewImage(bannerImg?.bannerUrl || bannerImg);
    }
  }, [bannerImg]);

  const fileRejectionItems = fileRejections.map(({ file, errors }) => (
    // @ts-ignore
    <span key={file.path} className="error-span">
      <i className="flexibull-cancel" />
      {file.path}:
      {errors.map((e) => (
        <span key={e.code}>{e.message}</span>
      ))}
    </span>
  ));

  return (
    <>
      <UploaderWrapper {...getRootProps({ className: 'dropzone' })} mini={props.mini}>
        <Box>
          <div className="iconer">
            {!loading && <input {...getInputProps()} />}
            {base64Data ? (
              // @ts-ignore
              <div style={thumb}>
                <div style={thumbInner}>
                  <img src={base64Data} style={img} alt="bannerImage" />
                </div>
              </div>
            ) : (
              <Placeholder />
            )}
          </div>
        </Box>
        <Box>
          <Text color={darken(0.2, Theme.PrimaryBorderColor)}>
            {uploadedFiles.length > 0 ? (
              <div>
                {files} {fileRejectionItems}
              </div>
            ) : (
              'Drag and drop your image file here or'
            )}
          </Text>
        </Box>
        <Box>
          <Button
            color={Theme.PrimaryColor}
            fontColor="#FFF"
            iconRight={<i className="flexibull-upload" />}
            progress={loading}
            disabled={loading}
          >
            Browse File
          </Button>
        </Box>
      </UploaderWrapper>

      <ImageCropper
        banner={imgSrc}
        setShowModal={setShowModal}
        showModal={showModal}
        setBanner={setBanner}
        imageName={imageName}
        loading={loading}
        setBannerImg={setBannerImg}
        bannerImg={bannerImg?.bannerUrl}
        onChange={onChange}
        closeOnCrop={closeOnCrop}
        reset={reset}
      />
    </>
  );
};

export default ImageUploader;

// For Documentation of Upload Component  https://react-dropzone.js.org/
