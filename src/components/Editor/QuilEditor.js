// import Quill from 'quill';
// import { useEffect, useRef } from 'react';
// import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';

// export const QuillEditor = ({ value, onChange, modules = { toolbar: true }, id }) => {
//   const quillRef = useRef(null);

//   useEffect(() => {
//     const editor = quillRef.current?.getEditor();

//     if (editor) {
//       editor.clipboard.addMatcher(Node.ELEMENT_NODE, (node, delta) => {
//         const clipboardData = delta;
//         const ops = clipboardData.ops;

//         if (ops) {
//           const hasImage = ops.some((op) => op.insert && op.insert.hasOwnProperty('image'));

//           if (hasImage) {
//             const Delta = Quill.import('delta');
//             return new Delta();
//           }
//         }

//         return delta;
//       });
//     }
//   }, []);

//   return (
//     <div style={{ background: '#FFF' }}>
//       <ReactQuill
//         ref={quillRef}
//         theme="snow"
//         value={value}
//         onChange={onChange}
//         modules={modules}
//         id={id}
//       />
//     </div>
//   );
// };

import React, { Component } from 'react';
import ReactQuill from 'react-quill';
// #1 import quill-image-uploader
// import ImageUploader from 'quill-image-uploader';

// #2 register module
// Quill.register('modules/imageUploader', ImageUploader);

export class QuillEditor extends Component {
  constructor(props) {
    super(props);
    this.state = { editorHtml: props.value };
    this.handleChange = this.handleChange.bind(this);
    this.textInput = React.createRef();
  }
  handleChange(html) {
    this.setState({ editorHtml: html });
    this.props.onChange(html);
  }

  handleSubmit() {
    const editor = this.reactQuillRef.getEditor();
    this.setState({
      editorHtml: editor,
    });
  }
  modules = {
    // #3 Add "image" to the toolbar
    toolbar: [
      [{ header: [1, 2, false] }],
      ['bold', 'italic', 'underline', 'strike', 'blockquote'],
      [{ list: 'ordered' }, { list: 'bullet' }, { indent: '-1' }, { indent: '+1' }],
      ['link'],
      ['clean'],
    ],
  };

  formats = [
    'header',
    'bold',
    'italic',
    'underline',
    'strike',
    'blockquote',
    'list',
    'bullet',
    'indent',
    'link',
    'image',
    'imageBlot', // #5 Optinal if using custom formats
  ];

  render() {
    return (
      <div style={{ background: '#FFF' }}>
        <ReactQuill
          onChange={this.handleChange}
          theme="snow"
          modules={this.props?.modules ? { ...this.modules, ...this.props.modules } : this.modules}
          formats={this.formats}
          value={this.state.editorHtml}
        />
      </div>
    );
  }
}

// export default Editor;
